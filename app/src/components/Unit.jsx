// One unit of text: a beyt (two hemistichs side by side, as in a manuscript), a rubai (2 × 2) or a prose paragraph.
import Fa from "./Fa";
import PlayBtn from "./PlayBtn";
import { unitAudio } from "../data";
import { useStore } from "../store";
export default function Unit({ u, n, onWord, hit, ru = true, sel, small, audio = true, idAttr }) {
  const st = useStore().settings; const tl = st.translit;
  const word = (t, li, ti) => {
    const on = hit && hit[0] === li && hit[1] === ti; const picked = sel && sel[0] === li && sel[1] === ti;
    return <span key={ti} className={"w" + (t[1] ? "" : " nolemma") + (on ? " hit" : "") + (picked ? " sel" : "")} onClick={onWord && t[1] ? (e) => { e.stopPropagation(); onWord(t, [li, ti]); } : undefined}>{tl && t[3] ? <><span className="wf">{t[0]}</span><span className="tl" lang="fa-Latn">{t[3]}</span></> : t[0]}</span>;
  };
  const line = (l, li) => <span className="mesra" key={li}>{l.map((t, ti) => [word(t, li, ti), ti < l.length - 1 ? " " : null])}</span>;
  const cls = "unit k-" + u.k + (u.ar ? " arabic" : "") + (small ? " small" : "") + (st.layout === "stack" ? " stack" : "") + (tl ? " with-tl" : "");
  return (
    <div className={cls} id={idAttr} style={{ "--fs": st.size }}>
      <Fa className="unit-fa">{u.k === "p" ? u.l.map(line) : u.k === "r" ? <><span className="pair">{line(u.l[0], 0)}{line(u.l[1], 1)}</span><span className="pair">{line(u.l[2], 2)}{u.l[3] && line(u.l[3], 3)}</span></> : <span className="pair">{u.l.map(line)}</span>}</Fa>
      {ru && st.showRu && <p className="ru">{u.ru}</p>}
      {audio && n && !u.ar && <span className="unit-play"><PlayBtn url={unitAudio(n, u.a)} label="Прочитать вслух" /></span>}
    </div>
  );
}
