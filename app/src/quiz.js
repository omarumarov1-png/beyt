// Exercise sets for given lemma ids; every context question uses a real beyt.
import { wordAudio } from "./data";
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, n) => shuffle(a).slice(0, n);
export { shuffle };
function distractors(t, pool, n = 3) {
  const same = pool.filter((l) => l.id !== t.id && l.pos === t.pos && l.ru !== t.ru);
  const other = pool.filter((l) => l.id !== t.id && l.pos !== t.pos && l.ru !== t.ru);
  return pick(same.length >= n ? same : [...same, ...other], n);
}
export function examplesFor(l, d) {
  const out = [];
  for (const k of l.ex) { const u = d.unit(k); if (!u) continue; let hit = null;
    u.l.forEach((line, li) => line.forEach((t, ti) => { if (!hit && t[1] === l.id) hit = [li, ti]; }));
    if (hit) out.push({ k, u, hit }); }
  return out;
}
export function buildQuiz(ids, d, { fresh = false } = {}) {
  const targets = ids.map((id) => d.byId[id]).filter(Boolean);
  const pool = d.lemmas.slice(0, Math.max(60, Math.max(...ids) + 30));
  const qs = [];
  targets.forEach((l, n) => {
    const exs = examplesFor(l, d); const ex = exs.length ? exs[Math.floor(Math.random() * exs.length)] : null;
    const opts = () => shuffle([l, ...distractors(l, pool)]);
    const kinds = fresh ? ["meaning", "persian", ex ? "context" : "meaning"] : [["meaning", "persian", "context"][(n + Date.now()) % 3]];
    kinds.forEach((kind) => { if (kind === "context" && !ex) kind = "meaning"; qs.push({ kind, id: l.id, lemma: l, ex, options: opts(), audio: wordAudio(l.id) }); });
  });
  const out = shuffle(qs);
  if (targets.length >= 4) out.splice(Math.floor(out.length / 2), 0, { kind: "match", pairs: pick(targets, Math.min(5, targets.length)) });
  return out;
}
