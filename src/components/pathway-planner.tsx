import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, getRouteApi } from '@tanstack/react-router';
import { ArrowLeft, Check, Printer } from 'lucide-react';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import icKubo from '@/assets/icon-kubo.png';
import icTools from '@/assets/icon-tools.png';
import icSalakot from '@/assets/icon-salakot.png';
import icHands from '@/assets/icon-hands.png';
import icParol from '@/assets/icon-parol.png';
import icJeep from '@/assets/icon-jeepney.png';
import icClipboard from '@/assets/icon-clipboard.png';
import { CAREER_TEXT } from '@/components/career-explorer';
import { TYPE_TEXT } from '@/components/riasec-quiz';
import { Img, LangSwitch, TierBadge, careerIcon } from '@/components/tanglaw-ui';
import { CAREERS, STRANDS, TIERS, careerPay, careerTier, formatPeso, loadShortlist, pqfLabel, type Career } from '@/lib/careers';
import {
  buildPathway, loadPlan, otherPaths, parseStrand, pickTarget, savePlan, strandFits,
  type PathStep, type Training,
} from '@/lib/pathway';
import { loadLang, loadResult, rankTypes, saveLang, type QuizLang, type QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';

const route = getRouteApi('/pathway');

type Trained = Exclude<Training, 'none'>;

const T = {
  en: {
    back: 'Quest Map', level: 'Level 4 · Map Your Pathway', title: 'Map Your Pathway',
    helloPick: 'Pick a goal job and your SHS strand. I’ll map the steps from Grade 12 to get there.',
    helloReady: (job: string, n: number) => `Here’s your route to ${job} in ${n} steps. Each job step climbs by no more than 2 PSCI points, so every climb is realistic.`,
    setup: 'Plan setup', goal: 'Your goal job', goalPh: 'Choose a goal job…', strand: 'Your SHS strand', strandPh: 'Not sure yet',
    quick: 'From your shortlist', findMore: 'Find more jobs in Level 2',
    empty: 'Pick a goal job to see your route.', emptySub: 'Not sure yet? Take Level 1 or save jobs in Level 2 first.',
    takeQuiz: 'Take Level 1', explore: 'Explore jobs',
    viewRoute: 'View updated route', routeTitle: 'Your route', stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
    updated: (job: string, n: number) => `Route updated: ${n} steps to ${job}.`,
    shs: 'Grade 11 and 12', shsIn: (s: string) => `Finish Senior High in ${s}.`, shsAny: 'Finish Senior High in your strand.',
    have: 'What you already have',
    training: { short: 'Short course', degree: 'College degree or higher', upskill: 'Build new skills while working' } as Record<Trained, string>,
    trainingBody: {
      short: 'A TESDA NC, an industry certificate or a bootcamp.',
      degree: 'A college degree, a license or more years of study.',
      upskill: 'Add these skills through work, short training or a certification.',
    } as Record<Trained, string>,
    need: 'What you still need', qual: 'Qualification it links to',
    firstJob: 'First job', nextJob: 'Next job', goalJob: 'Your goal',
    carry: 'Skills you carry over', learn: 'New skills to learn', asks: 'Skills employers ask for',
    applyNow: 'You can apply right after Grade 12.',
    growTitle: 'After that: where you can grow', growNone: 'This is the top of TANGLAW’s current job list for this industry. More jobs will appear as the data grows.',
    mapThis: 'Map this', mapLbl: (j: string) => `Make ${j} my goal job`,
    oneStep: 'No job in TANGLAW’s current list sits within 2 PSCI points below this one, so the route goes from Grade 12 through training straight to this job.',
    provisional: 'Some tiers here are provisional: they come from the job’s PQF link because no PSCI score is published yet.',
    rule: 'Job steps climb by at most 2 PSCI points (PSCI paper §6.3), like the example route in §6.2.',
    fit: (s: string) => `${s} is a common starting strand for this job.`,
    miss: (s: string, list: string) => `This job usually starts from ${list}. You can still get there from ${s}, with extra bridging.`,
    strandDraft: 'Strand links are drafts until counselors validate them.',
    otherTitle: 'Other paths to keep open', otherSub: 'Plans change. These jobs also fit your shortlist, interests or strand.',
    summaryTitle: 'Summary for your guidance counselor', summarySub: 'Show this to your counselor or print it. Nothing is sent anywhere.',
    print: 'Print or save as PDF', sumCode: 'Holland code', sumNoQuiz: 'Level 1 not taken yet', sumStrand: 'SHS strand', sumNotSet: 'Not set yet',
    sumGoal: 'Goal job', sumTier: 'Readiness', sumPay: 'Monthly pay', sumSteps: 'Route', sumOthers: 'Other paths', sumSources: 'Sources', sumDate: 'Prepared',
    stepShort: { none: 'Apply right after Grade 12', short: 'After a short course', degree: 'After a degree', upskill: 'After building new skills' } as Record<Training, string>,
    sources: 'PSCI Technical Paper v3.0 (July 2026) §4.1, §6.2–6.3; Philippine Skills Taxonomy Pilot TOR (21 Sept 2026) §V, Annex B. Interest codes and strand links are TANGLAW drafts.',
    doneTitle: 'Your pathway is mapped!', doneBody: 'Change your goal any time. Your plan is saved on this device.',
    toMap: 'Back to Quest Map', privacy: 'Your plan stays on this device.',
  },
  fil: {
    back: 'Quest Map', level: 'Level 4 · Planuhin ang Daan', title: 'Planuhin ang Daan',
    helloPick: 'Pumili ng target na trabaho at ng SHS strand mo. Ilalatag ko ang mga hakbang mula Grade 12 hanggang doon.',
    helloReady: (job: string, n: number) => `Ito ang daan mo papuntang ${job} sa ${n} hakbang. Hanggang 2 PSCI points lang ang taas ng bawat hakbang sa trabaho, kaya makatotohanan ang bawat akyat.`,
    setup: 'Ayusin ang plano', goal: 'Target na trabaho', goalPh: 'Pumili ng target na trabaho…', strand: 'SHS strand mo', strandPh: 'Hindi pa sigurado',
    quick: 'Mula sa shortlist mo', findMore: 'Maghanap pa ng trabaho sa Level 2',
    empty: 'Pumili ng target na trabaho para makita ang daan mo.', emptySub: 'Hindi pa sigurado? Sagutan ang Level 1 o mag-save ng trabaho sa Level 2.',
    takeQuiz: 'Sagutan ang Level 1', explore: 'Tumingin ng trabaho',
    viewRoute: 'Tingnan ang bagong daan', routeTitle: 'Ang daan mo', stepOf: (i: number, n: number) => `Hakbang ${i} sa ${n}`,
    updated: (job: string, n: number) => `Na-update ang daan: ${n} hakbang papuntang ${job}.`,
    shs: 'Grade 11 at 12', shsIn: (s: string) => `Tapusin ang Senior High sa ${s}.`, shsAny: 'Tapusin ang Senior High sa strand mo.',
    have: 'Ano na ang meron ka',
    training: { short: 'Maikling kurso', degree: 'College degree o mas mataas', upskill: 'Magdagdag ng skills habang nagtatrabaho' } as Record<Trained, string>,
    trainingBody: {
      short: 'TESDA NC, industry certificate o bootcamp.',
      degree: 'College degree, lisensya o ilan pang taon ng pag-aaral.',
      upskill: 'Matutunan ang mga skills na ito sa trabaho, maikling training o certification.',
    } as Record<Trained, string>,
    need: 'Ano pa ang kailangan', qual: 'Kaugnay na qualification',
    firstJob: 'Unang trabaho', nextJob: 'Susunod na trabaho', goalJob: 'Target mo',
    carry: 'Skills na madadala mo', learn: 'Bagong skills na kailangang matutunan', asks: 'Skills na hinahanap ng employer',
    applyNow: 'Pwede kang mag-apply pagkatapos ng Grade 12.',
    growTitle: 'Pagkatapos: saan ka pwedeng umangat', growNone: 'Ito ang pinakamataas sa kasalukuyang listahan ng TANGLAW para sa industriyang ito. Madadagdagan pa habang lumalago ang datos.',
    mapThis: 'Ito ang planuhin', mapLbl: (j: string) => `Gawing target ang ${j}`,
    oneStep: 'Walang trabaho sa kasalukuyang listahan na nasa loob ng 2 PSCI points sa ibaba nito, kaya mula Grade 12, training, diretso na sa trabahong ito.',
    provisional: 'Pansamantala ang ilang tier dito: galing ito sa PQF link ng trabaho dahil wala pang nailalathalang PSCI score.',
    rule: 'Hanggang 2 PSCI points lang ang taas ng bawat hakbang (PSCI paper §6.3), gaya ng halimbawang daan sa §6.2.',
    fit: (s: string) => `Karaniwang panimulang strand ang ${s} para sa trabahong ito.`,
    miss: (s: string, list: string) => `Karaniwang nagsisimula ang trabahong ito sa ${list}. Makakarating ka pa rin mula sa ${s}, pero may dagdag na bridging.`,
    strandDraft: 'Draft pa ang mga strand link hangga’t hindi pa napapatunayan ng mga counselor.',
    otherTitle: 'Iba pang daan na pwedeng buksan', otherSub: 'Nagbabago ang plano. Bagay din ang mga ito sa shortlist, hilig o strand mo.',
    summaryTitle: 'Buod para sa guidance counselor mo', summarySub: 'Ipakita ito sa counselor mo o i-print. Walang ipinapadala kahit saan.',
    print: 'I-print o i-save bilang PDF', sumCode: 'Holland code', sumNoQuiz: 'Hindi pa nasasagutan ang Level 1', sumStrand: 'SHS strand', sumNotSet: 'Hindi pa naitakda',
    sumGoal: 'Target na trabaho', sumTier: 'Kahandaan', sumPay: 'Buwanang sahod', sumSteps: 'Daan', sumOthers: 'Iba pang daan', sumSources: 'Mga pinagkunan', sumDate: 'Inihanda',
    stepShort: { none: 'Mag-apply pagkatapos ng Grade 12', short: 'Pagkatapos ng maikling kurso', degree: 'Pagkatapos ng degree', upskill: 'Pagkatapos magdagdag ng skills' } as Record<Training, string>,
    sources: 'PSCI Technical Paper v3.0 (Hulyo 2026) §4.1, §6.2–6.3; Philippine Skills Taxonomy Pilot TOR (21 Set 2026) §V, Annex B. Draft ng TANGLAW ang mga interest code at strand link.',
    doneTitle: 'Naplano na ang daan mo!', doneBody: 'Pwede mong palitan ang target anumang oras. Naka-save ang plano mo sa device na ito.',
    toMap: 'Bumalik sa Quest Map', privacy: 'Nasa device mo lang ang plano mo.',
  },
};

const TRAINING_ICON: Record<Trained, string> = { short: icTools, degree: icSalakot, upskill: icHands };

function Chips({ label, items, tone }: { label: string; items: string[]; tone: 'carry' | 'learn' }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-2">
      <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {items.map((s) => (
          <li key={s} className={`inline-flex items-center gap-1 rounded-lg border-2 px-2 py-0.5 text-xs font-extrabold ${tone === 'carry' ? 'border-tg-blue text-tg-blue' : 'border-tg-line'}`}>
            {tone === 'carry' && <Check className="h-3.5 w-3.5" strokeWidth={4} aria-hidden />}{s}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Milestone({ icon, kicker, title, last, highlight, children }: { icon: string; kicker: string; title: string; last: boolean; highlight?: boolean; children?: ReactNode }) {
  return (
    <li className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-3 pb-5 sm:gap-4">
      {!last && <span aria-hidden className="absolute bottom-0 left-7 top-14 w-1.5 -translate-x-1/2 rounded-full bg-tg-line" />}
      <span aria-hidden className={`relative grid h-14 w-14 place-items-center rounded-full border-b-4 ${highlight ? 'border-tg-gold-lip bg-tg-gold' : 'border-tg-blue-lip bg-tg-blue'}`}>
        <Img src={icon} className="h-9 w-9 object-contain" />
      </span>
      <div className={`min-w-0 rounded-2xl border-2 border-b-4 bg-tg-card p-4 ${highlight ? 'border-tg-gold' : 'border-tg-line'}`}>
        <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{kicker}</p>
        <h3 className="mt-0.5 text-lg font-black leading-tight">{title}</h3>
        {children}
      </div>
    </li>
  );
}

export function PathwayPlanner() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const [lang, setLangState] = useState<QuizLang>('fil');
  const [result, setResult] = useState<QuizResult | null>(null);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState('');
  const [update, setUpdate] = useState<{ job: string; mapped: boolean } | null>(null);
  const confirmation = useRef<HTMLButtonElement>(null);
  const routeHeading = useRef<HTMLHeadingElement>(null);
  const t = T[lang];
  const ct = CAREER_TEXT[lang];
  const types = TYPE_TEXT[lang];

  const target = CAREERS.find((c) => c.id === search.job) ?? null;
  const strand = parseStrand(search.strand);
  const scores = result?.scores ?? null;
  const plan = target ? buildPathway(target) : null;
  const others = target ? otherPaths(target.id, shortlist, scores, strand) : [];
  const shortCareers = shortlist.map((id) => CAREERS.find((c) => c.id === id)).filter((c): c is Career => c !== undefined);

  const setSearch = (next: { job?: string; strand?: string }) =>
    navigate({ to: '.', search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  useEffect(() => {
    const l = loadLang();
    if (l) setLangState(l);
    const r = loadResult();
    setResult(r);
    const sl = loadShortlist();
    setShortlist(sl);
    const saved = loadPlan();
    const job = search.job ?? pickTarget(saved.job, sl, r?.scores ?? null);
    const st = search.strand ?? saved.strand;
    if ((job && !search.job) || (st && !search.strand)) {
      void navigate({ to: '.', search: { ...(job ? { job } : {}), ...(st ? { strand: st } : {}) }, replace: true });
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setToday(new Date().toLocaleDateString(lang === 'fil' ? 'fil-PH' : 'en-PH', { year: 'numeric', month: 'long', day: 'numeric' }));
  }, [lang]);

  useEffect(() => {
    if (hydrated) savePlan({ job: target?.id ?? null, strand });
  }, [hydrated, target?.id, strand]);

  const setLang = (l: QuizLang) => { setLangState(l); saveLang(l); };

  const chooseGoal = (c: Career, mapped: boolean) => {
    setUpdate({ job: c.id, mapped });
    void setSearch({ job: c.id });
  };

  // The selected alternative disappears. Wait for its replacement before moving focus.
  const mappedJob = update?.mapped && update.job === target?.id ? update.job : null;
  useEffect(() => {
    if (!mappedJob) return;
    confirmation.current?.focus({ preventScroll: true });
    confirmation.current?.scrollIntoView({ block: 'nearest' });
  }, [mappedJob]);

  const payText = (c: Career) => {
    const p = careerPay(c);
    if (p.kind === 'none') return ct.noPay;
    return `${formatPeso(p.amount)}${ct.perMonth} · ${p.kind === 'exact' ? ct.exact : ct.band(`${p.band.min}–${p.band.max}`)}`;
  };

  // Milestones: SHS, then a training milestone (when needed) and a job milestone per step, then growth.
  const milestones: { key: string; node: (i: number, n: number, last: boolean) => ReactNode }[] = [];
  if (plan) {
    const first = plan.steps[0];
    milestones.push({
      key: 'shs',
      node: (i, n, last) => (
        <Milestone key="shs" icon={icKubo} kicker={t.stepOf(i, n)} title={t.shs} last={last}>
          <p className="mt-1 text-sm font-bold">{strand ? t.shsIn(strand) : t.shsAny}</p>
          {first?.career.has && (
            <div className="mt-2 rounded-xl border-2 border-tg-blue p-2.5">
              <p className="text-xs font-black uppercase tracking-wider text-tg-blue">{t.have}</p>
              <p className="mt-0.5 text-sm font-bold">{first.career.has[lang]}</p>
            </div>
          )}
        </Milestone>
      ),
    });
    plan.steps.forEach((s: PathStep, idx) => {
      const c = s.career;
      const isGoal = idx === plan.steps.length - 1;
      if (s.training !== 'none') {
        const kind = s.training;
        milestones.push({
          key: `train-${c.id}`,
          node: (i, n, last) => (
            <Milestone key={`train-${c.id}`} icon={TRAINING_ICON[kind]} kicker={t.stepOf(i, n)} title={t.training[kind]} last={last}>
              <p className="mt-1 text-sm font-bold text-tg-muted">{t.trainingBody[kind]}</p>
              {c.needs && (
                <p className="mt-2 text-sm font-bold"><span className="font-black">{t.need}: </span>{c.needs[lang]}</p>
              )}
              {c.pqf && kind !== 'upskill' && (
                <p className="mt-2 text-sm font-bold"><span className="font-black">{t.qual}: </span>{pqfLabel(c.pqf, lang)}</p>
              )}
              <Chips label={t.learn} items={s.learn} tone="learn" />
            </Milestone>
          ),
        });
      }
      milestones.push({
        key: `job-${c.id}`,
        node: (i, n, last) => (
          <Milestone key={`job-${c.id}`} icon={careerIcon(c)} kicker={`${t.stepOf(i, n)} · ${isGoal ? t.goalJob : idx === 0 ? t.firstJob : t.nextJob}`} title={c.title} last={last} highlight={isGoal}>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <TierBadge tier={s.tier} label={ct.tiers[s.tier].short} />
              <span className="text-sm font-black tabular-nums">{payText(c)}</span>
            </div>
            {s.training === 'none' && <p className="mt-2 text-sm font-bold">{t.applyNow}</p>}
            <Chips label={t.carry} items={s.carry} tone="carry" />
            {s.training === 'none' && <Chips label={t.asks} items={s.learn} tone="learn" />}
          </Milestone>
        ),
      });
    });
    milestones.push({
      key: 'grow',
      node: (i, n, last) => (
        <Milestone key="grow" icon={icParol} kicker={t.stepOf(i, n)} title={t.growTitle} last={last}>
          {plan.next.length === 0 ? (
            <p className="mt-1 text-sm font-bold text-tg-muted">{t.growNone}</p>
          ) : (
            <ul className="mt-2 grid gap-2">
              {plan.next.map((c) => (
                <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)] min-[480px]:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border-2 border-tg-line p-2">
                  <Img src={careerIcon(c)} className="h-9 w-9 object-contain" />
                  <span className="min-w-0">
                    <span className="block font-black leading-tight">{c.title}</span>
                    <span className="mt-1 inline-block max-w-full"><TierBadge tier={careerTier(c).tier} label={ct.tiers[careerTier(c).tier].short} /></span>
                  </span>
                  <button type="button" onClick={() => chooseGoal(c, true)} aria-label={t.mapLbl(c.title)} className={`${btnWhite} col-span-full px-3 py-2 text-xs min-[480px]:col-auto`}>{t.mapThis}</button>
                </li>
              ))}
            </ul>
          )}
        </Milestone>
      ),
    });
  }
  const n = milestones.length;
  const status = target && update?.job === target.id ? t.updated(target.title, n) : '';

  return (
    <div className="min-h-screen bg-tg-bg font-tg text-tg-ink print:bg-tg-card">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-tg-blue focus:px-3 focus:py-2 focus:text-tg-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b-2 border-tg-line bg-tg-card print:hidden">
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2">
          <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-tg-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
            <ArrowLeft className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
            <img src="/favicon.png" alt="" className="h-8 w-8 shrink-0 object-contain" width={64} height={64} />
            <span className="truncate text-lg font-black">{t.back}</span>
          </Link>
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-4xl px-4 pb-16 pt-6 print:p-0">
        <div className="print:hidden">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Img src={plan ? awiLaughing : awiHappy} alt={plan ? 'Awi, the lawin, laughing' : 'Awi, the lawin'} eager className="h-20 w-20 object-contain sm:h-24 sm:w-24" />
            <div className="relative rounded-2xl border-2 border-tg-line bg-tg-card px-4 py-3">
              <span aria-hidden className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-tg-line bg-tg-card" />
              <p className="mb-1 text-xs font-black text-tg-blue">Awi</p>
            <p className="font-extrabold leading-snug">{plan && target ? t.helloReady(target.title, n) : t.helloPick}</p>
            </div>
          </div>

          <p className="mt-6 text-xs font-black uppercase tracking-wider text-tg-muted">{t.level}</p>
          <h1 className="mt-1 text-3xl font-black text-tg-blue sm:text-4xl">{t.title}</h1>

          {/* Setup */}
          <section aria-label={t.setup} className="tg-card mt-5 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="goal-job" className="mb-1 block text-xs font-black uppercase tracking-wider text-tg-muted">{t.goal}</label>
                <select id="goal-job" value={target?.id ?? ''}
                  onChange={(e) => {
                    const career = CAREERS.find((x) => x.id === e.target.value);
                    if (career) return chooseGoal(career, false);
                    setUpdate(null);
                    void setSearch({ job: '' });
                  }}
                  className="min-h-11 w-full rounded-xl border-2 border-b-4 border-tg-lip bg-tg-card px-3 py-2 font-extrabold text-tg-ink focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40">
                  <option value="">{t.goalPh}</option>
                  {TIERS.map((tier) => (
                    <optgroup key={tier} label={`${ct.tiers[tier].short} · ${ct.tiers[tier].name}`}>
                      {CAREERS.filter((c) => careerTier(c).tier === tier).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label htmlFor="strand" className="mb-1 block text-xs font-black uppercase tracking-wider text-tg-muted">{t.strand}</label>
                <select id="strand" value={strand ?? ''} onChange={(e) => void setSearch({ strand: e.target.value })}
                  className="min-h-11 w-full rounded-xl border-2 border-b-4 border-tg-lip bg-tg-card px-3 py-2 font-extrabold text-tg-ink focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40">
                  <option value="">{t.strandPh}</option>
                  {STRANDS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {shortCareers.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.quick}</p>
                <ul className="mt-1.5 flex flex-wrap gap-2">
                  {shortCareers.map((c) => (
                    <li key={c.id}>
                      <button type="button" onClick={() => chooseGoal(c, false)} aria-pressed={target?.id === c.id}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-b-4 px-3 py-1.5 text-sm font-black focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40 ${target?.id === c.id ? 'border-tg-blue-lip bg-tg-blue text-tg-white' : 'border-tg-lip bg-tg-card text-tg-ink hover:bg-tg-bg'}`}>
                        <Img src={careerIcon(c)} className="h-6 w-6 object-contain" />{c.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link to="/careers" className="mt-3 inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-extrabold text-tg-blue hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">{t.findMore} →</Link>
          </section>

          <p className="sr-only" role="status" aria-live="polite">{mappedJob ? null : status}</p>

          {!plan && (
            <div className="tg-card mt-4 p-5 text-center">
              <p className="text-lg font-black">{t.empty}</p>
              <p className="mt-1 text-sm font-bold text-tg-muted">{t.emptySub}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link to="/quiz" className={`${btnBlue} px-4 py-2.5 text-sm`}>{t.takeQuiz}</Link>
                <Link to="/careers" className={`${btnWhite} px-4 py-2.5 text-sm`}>{t.explore}</Link>
              </div>
            </div>
          )}

          {plan && target && (
            <>
              {strand && (
                <p className={`mt-4 rounded-2xl border-2 p-3 text-sm font-bold ${strandFits(target, strand) ? 'border-tg-blue bg-tg-card' : 'border-tg-gold bg-tg-gold-soft'}`}>
                  {strandFits(target, strand) ? t.fit(strand) : t.miss(strand, target.strands.join(', '))} <span className="font-semibold">{t.strandDraft}</span>
                </p>
              )}

              <section aria-labelledby="route-h" className="mt-6">
                <h2 id="route-h" ref={routeHeading} tabIndex={-1} className="scroll-mt-20 rounded-lg text-2xl font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">{t.routeTitle}</h2>
                <ol className="mt-4" data-testid="route">
                  {milestones.map((m, i) => m.node(i + 1, n, i === n - 1))}
                </ol>
                <div className="space-y-1 text-xs font-bold text-tg-muted">
                  {plan.steps.length === 1 && plan.steps[0]?.training !== 'none' && <p>{t.oneStep}</p>}
                  {plan.provisional && <p>{t.provisional}</p>}
                  <p>{t.rule}</p>
                </div>
              </section>

              {mappedJob && (
                <button
                  ref={confirmation}
                  type="button"
                  className={`${btnWhite} mt-4 w-full scroll-mt-24 scroll-mb-4 flex-col gap-1 px-4 py-3 text-sm print:hidden`}
                  onClick={() => {
                    routeHeading.current?.focus({ preventScroll: true });
                    routeHeading.current?.scrollIntoView({ block: 'start' });
                    setUpdate(null);
                  }}
                >
                  <span className="font-semibold text-tg-ink">{status}</span>
                  {t.viewRoute}
                </button>
              )}

              {others.length > 0 && (
                <section aria-labelledby="other-h" className="tg-card mt-6 p-4 sm:p-5">
                  <h2 id="other-h" className="flex items-center gap-2 text-xl font-black"><Img src={icJeep} className="h-8 w-8 shrink-0 object-contain" />{t.otherTitle}</h2>
                  <p className="mt-1 text-sm font-bold text-tg-muted">{t.otherSub}</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                    {others.map((c) => {
                      const tier = careerTier(c).tier;
                      return (
                        <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded-2xl border-2 border-tg-line p-3 sm:grid-cols-1">
                          <Img src={careerIcon(c)} className="h-10 w-10 object-contain" />
                          <div className="min-w-0">
                            <p className="font-black leading-tight">{c.title}</p>
                            <div className="mt-1.5"><TierBadge tier={tier} label={ct.tiers[tier].short} /></div>
                            <button type="button" onClick={() => chooseGoal(c, true)} aria-label={t.mapLbl(c.title)} className={`${btnWhite} mt-2 w-full px-3 py-2 text-xs`}>{t.mapThis}</button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        {plan && target && (
          <section aria-labelledby="sum-h" data-testid="counselor-summary" className="tg-card mt-6 p-4 sm:p-5 print:mt-0 print:border-0 print:shadow-none">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
              <Img src={icClipboard} className="h-10 w-10 object-contain" />
              <div className="min-w-0">
                <h2 id="sum-h" className="text-xl font-black leading-tight">{t.summaryTitle}</h2>
                <p className="mt-0.5 text-sm font-bold text-tg-muted">TANGLAW · {t.summarySub}</p>
              </div>
            </div>
            <dl className="mt-4 grid gap-x-4 gap-y-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="font-black text-tg-muted">{t.sumCode}</dt>
              <dd className="font-bold">{result && scores ? `${result.code} · ${rankTypes(scores).slice(0, 3).map((k) => types[k].name).join(', ')}` : t.sumNoQuiz}</dd>
              <dt className="font-black text-tg-muted">{t.sumStrand}</dt>
              <dd className="font-bold">{strand ?? t.sumNotSet}</dd>
              <dt className="font-black text-tg-muted">{t.sumGoal}</dt>
              <dd className="font-bold">{target.title}</dd>
              <dt className="font-black text-tg-muted">{t.sumTier}</dt>
              <dd className="font-bold">{ct.tiers[careerTier(target).tier].short} · {ct.tiers[careerTier(target).tier].name}</dd>
              <dt className="font-black text-tg-muted">{t.sumPay}</dt>
              <dd className="font-bold">{payText(target)}</dd>
              <dt className="font-black text-tg-muted">{t.sumSteps}</dt>
              <dd>
                <ol className="list-decimal space-y-0.5 pl-5 font-bold">
                  <li>{t.shs}{strand ? ` · ${strand}` : ''}</li>
                  {plan.steps.map((s) => <li key={s.career.id}>{s.career.title} · {t.stepShort[s.training]}</li>)}
                </ol>
              </dd>
              {others.length > 0 && (
                <>
                  <dt className="font-black text-tg-muted">{t.sumOthers}</dt>
                  <dd className="font-bold">{others.map((c) => c.title).join(' · ')}</dd>
                </>
              )}
              <dt className="font-black text-tg-muted">{t.sumSources}</dt>
              <dd className="text-xs font-semibold leading-relaxed text-tg-muted">{t.sources}{plan.provisional ? ` ${t.provisional}` : ''}</dd>
              {today && (
                <>
                  <dt className="font-black text-tg-muted">{t.sumDate}</dt>
                  <dd className="font-bold">{today}</dd>
                </>
              )}
            </dl>
            <button type="button" onClick={() => window.print()} className={`${btnBlue} mt-4 w-full gap-2 px-4 py-3 text-sm sm:w-auto print:hidden`}>
              <Printer className="h-5 w-5" aria-hidden />{t.print}
            </button>
          </section>
        )}

        <div className="print:hidden">
          {plan && (
            <div className="mt-10 rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue p-5 text-tg-white">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <Img src={awiLaughing} className="h-16 w-16 object-contain" />
                <div className="min-w-0">
                  <h2 className="text-xl font-black leading-tight">{t.doneTitle}</h2>
                  <p className="mt-1 text-sm font-bold opacity-90">{t.doneBody}</p>
                </div>
              </div>
              <Link to="/" hash="quest" className="tg-press mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-tg-lip bg-tg-card px-6 py-3 font-black uppercase tracking-wide text-tg-blue focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.toMap}</Link>
            </div>
          )}
          <p className="mt-6 flex items-center gap-2 text-sm font-bold text-tg-muted">
            <Img src={icKubo} className="h-8 w-8 shrink-0 object-contain" />{t.privacy}
          </p>
        </div>
      </main>
    </div>
  );
}
