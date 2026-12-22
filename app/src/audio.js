// One shared <audio> element for every clip (word or beyt). Android caps live media players per page,
// iOS only lets an element play outside a tap after it has played inside one — so: one element, unlocked on the first tap.
import { getState } from "./store";
const el = typeof Audio !== "undefined" ? new Audio() : null;
let current = null, onEnd = null, unlocked = false;
const SILENT = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMgAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABgAAAykAWlpaWlpaWlpaWlpaWlpaWnt7e3t7e3t7e3t7e3t7e3t7nJycnJycnJycnJycnJycnL29vb29vb29vb29vb29vb293t7e3t7e3t7e3t7e3t7e3t7/////////////////////AAAAAExhdmM2Mi4yOAAAAAAAAAAAAAAAACQCowAAAAAAAAMpEpf5vwAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTQuMFVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUU0LjBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTQuMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=";
if (el) {
  el.preload = "auto";
  el.addEventListener("ended", () => { current = null; const f = onEnd; onEnd = null; f && f(); });
  const unlock = () => { if (unlocked || current) return; unlocked = true; el.src = SILENT; el.play().catch(() => { unlocked = false; }); };
  document.addEventListener("pointerdown", unlock, { passive: true });
}
const subs = new Set(); const notify = () => subs.forEach((f) => f(current));
export const onPlaying = (f) => (subs.add(f), () => subs.delete(f));
export const playing = () => current;
export function play(url, done) {
  if (!el || !url || getState().settings.muted) { done && done(); return false; }
  if (current === url && !el.paused) { stop(); done && done(); return false; }
  const prev = onEnd; onEnd = null; prev && prev();
  current = url; onEnd = () => { notify(); done && done(); };
  el.src = url; el.currentTime = 0; notify();
  el.play().catch(() => { if (current === url) { current = null; const f = onEnd; onEnd = null; f && f(); } });
  return true;
}
export function stop() { if (el) el.pause(); const f = onEnd; current = null; onEnd = null; f && f(); notify(); }
