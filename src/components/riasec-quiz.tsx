import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import awiFace1 from '@/assets/faces/awi-face-1-strongly-disagree.png';
import awiFace2 from '@/assets/faces/awi-face-2-disagree.png';
import awiFace3 from '@/assets/faces/awi-face-3-not-sure.png';
import awiFace4 from '@/assets/faces/awi-face-4-agree.png';
import awiFace5 from '@/assets/faces/awi-face-5-strongly-agree.png';
import icTools from '@/assets/icon-tools.png';
import icMagnifier from '@/assets/icon-magnifier.png';
import icBrush from '@/assets/icon-brush.png';
import icHands from '@/assets/icon-hands.png';
import icSariSari from '@/assets/icon-sarisari.png';
import icClipboard from '@/assets/icon-clipboard.png';
import icParol from '@/assets/icon-parol.png';
import icSun from '@/assets/icon-sun.png';
import icKubo from '@/assets/icon-kubo.png';
import icJeep from '@/assets/icon-jeepney.png';
import {
  QUIZ_LENGTH, QUIZ_SEQUENCE, RIASEC_ORDER, answeredCount, clearQuiz, completeQuiz, isFlatProfile,
  loadLang, loadProgress, loadResult, rankTypes, saveLang, saveProgress,
  type Answers, type QuizLang, type QuizResult, type Rating, type RiasecType,
} from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';
import { Matanglawin } from '@/components/matanglawin';

type Phase = 'loading' | 'intro' | 'question' | 'checkpoint' | 'results';

const CHECKPOINTS = [10, 20];
const QUIZ_XP = 100;
const AWI_RATING_FACES = [awiFace1, awiFace2, awiFace3, awiFace4, awiFace5] as const;

export const TYPE_ICONS: Record<RiasecType, string> = {
  R: icTools, I: icMagnifier, A: icBrush, S: icHands, E: icSariSari, C: icClipboard,
};

export const TYPE_TEXT: Record<QuizLang, Record<RiasecType, { name: string; nick: string; desc: string; work: string }>> = {
  en: {
    R: { name: 'Realistic', nick: 'The Builder', desc: 'You like hands-on work with tools, machines, materials or the outdoors, where you can see what you made.', work: 'Electronics, construction, automotive, agri-fishery' },
    I: { name: 'Investigative', nick: 'The Thinker', desc: 'You like figuring out how and why things work, using data, research and careful reasoning.', work: 'Science, IT, health sciences, engineering' },
    A: { name: 'Artistic', nick: 'The Creator', desc: 'You like making original things: designs, stories, music, visuals and new ideas.', work: 'Design, media, writing, performing arts' },
    S: { name: 'Social', nick: 'The Helper', desc: 'You like teaching, caring for and supporting people, and working well in a team.', work: 'Education, health care, community and guidance work' },
    E: { name: 'Enterprising', nick: 'The Leader', desc: 'You like leading, persuading and starting things, and you enjoy goals and results.', work: 'Business, sales, management, entrepreneurship' },
    C: { name: 'Conventional', nick: 'The Organizer', desc: 'You like order and accuracy: records, numbers, checklists and clear steps.', work: 'Accounting, office administration, logistics, data work' },
  },
  fil: {
    R: { name: 'Realistic', nick: 'Ang Tagabuo', desc: 'Gusto mo ang hands-on na trabaho gamit ang tools, makina, materyales o sa labas, kung saan nakikita mo ang ginawa mo.', work: 'Electronics, konstruksyon, automotive, agri-fishery' },
    I: { name: 'Investigative', nick: 'Ang Palaisip', desc: 'Gusto mong alamin kung paano at bakit gumagana ang mga bagay, gamit ang datos, pananaliksik at maingat na pag-iisip.', work: 'Agham, IT, health sciences, engineering' },
    A: { name: 'Artistic', nick: 'Ang Manlilikha', desc: 'Gusto mong lumikha ng orihinal: disenyo, kuwento, musika, biswal at bagong ideya.', work: 'Disenyo, media, pagsusulat, performing arts' },
    S: { name: 'Social', nick: 'Ang Katuwang', desc: 'Gusto mong magturo, mag-alaga at sumuporta sa tao, at makipagtulungan sa grupo.', work: 'Edukasyon, kalusugan, serbisyo sa komunidad at guidance' },
    E: { name: 'Enterprising', nick: 'Ang Lider', desc: 'Gusto mong mamuno, manghikayat at magsimula ng mga bagay, at gusto mo ang mga layunin at resulta.', work: 'Negosyo, sales, management, entrepreneurship' },
    C: { name: 'Conventional', nick: 'Ang Tagapag-ayos', desc: 'Gusto mo ang kaayusan at katumpakan: records, numero, checklist at malinaw na hakbang.', work: 'Accounting, office administration, logistics, data work' },
  },
};

