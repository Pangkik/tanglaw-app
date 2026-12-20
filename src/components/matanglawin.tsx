import { useCallback, useEffect, useMemo, useState, useRef, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Img, careerIcon, TIER_NUM } from '@/components/tanglaw-ui';
import { CAREERS, careerPay, careerTier, formatPeso, type Career } from '@/lib/careers';
import { careerLandscape, landscapeSample } from '@/lib/matanglawin';
import { rankTypes, type QuizLang, type QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';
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
    exact: 'Occupation median', band: 'Typical pay for similar jobs',
    note: 'Interest fit is not eligibility. Preparation labels and pay estimates need context.',
    draft: 'These suggestions are based on preliminary career information. Explore alternatives.',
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
    exact: 'Median ng trabaho', band: 'Karaniwang sahod sa katulad na trabaho',
    note: 'Ang tugma sa hilig ay hindi katumbas ng kwalipikasyon. Alamin ang batayan ng paghahanda at sahod.',
    draft: 'Paunang impormasyon pa lamang ang batayan ng mga mungkahi. Tuklasin din ang ibang trabaho.',
    matches: { strong: 'Malakas na tugma', good: 'Magandang tugma', some: 'May kaunting tugma', low: 'Mababang tugma' },
    unavailable: 'Walang available na trabaho.', other: 'Ibang industriya: posibleng idagdag',
  },
} as const;
const REVEAL = 'Nakita ko na! Ito ang MATANGLAWIN MO.';
type Stage = 0 | 1 | 2 | 3;

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Separate desktop slots keep the two industry clusters apart without changing phone coordinates.
function desktopNodePosition(career: Career, index: number, featuredIndustry?: string) {
  const isSEI = career.industry === 'sei';
  const slots = isSEI
    ? [[17,26],[49,26],[17,42],[49,42],[17,58],[49,58],[17,74],[49,74],[17,90]]
    : [[80,26],[80,42],[80,58],[80,74],[80,90],[49,90],[49,10],[17,10],[80,10]];
  const center = featuredIndustry === 'sei' ? [35,35] : [65,68];
  const ordered = featuredIndustry ? slots.slice().sort((a,b) =>
    Math.hypot(b[0]!-center[0]!,b[1]!-center[1]!) - Math.hypot(a[0]!-center[0]!,a[1]!-center[1]!)) : slots;
  const [x,y] = ordered[index % ordered.length]!;
  return {'--mw-desktop-x': `${x}%`, '--mw-desktop-y': `${y}%`} as CSSProperties;
}

