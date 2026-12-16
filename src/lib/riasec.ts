// Level 1 RIASEC quiz: the 30 original TANGLAW 2.0 statements, scoring and
// on-device storage. Pure and browser-safe: storage helpers only touch
// localStorage when called from effects or event handlers.

export type RiasecType = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export type QuizLang = 'en' | 'fil';
export type Rating = 1 | 2 | 3 | 4 | 5;
export type Answers = Partial<Record<number, Rating>>;
export type Scores = Record<RiasecType, number>;

export const RIASEC_ORDER: RiasecType[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export interface QuizItem {
  /** Original item number (1–30) from the TANGLAW 2.0 catalog. */
  id: number;
  type: RiasecType;
  en: string;
  /** Drafted Filipino wording, pending review. */
  fil: string;
}

// Original mapping: R 1–5, I 6–10, A 11–15, S 16–20, E 21–25, C 26–30.
export const QUIZ_ITEMS: QuizItem[] = [
  { id: 1, type: 'R', en: 'I enjoy repairing or building things with my hands', fil: 'Gusto kong mag-ayos o gumawa ng mga bagay gamit ang aking mga kamay' },
  { id: 2, type: 'R', en: 'I like taking machinery apart to see how it works', fil: 'Gusto kong kalasin ang makina para makita kung paano ito gumagana' },
  { id: 3, type: 'R', en: 'I prefer working outdoors or in a workshop', fil: 'Mas gusto kong magtrabaho sa labas o sa isang workshop' },
  { id: 4, type: 'R', en: 'I am good at measuring and cutting accurately', fil: 'Magaling ako sa tumpak na pagsukat at paggupit' },
  { id: 5, type: 'R', en: 'I like following a practical procedure', fil: 'Gusto kong sumunod sa praktikal na mga hakbang' },
  { id: 6, type: 'I', en: 'I enjoy investigating why something failed', fil: 'Gusto kong alamin kung bakit pumalya ang isang bagay' },
  { id: 7, type: 'I', en: 'I like analysing data to find a pattern', fil: 'Gusto kong suriin ang datos para makahanap ng pattern' },
  { id: 8, type: 'I', en: 'I read technical material to understand a system', fil: 'Nagbabasa ako ng teknikal na materyal para maintindihan ang isang sistema' },
  { id: 9, type: 'I', en: 'I am curious about how things work in principle', fil: 'Interesado ako kung paano gumagana ang mga bagay sa prinsipyo' },
  { id: 10, type: 'I', en: 'I enjoy solving a difficult analytical problem', fil: 'Gusto kong lutasin ang mahirap na problemang kailangang pag-isipang mabuti' },
  { id: 11, type: 'A', en: 'I like designing or drawing new things', fil: 'Gusto kong magdisenyo o gumuhit ng mga bagong bagay' },
  { id: 12, type: 'A', en: 'I enjoy writing or telling a story', fil: 'Gusto kong sumulat o magkuwento' },
  { id: 13, type: 'A', en: 'I notice colour, layout and style', fil: 'Napapansin ko ang kulay, ayos at estilo' },
  { id: 14, type: 'A', en: 'I prefer making something original over copying a standard', fil: 'Mas gusto kong gumawa ng sariling likha kaysa gayahin ang karaniwan' },
  { id: 15, type: 'A', en: 'I enjoy music, crafts or visual arts', fil: 'Gusto ko ang musika, crafts o sining biswal' },
  { id: 16, type: 'S', en: 'I like helping someone learn something', fil: 'Gusto kong tulungan ang iba na matuto' },
  { id: 17, type: 'S', en: "I am comfortable listening to a person's problem", fil: 'Panatag akong makinig sa problema ng ibang tao' },
  { id: 18, type: 'S', en: 'I enjoy working in a team and supporting others', fil: 'Gusto kong magtrabaho kasama ang grupo at sumuporta sa iba' },
  { id: 19, type: 'S', en: 'I notice when someone is left out', fil: 'Napapansin ko kapag may naiiwan o hindi kasali' },
  { id: 20, type: 'S', en: 'I would rather support than compete', fil: 'Mas gusto kong sumuporta kaysa makipagkumpitensya' },
  { id: 21, type: 'E', en: 'I like persuading people to a decision', fil: 'Gusto kong hikayatin ang mga tao na magdesisyon' },
  { id: 22, type: 'E', en: 'I enjoy leading a group project', fil: 'Gusto kong mamuno sa isang group project' },
  { id: 23, type: 'E', en: 'I am comfortable asking for the sale', fil: 'Panatag akong mag-alok at kumbinsihin ang tao na bumili' },
  { id: 24, type: 'E', en: 'I like setting a target and hitting it', fil: 'Gusto kong magtakda ng target at abutin ito' },
  { id: 25, type: 'E', en: 'I enjoy starting something of my own', fil: 'Gusto kong magsimula ng sarili kong proyekto o negosyo' },
  { id: 26, type: 'C', en: 'I like keeping records accurate and up to date', fil: 'Gusto kong panatilihing tama at updated ang mga record' },
  { id: 27, type: 'C', en: 'I enjoy checking work against a checklist', fil: 'Gusto kong suriin ang gawa gamit ang checklist' },
  { id: 28, type: 'C', en: 'I prefer a predictable routine', fil: 'Mas gusto ko ang routine na alam ko na ang mangyayari' },
  { id: 29, type: 'C', en: 'I am careful with forms, dates and figures', fil: 'Maingat ako sa mga form, petsa at numero' },
  { id: 30, type: 'C', en: 'I like organising information so others can find it', fil: 'Gusto kong ayusin ang impormasyon para madali itong mahanap ng iba' },
];

/**
 * Display order: cycles R, I, A, S, E, C so two statements of the same type
 * never appear back to back (fixes the grouped-blocks issue in the audit).
 */
export function interleavedItems(items: QuizItem[] = QUIZ_ITEMS): QuizItem[] {
  const byType = RIASEC_ORDER.map((t) => items.filter((q) => q.type === t));
  const longest = Math.max(...byType.map((g) => g.length));
  const out: QuizItem[] = [];
  for (let round = 0; round < longest; round++) {
    for (const group of byType) {
      const item = group[round];
      if (item) out.push(item);
    }
  }
  return out;
}

export const QUIZ_SEQUENCE = interleavedItems();
export const QUIZ_LENGTH = QUIZ_SEQUENCE.length;
export const ITEMS_PER_TYPE = 5;

/**
 * Each type: 5 statements rated 1–5, so a raw total of 5–25.
 * Score = (total − 5) ÷ 20 × 100, rounded. Unanswered items count as 3 (unsure).
 */
export function scoreAnswers(answers: Answers, items: QuizItem[] = QUIZ_ITEMS): Scores {
  const scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 } as Scores;
  for (const type of RIASEC_ORDER) {
    const group = items.filter((q) => q.type === type);
    if (group.length === 0) continue;
    const total = group.reduce((sum, q) => sum + (answers[q.id] ?? 3), 0);
    const min = group.length;
    const max = group.length * 5;
    scores[type] = Math.round(((total - min) / (max - min)) * 100);
  }
  return scores;
}

