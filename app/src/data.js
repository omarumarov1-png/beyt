// Static data built by ~/fa-src/build_app.py from Ganjoor texts.
// Token: [surface, lemmaId (0 = not analysed), grammar]. Unit: {a, k: b|r|p (beyt / rubai / prose), l: lines of tokens, ru, ar?}
const BASE = import.meta.env.BASE_URL;
const cache = {};
const get = (p) => (cache[p] ||= fetch(BASE + p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); }));
export const DATA_VERSION = 1;
export const loadAll = () => Promise.all([get("data/lemmas.json"), get("data/books.json"), get("data/text.json")]);
export const WORDS_PER_LESSON = 5;
export const lessonCount = (lemmas) => Math.ceil(lemmas.length / WORDS_PER_LESSON);
export const lessonWords = (lemmas, i) => lemmas.slice(i * WORDS_PER_LESSON, (i + 1) * WORDS_PER_LESSON);
export const HAS_WORD_AUDIO = true, HAS_BEYT_AUDIO = true;
export const wordAudio = (id) => (HAS_WORD_AUDIO && id > 0 ? `${BASE}audio/w/${String(id).padStart(4, "0")}.mp3` : null);
export const unitAudio = (n, a) => (HAS_BEYT_AUDIO ? `${BASE}audio/b/${n}-${a}.mp3` : null);
const FA = "۰۱۲۳۴۵۶۷۸۹";
export const faNum = (n) => String(n).replace(/\d/g, (d) => FA[d]);
export const lineText = (line) => line.map((t) => t[0]).join(" ");
// index helpers built once
export function index(L, B, T) {
  const byId = Object.fromEntries(L.lemmas.map((l) => [l.id, l]));
  const poems = T.poems; const meta = {};
  B.books.forEach((b) => b.poems.forEach((p) => { meta[p.n] = { ...p, book: b }; }));
  const unit = (k) => { const [n, a] = k.split(":").map(Number); return poems[n - 1] && poems[n - 1].units[a - 1]; };
  return { lemmas: L.lemmas, totalWords: L.totalWords, byId, books: B.books, poems, meta, unit };
}
export const refLabel = (d, k) => { const [n, a] = k.split(":").map(Number); const m = d.meta[n]; return `${m.book.poet}, ${m.book.ru.toLowerCase().startsWith("газели") || m.book.kind === "quatrain" ? m.ru.toLowerCase() : m.book.ru}${m.book.kind === "quatrain" || m.book.id === "rudaki" || m.book.id === "attar" ? "" : ", бейт " + a}`; };
