import { useEffect, useState } from "react";
import { index, loadAll } from "./data";
import { useStore } from "./store";
import Fa from "./components/Fa";
import { Band } from "./components/Ornament";
import Divan, { Book } from "./screens/Divan";
import Reader from "./screens/Reader";
import Words, { Drill, Lesson, Review } from "./screens/Words";
import Fal from "./screens/Fal";
import Settings from "./screens/Settings";
const route = () => location.hash.replace(/^#\/?/, "");
const NAV = [["", "Диван", "دیوان"], ["words", "Слова", "واژه"], ["fal", "Фал", "فال"], ["more", "Ещё", "دیگر"]];
export default function App() {
  const st = useStore();
  useEffect(() => { const th = st.settings.theme; if (th === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", th); }, [st.settings.theme]);
  const [r, setR] = useState(route()); const [d, setD] = useState(null); const [err, setErr] = useState(false);
  useEffect(() => { const f = () => { setR(route()); if (!/^read\/\d+\/\d+/.test(route())) window.scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { loadAll().then(([L, B, T]) => setD(index(L, B, T))).catch(() => setErr(true)); }, []);
  const go = (p) => { location.hash = "/" + p; };
  if (err) return <div className="page center"><p>Не удалось загрузить тексты. Проверьте интернет и обновите страницу.</p></div>;
  if (!d) return <div className="page center"><Fa nast size={3} className="loading">بیت</Fa></div>;
  const [a, b, c] = r.split("/");
  const full = ["lesson", "review", "drill"].includes(a);
  let screen;
  if (a === "lesson") screen = <Lesson key={b} d={d} idx={Math.max(0, Math.min(+b || 0, Math.ceil(d.lemmas.length / 5) - 1))} go={go} />;
  else if (a === "review") screen = <Review d={d} go={go} />;
  else if (a === "drill") screen = <Drill key={b + Date.now()} d={d} mode={b === "order" ? "order" : "mesra"} go={go} />;
  else if (a === "read" && d.meta[+b]) screen = <Reader key={b} d={d} n={+b} a={+c || 0} go={go} />;
  else if (a === "book") screen = <Book d={d} id={b} go={go} />;
  else if (a === "words") screen = <Words d={d} go={go} />;
  else if (a === "fal") screen = <Fal d={d} go={go} />;
  else if (a === "more") screen = <Settings />;
  else screen = <Divan d={d} go={go} />;
  const cur = a === "read" || a === "book" ? "" : a || "";
  return (
    <div className={"app" + (full ? " full" : "")}>
      {!full && <header className="masthead"><Band /><button className="mark" onClick={() => go("")}><Fa nast>بیت</Fa><span>Бейт<small>персидская поэзия слово за словом</small></span></button></header>}
      <main>{screen}</main>
      {!full && <nav className="nav">{NAV.map(([id, ru, fa]) => <button key={id} aria-current={cur === id ? "page" : undefined} onClick={() => go(id)}><Fa nast>{fa}</Fa><span>{ru}</span></button>)}</nav>}
    </div>
  );
}
