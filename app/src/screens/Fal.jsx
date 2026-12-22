// Fal-e Hafez: the Persian custom of opening the Divan of Hafez at random after making a wish.
import { useState } from "react";
import Fa from "../components/Fa";
import Unit from "../components/Unit";
import { Band } from "../components/Ornament";
import { addFal, useStore } from "../store";
export default function Fal({ d, go }) {
  const st = useStore(); const hafez = d.books.find((b) => b.id === "hafez");
  const [phase, setPhase] = useState("wish"); const [n, setN] = useState(null);
  const open = () => { setPhase("turning"); const p = hafez.poems[Math.floor(Math.random() * hafez.poems.length)];
    setTimeout(() => { setN(p.n); addFal(p.n); setPhase("open"); window.scrollTo(0, 0); }, 1400); };
  if (phase === "open" && n) { const p = d.poems[n - 1]; const m = d.meta[n];
    return (
      <div className="page fal">
        <p className="eyebrow-fa center"><Fa nast size={1.4}>فالِ حافظ</Fa><span>ваш фал — {m.ru.toLowerCase()}</span></p>
        <div className="folio fal-folio">{p.units.slice(0, 3).map((u) => <Unit key={u.a} u={u} n={n} />)}</div>
        <p className="muted small center">По обычаю, смысл фала ищут в первых бейтах. Последний бейт газели, с именем Хафиза, — его подпись.</p>
        <div className="row center"><button className="btn" onClick={() => go(`read/${n}`)}>Прочитать газель целиком</button><button className="btn ghost" onClick={() => { setPhase("wish"); setN(null); }}>Новое желание</button></div>
      </div>);
  }
  return (
    <div className="page fal">
      <div className={"divan-book" + (phase === "turning" ? " turning" : "")} aria-hidden="true">
        <Band className="cover" /><div className="pages"><i /><i /><i /></div><Fa nast className="cover-title">دیوانِ حافظ</Fa>
      </div>
      <h1 className="title center">Фал-е Хафез</h1>
      <p className="center fal-text">В Иране, загадав желание, открывают Диван Хафиза наугад — и читают газель как ответ. Так делают в Ялду, на Новруз и просто когда нужен совет.</p>
      <p className="center muted small">Хафиза называют «Лисан аль-гайб» — «язык незримого». Задумайте желание, не произнося его.</p>
      <div className="row center"><button className="btn big" disabled={phase === "turning"} onClick={open}>{phase === "turning" ? "Листаем Диван…" : "Открыть Диван"}</button></div>
      {st.fal.length > 0 && <><h2 className="sec">Ваши прошлые фалы</h2><ul className="fal-list">{st.fal.slice(0, 6).map((f, i) => <li key={i}><button className="link" onClick={() => go(`read/${f.n}`)}>{d.meta[f.n].ru} · <Fa>{d.meta[f.n].first}</Fa></button></li>)}</ul></>}
    </div>
  );
}
