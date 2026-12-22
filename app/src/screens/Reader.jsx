import { useEffect, useState } from "react";
import Fa from "../components/Fa";
import Unit from "../components/Unit";
import WordSheet from "../components/WordSheet";
import { Rule } from "../components/Ornament";
import { markRead, setLastRead, setSetting, useStore } from "../store";
export default function Reader({ d, n, a, go }) {
  const st = useStore(); const m = d.meta[n]; const p = d.poems[n - 1];
  const [tok, setTok] = useState(null);
  useEffect(() => { if (a > 1) { const el = document.getElementById("u" + a); el && el.scrollIntoView({ block: "center" }); el && el.classList.add("flash"); } else window.scrollTo(0, 0); }, [n, a]);
  useEffect(() => { setLastRead(n, a || 1); }, [n, a]);
  useEffect(() => { // remember where the reader is, roughly
    const f = () => { const us = [...document.querySelectorAll(".reader .unit")]; const top = us.find((e) => e.getBoundingClientRect().bottom > 80); if (top) setLastRead(n, +top.id.slice(1)); };
    addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f);
  }, [n]);
  const sibs = m.book.poems; const idx = sibs.findIndex((x) => x.n === n);
  return (
    <div className="page reader">
      <div className="reader-bar">
        <button className="back" onClick={() => go(`book/${m.book.id}`)}>← {m.book.ru}</button>
        <div className="seg sm">
          <button aria-pressed={st.settings.showRu} onClick={() => setSetting("showRu", !st.settings.showRu)}>Перевод</button>
          <button aria-pressed={st.settings.layout === "stack"} onClick={() => setSetting("layout", st.settings.layout === "stack" ? "pair" : "stack")}>Столбиком</button>
        </div>
      </div>
      <header className="poem-head"><p className="muted">{m.book.poet}</p><h1>{m.ru}</h1><Fa nast size={1.3}>{m.fa}</Fa></header>
      <div className="folio">
        {p.units.map((u) => <Unit key={u.a} u={u} n={n} idAttr={"u" + u.a} onWord={(t, pos) => setTok(t)} />)}
      </div>
      <p className="src muted small">Текст: <a href={m.url} target="_blank" rel="noreferrer">ganjoor.net</a>. Перевод подстрочный — чтобы видеть, что значит каждое слово.</p>
      <Rule />
      <div className="row between">
        {idx > 0 ? <button className="btn ghost" onClick={() => go(`read/${sibs[idx - 1].n}`)}>← {sibs[idx - 1].ru}</button> : <span />}
        {!st.read[n] ? <button className="btn" onClick={() => { markRead(n); if (idx < sibs.length - 1) go(`read/${sibs[idx + 1].n}`); }}>Прочитано{idx < sibs.length - 1 ? " · дальше" : ""}</button>
          : idx < sibs.length - 1 ? <button className="btn ghost" onClick={() => go(`read/${sibs[idx + 1].n}`)}>{sibs[idx + 1].ru} →</button> : <span />}
      </div>
      <WordSheet tok={tok} d={d} onClose={() => setTok(null)} />
    </div>
  );
}
