import Fa from "./Fa";
import PlayBtn from "./PlayBtn";
import { wordAudio } from "../data";
import { learn, useStore } from "../store";
export default function WordSheet({ tok, d, onClose }) {
  const st = useStore(); if (!tok) return null;
  const l = d.byId[tok[1]]; if (!l) return null;
  const known = !!st.known[l.id];
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={l.ru}>
        <div className="sheet-grip" />
        <div className="sheet-head">
          <div><Fa size={2.3}>{l.fa}</Fa>{l.tr && <span className="tr">{l.tr}</span>}</div>
          <PlayBtn url={wordAudio(l.id)} big />
        </div>
        <p className="gloss">{l.ru}</p>
        <p className="meta">{[l.pos, tok[2]].filter(Boolean).join(" · ")}{tok[0].replace(/[!؟?،؛«»:.]/g, "") !== l.fa && <> · в тексте <Fa>{tok[0]}</Fa></>}</p>
        <p className="meta">Встречается {l.count} раз · слово №{l.id} по частоте</p>
        <div className="sheet-actions">
          {known ? <span className="known">Это слово уже в повторении</span> : <button className="btn" onClick={() => { learn([l.id]); }}>Учить это слово</button>}
          <button className="btn ghost" onClick={onClose}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}