const T = {
  en: {
    back: 'Quest Map', exit: 'Save and exit', level: 'Level 1 · Know Yourself',
    hello: "Kumusta! Let's find out what kind of work you'd actually enjoy.",
    introTitle: 'Know Yourself',
    how: [
      ['30 short statements, one at a time', icParol],
      ['Tap how much each one sounds like you', icSun],
      ['About 4 minutes. Not a test, so there are no wrong answers', icJeep],
    ] as [string, string][],
    dontThink: "Don't think about money or schooling yet. That comes in Levels 2 to 4.",
    privacy: 'Your answers stay on this device. No name, no account, nothing sent online.',
    start: 'Start quiz', resume: 'Continue', startOver: 'Start over',
    answered: (n: number) => `${n} of ${QUIZ_LENGTH} answered`,
    prompt: 'How much does this sound like you?',
    ratings: ['Strongly disagree', 'Disagree', 'Not sure', 'Agree', 'Strongly agree'],
    part: (p: number) => `Part ${p} of 3`, qOf: (n: number) => `Question ${n} of ${QUIZ_LENGTH}`,
    prev: 'Back', next: 'Next', keyHint: 'Tip: press 1 to 5 on a keyboard.',
    cpTitle: (p: number) => `Part ${p} of 3 done!`,
    cpBody: (n: number) => `${n} down, ${QUIZ_LENGTH - n} to go. Keep picking what you'd really enjoy, not what sounds good.`,
    keepGoing: 'Keep going',
    doneTitle: 'Level 1 complete!', doneSub: 'Here is the kind of work that fits you best.',
    xp: 'Total XP', code: 'Your code', qs: 'Answered',
    top3: 'Your top 3 interests', workLike: 'Work like', all6: 'All six interest scores', top: 'Top 3',
    flatTitle: 'Your scores are very even',
    flatBody: 'That usually means many statements felt "kind of true". Try again and save "Strongly agree" for things you would really enjoy doing every day.',
    nextTitle: 'Level 2 unlocked: Explore Matches',
    nextBody: 'TANGLAW now matches your code to Philippine jobs, grouped by how ready you are after Grade 12.',
    toMap: 'Back to Quest Map', explore: 'Explore my matches', retake: 'Retake quiz', confirmRetake: 'Yes, clear my answers', cancel: 'Cancel',
    retakeWarn: 'This clears your saved answers and results on this device.',
    howCalc: 'How this score is calculated',
    calc: 'Each interest type has 5 of the 30 statements, rated 1 to 5. Score = (total − 5) ÷ 20 × 100, so 0 means "strongly disagree" to all five and 100 means "strongly agree" to all five. Your three highest types make your Holland code; ties keep the R-I-A-S-E-C order. Statements are shown mixed, so the same type never comes twice in a row.',
    announce: (n: number) => `Question ${n} of ${QUIZ_LENGTH}`,
  },
  fil: {
    back: 'Quest Map', exit: 'I-save at lumabas', level: 'Level 1 · Kilalanin ang Sarili',
    hello: 'Kumusta! Alamin natin kung anong klase ng trabaho ang talagang magugustuhan mo.',
    introTitle: 'Kilalanin ang Sarili',
    how: [
      ['30 maiikling pahayag, isa-isa', icParol],
      ['I-tap kung gaano ito katotoo sa iyo', icSun],
      ['Mga 4 na minuto. Hindi ito test, kaya walang maling sagot', icJeep],
    ] as [string, string][],
    dontThink: 'Huwag munang isipin ang sahod o pag-aaral. Nasa Level 2 hanggang 4 iyon.',
    privacy: 'Nasa device mo lang ang mga sagot mo. Walang pangalan, walang account, walang ipinapadala online.',
    start: 'Simulan ang quiz', resume: 'Ituloy', startOver: 'Magsimula ulit',
    answered: (n: number) => `${n} sa ${QUIZ_LENGTH} ang nasagot`,
    prompt: 'Gaano ito katotoo sa iyo?',
    ratings: ['Lubos na hindi sang-ayon', 'Hindi sang-ayon', 'Hindi sigurado', 'Sang-ayon', 'Lubos na sang-ayon'],
    part: (p: number) => `Bahagi ${p} sa 3`, qOf: (n: number) => `Tanong ${n} sa ${QUIZ_LENGTH}`,
    prev: 'Bumalik', next: 'Susunod', keyHint: 'Tip: pindutin ang 1 hanggang 5 sa keyboard.',
    cpTitle: (p: number) => `Tapos na ang Bahagi ${p} sa 3!`,
    cpBody: (n: number) => `${n} na ang tapos, ${QUIZ_LENGTH - n} pa. Piliin ang talagang gusto mo, hindi ang mukhang tama.`,
    keepGoing: 'Tuloy lang',
    doneTitle: 'Tapos na ang Level 1!', doneSub: 'Ito ang klase ng trabahong pinakabagay sa iyo.',
    xp: 'Kabuuang XP', code: 'Code mo', qs: 'Nasagot',
    top3: 'Ang top 3 mong hilig', workLike: 'Trabahong tulad ng', all6: 'Lahat ng anim na score', top: 'Top 3',
    flatTitle: 'Halos pantay ang mga score mo',
    flatBody: 'Karaniwang ibig sabihin nito ay "medyo totoo" ang maraming pahayag. Subukan ulit at gamitin ang "Lubos na sang-ayon" para lang sa mga bagay na talagang gusto mong gawin araw-araw.',
    nextTitle: 'Bukas na ang Level 2: Tuklasin ang Matches',
    nextBody: 'Itinutugma na ng TANGLAW ang code mo sa mga trabaho sa Pilipinas, naka-grupo ayon sa kahandaan mo pagkatapos ng Grade 12.',
    toMap: 'Bumalik sa Quest Map', explore: 'Tingnan ang matches ko', retake: 'Ulitin ang quiz', confirmRetake: 'Oo, burahin ang sagot ko', cancel: 'Kanselahin',
    retakeWarn: 'Buburahin nito ang naka-save mong sagot at resulta sa device na ito.',
    howCalc: 'Paano kinukuwenta ang score',
    calc: 'Bawat uri ng hilig ay may 5 sa 30 pahayag, na may rating na 1 hanggang 5. Score = (kabuuan − 5) ÷ 20 × 100, kaya ang 0 ay "lubos na hindi sang-ayon" sa lahat ng lima at ang 100 ay "lubos na sang-ayon" sa lahat ng lima. Ang tatlong pinakamataas ang bumubuo ng Holland code mo; kapag tabla, sinusunod ang R-I-A-S-E-C. Halo-halo ang pagkakasunod ng mga pahayag para hindi magkasunod ang parehong uri.',
    announce: (n: number) => `Tanong ${n} sa ${QUIZ_LENGTH}`,
  },
};

