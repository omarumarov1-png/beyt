import Fa from "../components/Fa";
import Unit from "../components/Unit";
import { Rule, Shamseh } from "../components/Ornament";
import { faNum, lessonCount, refLabel } from "../data";
import { coverage, dueIds, streak, useStore } from "../store";
const POETS = [
  { id: "hafez", fa: "حافظ", ru: "Хафиз", years: "1315–1390, Шираз", books: ["hafez"] },
  { id: "rumi", fa: "مولانا", ru: "Руми", years: "1207–1273, Конья", books: ["rumi-masnavi", "rumi-shams"] },
  { id: "saadi", fa: "سعدی", ru: "Саади", years: "ок. 1210–1291, Шираз", books: ["saadi-golestan", "saadi-bustan", "saadi-ghazal"] },
  { id: "khayyam", fa: "خیام", ru: "Хайям", years: "1048–1131, Нишапур", books: ["khayyam"] },
  { id: "ferdowsi", fa: "فردوسی", ru: "Фирдоуси", years: "940–1020, Тус", books: ["ferdowsi"] },
  { id: "attar", fa: "عطار", ru: "Аттар", years: "ок. 1145–1221, Нишапур", books: ["attar"] },
  { id: "rudaki", fa: "رودکی", ru: "Рудаки", years: "858–941, Бухара", books: ["rudaki"] },
];
export { POETS };
export default function Divan({ d, go }) {
  const st = useStore(); const cov = coverage(d.lemmas, d.totalWords, st.known);
  const n = lessonCount(d.lemmas); const next = [...Array(n).keys()].find((i) => !st.lessonsDone[i]) ?? n - 1; const due = dueIds().length;
  // beyt of the day: a short couplet, the same for everyone on a date
  const pool = []; d.poems.forEach((p) => p.units.forEach((u) => { if (u.k === "b" && !u.ar && u.l.flat().length <= 14) pool.push(`${p.n}:${u.a}`); }));
  const day = Math.floor(Date.now() / 86400000); const k = pool[(day * 7919) % pool.length]; const [kn] = k.split(":").map(Number);
  const tiles = 24; const lit = Math.round(cov * tiles);
  const bookById = Object.fromEntries(d.books.map((b) => [b.id, b]));
  const last = st.lastRead && d.meta[st.lastRead.n];
  return (
    <div className="page divan">
      <section className="manuscript">
        <p className="eyebrow-fa"><Fa nast size={1.25}>بیتِ امروز</Fa><span>бейт дня</span></p>
        <Unit u={d.unit(k)} n={kn} />
        <button className="link" onClick={() => go(`read/${k.replace(":", "/")}`)}>{refLabel(d, k)} — читать целиком</button>
      </section>
      <section className="progress">
        <div className="tiles" role="img" aria-label={`Понятно ${(cov * 100).toFixed(1)}% слов`}>{[...Array(tiles).keys()].map((i) => <i key={i} className={i < lit ? "on" : ""} />)}</div>
        <p><b>{(cov * 100).toFixed(1)}%</b> слов этих стихов вам уже знакомы <span className="muted">· {Object.keys(st.known).length} слов · {streak(st.days)} дн. подряд</span></p>
        <div className="row">
          <button className="btn" onClick={() => go(`lesson/${next}`)}>{st.lessonsDone[0] ? "Продолжить" : "Начать"}: урок {next + 1}</button>
          {due > 0 && <button className="btn ghost" onClick={() => go("review")}>Повторить {due}</button>}
        </div>
      </section>
      {last && <button className="resume" onClick={() => go(`read/${st.lastRead.n}/${st.lastRead.a}`)}><small>Вы остановились</small><span>{last.book.poet} · {last.ru}</span><Fa>{last.first}</Fa></button>}
      <Rule />
      <h2 className="sec">Поэты</h2>
      <div className="poets">
        {POETS.map((p) => (
          <article key={p.id} className="poet">
            <Fa nast className="poet-fa">{p.fa}</Fa>
            <div className="poet-body">
              <h3>{p.ru}</h3><p className="muted small">{p.years}</p>
              <div className="chips">{p.books.map((id) => { const b = bookById[id]; const r = b.poems.filter((x) => st.read[x.n]).length;
                return <button key={id} className="chip" onClick={() => go(`book/${id}`)}>{b.ru}<small>{r ? `${r}/` : ""}{b.poems.length}</small></button>; })}</div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
export function Book({ d, id, go }) {
  const st = useStore(); const b = d.books.find((x) => x.id === id); if (!b) return null;
  return (
    <div className="page book">
      <button className="back" onClick={() => go("")}>← Диван</button>
      <header className="book-head"><Fa nast size={2}>{b.fa}</Fa><h1>{b.poet}: {b.ru}</h1><p className="muted">{b.poems.length} {b.kind === "quatrain" ? "четверостиший" : "текстов"} · каждое слово с переводом</p></header>
      <ol className="toc">
        {b.poems.map((p) => (
          <li key={p.n}><button onClick={() => go(`read/${p.n}`)}>
            <Shamseh size={38} className={st.read[p.n] ? "done" : ""}>{st.read[p.n] ? "✓" : faNum(p.n - b.poems[0].n + 1)}</Shamseh>
            <span className="toc-t"><b>{p.ru}</b><Fa>{p.first}</Fa></span>
          </button></li>
        ))}
      </ol>
    </div>
  );
}
