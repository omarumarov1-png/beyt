import { useState } from "react";
import Fa from "../components/Fa";
import { exportProgress, importProgress, resetAll, setSetting, useStore } from "../store";
export default function Settings() {
  const s = useStore().settings; const [sure, setSure] = useState(false);
  const seg = (k, opts, cur) => <div className="seg">{opts.map(([v, l]) => <button key={String(v)} aria-pressed={cur === v} onClick={() => setSetting(k, v)}>{l}</button>)}</div>;
  return (
    <div className="page settings">
      <h1 className="title">Настройки</h1>
      <div className="set"><span>Тема</span>{seg("theme", [["light", "Светлая"], ["dark", "Ночная"], ["auto", "Как в системе"]], s.theme)}</div>
      <div className="set"><span>Звук<small>Озвучка слов и бейтов</small></span>{seg("muted", [[false, "Вкл."], [true, "Выкл."]], !!s.muted)}</div>
      <div className="set"><span>Произношение латиницей</span>{seg("translit", [[true, "Под словами"], [false, "Скрыть"]], s.translit)}</div>
      <div className="set"><span>Бейт</span>{seg("layout", [["pair", "Два мисра в ряд"], ["stack", "Столбиком"]], s.layout)}</div>
      <div className="set col"><span>Размер текста</span><input type="range" min="0.8" max="1.6" step="0.1" value={s.size} onChange={(e) => setSetting("size", +e.target.value)} />
        <Fa size={1.6 * s.size}>بشنو این نی چون شکایت می‌کند</Fa></div>
      <Transfer />
      <div className="set col"><span>О приложении</span><p className="muted small">Тексты — по изданиям на ganjoor.net. Подстрочный перевод, словарь и грамматические пометы сделаны для этого приложения; словарь опирается на Викисловарь. Произношение — синтезированный голос, в современном иранском чтении.</p></div>
      <button className={"btn " + (sure ? "danger" : "ghost")} onClick={() => { if (sure) { resetAll(); setSure(false); } else setSure(true); }}>{sure ? "Точно стереть весь прогресс?" : "Сбросить прогресс"}</button>
    </div>
  );
}
function Transfer() {
  const [code, setCode] = useState(""); const [msg, setMsg] = useState(""); const [shown, setShown] = useState("");
  const copy = () => { const c = exportProgress(); setShown(c); navigator.clipboard && navigator.clipboard.writeText(c).then(() => setMsg("Код скопирован"), () => setMsg("")); };
  return (<div className="set col"><span>Перенос прогресса</span><p className="muted small">Скопируйте код на одном устройстве и вставьте на другом (на iPhone у Safari и приложения на экране «Домой» отдельная память).</p>
    <button className="btn" onClick={copy}>Скопировать код</button>
    {shown && <textarea className="code" readOnly value={shown} onFocus={(e) => e.target.select()} rows={3} />}
    <textarea className="code" placeholder="Вставьте код сюда" value={code} onChange={(e) => { setCode(e.target.value); setMsg(""); }} rows={3} />
    <button className="btn ghost" disabled={!code.trim()} onClick={() => { const ok = importProgress(code); setMsg(ok ? "Прогресс загружен" : "Код не подошёл"); if (ok) setCode(""); }}>Загрузить</button>
    {msg && <p className="small">{msg}</p>}</div>);
}