function Img({ src, alt = '', className = '', eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} draggable={false} width={256} height={256} />;
}

function LangSwitch({ lang, onChange }: { lang: QuizLang; onChange: (l: QuizLang) => void }) {
  return (
    <div className="flex shrink-0 overflow-hidden rounded-xl border-2 border-b-4 border-tg-line text-xs font-black" role="group" aria-label="Language">
      {(['fil', 'en'] as QuizLang[]).map((l) => (
        <button key={l} type="button" onClick={() => onChange(l)} aria-pressed={lang === l}
          className={`min-h-11 min-w-11 px-3 uppercase focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tg-blue ${lang === l ? 'bg-tg-blue text-tg-white' : 'text-tg-muted hover:text-tg-blue'}`}>{l}</button>
      ))}
    </div>
  );
}

function Bubble({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl border-2 border-tg-line bg-tg-card px-4 py-3 ${className}`}>
      <span aria-hidden className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-tg-line bg-tg-card" />
      {children}
    </div>
  );
}

export function RiasecQuiz() {
  const [lang, setLangState] = useState<QuizLang>('fil');
  const [phase, setPhase] = useState<Phase>('loading');
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [revealOnCompletion, setRevealOnCompletion] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [armed, setArmed] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | null>(null);
  const t = T[lang];
  const types = TYPE_TEXT[lang];

  useEffect(() => {
    const l = loadLang();
    if (l) setLangState(l);
    const saved = loadResult();
    if (saved) { setResult(saved); setPhase('results'); return; }
    const progress = loadProgress();
    if (progress) { setAnswers(progress.answers); setIndex(progress.index); setHasProgress(true); }
    setPhase('intro');
  }, []);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  // Move focus to the new heading whenever the screen or question changes.
  useEffect(() => {
    if (phase === 'loading' || phase === 'intro') return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [phase, index]);

  const setLang = (l: QuizLang) => { setLangState(l); saveLang(l); };

  const goTo = useCallback((next: number, current: Answers) => {
    if (next >= QUIZ_LENGTH) {
      const r = completeQuiz(current);
      setResult(r);
      setRevealOnCompletion(true);
      setPhase('results');
      return;
    }
    setIndex(next);
    saveProgress({ answers: current, index: next });
    setPhase(CHECKPOINTS.includes(next) ? 'checkpoint' : 'question');
  }, []);

  const choose = useCallback((rating: Rating) => {
    const q = QUIZ_SEQUENCE[index];
    if (!q) return;
    const nextAnswers = { ...answers, [q.id]: rating };
    setAnswers(nextAnswers);
    saveProgress({ answers: nextAnswers, index });
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => goTo(index + 1, nextAnswers), 260);
  }, [answers, index, goTo]);

  // Keyboard shortcut: 1–5 answers the current statement.
  useEffect(() => {
    if (phase !== 'question') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) { e.preventDefault(); choose(n as Rating); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, choose]);

  const startFresh = () => {
    if (hasProgress && !window.confirm(lang === 'fil' ? 'Burahin ang dating sagot at magsimula muli?' : 'Clear saved answers and start again?')) return;
    if (timer.current) window.clearTimeout(timer.current);
    clearQuiz();
    setRevealOnCompletion(false);
    setAnswers({}); setIndex(0); setResult(null); setHasProgress(false); setArmed(false);
    setPhase('question');
  };
  const resume = () => setPhase(CHECKPOINTS.includes(index) ? 'checkpoint' : 'question');
  const back = () => {
    if (timer.current) window.clearTimeout(timer.current);
    if (index === 0) { setPhase('intro'); setHasProgress(answeredCount(answers) > 0); return; }
    setIndex(index - 1);
    setPhase('question');
  };

  const pageHeader = (
    <header className="sticky top-0 z-40 border-b-2 border-tg-line bg-tg-card">
      <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2">
        <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-tg-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
          <ArrowLeft className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
          <img src="/favicon.png" alt="" className="h-8 w-8 shrink-0 object-contain" width={64} height={64} />
          <span className="truncate text-lg font-black">{t.back}</span>
        </Link>
        <LangSwitch lang={lang} onChange={setLang} />
      </div>
    </header>
  );

  // ---------- Loading ----------
  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-tg-card font-tg text-tg-ink">
        {pageHeader}
        <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-16" aria-busy="true">
          <Img src={awiHappy} alt="" eager className="h-28 w-28 object-contain" />
          <div className="mt-6 h-4 w-48 rounded-full bg-tg-line" />
        </main>
      </div>
    );
  }

  // ---------- Intro ----------
  if (phase === 'intro') {
    const done = answeredCount(answers);
    return (
      <div className="min-h-screen bg-tg-card font-tg text-tg-ink">
        {pageHeader}
        <main id="main" className="mx-auto max-w-xl px-4 pb-16 pt-8">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Img src={awiHappy} alt="Awi, the lawin" eager className="h-24 w-24 object-contain sm:h-28 sm:w-28" />
            <Bubble><p className="mb-1 text-xs font-black text-tg-blue">Awi</p><p className="font-extrabold leading-snug">{t.hello}</p></Bubble>
          </div>
          <p className="mt-8 text-xs font-black uppercase tracking-wider text-tg-muted">{t.level}</p>
          <h1 className="mt-1 text-4xl font-black text-tg-blue">{t.introTitle}</h1>
          <ul className="mt-6 space-y-3">
            {t.how.map(([text, icon]) => (
              <li key={text} className="tg-card flex items-center gap-3 p-3">
                <Img src={icon} className="h-10 w-10 shrink-0 object-contain" />
                <span className="min-w-0 font-extrabold">{text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-bold text-tg-muted">{t.dontThink}</p>
          <div className="mt-8 flex flex-col gap-3">
            {hasProgress && done > 0 ? (
              <>
                <button type="button" onClick={resume} className={`${btnBlue} w-full px-6 py-4 text-lg`}>{t.resume}</button>
                <p className="text-center text-sm font-bold text-tg-muted">{t.answered(done)}</p>
                <button type="button" onClick={startFresh} className={`${btnWhite} w-full px-6 py-3`}>{t.startOver}</button>
              </>
            ) : (
              <button type="button" onClick={startFresh} className={`${btnBlue} w-full px-6 py-4 text-lg`}>{t.start}</button>
            )}
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm font-bold text-tg-muted">
            <Img src={icKubo} className="h-8 w-8 shrink-0 object-contain" />{t.privacy}
          </p>
        </main>
      </div>
    );
  }

  // ---------- Results ----------
  if (phase === 'results' && result) {
    const ranked = rankTypes(result.scores);
    const top3 = ranked.slice(0, 3);
    const flat = isFlatProfile(result.scores);
    return (
      <div className="min-h-screen bg-tg-card font-tg text-tg-ink">
        {pageHeader}
        <main id="main" className="mx-auto max-w-2xl px-4 pb-16 pt-8">
          <div className="flex flex-col items-center text-center">
            <Img src={awiLaughing} alt="Awi, the lawin, laughing" eager className="tg-in h-36 w-36 object-contain" />
            <h1 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl font-black text-tg-gold-lip outline-hidden sm:text-4xl">{t.doneTitle}</h1>
            <p className="mt-1 text-lg font-bold text-tg-muted">{t.doneSub}</p>
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: t.xp, value: `+${QUIZ_XP}`, frame: 'border-tg-gold bg-tg-gold', text: 'text-tg-gold-lip', lbl: 'text-tg-ink' },
              { label: t.code, value: result.code, frame: 'border-tg-blue bg-tg-blue', text: 'text-tg-blue', lbl: 'text-tg-white' },
              { label: t.qs, value: `${QUIZ_LENGTH}/${QUIZ_LENGTH}`, frame: 'border-tg-ink bg-tg-ink', text: 'text-tg-ink', lbl: 'text-tg-white' },
            ].map((s) => (
              <div key={s.label} className={`tg-in overflow-hidden rounded-2xl border-2 ${s.frame}`}>
                <dt className={`px-2 py-1 text-center text-[11px] font-black uppercase tracking-wide sm:text-xs ${s.lbl}`}>{s.label}</dt>
                <dd className={`m-0 rounded-xl bg-tg-card px-2 py-3 text-center text-2xl font-black sm:text-3xl ${s.text}`}>{s.value}</dd>
              </div>
            ))}
          </dl>

          <Matanglawin key={result.completedAt} result={result} lang={lang} autoReveal={revealOnCompletion} />

          <h2 className="mt-10 text-2xl font-black">{t.top3}</h2>
          <ol className="mt-4 space-y-3">
            {top3.map((type, i) => (
              <li key={type} className={`tg-card tg-in grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4 ${i === 0 ? 'border-tg-blue' : ''}`} style={i === 0 ? { borderBottomColor: 'var(--tg-blue-lip)' } : undefined}>
                <div className="relative self-start">
                  <Img src={TYPE_ICONS[type]} className="h-16 w-16 object-contain" />
                  <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-tg-card bg-tg-blue text-sm font-black text-tg-white" aria-hidden>{type}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase tracking-wider text-tg-muted">#{i + 1} · {result.scores[type]}/100</p>
                  <h3 className="text-xl font-black leading-tight">{types[type].name} <span className="text-tg-blue">· {types[type].nick}</span></h3>
                  <p className="mt-1 font-semibold text-tg-muted">{types[type].desc}</p>
                  <p className="mt-2 text-sm font-extrabold"><span className="text-tg-muted">{t.workLike}:</span> {types[type].work}</p>
                </div>
              </li>
            ))}
          </ol>

          {flat && (
            <div role="note" className="mt-4 rounded-2xl border-2 border-b-4 border-tg-gold bg-tg-bg p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
              <p className="font-black">{t.flatTitle}</p>
              <p className="mt-1 text-sm font-bold text-tg-muted">{t.flatBody}</p>
            </div>
          )}

          <h2 className="mt-10 text-2xl font-black">{t.all6}</h2>
          <ul className="tg-card mt-4 divide-y-2 divide-tg-line px-4">
            {RIASEC_ORDER.map((type) => {
              const score = result.scores[type];
              const isTop = top3.includes(type);
              return (
                <li key={type} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <Img src={TYPE_ICONS[type]} className="h-9 w-9 object-contain" />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-black">
                      <span>{types[type].name}</span>
                      {isTop && <span className="rounded-md bg-tg-blue px-1.5 py-0.5 text-[11px] uppercase text-tg-white">{t.top}</span>}
                    </p>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-tg-line" aria-hidden>
                      <div className={`h-full origin-left rounded-full ${isTop ? 'bg-tg-blue' : 'bg-tg-muted'}`} style={{ transform: `scaleX(${score / 100})` }} />
                    </div>
                  </div>
                  <span className="w-10 text-right text-lg font-black tabular-nums">{score}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue p-5 text-tg-white">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Img src={icJeep} className="h-14 w-14 object-contain" />
              <div className="min-w-0">
                <h2 className="text-xl font-black leading-tight">{t.nextTitle}</h2>
                <p className="mt-1 text-sm font-bold opacity-90">{t.nextBody}</p>
              </div>
            </div>
            <Link to="/careers" className="tg-press mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-tg-lip bg-tg-card px-6 py-3 font-black uppercase tracking-wide text-tg-blue focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.explore}</Link>
            <Link to="/" hash="quest" className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-2xl px-6 py-2 text-sm font-black uppercase tracking-wide text-tg-white underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.toMap}</Link>
          </div>

          <div className="mt-6">
            {armed ? (
              <div className="tg-card p-4" role="group" aria-label={t.retake}>
                <p className="font-bold">{t.retakeWarn}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button type="button" onClick={startFresh} className="tg-press inline-flex min-h-11 items-center justify-center rounded-2xl border-tg-red-lip bg-tg-red px-4 py-3 font-black uppercase tracking-wide text-tg-white focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.confirmRetake}</button>
                  <button type="button" onClick={() => setArmed(false)} className={`${btnWhite} px-4 py-3`}>{t.cancel}</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setArmed(true)} className={`${btnWhite} w-full px-6 py-3`}>{t.retake}</button>
            )}
          </div>

          <details className="tg-card group mt-6 p-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
              <span className="min-w-0">{t.howCalc}</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-tg-blue transition-transform group-open:rotate-180" strokeWidth={3} aria-hidden />
            </summary>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-tg-muted">{t.calc}</p>
          </details>
          <p className="mt-6 flex items-center gap-2 text-sm font-bold text-tg-muted">
            <Img src={icKubo} className="h-8 w-8 shrink-0 object-contain" />{t.privacy}
          </p>
        </main>
      </div>
    );
  }

  // ---------- Question / checkpoint ----------
  const q = QUIZ_SEQUENCE[index];
  const shown = phase === 'checkpoint' ? index : index + 1;
  const progress = (phase === 'checkpoint' ? index : answeredCount(answers)) / QUIZ_LENGTH;
  const current = q ? answers[q.id] : undefined;
  const part = Math.min(3, Math.floor(index / 10) + 1);

  return (
    <div className="flex min-h-dvh flex-col bg-tg-card font-tg text-tg-ink">
      <header className="sticky top-0 z-40 bg-tg-card">
        <div className="mx-auto grid max-w-2xl grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2">
          <Link to="/" aria-label={t.exit} title={t.exit} className="grid h-11 w-11 place-items-center rounded-xl text-tg-muted hover:bg-tg-bg hover:text-tg-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
            <X className="h-7 w-7" strokeWidth={3} aria-hidden />
          </Link>
          <div role="progressbar" aria-label={t.level} aria-valuemin={0} aria-valuemax={QUIZ_LENGTH} aria-valuenow={Math.round(progress * QUIZ_LENGTH)}
            className="relative h-4 overflow-hidden rounded-full bg-tg-line">
            <div className="absolute inset-0 origin-left rounded-full bg-tg-blue transition-transform duration-300 ease-out" style={{ transform: `scaleX(${progress})` }}>
              <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-tg-white/30" />
            </div>
          </div>
          <span className="text-sm font-black tabular-nums text-tg-muted">{Math.min(shown, QUIZ_LENGTH)}/{QUIZ_LENGTH}</span>
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      </header>
      <p className="sr-only" aria-live="polite">{phase === 'question' ? t.announce(index + 1) : ''}</p>

      {phase === 'checkpoint' ? (
        <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
          <Img src={awiLaughing} alt="Awi, the lawin, laughing" eager className="tg-in h-40 w-40 object-contain" />
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-3xl font-black text-tg-blue outline-hidden">{t.cpTitle(index / 10)}</h1>
          <p className="mt-2 max-w-md text-lg font-bold text-tg-muted">{t.cpBody(index)}</p>
          <div className="mt-6 flex items-center gap-2" aria-hidden>
            {[1, 2, 3].map((p) => (
              <span key={p} className={`h-3 w-12 rounded-full ${p <= index / 10 ? 'bg-tg-gold' : 'bg-tg-line'}`} />
            ))}
          </div>
          <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
            <button type="button" onClick={back} className={`${btnWhite} px-6 py-3`}>{t.prev}</button>
            <button type="button" onClick={() => setPhase('question')} className={`${btnBlue} px-6 py-3`}>{t.keepGoing}</button>
          </div>
        </main>
      ) : q ? (
        <>
          <main id="main" className="mx-auto w-full max-w-xl flex-1 px-4 pb-32 pt-4">
            <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.part(part)} · {t.qOf(index + 1)}</p>
            <p className="mt-1 text-xl font-black">{t.prompt}</p>
            <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
              <Img src={awiHappy} alt="Awi, the lawin" eager className="h-20 w-20 rounded-2xl object-contain sm:h-24 sm:w-24" />
              <Bubble className="mt-2">
                <p className="mb-1 text-xs font-black text-tg-blue">Awi</p>
                <h1 ref={headingRef} tabIndex={-1} id="q-statement" className="text-xl font-black leading-snug outline-hidden sm:text-2xl"><span key={q.id}>{lang === 'fil' ? q.fil : q.en}</span></h1>
              </Bubble>
            </div>
            <div role="group" aria-labelledby="q-statement" className="mt-6 grid gap-2.5">
              {t.ratings.map((label, i) => {
                const value = (i + 1) as Rating;
                const selected = current === value;
                return (
                  <button key={value} type="button" onClick={() => choose(value)} aria-pressed={selected}
                    className={`tg-press grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left font-extrabold focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40 ${selected ? 'border-tg-blue bg-tg-bg text-tg-blue' : 'border-tg-line bg-tg-card hover:bg-tg-bg'}`}
                    style={{ borderBottomColor: selected ? 'var(--tg-blue-lip)' : 'var(--tg-lip)' }}>
                    <span className={`grid h-8 w-8 place-items-center rounded-lg border-2 text-sm font-black ${selected ? 'border-tg-blue bg-tg-blue text-tg-white' : 'border-tg-line text-tg-muted'}`} aria-hidden>{value}</span>
                    <span className="min-w-0">{label}</span>
                    <span className="grid h-14 w-14 shrink-0 place-items-center" aria-hidden>
                      <img src={AWI_RATING_FACES[i]} alt="" width={56} height={56} draggable={false} className={`h-12 w-12 object-contain motion-safe:transition-transform ${selected ? 'scale-110' : ''}`} />
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 hidden text-center text-xs font-bold text-tg-muted md:block">{t.keyHint}</p>
          </main>
          <footer className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-tg-line bg-tg-card px-4 pt-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
            <div className="mx-auto grid max-w-xl grid-cols-2 gap-3">
              <button type="button" onClick={back} className={`${btnWhite} px-4 py-3`}>{t.prev}</button>
              <button type="button" onClick={() => { if (timer.current) window.clearTimeout(timer.current); goTo(index + 1, answers); }} disabled={current === undefined} className={`${btnBlue} px-4 py-3`}>{t.next}</button>
            </div>
          </footer>
        </>
      ) : null}
    </div>
  );
}
