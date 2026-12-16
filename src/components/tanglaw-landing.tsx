import { useEffect, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Lock, Check, ChevronDown } from 'lucide-react';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import icJeep from '@/assets/icon-jeepney.png';
import icSalakot from '@/assets/icon-salakot.png';
import icSun from '@/assets/icon-sun.png';
import icParol from '@/assets/icon-parol.png';
import icKubo from '@/assets/icon-kubo.png';
import icChest from '@/assets/icon-chest.png';
import icTools from '@/assets/icon-tools.png';
import icLaptop from '@/assets/icon-laptop.png';
import icBrush from '@/assets/icon-brush.png';
import icHands from '@/assets/icon-hands.png';
import icChip from '@/assets/icon-chip.png';
import { CAREERS, careerPay, careerTier, formatPeso } from '@/lib/careers';
import { loadLang, loadResult, rankTypes, saveLang, type QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';
import { TYPE_TEXT } from '@/components/riasec-quiz';
import { Matanglawin } from '@/components/matanglawin';

type Lang = 'en' | 'fil';
type View = 'new' | 'done';

const T = {
  en: {
    nav: ['Quest Map', 'Explore Jobs', 'Vibe Check', 'For Counselors'],
    tabs: ['Home', 'Explore', 'Quiz', 'Profile'],
    viewLbl: 'Demo view', vNew: 'New Student', vDone: 'Quiz Completed',
    unit: 'SECTION 1 · SHS TO FIRST SALARY',
    h1: 'Find a career that fits your life in 4 bite-sized levels.',
    sub: 'Match your SHS strand and interests to real Philippine jobs, monthly pay, and free TESDA or college routes.',
    cta: 'Start Level 1', tag: 'About 4 minutes · on your phone · no account',
    link: 'Already have a target job? Open the Career Explorer',
    vibeTitle: '5-second Vibe Check', vibePrompt: 'Pick one thing you actually enjoy:',
    tiles: ['Fixing gadgets', 'Coding apps', 'Building electronics', 'Helping people'],
    match: 'Match unlocked', pay: 'Typical pay', noPay: 'Pay data not published yet', next: 'Finish Level 1 to unlock your full 30-question profile.', earned: '+25 XP!',
    welcome: 'Welcome back! Your quest map is open.',
    welcomeSub: 'Your top traits point to hands-on tech work. Best fit:', typical: 'typical',
    explorer: 'Open Explorer', planner: 'Open Planner',
    realWelcome: 'Level 1 done! Your quest map is open.', yourCode: 'Your Holland code is', seeResults: 'See my results',
    traits: ['Realistic', 'Investigative', 'Conventional'],
    mapTitle: 'Your Quest Map', mapSub: 'From "no idea" to a real plan.',
    levels: [
      ['Know Yourself', '30 quick statements about what you enjoy'],
      ['Explore Matches', 'Jobs grouped by how ready you are'],
      ['Compare Pay & Skills', 'Pay, readiness and skills side by side'],
      ['Map Your Pathway', 'Grade 12 → TESDA NC II → First Job'],
    ],
    lvl: 'Level', of: 'of 4', start: 'START +100 XP', open: 'OPEN', replay: 'REPLAY', locked: 'Finish Level 1 to unlock', chest: 'Bonus chest',
    cTitle: 'For Counselors, Parents & Auditors', cSub: 'Where the data comes from',
    stats: [['172,446', 'PH job postings analyzed'], ['303', 'Occupations · 18 regions'], ['100%', 'Quiz stays on your device'], ['Offline', 'Works after first visit']],
    drawers: [
      ['What TANGLAW does', 'TANGLAW shows Senior High students which Philippine jobs match their interests and strand, what they pay, and which TESDA, college, or direct-to-work routes lead there, aligned with the Philippine Qualifications Framework (PQF).'],
      ['How the planner builds a pathway', 'After the self-evaluation, the planner links your interest profile to occupations, then lays out steps from Grade 12 through training or a degree to a first job, using PQF levels as milestones.'],
      ['Reading your RIASEC & PSCI results', 'RIASEC groups interests into six types: Realistic, Investigative, Artistic, Social, Enterprising, Conventional. The Philippine Skills Complexity Index (PSCI) scores each job from 1 to 10 by how many and how rare its skills are, using 172,446 Philippine job postings.'],
      ['Tier 1, 2 & 3 badges', 'Tier 1 (SHS-Ready, PSCI 3 or lower): open right after Grade 12. Tier 2 (SHS-Plus-Bridge, PSCI 4 to 6): needs a short TESDA NC, certificate or bootcamp. Tier 3 (Postsecondary, PSCI 7 or higher): needs a college degree or more.'],
      ['Learner FAQ', 'Need an account? No. Is my data shared? No, answers stay on your device. Can I retake the quiz? Yes, anytime. Offline? Yes, after your first visit.'],
      ['Technical architecture & TOR coverage', 'An offline-capable web app with a service worker cache, on-device scoring, and labor-market data for 303 occupations across 18 regions. Full Terms of Reference coverage is documented for auditors.'],
    ],
    staff: 'Staff?', signin: 'Sign in',
  },
  fil: {
    nav: ['Quest Map', 'Mga Trabaho', 'Vibe Check', 'Para sa Counselor'],
    tabs: ['Home', 'Tuklasin', 'Quiz', 'Profile'],
    viewLbl: 'Demo view', vNew: 'Bagong Estudyante', vDone: 'Tapos na ang Quiz',
    unit: 'SEKSYON 1 · SHS HANGGANG UNANG SAHOD',
    h1: "Hanapin ang career na bagay sa'yo sa 4 na madaling levels.",
    sub: 'I-match ang SHS strand at hilig mo sa totoong trabaho sa Pilipinas, buwanang sahod, at libreng TESDA o college routes.',
    cta: 'Simulan ang Level 1', tag: 'Mga 4 na minuto · sa phone mo · walang account',
    link: 'May target job ka na? Buksan ang Career Explorer',
    vibeTitle: '5-segundong Vibe Check', vibePrompt: 'Pumili ng isang bagay na talagang gusto mo:',
    tiles: ['Mag-ayos ng gadgets', 'Gumawa ng apps', 'Bumuo ng electronics', 'Tumulong sa tao'],
    match: 'May match ka na', pay: 'Karaniwang sahod', noPay: 'Wala pang nailalathalang datos ng sahod', next: 'Tapusin ang Level 1 para makita ang buong 30-tanong na profile mo.', earned: '+25 XP!',
    welcome: 'Welcome back! Bukas na ang quest map mo.',
    welcomeSub: 'Ang top traits mo ay tumuturo sa hands-on na tech work. Pinakabagay:', typical: 'karaniwan',
    explorer: 'Buksan ang Explorer', planner: 'Buksan ang Planner',
    realWelcome: 'Tapos na ang Level 1! Bukas na ang quest map mo.', yourCode: 'Ang Holland code mo ay', seeResults: 'Tingnan ang resulta ko',
    traits: ['Realistic', 'Investigative', 'Conventional'],
    mapTitle: 'Ang Quest Map Mo', mapSub: 'Mula "walang ideya" hanggang totoong plano.',
    levels: [
      ['Kilalanin ang Sarili', '30 maiikling pahayag tungkol sa gusto mo'],
      ['Tuklasin ang Matches', 'Mga trabahong naka-grupo ayon sa kahandaan mo'],
      ['Ikumpara ang Sahod', 'Sahod, kahandaan at skills nang magkatabi'],
      ['Planuhin ang Daan', 'Grade 12 → TESDA NC II → Unang Trabaho'],
    ],
    lvl: 'Level', of: 'sa 4', start: 'SIMULAN +100 XP', open: 'BUKSAN', replay: 'ULITIN', locked: 'Tapusin muna ang Level 1', chest: 'Bonus na kahon',
    cTitle: 'Para sa Counselor, Magulang at Auditor', cSub: 'Saan galing ang datos',
    stats: [['172,446', 'Job postings sa PH na sinuri'], ['303', 'Trabaho · 18 rehiyon'], ['100%', 'Nasa device mo lang ang quiz'], ['Offline', 'Gumagana pagkatapos ng unang bisita']],
    drawers: [
      ['Ano ang ginagawa ng TANGLAW', 'Ipinapakita ng TANGLAW sa mga SHS student kung aling trabaho sa Pilipinas ang tugma sa hilig at strand nila, magkano ang sahod, at aling TESDA, college, o diretsong trabaho ang daan papunta roon, ayon sa Philippine Qualifications Framework (PQF).'],
      ['Paano binubuo ang pathway', 'Pagkatapos ng self-evaluation, ikinokonekta ng planner ang profile mo sa mga trabaho, saka inilalatag ang mga hakbang mula Grade 12, training o kurso, hanggang unang trabaho, gamit ang PQF levels bilang milestones.'],
      ['Pagbasa ng RIASEC at PSCI', 'Hinahati ng RIASEC ang hilig sa anim na uri: Realistic, Investigative, Artistic, Social, Enterprising, Conventional. Binibigyan ng Philippine Skills Complexity Index (PSCI) ang bawat trabaho ng score na 1 hanggang 10 ayon sa dami at pagkabihira ng skills nito, mula sa 172,446 job postings sa Pilipinas.'],
      ['Tier 1, 2 at 3 badges', 'Tier 1 (SHS-Ready, PSCI 3 pababa): pwede agad pagkatapos ng Grade 12. Tier 2 (SHS-Plus-Bridge, PSCI 4 hanggang 6): kailangan ng maikling TESDA NC, certificate o bootcamp. Tier 3 (Postsecondary, PSCI 7 pataas): kailangan ng college degree o higit pa.'],
      ['FAQ ng Mag-aaral', 'Kailangan ng account? Hindi. Ibinabahagi ba ang datos ko? Hindi, nasa device mo lang. Pwedeng ulitin ang quiz? Oo. Offline? Oo, pagkatapos ng unang bisita.'],
      ['Teknikal na arkitektura at TOR', 'Web app na gumagana offline gamit ang service worker, scoring sa device, at labor-market data para sa 303 trabaho sa 18 rehiyon. Dokumentado para sa auditors ang buong Terms of Reference.'],
    ],
    staff: 'Staff?', signin: 'Mag-sign in',
  },
};

// Vibe Check matches come from the Level 2 job data, so tiers, PSCI and pay stay consistent.
const tileJobs: [string, string][] = [
  [icTools, 'it-support-specialist'], [icLaptop, 'junior-web-developer'],
  [icChip, 'electronics-engineering-technician'], [icHands, 'contact-center-agent'],
];
const tiles = tileJobs.map(([icon, id]) => {
  const c = CAREERS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown career ${id}`);
  const { tier } = careerTier(c);
  const tierLbl = tier === 'ready' ? 'SHS-Ready' : tier === 'bridge' ? 'SHS-Plus-Bridge' : 'Postsecondary';
  const level = c.psci !== null ? `PSCI ${c.psci}` : c.pqf ? `PQF ${c.pqf[0]}–${c.pqf[1]}` : '';
  const pay = careerPay(c);
  return { icon, id, job: c.title, tier: `${tierLbl} · ${level}`, pay: pay.kind === 'none' ? null : formatPeso(pay.amount) };
});
const statIcons = [icJeep, icKubo, icSalakot, icParol];
const levelIcons = [icSun, icJeep, icParol, icSalakot];
const offsets = ['md:translate-x-0', 'md:-translate-x-24', 'md:translate-x-0', 'md:translate-x-24'];
const levelPaths = ['/quiz', '/careers', '/compare', '/pathway'] as const;

function Img({ src, alt = '', className = '' }: { src: string; alt?: string; className?: string }) {
  return <img src={src} alt={alt} className={className} loading="lazy" draggable={false} />;
}

function Seal({ className = '' }: { className?: string }) {
  const [ok, setOk] = useState(true);
  if (ok) return <img src="/favicon.png" alt="Philippine Qualifications Framework logo" className={className} onError={() => setOk(false)} />;
  return <span className={`${className} grid place-items-center font-black text-tg-blue`}>PQF</span>;
}


export function TanglawLanding() {
  const [lang, setLang] = useState<Lang>('en');
  const [view, setView] = useState<View>('new');
  const [xp, setXp] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const [tab, setTab] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const t = T[lang];
  const navigate = useNavigate();
  const done = view === 'done';
  const real = done && result !== null;
  const topTypes = real ? rankTypes(result.scores).slice(0, 3) : [];

  // Saved language and quiz result live on the device; read them after hydration.
  useEffect(() => {
    const l = loadLang();
    if (l) setLang(l);
    const r = loadResult();
    if (r) { setResult(r); setView('done'); setXp(125); }
  }, []);
  const changeLang = (l: Lang) => { setLang(l); saveLang(l); };

  const addXp = (n: number) => setXp((x) => Math.min(x + n, 125));
  const pick = (i: number) => { if (picked === null) addXp(25); setPicked(i); setBurst((b) => b + 1); };
  const scrollBehavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  const home = () => window.scrollTo({ top: 0, behavior: scrollBehavior() });
  const toggleView = (v: View) => { setView(v); setXp(v === 'done' ? 125 : picked !== null ? 25 : 0); };
  const navIds = ['quest', 'quest', 'vibe', 'counselors'];
  const tabIds = ['top', 'vibe', 'quest', 'counselors'];
  const tabIcons = [icSun, icJeep, icParol, icSalakot];

  return (
    <div id="top" className="min-h-screen bg-tg-card font-tg text-tg-ink pb-24 md:pb-0">
      <header className="sticky top-0 z-50 border-b-2 border-tg-line bg-tg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 md:flex">
          <button onClick={() => home()} className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue" aria-label="TANGLAW home">
            <Seal className="h-9 w-9 shrink-0 object-contain" />
            <span className="truncate text-xl font-black tracking-tight text-tg-blue">TANGLAW</span>
          </button>
          <nav className="hidden md:flex flex-1 justify-center gap-6 text-sm font-extrabold uppercase tracking-wide text-tg-muted">
            {t.nav.map((l, i) => i === 1
              ? <Link key={l} to="/careers" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-1 hover:text-tg-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue">{l}</Link>
              : <button key={l} onClick={() => go(navIds[i] ?? 'top')} className="min-h-11 whitespace-nowrap rounded-lg px-1 hover:text-tg-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue">{l}</button>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3 font-black">
            <span className="hidden sm:flex items-center gap-1 text-tg-gold-lip" title="Streak"><Img src={icSun} className="h-6 w-6" />{done ? 1 : 0}</span>
            <span className="flex items-center gap-1 text-tg-blue" title="XP"><Img src={icParol} className="h-6 w-6" />{xp}</span>
            <div className="flex overflow-hidden rounded-xl border-2 border-b-4 border-tg-line text-xs">
              {(['fil', 'en'] as Lang[]).map((l) => (
                <button key={l} onClick={() => changeLang(l)} aria-pressed={lang === l} className={`min-h-11 px-3 py-1 uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tg-blue ${lang === l ? 'bg-tg-blue text-tg-white' : 'text-tg-muted'}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-tg-line bg-tg-bg">
          <div className="mx-auto flex max-w-6xl items-center justify-end gap-2 overflow-x-auto px-4 py-1 text-[11px] font-bold text-tg-muted">
            <span className="shrink-0">{t.viewLbl}:</span>
            {([['new', t.vNew], ['done', t.vDone]] as [View, string][]).map(([v, l]) => (
              <button key={v} onClick={() => toggleView(v)} aria-pressed={view === v} className={`min-h-11 shrink-0 rounded-full px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue ${view === v ? 'bg-tg-ink text-tg-white' : 'border border-tg-lip'}`}>{l}</button>
            ))}
          </div>
        </div>
      </header>

      {done && (
        <section aria-label="maTANGLAWin" className="mx-auto max-w-6xl px-4">
          <Matanglawin key={real ? result.completedAt : 'demo'} result={real ? result : null} lang={lang} demo={!real} />
        </section>
      )}

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 md:grid-cols-[1.1fr_1fr] md:py-14">
        <div className="min-w-0">
          <div className="rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue px-4 py-3 text-tg-white">
            <p className="text-xs font-extrabold uppercase tracking-wider opacity-80">{t.unit}</p>
            <h1 className="mt-1 text-3xl font-black leading-tight sm:text-4xl md:text-5xl">{t.h1}</h1>
          </div>
          <p className="mt-5 max-w-lg text-lg font-bold text-tg-muted">{t.sub}</p>
          {done ? (
            <div className="tg-card tg-in mt-6 flex gap-4 border-tg-gold p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
              <Img src={awiLaughing} alt="Awi, the lawin, laughing" className="h-24 w-24 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="text-xs font-black text-tg-blue">Awi</p>
                <p className="text-lg font-black">{real ? t.realWelcome : t.welcome}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(real ? topTypes.map((k) => TYPE_TEXT[lang][k].name) : t.traits).map((r) => <span key={r} className="rounded-full border-2 border-tg-gold px-2.5 py-0.5 text-xs font-extrabold">{r}</span>)}
                </div>
                {real ? (
                  <p className="mt-2 text-sm font-bold text-tg-muted">{t.yourCode} <b className="text-tg-ink">{result.code}</b>.</p>
                ) : (
                  <p className="mt-2 text-sm font-bold text-tg-muted">{t.welcomeSub} <b className="text-tg-ink">IT Support Specialist</b>, ₱30,000/mo ({t.typical}).</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {real ? (
                    <Link to="/quiz" className={`${btnBlue} px-4 py-2 text-xs`}>{t.seeResults}</Link>
                  ) : (
                    <Link to="/careers" className={`${btnBlue} px-4 py-2 text-xs`}>{t.explorer}</Link>
                  )}
                  <Link to="/pathway" className={`${btnWhite} px-4 py-2 text-xs`}>{t.planner}</Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              <Link to="/quiz" className={`${btnBlue} px-8 py-4 text-lg`}>{t.cta}</Link>
              <p className="text-sm font-bold text-tg-muted">{t.tag}</p>
            </div>
          )}
          <Link to="/careers" className="mt-4 inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-extrabold text-tg-blue hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue">{t.link} →</Link>
        </div>

        <div id="vibe" className="relative scroll-mt-28">
          <Img src={awiHappy} alt="Awi, the lawin" className="absolute -top-14 right-2 hidden h-28 w-28 object-contain sm:block" />
          <div className="tg-card relative p-5 sm:p-6">
            <h2 className="pr-24 text-2xl font-black">{t.vibeTitle}</h2>
            <p className="mt-1 font-bold text-tg-muted">{t.vibePrompt}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {tiles.map((tile, i) => (
                <button key={i} onClick={() => pick(i)} aria-pressed={picked === i}
                  className={`tg-press flex flex-col items-center rounded-2xl border-2 p-3 text-center text-sm font-extrabold ${picked === i ? 'border-tg-blue bg-tg-bg text-tg-blue' : 'border-tg-line bg-tg-card hover:bg-tg-bg'}`}
                  style={{ borderBottomColor: picked === i ? 'var(--tg-blue-lip)' : 'var(--tg-lip)' }}>
                  <Img src={tile.icon} className="h-14 w-14 object-contain" />
                  <span className="mt-1">{t.tiles[i]}</span>
                </button>
              ))}
            </div>
            {burst > 0 && <span key={burst} className="tg-pop pointer-events-none absolute right-6 top-6 rounded-full bg-tg-gold px-3 py-1 text-sm font-black text-tg-ink">{t.earned}</span>}
            {picked !== null && (
              <div key={picked} className="tg-in mt-4 rounded-2xl border-2 border-b-4 border-tg-gold bg-tg-bg p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
                <p className="text-xs font-black uppercase tracking-wide text-tg-gold-lip">{t.match}</p>
                <p className="text-xl font-black">{tiles[picked].job}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-extrabold">
                  <span className="rounded-lg bg-tg-blue px-2 py-1 text-tg-white">{tiles[picked].tier}</span>
                  <span className="rounded-lg bg-tg-red px-2 py-1 text-tg-white">{tiles[picked].pay ? `${t.pay}: ${tiles[picked].pay}/mo` : t.noPay}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-tg-muted">{t.next}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quest map: winding path */}
      <section id="quest" className="scroll-mt-24 bg-tg-bg py-12">
        <div className="mx-auto max-w-3xl px-4">
          <div className="flex items-center gap-3">
            <span className="h-0.5 flex-1 bg-tg-line" /><h2 className="text-center text-2xl font-black text-tg-muted sm:text-3xl">{t.mapTitle}</h2><span className="h-0.5 flex-1 bg-tg-line" />
          </div>
          <p className="mt-1 text-center font-bold text-tg-muted">{t.mapSub}</p>
          <div className="relative mt-10 flex flex-col items-center gap-6">
            <Img src={done ? awiLaughing : awiHappy} alt="Awi, the lawin" className="absolute right-0 top-24 hidden h-36 w-36 object-contain md:block" />
            {t.levels.map(([title, desc], i) => {
              const n = i + 1;
              const active = n === 1 && !done;
              const unlocked = done || n === 1;
              return (
                <div key={n} className={`flex flex-col items-center ${offsets[i]}`}>
                  {i === 2 && <div className="mb-6 flex flex-col items-center"><Img src={icChest} alt={t.chest} className={`h-16 w-16 object-contain ${done ? '' : 'grayscale opacity-60'}`} /></div>}
                  <div className={`relative ${active ? 'rounded-full p-2 ring-8 ring-tg-line' : ''}`}>
                    {n === 1 || unlocked ? (
                      <Link to={levelPaths[i] ?? '/quiz'} aria-label={`${t.lvl} ${n}: ${title}`}
                        className="grid h-20 w-20 place-items-center rounded-full border-b-8 border-tg-blue-lip bg-tg-blue text-tg-white transition-transform active:translate-y-1 active:border-b-4 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">
                        {done ? <Check className="h-9 w-9" strokeWidth={4} /> : <Img src={levelIcons[i] ?? icSun} className="h-12 w-12 object-contain" />}
                      </Link>
                    ) : (
                      <button
                        type="button" aria-disabled="true"
                        aria-label={`${t.lvl} ${n}: ${title}`}
                        className={`grid h-20 w-20 place-items-center rounded-full border-b-8 transition-transform active:translate-y-1 active:border-b-4 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold ${unlocked ? 'bg-tg-blue border-tg-blue-lip text-tg-white' : 'bg-tg-line border-tg-lip text-tg-muted cursor-default'}`}>
                        {done ? <Check className="h-9 w-9" strokeWidth={4} /> : unlocked ? <Img src={levelIcons[i] ?? icSun} className="h-12 w-12 object-contain" /> : <Lock className="h-7 w-7" strokeWidth={3} />}
                      </button>
                    )}
                  </div>
                  <div className={`tg-in mt-3 w-72 max-w-[85vw] rounded-2xl p-4 ${active ? 'border-b-4 border-tg-blue-lip bg-tg-blue text-tg-white' : 'tg-card'}`}>
                    <p className={`text-[11px] font-black uppercase tracking-wider ${active ? 'opacity-80' : 'text-tg-muted'}`}>{t.lvl} {n} {t.of}</p>
                    <p className="text-lg font-black leading-tight">{title}</p>
                    <p className={`mt-1 text-sm font-bold ${active ? 'opacity-90' : 'text-tg-muted'}`}>{desc}</p>
                    <div className="mt-3">
                      {active ? (
                        <Link to="/quiz" className="tg-press inline-flex min-h-11 w-full items-center justify-center rounded-xl border-tg-lip bg-tg-card px-4 py-2.5 text-sm font-black uppercase text-tg-blue focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.start}</Link>
                      ) : unlocked ? (
                        n === 1 ? (
                        <Link to="/quiz" className={`${btnBlue} w-full px-4 py-2.5 text-sm`}>{real ? t.seeResults : t.replay}</Link>
                      ) : (
                        <Link to={levelPaths[i] ?? '/careers'} className={`${btnBlue} w-full px-4 py-2.5 text-sm`}>{t.open}</Link>
                      )
                      ) : (
                        <span className="flex items-center justify-center gap-1.5 rounded-xl bg-tg-line px-3 py-2 text-xs font-extrabold text-tg-muted"><Lock className="h-3.5 w-3.5" />{t.locked}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Counselors */}
      <section id="counselors" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12">
        <div className="flex items-center gap-3">
          <Img src={icKubo} className="h-14 w-14 shrink-0 object-contain" />
          <div className="min-w-0"><h2 className="text-2xl font-black">{t.cTitle}</h2><p className="font-bold text-tg-muted">{t.cSub}</p></div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {t.stats.map(([v, l], i) => (
            <div key={i} className="tg-card flex items-center gap-3 p-4">
              <Img src={statIcons[i]} className="h-10 w-10 shrink-0 object-contain" />
              <div className="min-w-0"><p className="text-xl font-black text-tg-blue sm:text-2xl">{v}</p><p className="text-xs font-bold text-tg-muted">{l}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {t.drawers.map(([title, body]) => (
            <details key={title} className="tg-card group p-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue">
                <span className="min-w-0">{title}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-tg-blue transition-transform group-open:rotate-180" strokeWidth={3} />
              </summary>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-tg-muted">{body}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-xs font-bold text-tg-muted">
          {t.staff} <Link to="/" hash="login" className="text-tg-blue underline">{t.signin}</Link>
        </p>
      </section>

      <nav aria-label="Student navigation" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 gap-1 border-t-2 border-tg-line bg-tg-card px-2 pt-1.5 md:hidden" style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}>
        {t.tabs.map((l, i) => (
          <button key={i} onClick={() => { if (i === 1) { void navigate({ to: '/careers' }); return; } setTab(i); if (i === 0) home(); else go(tabIds[i] ?? 'top'); }}
            aria-current={tab === i ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1 text-[11px] font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tg-blue ${tab === i ? 'border-tg-blue bg-tg-bg text-tg-blue' : 'border-transparent text-tg-muted'}`}>
            <Img src={tabIcons[i]} className="h-7 w-7 object-contain" />{l}
          </button>
        ))}
      </nav>
    </div>
  );
}
