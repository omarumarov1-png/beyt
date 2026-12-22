import { useEffect, useState } from "react";
import { onPlaying, play, playing } from "../audio";
import { useStore } from "../store";
export default function PlayBtn({ url, big, label }) {
  const muted = useStore().settings.muted; const [on, setOn] = useState(playing() === url);
  useEffect(() => onPlaying((c) => setOn(c === url)), [url]);
  if (!url || muted) return null;
  return (
    <button className={"play" + (big ? " big" : "") + (on ? " on" : "")} aria-label={label || "Слушать"} onClick={(e) => { e.stopPropagation(); play(url); }}>
      <svg viewBox="0 0 24 24" width={big ? 26 : 18} height={big ? 26 : 18} aria-hidden="true">{on
        ? <g fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></g>
        : <path d="M8 5.5v13l11-6.5z" fill="currentColor" />}</svg>
    </button>
  );
}
