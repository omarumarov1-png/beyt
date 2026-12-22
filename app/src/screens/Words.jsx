import { useMemo, useState } from "react";
import Fa from "../components/Fa";
import Unit from "../components/Unit";
import PlayBtn from "../components/PlayBtn";
import Quiz, { TopBar } from "../components/Quiz";
import { Rule, Shamseh } from "../components/Ornament";
import { faNum, lessonCount, lessonWords, refLabel, wordAudio, lineText } from "../data";
import { buildQuiz, examplesFor, pick, shuffle } from "../quiz";
import { addXp, coverage, dueIds, finishLesson, learn, useStore } from "../store";
export default function Words({ d, go }) {
  const st = useStore(); const n = lessonCount(d.lemmas);
  const next = [...Array(n).keys()].find((i) => !st.lessonsDone[i]) ?? n - 1; const due = dueIds().length;
  const [show, setShow] = useState(40);
  return (
    <div className="page words">
      <h1 className="title">Слова</h1>
      <p className="muted">Слова идут по частоте в этих стихах: первые 100 закрывают больше половины текста. Урок — 5 слов, каждое в настоящем бейте.</p>
      <div className="drills">
        <button className="drill" onClick={() => go("review")} disabled={!due}><b>Повторение</b><small>{due ? `${due} слов ждут` : "пока нечего повторять"}</small></button>
        <button className="drill" onClick={() => go("drill/mesra")}><b>Второй мисра</b><small>закончите бейт</small></button>
        <button className="drill" onClick={() => go("drill/order")}><b>Собери строку</b><small>слова по порядку</small></button>
      </div>
      <Rule />
      <ol className="lessons">
        {[...Array(Math.min(n, show)).keys()].map((i) => { const ws = lessonWords(d.lemmas, i); const done = st.lessonsDone[i]; const open = i <= next;
          return <li key={i}><button className={(done ? "done" : "") + (i === next ? " cur" : "")} disabled={!open} onClick={() => go(`lesson/${i}`)}>
            <Shamseh size={46} className={done ? "done" : i === next ? "cur" : ""}>{done ? "✓" : faNum(i + 1)}</Shamseh>
            <span><Fa size={1.2}>{ws.map((w) => w.fa).join("، ")}</Fa><small>{ws.map((w) => w.ru.split(",")[0]).join(", ")}</small></span></button></li>; })}
      </ol>
      {show < n && <button className="btn ghost wide" onClick={() => setShow(show + 60)}>Показать ещё уроки ({n - show})</button>}
    </div>
  );
}
export function Lesson({ d, idx, go }) {
  const st = useStore(); const words = lessonWords(d.lemmas, idx);
  const [step, setStep] = useState(0); const [res, setRes] = useState(null);
  const [before] = useState(() => coverage(d.lemmas, d.totalWords, st.known));
  const qs = useMemo(() => buildQuiz(words.map((w) => w.id), d, { fresh: true }), [idx]);
  if (res) { const after = coverage(d.lemmas, d.totalWords);
    return <div className="page result"><Shamseh size={120} className="cur">{res.right}/{res.total}</Shamseh><h1>Урок {idx + 1} пройден</h1>
      <p>Теперь вам знакомы <b>{(after * 100).toFixed(1)}%</b> слов этих стихов <span className="muted">(+{((after - before) * 100).toFixed(1)}%)</span></p>
      <div className="row"><button className="btn" onClick={() => go(`lesson/${idx + 1}`)}>Урок {idx + 2}</button><button className="btn ghost" onClick={() => go("words")}>К списку</button></div></div>; }
  if (step >= words.length) return <Quiz questions={qs} d={d} onExit={() => go("words")} onDone={(r) => { learn(words.map((w) => w.id)); finishLesson(idx, 10 + r.right * 2); setRes(r); }} />;
  const w = words[step]; const exs = examplesFor(w, d).slice(0, 2);
  return (
    <div className="page lesson">
      <TopBar progress={step / (words.length + 1)} onExit={() => go("words")} />
      <div className="card" key={step}>
        <p className="ask">Новое слово · {step + 1} из {words.length}</p>
        <div className="qword"><Fa size={3}>{w.fa}</Fa><PlayBtn url={wordAudio(w.id)} big /></div>
        {w.tr && <p className="tr center">{w.tr}</p>}
        <h2 className="gloss center">{w.ru}</h2>
        <p className="muted center small">{w.pos && w.pos + " · "}встречается {w.count} раз{w.forms.length ? <> · формы: <Fa>{w.forms.join("، ")}</Fa></> : null}</p>
        {exs.map((e) => <div className="ex" key={e.k}><Unit u={e.u} hit={e.hit} audio={false} small /><small className="ref">{refLabel(d, e.k)}</small></div>)}
      </div>
      <div className="sticky"><button className="btn wide" onClick={() => setStep(step + 1)}>Дальше</button></div>
    </div>
  );
}
export function Review({ d, go }) {
  const [ids] = useState(() => shuffle(dueIds()).slice(0, 12)); const [done, setDone] = useState(null);
  const qs = useMemo(() => ids.length ? buildQuiz(ids, d) : [], [ids]);
  if (!ids.length) return <div className="page center"><p className="muted">Сейчас повторять нечего — загляните позже.</p><button className="btn" onClick={() => go("words")}>К словам</button></div>;
  if (done) return <div className="page result"><Shamseh size={120} className="cur">{done.right}/{done.total}</Shamseh><h1>Повторение готово</h1><button className="btn" onClick={() => go("words")}>К словам</button></div>;
  return <Quiz questions={qs} d={d} onExit={() => go("words")} onDone={(r) => { addXp(r.right * 2); setDone(r); }} />;
}
// Drills on whole lines: finish the beyt (choose the second hemistich) or put a hemistich's words in order.
export function Drill({ d, mode, go }) {
  const pool = useMemo(() => { const out = []; d.poems.forEach((p) => p.units.forEach((u) => { if (u.k === "b" && !u.ar && u.l.length === 2 && u.l[0].length >= 3 && u.l[1].length >= 3 && u.l[1].length <= 9) out.push({ n: p.n, u }); })); return out; }, []);
  const [items] = useState(() => pick(pool, 8)); const [i, setI] = useState(0); const [ok, setOk] = useState(0); const [fin, setFin] = useState(false);
  if (fin) return <div className="page result"><Shamseh size={120} className="cur">{ok}/{items.length}</Shamseh><h1>{mode === "mesra" ? "Бейты закончены" : "Строки собраны"}</h1>
    <div className="row"><button className="btn" onClick={() => { go("words"); setTimeout(() => go(`drill/${mode}`), 0); }}>Ещё раз</button><button className="btn ghost" onClick={() => go("words")}>К словам</button></div></div>;
  const it = items[i]; const nextQ = (good) => { if (good) setOk((x) => x + 1); if (i + 1 >= items.length) { addXp(ok * 3 + (good ? 3 : 0), { drills: 1 }); setFin(true); } else setI(i + 1); };
  return (
    <div className="page drillpage">
      <TopBar progress={i / items.length} onExit={() => go("words")} />
      {mode === "mesra" ? <Mesra key={i} it={it} pool={pool} d={d} onNext={nextQ} /> : <Order key={i} it={it} d={d} onNext={nextQ} />}
    </div>
  );
}
function Mesra({ it, pool, d, onNext }) {
  const [opts] = useState(() => shuffle([it.u.l[1], ...pick(pool.filter((x) => x.u !== it.u), 2).map((x) => x.u.l[1])]));
  const [p, setP] = useState(null); const right = (o) => o === it.u.l[1];
  return (<>
    <p className="ask">Какой мисра заканчивает этот бейт?</p>
    <div className="qctx"><Fa size={1.6}>{lineText(it.u.l[0])}</Fa><small className="ref">{refLabel(d, `${it.n}:${it.u.a}`)}</small></div>
    <div className="opts">{opts.map((o, k) => <button key={k} className={"opt fa-line" + (p === null ? "" : right(o) ? " good" : p === k ? " bad" : " dim")} onClick={() => p === null && setP(k)}><Fa size={1.3}>{lineText(o)}</Fa></button>)}</div>
    {p !== null && <div className="after"><Unit u={it.u} n={it.n} small /><button className="btn wide" onClick={() => onNext(right(opts[p]))}>Дальше</button></div>}
  </>);
}
function Order({ it, d, onNext }) {
  const line = it.u.l[1].map((t) => t[0]);
  const [bank, setBank] = useState(() => { let s; do s = shuffle(line.map((w, k) => ({ w, k }))); while (line.length > 1 && s.every((x, j) => x.w === line[j])); return s; });
  const [got, setGot] = useState([]); const [bad, setBad] = useState(null); const [miss, setMiss] = useState(0);
  const done = got.length === line.length;
  const take = (x) => { if (x.w === line[got.length]) { setGot([...got, x]); setBank(bank.filter((y) => y !== x)); } else { setMiss(miss + 1); setBad(x.k); setTimeout(() => setBad(null), 450); } };
  return (<>
    <p className="ask">Соберите второй мисра по порядку</p>
    <div className="qctx"><Fa size={1.45}>{lineText(it.u.l[0])}</Fa><p className="ru small">{it.u.ru}</p></div>
    <div className="built"><Fa size={1.45}>{got.map((x) => x.w).join(" ") || "…"}</Fa></div>
    <div className="bank" dir="rtl">{bank.map((x) => <button key={x.k} className={"tok" + (bad === x.k ? " bad" : "")} onClick={() => take(x)}><Fa size={1.25}>{x.w}</Fa></button>)}</div>
    {done && <div className="after"><Unit u={it.u} n={it.n} small /><button className="btn wide" onClick={() => onNext(miss === 0)}>Дальше</button></div>}
  </>);
}
