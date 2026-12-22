// Progress lives in this browser (localStorage). SRS = SM-2-lite.
import { useSyncExternalStore } from "react";
const KEY = "beyt-v1"; const DAY = 86400000;
const blank = () => ({ known: {}, lessonsDone: {}, xp: 0, days: [], read: {}, fal: [], drills: 0, settings: { theme: "light", size: 1, showRu: true, muted: false, layout: "pair", translit: true } });
let state = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return blank(); } })();
state.settings = { ...blank().settings, ...(state.settings || {}) };
const subs = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
export const getState = () => state;
const today = () => new Date().toISOString().slice(0, 10);
export function markDay() { if (!state.days.includes(today())) { state = { ...state, days: [...state.days, today()].slice(-400) }; save(); } }
export function streak(days = state.days) {
  let n = 0, d = new Date();
  if (!days.includes(d.toISOString().slice(0, 10))) d = new Date(Date.now() - DAY);
  while (days.includes(d.toISOString().slice(0, 10))) { n++; d = new Date(d.getTime() - DAY); }
  return n;
}
export function grade(id, correct) {
  if (typeof id !== "number") return;
  const c = state.known[id] || { ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 };
  let { ease, interval, reps, lapses } = c;
  if (correct) { reps += 1; interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease); ease = Math.min(3, ease + 0.05); }
  else { lapses += 1; reps = 0; interval = 0; ease = Math.max(1.3, ease - 0.2); }
  state = { ...state, known: { ...state.known, [id]: { ease, interval, reps, lapses, due: Date.now() + (interval ? interval * DAY : 10 * 60 * 1000) } } }; save();
}
export function learn(ids) { const k = { ...state.known }; ids.forEach((id) => { if (!k[id]) k[id] = { ease: 2.5, interval: 1, reps: 1, lapses: 0, due: Date.now() + DAY }; }); state = { ...state, known: k }; save(); }
export function finishLesson(i, xp) { state = { ...state, lessonsDone: { ...state.lessonsDone, [i]: true }, xp: state.xp + xp }; markDay(); save(); }
export function addXp(xp, extra = {}) { state = { ...state, ...extra, xp: state.xp + xp }; markDay(); save(); }
export function markRead(n) { if (state.read[n]) return; state = { ...state, read: { ...state.read, [n]: Date.now() }, xp: state.xp + 5 }; markDay(); save(); }
export function addFal(n) { state = { ...state, fal: [{ n, t: Date.now() }, ...state.fal].slice(0, 30) }; save(); }
export const dueIds = () => Object.entries(state.known).filter(([, c]) => c.due <= Date.now()).map(([id]) => +id);
export function setSetting(k, v) { state = { ...state, settings: { ...state.settings, [k]: v } }; save(); }
export function setLastRead(n, a) { if (state.lastRead && state.lastRead.n === n && state.lastRead.a === a) return; state = { ...state, lastRead: { n, a } }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private */ } }
export function exportProgress() { const { settings, ...d } = state; return "beyt1:" + btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }
export function importProgress(code) {
  const m = String(code || "").trim().match(/^beyt1:([A-Za-z0-9+/=\s]+)$/); if (!m) return false;
  let d; try { d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, ""))))); } catch { return false; }
  if (!d || typeof d.known !== "object") return false;
  const known = { ...state.known };
  for (const id in d.known) { const a = known[id], b = d.known[id]; if (!a || (b.reps || 0) > (a.reps || 0)) known[id] = b; }
  state = { ...state, known, lessonsDone: { ...(d.lessonsDone || {}), ...state.lessonsDone }, read: { ...(d.read || {}), ...state.read }, xp: Math.max(state.xp, d.xp || 0), days: [...new Set([...state.days, ...(d.days || [])])].sort().slice(-400) };
  save(); return true;
}
export function resetAll() { state = blank(); save(); }
// share of all words in the corpus whose lemma you know
export function coverage(lemmas, total, known = state.known) { let n = 0; for (const l of lemmas) if (known[l.id]) n += l.count; return n / total; }
