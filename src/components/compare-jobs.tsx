import { useEffect, useState, type ReactNode } from 'react';
import { Link, getRouteApi } from '@tanstack/react-router';
import { ArrowLeft, Plus, X } from 'lucide-react';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import icChest from '@/assets/icon-chest.png';
import icSalakot from '@/assets/icon-salakot.png';
import icKubo from '@/assets/icon-kubo.png';
import icJeep from '@/assets/icon-jeepney.png';
import icParol from '@/assets/icon-parol.png';
import { CAREER_TEXT } from '@/components/career-explorer';
import { TYPE_ICONS, TYPE_TEXT } from '@/components/riasec-quiz';
import { Img, LangSwitch, MatchMeter, TierBadge, careerIcon } from '@/components/tanglaw-ui';
import {
  CAREERS, PSCI_BANDS, TIERS, careerPay, careerTier, formatPeso, loadShortlist, matchCareer, pqfLabel, psciBand,
  type Career, type Tier,
} from '@/lib/careers';
import {
  MAX_COMPARE, bestMatch, careersByIds, highestPay, maxPay, parseCompareIds, quickestToReach, sharedSkills, uniqueSkills,
} from '@/lib/compare';
import { loadLang, loadResult, saveLang, type QuizLang, type QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';

const route = getRouteApi('/compare');
const LETTERS = ['A', 'B', 'C'];

const T = {
  en: {
    back: 'Quest Map', level: 'Level 3 · Compare Pay & Skills', title: 'Compare Pay & Skills',
    helloPick: 'Pick 2 or 3 jobs and I’ll put them side by side: pay, how soon you can start, and the skills they share.',
    helloReady: 'Here’s how your jobs stack up. Same facts for every job, straight from the DepEd PSCI paper and TOR.',
    picked: 'Jobs you are comparing', add: 'Add a job to compare', addPh: 'Choose a job…', full: 'You can compare up to 3 jobs.',
    remove: (j: string) => `Remove ${j} from the comparison`,
    useShortlist: (n: number) => `Use my shortlist (${n})`, findMore: 'Find more jobs in Level 2',
    empty: 'No jobs picked yet.', emptySub: 'Add jobs here, or save some in Level 2 first.',
    onlyOne: 'Add one more job to see the side-by-side summary.',
    summary: 'Quick summary', quickest: 'Quickest to reach', highest: 'Highest pay', best: 'Best fit for you',
    noPayAny: 'No published pay yet', takeQuiz: 'Take Level 1',
    pay: 'Monthly pay', payNote: 'Pay links to PSCI, education, sector and location, but that model explains only 38% of pay differences. Treat these as a guide, not a promise.',
    route: 'Route after Grade 12',
    routes: { ready: 'Work right after Grade 12', bridge: 'Short course first: TESDA, certificate or bootcamp', post: 'College degree or more' } as Record<Tier, string>,
    provisional: 'Provisional, from the PQF link',
    complexity: 'Skills complexity (PSCI)', noPsci: 'No PSCI score published yet',
    skills: 'Skills', shared: 'Skills these jobs share', sharedNone: 'These jobs share no listed skills, so switching between them means learning new ones.',
    onlyIn: 'Only in this job', none: 'None',
    fit: 'Fit with your interests', fitNone: 'Take Level 1 to see how each job fits your interests.',
    factsTitle: 'Short course or college? What the data says',
    facts: [
      ['Certificates can open doors', 'In Philippine job postings, employers hiring IT Support Specialists and Junior Web Developers often accept a certification instead of a degree.'],
      ['Half of jobs are within reach', 'About 52% of formally posted jobs (PSCI 1 to 4) are open to people with foundational or operational skills.'],
      ['Pay climbs with complexity', 'Median pay at PSCI 9 to 10 is about eight times the median at PSCI 1 to 2.'],
      ['Climb one step at a time', 'TANGLAW orders career steps by PSCI, at most 2 points apart, so each step is realistic.'],
    ] as [string, string][],
    ladder: 'Pay ladder by PSCI band', ladderSub: 'Median monthly pay from 172,446 Philippine job postings (June–July 2026).',
    regional: 'Pay by region is not in the source documents yet, so it isn’t shown.',
    nextTitle: 'Level 4 unlocked: Map Your Pathway', nextBody: 'Turn your pick into steps: Grade 12, training or a degree, then your first job.',
    toMap: 'Map my pathway', privacy: 'Your picks stay on this device.',
  },
  fil: {
    back: 'Quest Map', level: 'Level 3 · Ikumpara ang Sahod at Skills', title: 'Ikumpara ang Sahod at Skills',
    helloPick: 'Pumili ng 2 o 3 trabaho at pagtatabihin ko sila: sahod, gaano kabilis kang makakapagsimula, at mga skills na pareho nila.',
    helloReady: 'Ito ang paghahambing ng mga trabaho mo. Parehong uri ng datos para sa bawat isa, mula sa PSCI paper ng DepEd at sa TOR.',
    picked: 'Mga trabahong ikinukumpara mo', add: 'Magdagdag ng trabaho', addPh: 'Pumili ng trabaho…', full: 'Hanggang 3 trabaho lang ang maikukumpara.',
    remove: (j: string) => `Alisin ang ${j} sa paghahambing`,
    useShortlist: (n: number) => `Gamitin ang shortlist ko (${n})`, findMore: 'Maghanap pa ng trabaho sa Level 2',
    empty: 'Wala pang napiling trabaho.', emptySub: 'Magdagdag dito, o mag-save muna sa Level 2.',
    onlyOne: 'Magdagdag pa ng isang trabaho para makita ang buod.',
    summary: 'Mabilis na buod', quickest: 'Pinakamabilis abutin', highest: 'Pinakamataas na sahod', best: 'Pinakabagay sa iyo',
    noPayAny: 'Wala pang nailalathalang sahod', takeQuiz: 'Sagutan ang Level 1',
    pay: 'Buwanang sahod', payNote: 'Konektado ang sahod sa PSCI, edukasyon, sektor at lokasyon, pero 38% lang ng pagkakaiba ng sahod ang naipapaliwanag nito. Gabay ito, hindi pangako.',
    route: 'Daan pagkatapos ng Grade 12',
    routes: { ready: 'Magtrabaho agad pagkatapos ng Grade 12', bridge: 'Maikling kurso muna: TESDA, certificate o bootcamp', post: 'College degree o higit pa' } as Record<Tier, string>,
    provisional: 'Pansamantala, mula sa PQF link',
    complexity: 'Hirap ng skills (PSCI)', noPsci: 'Wala pang nailalathalang PSCI score',
    skills: 'Skills', shared: 'Skills na pareho ng mga trabahong ito', sharedNone: 'Walang parehong skills ang mga trabahong ito, kaya bagong skills ang kailangan kapag lumipat.',
    onlyIn: 'Sa trabahong ito lang', none: 'Wala',
    fit: 'Bagay sa hilig mo', fitNone: 'Sagutan ang Level 1 para makita kung bagay sa hilig mo ang bawat trabaho.',
    factsTitle: 'Maikling kurso o college? Ito ang sabi ng datos',
    facts: [
      ['Pwedeng daan ang certificate', 'Sa mga job posting sa Pilipinas, madalas tanggapin ng employer ang certification kapalit ng degree para sa IT Support Specialist at Junior Web Developer.'],
      ['Kalahati ng trabaho ay abot-kamay', 'Mga 52% ng mga trabahong naka-post (PSCI 1 hanggang 4) ay bukas sa may foundational o operational na skills.'],
      ['Tumataas ang sahod kasabay ng hirap', 'Mga walong beses ang median na sahod sa PSCI 9 hanggang 10 kumpara sa PSCI 1 hanggang 2.'],
      ['Isang hakbang sa bawat pagkakataon', 'Inaayos ng TANGLAW ang mga hakbang ayon sa PSCI, hanggang 2 puntos lang ang layo, para makatotohanan ang bawat hakbang.'],
    ] as [string, string][],
    ladder: 'Hagdan ng sahod ayon sa PSCI band', ladderSub: 'Median na buwanang sahod mula sa 172,446 job postings sa Pilipinas (Hunyo–Hulyo 2026).',
    regional: 'Wala pa sa mga dokumento ang sahod ayon sa rehiyon, kaya hindi pa ito ipinapakita.',
    nextTitle: 'Bukas na ang Level 4: Planuhin ang Daan', nextBody: 'Gawing mga hakbang ang napili mo: Grade 12, training o degree, saka ang unang trabaho.',
    toMap: 'Planuhin ang daan ko', privacy: 'Nasa device mo lang ang mga napili mo.',
  },
};

function Letter({ i }: { i: number }) {
  return <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-b-4 border-tg-blue-lip bg-tg-blue text-sm font-black text-tg-white">{LETTERS[i]}</span>;
}

function Section({ id, title, icon, children }: { id: string; title: string; icon: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="tg-card mt-4 p-4 sm:p-5">
      <h2 id={id} className="flex items-center gap-2 text-xl font-black"><Img src={icon} className="h-8 w-8 shrink-0 object-contain" />{title}</h2>
      {children}
    </section>
  );
}

function JobRow({ i, c, children }: { i: number; c: Career; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-3">
      <Letter i={i} />
      <div className="min-w-0">
        <p className="font-black leading-tight">{c.title}</p>
        <div className="mt-1.5">{children}</div>
      </div>
    </li>
  );
}

export function CompareJobs() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const [lang, setLangState] = useState<QuizLang>('fil');
  const [result, setResult] = useState<QuizResult | null>(null);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const t = T[lang];
  const ct = CAREER_TEXT[lang];
  const types = TYPE_TEXT[lang];

  const ids = parseCompareIds(search.jobs ?? '');
  const list = careersByIds(ids);
  const scores = result?.scores ?? null;
  const setIds = (next: string[]) => navigate({ search: { jobs: next.join(',') }, replace: true, resetScroll: false });

  useEffect(() => {
    const l = loadLang();
    if (l) setLangState(l);
    setResult(loadResult());
    const sl = loadShortlist();
    setShortlist(sl);
    // First visit with no picks: start from the Level 2 shortlist.
    if (!search.jobs && sl.length > 0) void navigate({ search: { jobs: sl.slice(0, MAX_COMPARE).join(',') }, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setLang = (l: QuizLang) => { setLangState(l); saveLang(l); };

  const unusedShortlist = shortlist.filter((id) => !ids.includes(id));
  const quick = quickestToReach(list);
  const rich = highestPay(list);
  const fit = bestMatch(list, scores);
  const top = maxPay(list);
  const shared = sharedSkills(list);
  const letterOf = (id: string) => LETTERS[ids.indexOf(id)] ?? '';

  const summaryTile = (key: string, label: string, c: Career | null, fallback: ReactNode) => (
    <div data-testid={`summary-${key}`} className="rounded-2xl border-2 border-b-4 border-tg-line bg-tg-card p-3" style={{ borderBottomColor: 'var(--tg-lip)' }}>
      <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{label}</p>
      {c ? (
        <p className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 font-black leading-tight"><Letter i={ids.indexOf(c.id)} /><span className="min-w-0">{c.title}</span></p>
      ) : <div className="mt-1">{fallback}</div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-tg-bg font-tg text-tg-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-tg-blue focus:px-3 focus:py-2 focus:text-tg-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b-2 border-tg-line bg-tg-card">
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2">
          <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-tg-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
            <ArrowLeft className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
            <img src="/favicon.png" alt="" className="h-8 w-8 shrink-0 object-contain" width={64} height={64} />
            <span className="truncate text-lg font-black">{t.back}</span>
          </Link>
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-4xl px-4 pb-16 pt-6">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Img src={list.length >= 2 ? awiLaughing : awiHappy} alt={list.length >= 2 ? 'Awi, the lawin, laughing' : 'Awi, the lawin'} eager className="h-20 w-20 object-contain sm:h-24 sm:w-24" />
          <div className="relative rounded-2xl border-2 border-tg-line bg-tg-card px-4 py-3">
            <span aria-hidden className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-tg-line bg-tg-card" />
            <p className="mb-1 text-xs font-black text-tg-blue">Awi</p>
            <p className="font-extrabold leading-snug">{list.length >= 2 ? t.helloReady : t.helloPick}</p>
          </div>
        </div>

        <p className="mt-6 text-xs font-black uppercase tracking-wider text-tg-muted">{t.level}</p>
        <h1 className="mt-1 text-3xl font-black text-tg-blue sm:text-4xl">{t.title}</h1>

        {/* Picker */}
        <section aria-labelledby="pick-h" className="tg-card mt-5 p-4 sm:p-5">
          <h2 id="pick-h" className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.picked} ({list.length}/{MAX_COMPARE})</h2>
          {list.length === 0 ? (
            <div className="mt-2">
              <p className="font-black">{t.empty}</p>
              <p className="text-sm font-bold text-tg-muted">{t.emptySub}</p>
            </div>
          ) : (
            <ul className="mt-2 grid gap-2 sm:grid-cols-3">
              {list.map((c, i) => (
                <li key={c.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border-2 border-tg-blue bg-tg-bg py-1.5 pl-2 pr-1">
                  <Letter i={i} />
                  <Img src={careerIcon(c)} className="h-8 w-8 object-contain" />
                  <span className="min-w-0 text-sm font-black leading-tight">{c.title}</span>
                  <button type="button" onClick={() => setIds(ids.filter((x) => x !== c.id))} aria-label={t.remove(c.title)}
                    className="grid h-11 w-11 place-items-center rounded-xl text-tg-muted hover:bg-tg-card hover:text-tg-red focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
                    <X className="h-5 w-5" strokeWidth={3} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="min-w-0">
              <label htmlFor="add-job" className="mb-1 block text-xs font-black uppercase tracking-wider text-tg-muted">{t.add}</label>
              <div className="relative">
                <Plus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-blue" strokeWidth={3} aria-hidden />
                <select id="add-job" value="" disabled={ids.length >= MAX_COMPARE}
                  onChange={(e) => { if (e.target.value) setIds([...ids, e.target.value]); }}
                  className="min-h-11 w-full rounded-xl border-2 border-b-4 border-tg-lip bg-tg-card py-2 pl-9 pr-3 font-extrabold text-tg-ink focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40 disabled:cursor-not-allowed disabled:text-tg-muted">
                  <option value="">{ids.length >= MAX_COMPARE ? t.full : t.addPh}</option>
                  {TIERS.map((tier) => (
                    <optgroup key={tier} label={`${ct.tiers[tier].short} · ${ct.tiers[tier].name}`}>
                      {CAREERS.filter((c) => careerTier(c).tier === tier && !ids.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
            {unusedShortlist.length > 0 && ids.length < MAX_COMPARE && (
              <button type="button" onClick={() => setIds(parseCompareIds([...ids, ...unusedShortlist].join(',')))} className={`${btnWhite} px-4 py-2.5 text-sm`}>{t.useShortlist(shortlist.length)}</button>
            )}
          </div>
          <Link to="/careers" className="mt-3 inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-extrabold text-tg-blue hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">{t.findMore} →</Link>
        </section>

        {list.length === 1 && <p className="mt-4 text-sm font-bold text-tg-muted" role="status">{t.onlyOne}</p>}

        {list.length >= 2 && (
          <section aria-labelledby="sum-h" className="mt-6">
            <h2 id="sum-h" className="text-xl font-black">{t.summary}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {summaryTile('quickest', t.quickest, quick, null)}
              {summaryTile('highest', t.highest, rich, <p className="text-sm font-bold text-tg-muted">{t.noPayAny}</p>)}
              {summaryTile('best', t.best, fit, <Link to="/quiz" className={`${btnBlue} px-3 py-2 text-xs`}>{t.takeQuiz}</Link>)}
            </div>
          </section>
        )}

        {list.length >= 1 && (
          <>
            <Section id="pay-h" title={t.pay} icon={icChest}>
              <ul className="divide-y-2 divide-tg-line">
                {list.map((c, i) => {
                  const p = careerPay(c);
                  return (
                    <JobRow key={c.id} i={i} c={c}>
                      {p.kind === 'none' ? (
                        <p className="text-sm font-bold text-tg-muted">{ct.noPay}</p>
                      ) : (
                        <>
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                            <div className="h-4 overflow-hidden rounded-full bg-tg-line" aria-hidden>
                              <div className="h-full origin-left rounded-full bg-tg-blue" style={{ transform: `scaleX(${top > 0 ? p.amount / top : 0})` }} />
                            </div>
                            <span className="text-lg font-black tabular-nums">{formatPeso(p.amount)}<span className="text-sm text-tg-muted">{ct.perMonth}</span></span>
                          </div>
                          <p className="mt-0.5 text-xs font-bold text-tg-muted">{p.kind === 'exact' ? ct.exact : ct.band(`${p.band.min}–${p.band.max}`)}</p>
                        </>
                      )}
                    </JobRow>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs font-bold text-tg-muted">{t.payNote} {t.regional}</p>
            </Section>

            <Section id="route-h" title={t.route} icon={icJeep}>
              <ul className="divide-y-2 divide-tg-line">
                {list.map((c, i) => {
                  const { tier, basis } = careerTier(c);
                  return (
                    <JobRow key={c.id} i={i} c={c}>
                      <div className="flex flex-wrap items-center gap-2">
                        <TierBadge tier={tier} label={ct.tiers[tier].short} />
                        <span className="text-sm font-black">{t.routes[tier]}</span>
                      </div>
                      {c.needs ? <p className="mt-1 text-sm font-bold text-tg-muted">{c.needs[lang]}</p>
                        : c.pqf ? <p className="mt-1 text-sm font-bold text-tg-muted">{pqfLabel(c.pqf, lang)}</p> : null}
                      {basis === 'pqf' && <p className="mt-0.5 text-xs font-bold text-tg-muted">{t.provisional}</p>}
                    </JobRow>
                  );
                })}
              </ul>
            </Section>

            <Section id="psci-h" title={t.complexity} icon={icSalakot}>
              <ul className="divide-y-2 divide-tg-line">
                {list.map((c, i) => (
                  <JobRow key={c.id} i={i} c={c}>
                    {c.psci !== null ? (
                      <>
                        <div className="grid grid-cols-10 gap-1" role="img" aria-label={ct.psciOf(c.psci)}>
                          {Array.from({ length: 10 }, (_, k) => <span key={k} className={`h-3 rounded-full ${k < (c.psci ?? 0) ? 'bg-tg-blue' : 'bg-tg-line'}`} />)}
                        </div>
                        <p className="mt-1 text-sm font-black">{ct.psciOf(c.psci)} · {ct.bands[psciBand(c.psci).id]}</p>
                      </>
                    ) : (
                      <p className="text-sm font-bold text-tg-muted">{t.noPsci}{c.pqf ? ` · PQF ${c.pqf[0]}${c.pqf[1] !== c.pqf[0] ? `–${c.pqf[1]}` : ''}` : ''}</p>
                    )}
                  </JobRow>
                ))}
              </ul>
            </Section>

            <Section id="skills-h" title={t.skills} icon={icParol}>
              {list.length >= 2 && (
                <div className="mt-3 rounded-2xl border-2 border-tg-blue p-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-tg-blue">{t.shared}</h3>
                  {shared.length === 0 ? <p className="mt-1 text-sm font-bold text-tg-muted">{t.sharedNone}</p> : (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {shared.map((s) => (
                        <li key={s.skill} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-tg-line bg-tg-card px-2 py-0.5 text-xs font-extrabold">
                          {s.skill}<span className="text-tg-blue">{s.ids.map(letterOf).join(' + ')}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <ul className="divide-y-2 divide-tg-line">
                {list.map((c, i) => {
                  const only = list.length >= 2 ? uniqueSkills(c, list) : c.skills;
                  return (
                    <JobRow key={c.id} i={i} c={c}>
                      {list.length >= 2 && <p className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.onlyIn}</p>}
                      {only.length === 0 ? <p className="text-sm font-bold text-tg-muted">{t.none}</p> : (
                        <ul className="mt-1 flex flex-wrap gap-1.5">
                          {only.map((s) => <li key={s} className="rounded-lg border-2 border-tg-line px-2 py-0.5 text-xs font-extrabold">{s}</li>)}
                        </ul>
                      )}
                    </JobRow>
                  );
                })}
              </ul>
            </Section>

            <Section id="fit-h" title={t.fit} icon={icKubo}>
              {scores ? (
                <ul className="divide-y-2 divide-tg-line">
                  {list.map((c, i) => {
                    const m = matchCareer(scores, c);
                    return (
                      <JobRow key={c.id} i={i} c={c}>
                        <MatchMeter level={m.level} label={ct.match[m.level]} />
                        {m.shared.length > 0 && (
                          <ul className="mt-1.5 flex flex-wrap gap-1.5">
                            {m.shared.map((k) => (
                              <li key={k} className="inline-flex items-center gap-1 rounded-full border-2 border-tg-blue px-2 py-0.5 text-xs font-black text-tg-blue">
                                <Img src={TYPE_ICONS[k]} className="h-4 w-4 object-contain" />{types[k].name}
                              </li>
                            ))}
                          </ul>
                        )}
                      </JobRow>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-2">
                  <p className="text-sm font-bold text-tg-muted">{t.fitNone}</p>
                  <Link to="/quiz" className={`${btnBlue} mt-3 px-4 py-2 text-sm`}>{t.takeQuiz}</Link>
                </div>
              )}
            </Section>
          </>
        )}

        {/* Documented facts */}
        <section aria-labelledby="facts-h" className="mt-10">
          <h2 id="facts-h" className="text-2xl font-black">{t.factsTitle}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {t.facts.map(([title, body]) => (
              <li key={title} className="tg-card p-4">
                <p className="font-black">{title}</p>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-tg-muted">{body}</p>
              </li>
            ))}
          </ul>
          <div className="tg-card mt-3 p-4 sm:p-5">
            <h3 className="font-black">{t.ladder}</h3>
            <p className="text-sm font-bold text-tg-muted">{t.ladderSub}</p>
            <ul className="mt-3 space-y-2.5">
              {PSCI_BANDS.map((b) => (
                <li key={b.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm font-black sm:grid-cols-[8rem_minmax(0,1fr)_auto]">
                  <span className="min-w-0">PSCI {b.min}–{b.max}<span className="block text-xs font-bold text-tg-muted">{ct.bands[b.id]}</span></span>
                  <span className="h-4 overflow-hidden rounded-full bg-tg-line" aria-hidden>
                    <span className="block h-full origin-left rounded-full bg-tg-blue" style={{ transform: `scaleX(${b.median / 95000})` }} />
                  </span>
                  <span className="tabular-nums">{formatPeso(b.median)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="mt-10 rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue p-5 text-tg-white">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Img src={icSalakot} className="h-14 w-14 object-contain" />
            <div className="min-w-0">
              <h2 className="text-xl font-black leading-tight">{t.nextTitle}</h2>
              <p className="mt-1 text-sm font-bold opacity-90">{t.nextBody}</p>
            </div>
          </div>
          <Link to="/pathway" search={{ job: (fit ?? list[0])?.id ?? '' }} className="tg-press mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-tg-lip bg-tg-card px-6 py-3 font-black uppercase tracking-wide text-tg-blue focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.toMap}</Link>
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm font-bold text-tg-muted">
          <Img src={icKubo} className="h-8 w-8 shrink-0 object-contain" />{t.privacy}
        </p>
      </main>
    </div>
  );
}
