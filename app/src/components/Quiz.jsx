import { useEffect, useRef, useState } from "react";
import Fa from "./Fa";
import Unit from "./Unit";
import PlayBtn from "./PlayBtn";
import { grade } from "../store";
import { play } from "../audio";
import { refLabel } from "../data";
import { shuffle } from "../quiz";
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* none */ } };
export function TopBar({ progress, onExit }) {
  return <div className="qtop"><button className="x" onClick={onExit} aria-label="Закрыть">✕</button><div className="qbar"><i style={{ width: `${progress * 100}%` }} /></div></div>;
}
export default function Quiz({ questions, d, onDone, onExit }) {
  const [i, setI] = useState(0); const [picked, setPicked] = useState(null);
  const score = useRef({ right: 0, total: 0 }); const timer = useRef(null);
  useEffect(() => { window.scrollTo(0, 0); }, [i]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const q = questions[i];
  const next = () => { clearTimeout(timer.current); setPicked(null); if (i + 1 >= questions.length) onDone({ ...score.current }); else setI(i + 1); };
  const nextRef = useRef(next); nextRef.current = next;
  const answer = (k) => {
    if (picked !== null) return; const ok = q.options[k].id === q.id; setPicked(k);
    grade(q.id, ok); buzz(ok ? 15 : [30, 40, 30]);
    score.current = { right: score.current.right + (ok ? 1 : 0), total: score.current.total + 1 };
    if (q.audio && q.kind !== "context") play(q.audio);
    timer.current = setTimeout(() => nextRef.current(), ok ? 700 : 1500);
  };
  const l = q.lemma;
  return (
    <div className="page quiz">
      <TopBar progress={(i + (picked !== null ? 1 : 0)) / questions.length} onExit={onExit} />
      <div className="q" key={i}>
        {q.kind === "match" ? <Match pairs={q.pairs} onFinish={(ok) => { score.current = { right: score.current.right + ok, total: score.current.total + q.pairs.length }; setTimeout(() => nextRef.current(), 300); }} /> : <>
          {q.kind === "meaning" && <><p className="ask">Что значит это слово?</p><div className="qword"><Fa size={2.8}>{l.fa}</Fa><PlayBtn url={q.audio} /></div></>}
          {q.kind === "persian" && <><p className="ask">Как это по-персидски?</p><div className="qword ru">{l.ru}</div></>}
          {q.kind === "context" && <><p className="ask">Что значит выделенное слово в этом бейте?</p><div className="qctx"><Unit u={q.ex.u} hit={q.ex.hit} ru={false} audio={false} small /><small className="ref">{refLabel(d, q.ex.k)}</small></div></>}
          <div className={"opts" + (q.kind === "persian" ? " fa-opts" : "")}>
            {q.options.map((o, k) => {
              const state = picked === null ? "" : o.id === q.id ? " good" : k === picked ? " bad" : " dim";
              return <button key={k} className={"opt" + state} onClick={() => answer(k)}>{q.kind === "persian" ? <Fa size={1.6}>{o.fa}</Fa> : o.ru}</button>;
            })}
          </div>
        </>}
      </div>
      {picked !== null && q.kind !== "match" && <button className={"verdict " + (q.options[picked].id === q.id ? "good" : "bad")} onClick={next}>
        {q.options[picked].id === q.id ? <b>Верно</b> : <span><b>Нет:</b> <Fa>{l.fa}</Fa> — {l.ru}</span>}</button>}
    </div>
  );
}
function Match({ pairs, onFinish }) {
  const [left] = useState(() => shuffle(pairs)); const [right] = useState(() => shuffle(pairs));
  const [a, setA] = useState(null); const [done, setDone] = useState({}); const [bad, setBad] = useState(null); const errs = useRef(new Set());
  const tryPair = (l, r) => {
    if (l.id === r.id) { const nd = { ...done, [l.id]: true }; setDone(nd); setA(null); play(null); if (Object.keys(nd).length === pairs.length) onFinish(pairs.length - errs.current.size); }
    else { errs.current.add(l.id); setBad(r.id); setTimeout(() => setBad(null), 500); setA(null); }
  };
  return (<><p className="ask">Соедините пары</p>
    <div className="match">
      <div>{left.map((l) => <button key={l.id} disabled={done[l.id]} className={"opt" + (a && a.id === l.id ? " picked" : "") + (done[l.id] ? " good" : "")} onClick={() => setA(l)}><Fa size={1.45}>{l.fa}</Fa></button>)}</div>
      <div>{right.map((r) => <button key={r.id} disabled={done[r.id] || !a} className={"opt" + (done[r.id] ? " good" : "") + (bad === r.id ? " bad" : "")} onClick={() => a && tryPair(a, r)}>{r.ru}</button>)}</div>
    </div></>);
}
