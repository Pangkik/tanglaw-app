import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Img, careerIcon, TIER_NUM } from '@/components/tanglaw-ui';
import { CAREERS, careerPay, careerTier, formatPeso, matchCareer, type Career } from '@/lib/careers';
import { careerLandscape, landscapeSample } from '@/lib/matanglawin';
import type { QuizLang, QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiSalute from '@/assets/awi/awi-pose-salute.jpg';
import awiFlying from '@/assets/awi/awi-pose-flying.jpg';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import './matanglawin.css';

// Awi's supplied avatars and full-body poses are used throughout the reveal.
const COPY = {
  en: {
    card: 'See your career landscape', demoCard: 'Preview the career map', demo: 'Demonstration only',
    intro: 'Explore jobs related to your interests.', demoIntro: 'Illustrative example, not a personal assessment.',
    skip: 'Skip', replay: 'Fly again', full: 'See whole map', focus: 'Show nearby careers',
    explorer: 'Open Explorer', back: 'Back to Home', look: 'Handa na ang resulta mo!',
    flight: 'Looking from above…', land: 'Explore the career landscape',
    match: 'Suggested occupation', tied: 'Equally matched occupations', noPick: 'Explore several careers',
    noPickDesc: 'Your results do not establish one leading match. Browse the available occupations.',
    list: 'Occupations near your result', all: 'All occupations in the pilot',
    prep: 'Preparation tier', provisional: 'Provisional', payNone: 'Pay not published',
    exact: 'Occupation median', band: 'Typical PSCI band median',
    note: 'Interest fit is not eligibility. Preparation labels and pay estimates need context.',
    draft: 'Interest matches use draft occupational interest codes. Explore alternatives.',
    matches: { strong: 'Strong match', good: 'Good match', some: 'Some overlap', low: 'Low match' },
    unavailable: 'No occupations are available.', other: 'Other industries: future coverage',
  },
  fil: {
    card: 'Tingnan ang mapa ng careers mo', demoCard: 'Tingnan ang halimbawa ng mapa', demo: 'Halimbawa lamang',
    intro: 'Tuklasin ang mga trabahong tugma sa hilig mo.', demoIntro: 'Halimbawa lamang, hindi personal na resulta.',
    skip: 'Laktawan', replay: 'Lumipad ulit', full: 'Tingnan ang buong mapa', focus: 'Tingnan ang kalapit na careers',
    explorer: 'Buksan ang Explorer', back: 'Bumalik sa Home', look: 'Handa na ang resulta mo!',
    flight: 'Titingnan ko mula sa itaas…', land: 'Tuklasin ang mapa ng careers',
    match: 'Mungkahing trabaho', tied: 'Magkakatulad ang tugma', noPick: 'Tuklasin ang iba’t ibang trabaho',
    noPickDesc: 'Walang iisang nangungunang tugma sa resulta mo. Tingnan ang mga available na trabaho.',
    list: 'Mga trabahong malapit sa resulta mo', all: 'Lahat ng trabaho sa pilot',
    prep: 'Antas ng paghahanda', provisional: 'Pansamantala', payNone: 'Wala pang datos ng sahod',
    exact: 'Median ng trabaho', band: 'Karaniwang median ng PSCI band',
    note: 'Ang tugma sa hilig ay hindi katumbas ng kwalipikasyon. Alamin ang batayan ng paghahanda at sahod.',
    draft: 'Draft pa ang mga interest code ng trabaho. Tuklasin din ang ibang options.',
    matches: { strong: 'Malakas na tugma', good: 'Magandang tugma', some: 'May kaunting tugma', low: 'Mababang tugma' },
    unavailable: 'Walang available na trabaho.', other: 'Ibang industriya: posibleng idagdag',
  },
} as const;
const REVEAL = 'Nakita ko na! Ito ang MATANGLAWIN MO.';
type Stage = 0 | 1 | 2 | 3;

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function Pay({ career, lang }: { career: Career; lang: QuizLang }) {
  const p = careerPay(career);
  const t = COPY[lang];
  if (p.kind === 'none') return <p className="text-sm text-tg-muted">{t.payNone}</p>;
  return <p className="text-sm font-bold">{formatPeso(p.amount)}{lang === 'fil' ? '/buwan' : '/mo'} <span className="block font-normal text-tg-muted">{p.kind === 'exact' ? t.exact : t.band}</span></p>;
}

function JobTile({ career, lang, result, featured }: { career: Career; lang: QuizLang; result: QuizResult | null; featured: boolean }) {
  const t = COPY[lang];
  const tier = careerTier(career);
  const match = result ? matchCareer(result.scores, career) : null;
  return (
    <Link to="/careers" search={{ job: career.id }} className={`tg-card flex min-h-24 min-w-0 flex-col items-center gap-1 p-2 text-center text-tg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue ${featured ? 'border-tg-gold' : ''}`} aria-label={career.title}>
      <div className="relative">
        <Img src={careerIcon(career)} className="h-12 w-12 object-contain" />
        <span className="absolute -bottom-1 -right-2 rounded-full border-2 border-tg-card bg-tg-blue px-1.5 text-xs font-black text-tg-white">{TIER_NUM[tier.tier]}</span>
      </div>
      <span className="break-words text-xs font-black leading-snug">{career.title}</span>
      <span className="text-xs text-tg-muted">{t.prep} {TIER_NUM[tier.tier]}{tier.basis === 'pqf' ? ` · ${t.provisional}` : ''}</span>
      {match && <span className="text-xs font-bold text-tg-blue">{t.matches[match.level]}</span>}
    </Link>
  );
}

export function Matanglawin({ result, lang, demo = false, autoReveal = false }: {
  result: QuizResult | null; lang: QuizLang; demo?: boolean; autoReveal?: boolean;
}) {
  const t = COPY[lang];
  const { ranked, featured } = useMemo(() => careerLandscape(result?.scores ?? null), [result]);
  const example = demo ? CAREERS.find((career) => career.id === 'it-support-specialist') : undefined;
  const picks = example ? [example] : featured;
  const ordered = useMemo(() => example ? [example, ...ranked.filter((c) => c.id !== example.id)] : ranked, [example, ranked]);
  const [open, setOpen] = useState(autoReveal && !!result);
  const [stage, setStage] = useState<Stage>(() => autoReveal && !reducedMotion() ? 0 : 3);
  const [whole, setWhole] = useState(false);
  const [replay, setReplay] = useState(0);
  const visible = whole ? ordered : landscapeSample(ordered);
  const pickIds = new Set(picks.map((p) => p.id));

  useEffect(() => {
    if (!open || stage === 3) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (query.matches) { setStage(3); return; }
    const stop = () => { if (query.matches) setStage(3); };
    query.addEventListener('change', stop);
    const durations = [1800, 1700, 4500] as const;
    const timer = window.setTimeout(() => setStage((s) => s === 3 ? 3 : (s + 1) as Stage), durations[stage]);
    return () => { window.clearTimeout(timer); query.removeEventListener('change', stop); };
  }, [open, stage, replay]);

  const start = () => { setWhole(false); setReplay((r) => r + 1); setStage(reducedMotion() ? 3 : 0); };
  const close = (value: boolean) => { setOpen(value); if (!value) setStage(3); };
  if (!result && !demo) return null;

  return (
    <Dialog open={open} onOpenChange={close}>
      <div className="tg-card mt-6 border-tg-gold p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
        <div className="flex items-center gap-3">
          <Img src={awiLaughing} alt="Awi, the lawin, laughing" className="h-20 w-20 shrink-0 rounded-2xl object-contain" />
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-wide text-tg-blue">Awi · maTANGLAWin{demo ? ` · ${t.demo}` : ''}</p>
            <h2 className="text-xl font-black">{demo ? t.demoCard : t.card}</h2>
            <p className="text-sm font-bold text-tg-muted">{demo ? t.demoIntro : t.intro}</p>
            {picks.length === 1 && <p className="mt-1 font-black">{picks[0]!.title}</p>}
            {picks.length === 1 && <Pay career={picks[0]!} lang={lang} />}
            {picks.length > 1 && <p className="mt-1 font-bold">{t.tied}: {picks.map((p) => p.title).join(', ')}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <DialogTrigger asChild><button type="button" onClick={start} className={`${btnBlue} px-4 py-2 text-sm`}>MATANGLAWIN</button></DialogTrigger>
          <Link to="/careers" className={`${btnWhite} px-4 py-2 text-sm`}>{t.explorer}</Link>
        </div>
      </div>
      <DialogContent className="h-[100dvh] max-h-[100dvh] w-screen max-w-none gap-0 rounded-none border-0 bg-tg-bg p-0 font-tg text-tg-ink motion-reduce:animate-none">
        <div className="mx-auto w-full max-w-3xl px-4 pb-8 pt-3">
          <header className="flex min-h-12 items-center gap-2 pr-12">
            <img src="/favicon.png" alt="PQF" width={40} height={40} className="h-10 w-10" />
            <DialogTitle className="text-xl font-black text-tg-blue">maTANGLAWin</DialogTitle>
          </header>
          <DialogDescription className="mb-3 text-sm text-tg-muted">{demo ? t.demoIntro : t.intro}</DialogDescription>
          {stage !== 3 && (
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStage(3)} className={`${btnWhite} gap-2 px-4 py-2`}><Img src={awiHappy} alt="" className="h-8 w-8 rounded-full object-contain" />{t.skip}</button>
            </div>
          )}
          {stage < 2 ? (
            <div key={`${replay}-${stage}`} className="matanglawin-sky relative mt-3 flex min-h-[58vh] flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-tg-line bg-tg-card p-6 text-center">
              <svg viewBox="0 0 400 220" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full" aria-hidden="true">
                <path d="M0 150Q70 20 145 120T300 90T400 70V220H0Z" fill="var(--tg-line)" />
                <path d="M0 188Q90 90 190 170T400 115V220H0Z" fill="var(--tg-bg)" />
              </svg>
              <p role="status" className="relative z-10 rounded-2xl border-2 border-tg-line bg-tg-card px-4 py-3 text-xl font-black text-tg-blue"><span className="block text-xs">Awi</span>{stage === 0 ? t.look : t.flight}</p>
              <img src={stage === 0 ? awiSalute : awiFlying} alt={stage === 0 ? "Awi looking into the distance" : "Awi flying with wings spread"} width={720} height={1280} draggable={false} className={`relative mt-5 h-[min(58vh,440px)] w-auto max-w-full rounded-2xl object-contain ${stage === 1 ? 'matanglawin-flight' : ''}`} />
            </div>
          ) : (
            <>
              <div className="relative mt-3 overflow-hidden rounded-3xl border-2 border-tg-blue bg-tg-bg p-3 sm:p-5">
                <svg viewBox="0 0 400 260" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M28 55Q53 8 122 22T212 32Q249 5 323 36T375 117Q390 160 344 202T223 239Q177 248 131 222T51 198Q10 173 29 125T28 55Z" fill="var(--tg-card)" stroke="var(--tg-line)" strokeWidth="3" />
                </svg>
                <div className="relative">
                  <p className="mb-3 text-center text-lg font-black text-tg-blue">{t.land}</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(['itbpm', 'sei'] as const).map((industry) => (
                      <section key={industry} className="rounded-2xl border-2 border-tg-line bg-tg-card/80 p-2">
                        <h3 className="mb-2 text-center text-sm font-black text-tg-blue">{industry === 'itbpm' ? 'IT-BPM' : 'Semiconductor & Electronics'}</h3>
                        <div className="grid grid-cols-2 gap-2">
                          {visible.filter((c) => c.industry === industry).map((c) => <JobTile key={c.id} career={c} lang={lang} result={result} featured={stage === 3 && pickIds.has(c.id)} />)}
                        </div>
                      </section>
                    ))}
                  </div>
                  <p className="mt-3 text-center text-xs font-bold text-tg-muted">{t.other}</p>
                </div>
              </div>
              {stage === 3 && (
                <section className="tg-card mt-4 border-tg-gold p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
                  <div className="flex items-center gap-3"><Img src={awiLaughing} alt="Awi, the lawin, laughing" className="h-16 w-16 shrink-0 rounded-2xl object-contain" /><div><p className="text-xs font-black text-tg-blue">Awi</p><p className="text-2xl font-black text-tg-blue" role="status">{REVEAL}</p></div></div>
                  <h3 className="mt-2 font-black">{demo ? t.demo : picks.length > 1 ? t.tied : picks.length === 1 ? t.match : t.noPick}</h3>
                  {picks.length === 0 && <p className="text-sm text-tg-muted">{t.noPickDesc}</p>}
                  <ul className="mt-2 space-y-2">
                    {picks.map((career) => <li key={career.id} className="rounded-xl border-2 border-tg-line p-3"><p className="font-black">{career.title}</p><Pay career={career} lang={lang} /></li>)}
                  </ul>
                  <p className="mt-3 text-sm text-tg-muted">{t.note} {result && t.draft}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setWhole((v) => !v)} className={`${btnWhite} px-3 py-2 text-sm`}>{whole ? t.focus : t.full}</button>
                    <button type="button" onClick={start} className={`${btnWhite} gap-2 px-3 py-2 text-sm`}><Img src={awiHappy} alt="" className="h-8 w-8 rounded-full object-contain" />{t.replay}</button>
                    <Link to="/careers" onClick={() => close(false)} className={`${btnBlue} px-3 py-2 text-sm`}>{t.explorer}</Link>
                    <Link to="/" onClick={() => close(false)} className={`${btnWhite} px-3 py-2 text-sm`}>{t.back}</Link>
                  </div>
                  <details className="mt-4">
                    <summary className="min-h-11 cursor-pointer py-2 font-black text-tg-blue">{whole ? t.all : t.list}</summary>
                    <ul className="space-y-2">
                      {visible.map((c) => <li key={c.id}><Link to="/careers" search={{job:c.id}} className="inline-flex min-h-11 items-center text-tg-blue underline" onClick={() => close(false)}>{c.title}</Link></li>)}
                    </ul>
                  </details>
                </section>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