function Pay({ career, lang }: { career: Career; lang: QuizLang }) {
  const p = careerPay(career);
  const t = COPY[lang];
  if (p.kind === 'none') return <p className="text-sm text-tg-muted">{t.payNone}</p>;
  return <p className="text-sm font-bold">{formatPeso(p.amount)}{lang === 'fil' ? '/buwan' : '/mo'} <span className="block font-normal text-tg-muted">{p.kind === 'exact' ? t.exact : t.band}</span></p>;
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
  const flightActive = open && stage < 2;
  
  const center = picks.length === 1 ? picks[0] : null;
  const mapJobs = landscapeSample(ordered, 9);
  const mapCenter = center?.industry === 'sei' ? {x:35,y:35} : {x:65,y:68};
  const shownJobs = whole ? ordered : mapJobs;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const setFlightVideo = useCallback((node: HTMLVideoElement | null) => { videoRef.current = node; setVideoElement(node); }, []);
  const fadingRef = useRef(false);
  const [fading, setFading] = useState(false);
  const [animateMap, setAnimateMap] = useState(false);
  const finishFlight = () => {
    if (fadingRef.current) return;
    fadingRef.current = true;
    videoRef.current?.pause();
    setFading(true);
  };
  const resultRef = useRef<HTMLHeadingElement>(null);
  const interestNames = lang === 'fil' ? {R:'Praktikal',I:'Mapanuri',A:'Malikhain',S:'Matulungin',E:'Mapagpasimula',C:'Organisado'} : {R:'Realistic',I:'Investigative',A:'Artistic',S:'Social',E:'Enterprising',C:'Conventional'};

  useEffect(() => {
    if (!open || stage === 3) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (query.matches) { setAnimateMap(false); setStage(3); return; }
    const stop = () => { if (query.matches) { setAnimateMap(false); setStage(3); } };
    query.addEventListener('change', stop);
    const timer = window.setTimeout(() => stage === 2 ? setStage(3) : finishFlight(), stage === 2 ? 4640 : 14000);
    return () => { window.clearTimeout(timer); query.removeEventListener('change', stop); };
  }, [open, stage, replay]);

  useEffect(() => {
    if (!open || !fading || stage >= 2) return;
    const timer = window.setTimeout(() => { setAnimateMap(!reducedMotion()); setStage(reducedMotion() ? 3 : 2); }, 300);
    return () => window.clearTimeout(timer);
  }, [open, fading, stage]);
  useEffect(() => {
    if (!flightActive || reducedMotion()) return;
    const video = videoElement;
    if (!video) return;
    let active = true;
    const frame = window.requestAnimationFrame(() => {
      if (!active || fadingRef.current) return;
      video.src = '/awi-flight.mp4';
      video.play().catch(() => { if (active) finishFlight(); });
    });
    return () => { active = false; window.cancelAnimationFrame(frame); };
  }, [flightActive, replay, videoElement]);
  useEffect(() => { if (open && stage === 3) resultRef.current?.focus({preventScroll:true}); }, [open, stage]);
  const start = () => { fadingRef.current = false; setFading(false); setAnimateMap(false); setWhole(false); setReplay((r) => r + 1); setStage(reducedMotion() ? 3 : 0); };
  const close = (value: boolean) => { setOpen(value); if (!value) { setStage(3); setAnimateMap(false); } };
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
      <DialogContent className="mw-dialog h-[100dvh] max-h-[100dvh] w-screen max-w-none gap-0 overflow-y-auto rounded-none border-0 bg-tg-bg p-0 font-tg text-tg-ink motion-reduce:animate-none">
        <div className="mw-shell mx-auto w-full max-w-md">
          <header className="mw-header flex min-h-12 items-center gap-2">
            <button type="button" onClick={() => close(false)} aria-label={lang === 'fil' ? 'Bumalik' : 'Back'} className="min-h-11 min-w-11 rounded-xl border-2 border-tg-line font-black text-tg-blue">←</button>
            <img src="/favicon.png" alt="PQF" width={40} height={40} className="h-10 w-10" />
            <DialogTitle className="mr-auto text-lg font-black text-tg-blue whitespace-nowrap">maTANGLAWin</DialogTitle>
            {result && <span className="rounded-full border-2 border-tg-gold px-2 py-1 text-xs font-black">+100 XP</span>}
            <button type="button" onClick={start} aria-label={t.replay} title={t.replay} className={`${btnWhite} min-h-11 min-w-11 px-2 py-2 text-xl`}>↻</button>
          </header>
          <DialogDescription className="sr-only">{demo ? t.demoIntro : t.intro}</DialogDescription>
          {flightActive && (
            <div key={replay} className={`mw-video ${fading ? 'mw-video-fading' : ''}`}>
              <video ref={setFlightVideo} poster="/awi-flight-poster.jpg" autoPlay muted playsInline preload="none" aria-hidden="true" onEnded={finishFlight} onError={finishFlight} />
              <button type="button" autoFocus onClick={finishFlight} className={`mw-skip ${btnWhite}`}>{t.skip}</button>
              <p className="mw-flight-copy" role="status">Awi · Handa na ang resulta mo!</p>
            </div>
          )}
          {(stage >= 2 || fading) && (
            <div className="mw-result-layout">
              <div className="mw-map-window"><div className={`mw-landscape ${!whole && center ? 'mw-focused' : ''} ${animateMap && !whole ? 'mw-arriving' : ''} ${center?.industry === 'sei' ? 'mw-focus-sei' : ''}`} aria-label={t.land}>
                <svg viewBox="0 0 390 520" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d="M25 75Q20 10 145 22T285 18Q388 28 376 143T365 310Q389 410 354 520H38Q15 440 27 320T25 75Z" fill="#f7f3e8" stroke="white" strokeWidth="5"/>
                  <path d="M46 112Q100 92 215 114L222 251Q142 286 52 244Z" fill="#fff0d9"/>
                  <path d="M175 263Q255 204 357 246L352 470Q264 500 179 454Z" fill="#e3ecf7"/>
                  <path d="M107 108Q149 174 128 265T113 520" fill="none" stroke="#9ac4ef" strokeWidth="6"/>
                  <path d="M145 145Q159 212 222 300T205 520M70 207L140 155M210 374L340 292" fill="none" stroke="white" strokeWidth="5"/>
                  <g fill="white"><circle cx="299" cy="54" r="28"/><circle cx="329" cy="77" r="32"/><circle cx="278" cy="80" r="27"/><circle cx="66" cy="356" r="28"/><circle cx="92" cy="380" r="32"/><circle cx="64" cy="408" r="25"/></g>
                  {!whole && <g transform={`translate(${mapCenter.x*3.9} ${mapCenter.y*5.2})`}><g className="mw-rings"><ellipse rx="82" ry="83" fill="#d8dce5" fillOpacity=".5" stroke="#0131a5" strokeWidth="2" strokeDasharray="5 4"/><circle r="56" fill="none" stroke="#f49f1e" strokeWidth="3"/><circle r="31" fill="#fff1dc" stroke="#914600" strokeWidth="4"/></g></g>}
                </svg>
                <span className="mw-sector mw-sei">SEMICONDUCTOR &amp; ELECTRONICS</span><span className="mw-sector mw-it">IT-BPM</span>
                <span className="mw-soon mw-health">{lang==='fil'?'SOON · KALUSUGAN':'SOON · HEALTH'}</span><span className="mw-soon mw-build">{lang==='fil'?'SOON · KONSTRUKSYON':'SOON · CONSTRUCTION'}</span>
                {mapJobs.filter(c=>c.id!==center?.id).map((c,i,arr)=>{const same=arr.filter(x=>x.industry===c.industry);const j=same.findIndex(x=>x.id===c.id);const isNear=c.industry===(center?.industry??'itbpm');const spots=isNear?[[48,54],[76,54],[85,70],[78,83],[48,83],[38,68],[64,43],[90,44]]:[[19,25],[39,17],[43,38],[16,42],[29,50],[52,24],[10,17],[54,45]];const xy=spots[j%spots.length]!;const pos=center?.industry==='sei'?[100-xy[0],100-xy[1]]:xy;return <Link key={c.id} to="/careers" search={{job:c.id}} onClick={()=>close(false)} aria-label={c.title} className="mw-job" style={{left:`${pos[0]}%`,top:`${pos[1]}%`, ...desktopNodePosition(c, j, center?.industry)}}><span className="mw-tile"><Img src={careerIcon(c)} className="h-8 w-8 object-contain"/><b className="mw-tier">{TIER_NUM[careerTier(c).tier]}</b></span><span className="mw-job-name">{c.title}</span></Link>})}
                {center && !whole && <div className="mw-pick-effects" style={{left:`${mapCenter.x}%`,top:`${mapCenter.y}%`}} aria-hidden="true"><span className="mw-ripple"/><span className="mw-hawk-orbit"><svg className="mw-hawk" viewBox="0 0 64 35"><path fill="#4a5568" d="M32 12 L28 4 L32 0 L36 4 L36 12 Q47 2 64 8 L54 13 L61 17 L49 19 L54 23 L40 23 L37 29 L42 35 L32 31 L22 35 L27 29 L24 23 L10 23 L15 19 L3 17 L10 13 L0 8 Q17 2 28 12 Z"/></svg></span></div>}
                {center && <Link to="/careers" search={{job:center.id}} onClick={()=>close(false)} aria-label={center.title} className="mw-job mw-pick" style={{left:`${mapCenter.x}%`,top:`${mapCenter.y}%`}}><span className="mw-tile"><Img src={careerIcon(center)} className="h-9 w-9 object-contain"/><b className="mw-tier">{TIER_NUM[careerTier(center).tier]}</b></span><span className="mw-job-name">{center.title}</span></Link>}
                {!center && !whole && <div className="mw-neutral">{picks.length ? t.tied : t.noPick}</div>}
              </div></div>
              <section className={`mw-sheet ${animateMap ? 'mw-sheet-arriving' : ''}`}>
                  <div className="flex items-center gap-3"><Img src={awiLaughing} alt="Awi, the lawin, laughing" className="h-14 w-14 shrink-0 rounded-full border-2 border-tg-gold object-contain" /><div><p className="text-xs font-black text-tg-blue">Awi</p><h2 ref={resultRef} tabIndex={-1} className="text-xl font-black text-tg-ink" role="status">{REVEAL}</h2></div></div>
                  {result && <div className="mt-3 flex flex-wrap gap-2">{rankTypes(result.scores).slice(0,3).map(k => <span key={k} className="rounded-full border-2 border-tg-gold px-3 py-1 text-xs font-black">{interestNames[k]}</span>)}</div>}
                  <h3 className="mt-2 font-black">{demo ? t.demo : picks.length > 1 ? t.tied : picks.length === 1 ? t.match : t.noPick}</h3>
                  {picks.length === 0 && <p className="text-sm text-tg-muted">{t.noPickDesc}</p>}
                  <ul className="mt-2 space-y-2">
                    {picks.map((career) => <li key={career.id} className="mw-result-card"><Img src={careerIcon(career)} className="h-12 w-12 shrink-0 object-contain"/><div className="min-w-0"><p className="font-black">{career.title}</p><p className="text-sm text-tg-muted">{t.prep} {TIER_NUM[careerTier(career).tier]} · {careerTier(career).tier === 'bridge' ? (lang === 'fil' ? 'Maaaring kailangan ng maikling kurso' : 'May require a short course') : careerTier(career).tier === 'ready' ? (lang === 'fil' ? 'Maaaring pagkatapos ng Grade 12' : 'May be possible after Grade 12') : (lang === 'fil' ? 'Maaaring kailangan ng karagdagang pag-aaral' : 'May require further education')}</p><Pay career={career} lang={lang} /></div></li>)}
                  </ul>
                  <p className="mt-3 text-sm text-tg-muted">{t.note} {result && t.draft}</p>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <Link to="/careers" onClick={() => close(false)} className={`${btnBlue} px-3 py-3 text-sm text-center`}>{t.explorer}</Link>
                    <button type="button" onClick={() => setWhole(v=>!v)} className={`${btnWhite} px-3 py-3 text-sm`}>{whole ? t.focus : t.full}</button>
                  </div>
                  <details className="mt-3" open={whole || undefined}>
                    <summary className="min-h-11 cursor-pointer py-2 font-black text-tg-blue">{whole ? t.all : t.list}</summary>
                    <ul className="space-y-2">
                      {shownJobs.map((c) => <li key={c.id}><Link to="/careers" search={{job:c.id}} className="inline-flex min-h-11 items-center text-tg-blue underline" onClick={() => close(false)}>{c.title}</Link></li>)}
                    </ul>
                  </details>
                </section>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