/** Types from highest to lowest score; ties keep the R-I-A-S-E-C order. */
export function rankTypes(scores: Scores): RiasecType[] {
  return [...RIASEC_ORDER].sort((a, b) => scores[b] - scores[a] || RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b));
}

/** Three-letter Holland code from the top three types, e.g. "RIC". */
export function hollandCode(scores: Scores): string {
  return rankTypes(scores).slice(0, 3).join('');
}

/** True when all six scores sit within 15 points, so the code is not a clear signal. */
export function isFlatProfile(scores: Scores): boolean {
  const values = RIASEC_ORDER.map((t) => scores[t]);
  return Math.max(...values) - Math.min(...values) <= 15;
}

export function answeredCount(answers: Answers): number {
  return QUIZ_ITEMS.filter((q) => answers[q.id] !== undefined).length;
}

export function isRating(v: unknown): v is Rating {
  return v === 1 || v === 2 || v === 3 || v === 4 || v === 5;
}

// ---------- On-device storage ----------

export const STORAGE_KEYS = {
  progress: 'tanglaw.quiz.v1.progress',
  result: 'tanglaw.quiz.v1.result',
  lang: 'tanglaw.lang',
} as const;

export interface QuizProgress {
  answers: Answers;
  index: number;
}

export interface QuizResult {
  answers: Answers;
  scores: Scores;
  code: string;
  completedAt: string;
}

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the quiz still works for this visit.
  }
}

function cleanAnswers(raw: unknown): Answers {
  const answers: Answers = {};
  if (!raw || typeof raw !== 'object') return answers;
  for (const q of QUIZ_ITEMS) {
    const v = (raw as Record<string, unknown>)[String(q.id)];
    if (isRating(v)) answers[q.id] = v;
  }
  return answers;
}

export function loadProgress(): QuizProgress | null {
  const raw = readJson(STORAGE_KEYS.progress);
  if (!raw || typeof raw !== 'object') return null;
  const answers = cleanAnswers((raw as Record<string, unknown>)['answers']);
  const idx = (raw as Record<string, unknown>)['index'];
  const index = typeof idx === 'number' ? Math.min(Math.max(0, Math.floor(idx)), QUIZ_LENGTH - 1) : 0;
  if (answeredCount(answers) === 0) return null;
  return { answers, index };
}

export function saveProgress(progress: QuizProgress) {
  writeJson(STORAGE_KEYS.progress, progress);
}

export function loadResult(): QuizResult | null {
  const raw = readJson(STORAGE_KEYS.result);
  if (!raw || typeof raw !== 'object') return null;
  const answers = cleanAnswers((raw as Record<string, unknown>)['answers']);
  if (answeredCount(answers) < QUIZ_LENGTH) return null;
  const scores = scoreAnswers(answers);
  const at = (raw as Record<string, unknown>)['completedAt'];
  return { answers, scores, code: hollandCode(scores), completedAt: typeof at === 'string' ? at : '' };
}

export function completeQuiz(answers: Answers): QuizResult {
  const scores = scoreAnswers(answers);
  const result: QuizResult = { answers, scores, code: hollandCode(scores), completedAt: new Date().toISOString() };
  writeJson(STORAGE_KEYS.result, result);
  try { window.localStorage.removeItem(STORAGE_KEYS.progress); } catch { /* ignore */ }
  return result;
}

/** Retake: clears every saved quiz key so old scores never leak into a new attempt. */
export function clearQuiz() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.progress);
    window.localStorage.removeItem(STORAGE_KEYS.result);
  } catch {
    // ignore
  }
}

export function loadLang(): QuizLang | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEYS.lang);
    return v === 'en' || v === 'fil' ? v : null;
  } catch {
    return null;
  }
}

export function saveLang(lang: QuizLang) {
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  try { window.localStorage.setItem(STORAGE_KEYS.lang, lang); } catch { /* ignore */ }
}
