import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, getRouteApi } from '@tanstack/react-router';
import { ArrowLeft, ChevronDown, Search, Star } from 'lucide-react';
import awiHappy from '@/assets/awi/awi-avatar-happy.png';
import awiLaughing from '@/assets/awi/awi-avatar-laughing.png';
import icKubo from '@/assets/icon-kubo.png';
import icParol from '@/assets/icon-parol.png';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Img, LangSwitch, MatchMeter, TIER_NUM, TierBadge, SECTOR_ICON, careerIcon } from '@/components/tanglaw-ui';
import {
  CAREERS, INDUSTRIES, PSCI_BANDS, SECTORS, STRANDS, TIERS,
  careerPay, careerTier, filterCareers, formatPeso, isIndustry, isSortKey, isStrand, isTier,
  loadShortlist, matchCareer, pqfLabel, psciBand, saveShortlist, sortCareers,
  type Career, type Industry, type MatchLevel, type SortKey, type Tier,
} from '@/lib/careers';
import { loadLang, loadResult, rankTypes, saveLang, type QuizLang, type QuizResult } from '@/lib/riasec';
import { btnBlue, btnWhite } from '@/lib/tanglaw-styles';
import { TYPE_ICONS, TYPE_TEXT } from '@/components/riasec-quiz';

const route = getRouteApi('/careers');

export const CAREER_TEXT = {
  en: {
    back: 'Quest Map', level: 'Level 2 · Explore Matches', title: 'Explore Matches',
    helloResult: (code: string) => `Your code is ${code}. I sorted these jobs by how well they fit what you enjoy.`,
    helloNone: 'Take Level 1 first so I can sort jobs by what you enjoy. You can still browse every job now.',
    startL1: 'Start Level 1',
    pilot: 'Pilot data: IT-BPM and Semiconductor & Electronics jobs from the DepEd PSCI paper and the Skills Taxonomy TOR.',
    tierAll: 'All jobs', allTiers: 'Tiers 1 to 3',
    tiers: {
      ready: { short: 'SHS-Ready', name: 'Ready after Grade 12', desc: 'May be possible after Grade 12. Check actual employer requirements.' },
      bridge: { short: 'SHS-Plus-Bridge', name: 'After a short course', desc: 'Needs a short course first, such as a TESDA NC, a certificate or a bootcamp.' },
      post: { short: 'Postsecondary', name: 'College or more', desc: 'Needs a college degree, a license or several years of training.' },
    } as Record<Tier, { short: string; name: string; desc: string }>,
    readiness: 'Suggested preparation', search: 'Search jobs or skills', searchPh: 'e.g. networking, circuit',
    strand: 'Your SHS strand', anyStrand: 'Any strand', industry: 'Industry', anyIndustry: 'Both industries',
    industries: { itbpm: 'IT-BPM', sei: 'Semiconductor & Electronics' } as Record<Industry, string>,
    sort: 'Sort by', sorts: { match: 'Best match for you', psci: 'Easiest to reach first', pay: 'Highest pay first' } as Record<SortKey, string>,
    sortNoQuiz: 'Best match (take Level 1 first)',
    count: (n: number) => (n === 1 ? '1 job' : `${n} jobs`),
    none: 'No jobs fit these filters yet.', clear: 'Clear filters',
    perMonth: '/mo', exact: 'Median pay for this job', band: (b: string) => `Typical for PSCI ${b} jobs`, noPay: 'Pay data not published yet',
    match: { strong: 'Strong match', good: 'Good match', some: 'Some overlap', low: 'Low match' } as Record<MatchLevel, string>,
    shares: 'Shares your', details: 'What it takes', save: 'Save', saved: 'Saved',
    saveLbl: (j: string) => `Save ${j} to my shortlist`, unsaveLbl: (j: string) => `Remove ${j} from my shortlist`,
    savedMsg: (j: string) => `${j} saved to your shortlist.`, removedMsg: (j: string) => `${j} removed from your shortlist.`,
    shortlist: 'My shortlist', shortlistNote: 'Saved on this device only. Level 3 compares them; Level 4 maps the steps to reach them.',
    complexity: 'Skills complexity (PSCI)', psciOf: (n: number) => `PSCI ${n} of 10`,
    noPsci: (m: number) => `No PSCI score published for this job yet. The Electronics & Semiconductors sector averages ${m}.`,
    bands: { foundational: 'Foundational', operational: 'Operational', technical: 'Technical', professional: 'Professional', expert: 'Expert' } as Record<string, string>,
    pay: 'Monthly pay', have: 'What you already have from SHS', need: 'What you still need',
    qual: 'Qualification it links to', skills: 'Skills employers ask for', strands: 'Common SHS starting strands', allStrands: 'All strands',
    why: 'Why it matches you', whyNone: 'Take Level 1 to see how this job fits your interests.',
    tierBasis: { psci: 'Tier set by the PSCI score (PSCI ≤ 3 Ready, 4–6 Bridge, ≥ 7 Postsecondary).', pqf: 'Provisional tier, set from the lowest PQF link because no PSCI score is published yet.' },
    forCounselors: 'For counselors: source and codes',
    sources: {
      'psci-6': 'PSCI Technical Paper v3.0, §6.2 illustrative example (Grade 12 TVL-ICT learner).',
      'psci-4.3': 'PSCI Technical Paper v3.0, §4.3 highest-PSCI occupations.',
      'tor-b': 'Skills Taxonomy TOR, Annex B candidate SEI occupations. Provisional mapping, not yet validated.',
      'psci-4.3+tor-b': 'PSCI Technical Paper v3.0 §4.3 (score and pay) and TOR Annex B (PQF link, skills). Annex B mapping is provisional.',
    } as Record<Career['source'], string>,
    interestDraft: (c: string) => `Interest code ${c} is a TANGLAW draft pending validation.`,
    close: 'Close',
    sectorsTitle: 'How complex is each sector?', sectorsSub: 'Mean PSCI from 172,446 Philippine job postings (June–July 2026).',
    hasJobs: 'Jobs listed', comingSoon: 'Jobs coming soon',
    sectorNote: 'Love art, games or health work? Those sectors are in the pilot, and their job lists are still being mapped.',
    howTitle: 'How TANGLAW sorts these jobs',
    how: [
      ['Readiness tiers', 'The DepEd PSCI paper sets the tier from a job’s PSCI score: 3 or lower is SHS-Ready, 4 to 6 is SHS-Plus-Bridge, 7 or higher is Postsecondary. Jobs without a published score use their PQF link for now, and are marked provisional.'],
      ['Pay', 'When the paper lists a job’s own median pay, you see that. Otherwise you see the median for its PSCI band (₱12,000 to ₱95,000 a month), labelled as typical. Pay links to PSCI, education, sector and location, but that model explains only 38% of pay differences.'],
      ['Interest match', 'Your six Level 1 scores are compared with each job’s interest code across all six types, so your second and third interests count too. TANGLAW shows a match label, not a percent, because it is not a probability that you will like the job.'],
      ['Limits', 'Online postings under-count informal work (about 40% of Filipino workers). Scores reflect June–July 2026 and will be updated each quarter.'],
    ] as [string, string][],
    nextTitle: 'Level 3 unlocked: Compare Pay & Skills', nextBody: 'Put up to 3 jobs side by side: pay, how soon you can start, and the skills they share.', compare: 'Compare jobs', compareSaved: 'Compare these', mapPath: 'Map my pathway to this job',
    toMap: 'Back to Quest Map', privacy: 'Your quiz result and shortlist stay on this device.',
  },
  fil: {
    back: 'Quest Map', level: 'Level 2 · Tuklasin ang Matches', title: 'Tuklasin ang Matches',
    helloResult: (code: string) => `${code} ang code mo. Inayos ko ang mga trabaho ayon sa kung gaano ito bagay sa hilig mo.`,
    helloNone: 'Sagutan muna ang Level 1 para maiayos ko ang mga trabaho ayon sa hilig mo. Pwede mo nang tingnan ang lahat ngayon.',
    startL1: 'Simulan ang Level 1',
    pilot: 'Pilot data: mga trabaho sa IT-BPM at Semiconductor & Electronics mula sa PSCI paper ng DepEd at sa Skills Taxonomy TOR.',
    tierAll: 'Lahat ng trabaho', allTiers: 'Tier 1 hanggang 3',
    tiers: {
      ready: { short: 'SHS-Ready', name: 'Handa pagkatapos ng Grade 12', desc: 'Maaaring pasukan pagkatapos ng Grade 12. Alamin ang aktuwal na kailangan ng employer.' },
      bridge: { short: 'SHS-Plus-Bridge', name: 'Pagkatapos ng maikling kurso', desc: 'Kailangan muna ng maikling kurso, gaya ng TESDA NC, certificate o bootcamp.' },
      post: { short: 'Postsecondary', name: 'College o higit pa', desc: 'Kailangan ng college degree, lisensya o ilang taon ng training.' },
    } as Record<Tier, { short: string; name: string; desc: string }>,
    readiness: 'Mungkahing paghahanda', search: 'Maghanap ng trabaho o skill', searchPh: 'hal. networking, circuit',
    strand: 'SHS strand mo', anyStrand: 'Kahit anong strand', industry: 'Industriya', anyIndustry: 'Parehong industriya',
    industries: { itbpm: 'IT-BPM', sei: 'Semiconductor & Electronics' } as Record<Industry, string>,
    sort: 'Ayusin ayon sa', sorts: { match: 'Pinakabagay sa iyo', psci: 'Pinakamadaling abutin muna', pay: 'Pinakamataas na sahod muna' } as Record<SortKey, string>,
    sortNoQuiz: 'Pinakabagay (sagutan muna ang Level 1)',
    count: (n: number) => `${n} trabaho`,
    none: 'Wala pang trabahong tugma sa mga filter na ito.', clear: 'I-clear ang filters',
    perMonth: '/buwan', exact: 'Median na sahod sa trabahong ito', band: (b: string) => `Karaniwan sa mga trabahong PSCI ${b}`, noPay: 'Wala pang nailalathalang datos ng sahod',
    match: { strong: 'Malakas na tugma', good: 'Magandang tugma', some: 'May kaunting tugma', low: 'Mababang tugma' } as Record<MatchLevel, string>,
    shares: 'Kapareho ng', details: 'Ano ang kailangan', save: 'I-save', saved: 'Naka-save',
    saveLbl: (j: string) => `I-save ang ${j} sa shortlist ko`, unsaveLbl: (j: string) => `Alisin ang ${j} sa shortlist ko`,
    savedMsg: (j: string) => `Naka-save na ang ${j} sa shortlist mo.`, removedMsg: (j: string) => `Inalis ang ${j} sa shortlist mo.`,
    shortlist: 'Shortlist ko', shortlistNote: 'Sa device na ito lang naka-save. Ikinukumpara ito sa Level 3; inilalatag ng Level 4 ang mga hakbang papunta rito.',
    complexity: 'Hirap ng skills (PSCI)', psciOf: (n: number) => `PSCI ${n} sa 10`,
    noPsci: (m: number) => `Wala pang nailalathalang PSCI score para sa trabahong ito. ${m} ang average ng sektor ng Electronics & Semiconductors.`,
    bands: { foundational: 'Foundational', operational: 'Operational', technical: 'Technical', professional: 'Professional', expert: 'Expert' } as Record<string, string>,
    pay: 'Buwanang sahod', have: 'Ano na ang meron ka mula sa SHS', need: 'Ano pa ang kailangan mo',
    qual: 'Kwalipikasyong konektado', skills: 'Skills na hinahanap ng employer', strands: 'Karaniwang SHS strand na panimula', allStrands: 'Lahat ng strand',
    why: 'Bakit ito bagay sa iyo', whyNone: 'Sagutan ang Level 1 para makita kung bagay sa hilig mo ang trabahong ito.',
    tierBasis: { psci: 'Tier ayon sa PSCI score (PSCI ≤ 3 Ready, 4–6 Bridge, ≥ 7 Postsecondary).', pqf: 'Pansamantalang tier, mula sa pinakamababang PQF link dahil wala pang nailalathalang PSCI score.' },
    forCounselors: 'Para sa counselor: pinagmulan at mga code',
    sources: {
      'psci-6': 'PSCI Technical Paper v3.0, §6.2 halimbawa (Grade 12 TVL-ICT na mag-aaral).',
      'psci-4.3': 'PSCI Technical Paper v3.0, §4.3 mga trabahong may pinakamataas na PSCI.',
      'tor-b': 'Skills Taxonomy TOR, Annex B mga kandidatong trabaho sa SEI. Pansamantalang mapping, hindi pa validated.',
      'psci-4.3+tor-b': 'PSCI Technical Paper v3.0 §4.3 (score at sahod) at TOR Annex B (PQF link, skills). Pansamantala ang Annex B mapping.',
    } as Record<Career['source'], string>,
    interestDraft: (c: string) => `Draft ng TANGLAW ang interest code na ${c}, hinihintay pa ang validation.`,
    close: 'Isara',
    sectorsTitle: 'Gaano kahirap ang bawat sektor?', sectorsSub: 'Mean PSCI mula sa 172,446 job postings sa Pilipinas (Hunyo–Hulyo 2026).',
    hasJobs: 'May listahan na', comingSoon: 'Paparating ang listahan',
    sectorNote: 'Mahilig sa sining, games o kalusugan? Kasama ang mga sektor na iyan sa pilot, at inihahanda pa ang listahan ng trabaho nila.',
    howTitle: 'Paano inaayos ng TANGLAW ang mga trabaho',
    how: [
      ['Readiness tiers', 'Sa PSCI paper ng DepEd, galing ang tier sa PSCI score ng trabaho: 3 pababa ay SHS-Ready, 4 hanggang 6 ay SHS-Plus-Bridge, 7 pataas ay Postsecondary. Ang mga trabahong wala pang score ay gumagamit muna ng PQF link, at may markang pansamantala.'],
      ['Sahod', 'Kapag nakalista sa paper ang sariling median na sahod ng trabaho, iyon ang makikita mo. Kung hindi, ang median ng PSCI band nito (₱12,000 hanggang ₱95,000 kada buwan), na may markang karaniwan. Konektado ang sahod sa PSCI, edukasyon, sektor at lokasyon, pero 38% lang ng pagkakaiba ng sahod ang naipapaliwanag nito.'],
      ['Interest match', 'Ikinukumpara ang anim na score mo sa Level 1 sa interest code ng bawat trabaho sa lahat ng anim na uri, kaya bilang din ang pangalawa at pangatlo mong hilig. Label ang ipinapakita, hindi porsyento, dahil hindi ito tsansa na magugustuhan mo ang trabaho.'],
      ['Limitasyon', 'Kulang sa online postings ang impormal na trabaho (mga 40% ng manggagawang Pilipino). Hunyo–Hulyo 2026 ang datos at ia-update kada quarter.'],
    ] as [string, string][],
    nextTitle: 'Bukas na ang Level 3: Ikumpara ang Sahod at Skills', nextBody: 'Pagtabihin ang hanggang 3 trabaho: sahod, gaano kabilis makakapagsimula, at mga skills na pareho nila.', compare: 'Ikumpara ang mga trabaho', compareSaved: 'Ikumpara ang mga ito', mapPath: 'Planuhin ang daan papunta rito',
    toMap: 'Bumalik sa Quest Map', privacy: 'Nasa device mo lang ang resulta ng quiz at shortlist mo.',
  },
};

const T = CAREER_TEXT;

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-black uppercase tracking-wider text-tg-muted">{label}</label>
      {children}
    </div>
  );
}

const selectCls = 'min-h-11 w-full rounded-xl border-2 border-b-4 border-tg-lip bg-tg-card px-3 py-2 font-extrabold text-tg-ink focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40';

export function CareerExplorer() {
  const rawSearch = route.useSearch();
  const search = {
    tier: rawSearch.tier ?? 'all', strand: rawSearch.strand ?? 'all', industry: rawSearch.industry ?? 'all',
    q: rawSearch.q ?? '', sort: rawSearch.sort ?? 'match', job: rawSearch.job ?? '',
  };
  const navigate = route.useNavigate();
  const [lang, setLangState] = useState<QuizLang>('fil');
  const [result, setResult] = useState<QuizResult | null>(null);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const t = T[lang];
  const types = TYPE_TEXT[lang];

  useEffect(() => {
    const l = loadLang();
    if (l) setLangState(l);
    setResult(loadResult());
    setShortlist(loadShortlist());
  }, []);
  const setLang = (l: QuizLang) => { setLangState(l); saveLang(l); };

  const tier: Tier | 'all' = isTier(search.tier) ? search.tier : 'all';
  const strand = isStrand(search.strand) ? search.strand : 'all';
  const industry: Industry | 'all' = isIndustry(search.industry) ? search.industry : 'all';
  const sort: SortKey = isSortKey(search.sort) ? search.sort : 'match';
  const scores = result?.scores ?? null;

  const update = (patch: Partial<{ tier: string; strand: string; industry: string; q: string; sort: string; job: string }>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });

  const baseFiltered = useMemo(() => filterCareers(CAREERS, { tier: 'all', strand, industry, q: search.q }), [strand, industry, search.q]);
  const tierCounts = useMemo(() => {
    const counts: Record<Tier | 'all', number> = { all: baseFiltered.length, ready: 0, bridge: 0, post: 0 };
    for (const c of baseFiltered) counts[careerTier(c).tier]++;
    return counts;
  }, [baseFiltered]);
  const shown = useMemo(
    () => sortCareers(tier === 'all' ? baseFiltered : baseFiltered.filter((c) => careerTier(c).tier === tier), sort, scores),
    [baseFiltered, tier, sort, scores],
  );
  const selected = CAREERS.find((c) => c.id === search.job) ?? null;
  const saved = CAREERS.filter((c) => shortlist.includes(c.id));
  const top3 = scores ? rankTypes(scores).slice(0, 3) : [];
  const filtersActive = tier !== 'all' || strand !== 'all' || industry !== 'all' || search.q !== '';

  const toggleSave = (c: Career) => {
    const isSaved = shortlist.includes(c.id);
    const next = isSaved ? shortlist.filter((id) => id !== c.id) : [...shortlist, c.id];
    setShortlist(next);
    saveShortlist(next);
    setStatus(isSaved ? t.removedMsg(c.title) : t.savedMsg(c.title));
  };

  const payLine = (c: Career) => {
    const p = careerPay(c);
    if (p.kind === 'none') return <p className="text-sm font-bold text-tg-muted">{t.noPay}</p>;
    return (
      <p className="text-sm font-bold text-tg-muted">
        <span className="text-lg font-black text-tg-ink">{formatPeso(p.amount)}</span>{t.perMonth}
        <span className="block text-xs">{p.kind === 'exact' ? t.exact : t.band(`${p.band.min}–${p.band.max}`)}</span>
      </p>
    );
  };

  const complexityPill = (c: Career) => (
    <span className="inline-flex items-center rounded-lg border-2 border-tg-line bg-tg-bg px-2 py-0.5 text-xs font-black text-tg-ink">
      {c.psci !== null ? `PSCI ${c.psci} · ${t.bands[psciBand(c.psci).id]}` : c.pqf ? `PQF ${c.pqf[0]}${c.pqf[1] !== c.pqf[0] ? `–${c.pqf[1]}` : ''}` : ''}
    </span>
  );

  return (
    <div className="min-h-screen bg-tg-bg font-tg text-tg-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-tg-blue focus:px-3 focus:py-2 focus:text-tg-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b-2 border-tg-line bg-tg-card">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2">
          <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-tg-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
            <ArrowLeft className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
            <img src="/favicon.png" alt="" className="h-8 w-8 shrink-0 object-contain" width={64} height={64} />
            <span className="truncate text-lg font-black">{t.back}</span>
          </Link>
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 pb-16 pt-6">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Img src={result ? awiLaughing : awiHappy} alt={result ? 'Awi, the lawin, laughing' : 'Awi, the lawin'} eager className="h-20 w-20 object-contain sm:h-24 sm:w-24" />
          <div className="relative rounded-2xl border-2 border-tg-line bg-tg-card px-4 py-3">
            <span aria-hidden className="absolute -left-2 top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-tg-line bg-tg-card" />
            <p className="mb-1 text-xs font-black text-tg-blue">Awi</p>
            <p className="font-extrabold leading-snug">{result ? t.helloResult(result.code) : t.helloNone}</p>
            {result ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {top3.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1 rounded-full border-2 border-tg-blue px-2 py-0.5 text-xs font-black text-tg-blue">
                    <Img src={TYPE_ICONS[k]} className="h-4 w-4 object-contain" />{types[k].name}
                  </span>
                ))}
              </div>
            ) : (
              <Link to="/quiz" className={`${btnBlue} mt-3 px-4 py-2 text-sm`}>{t.startL1}</Link>
            )}
          </div>
        </div>

        <p className="mt-6 text-xs font-black uppercase tracking-wider text-tg-muted">{t.level}</p>
        <h1 className="mt-1 text-3xl font-black text-tg-blue sm:text-4xl">{t.title}</h1>
        <p className="mt-1 max-w-2xl text-sm font-bold text-tg-muted">{t.pilot}</p>

        {/* Readiness tiers */}
        <section aria-labelledby="tier-h" className="mt-6">
          <h2 id="tier-h" className="sr-only">{t.readiness}</h2>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" role="group" aria-label={t.readiness}>
            {(['all', ...TIERS] as (Tier | 'all')[]).map((k) => {
              const active = tier === k;
              const label = k === 'all' ? t.tierAll : t.tiers[k].name;
              const sub = k === 'all' ? t.allTiers : t.tiers[k].short;
              return (
                <button key={k} type="button" aria-pressed={active} onClick={() => update({ tier: k })}
                  className={`tg-press grid min-h-16 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-blue/40 ${active ? 'border-tg-blue bg-tg-blue text-tg-white' : 'border-tg-line bg-tg-card text-tg-ink hover:bg-tg-bg'}`}
                  style={{ borderBottomColor: active ? 'var(--tg-blue-lip)' : 'var(--tg-lip)' }}>
                  <span aria-hidden className={`grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-black ${active ? 'border-tg-white' : 'border-tg-blue text-tg-blue'}`}>{k === 'all' ? tierCounts.all : TIER_NUM[k]}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-black leading-tight">{label}{k !== 'all' && <span className={active ? '' : 'text-tg-muted'}> ({tierCounts[k]})</span>}</span>
                    <span className={`block truncate text-[11px] font-bold ${active ? 'opacity-90' : 'text-tg-muted'}`}>{sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {tier !== 'all' && <p className="mt-2 text-sm font-bold text-tg-muted">{t.tiers[tier].desc}</p>}
        </section>

        {/* Filters */}
        <section className="tg-card mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr]" aria-label="Filters">
          <Field label={t.search} htmlFor="f-q">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-muted" strokeWidth={3} aria-hidden />
              <input id="f-q" type="search" value={search.q} placeholder={t.searchPh} onChange={(e) => update({ q: e.target.value })}
                className={`${selectCls} pl-9`} autoComplete="off" />
            </div>
          </Field>
          <Field label={t.strand} htmlFor="f-strand">
            <select id="f-strand" value={strand} onChange={(e) => update({ strand: e.target.value })} className={selectCls}>
              <option value="all">{t.anyStrand}</option>
              {STRANDS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label={t.industry} htmlFor="f-ind">
            <select id="f-ind" value={industry} onChange={(e) => update({ industry: e.target.value })} className={selectCls}>
              <option value="all">{t.anyIndustry}</option>
              {INDUSTRIES.map((i) => <option key={i} value={i}>{t.industries[i]}</option>)}
            </select>
          </Field>
          <Field label={t.sort} htmlFor="f-sort">
            <select id="f-sort" value={sort} onChange={(e) => update({ sort: e.target.value })} className={selectCls}>
              {(['match', 'psci', 'pay'] as SortKey[]).map((s) => <option key={s} value={s}>{s === 'match' && !scores ? t.sortNoQuiz : t.sorts[s]}</option>)}
            </select>
          </Field>
        </section>

        {/* Shortlist */}
        {saved.length > 0 && (
          <section aria-labelledby="sl-h" className="mt-4 rounded-2xl border-2 border-b-4 border-tg-gold bg-tg-card p-4" style={{ borderBottomColor: 'var(--tg-gold-lip)' }}>
            <h2 id="sl-h" className="flex items-center gap-2 font-black"><Star className="h-5 w-5 fill-tg-gold text-tg-gold-lip" aria-hidden />{t.shortlist} ({saved.length})</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {saved.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => update({ job: c.id })} className="min-h-11 rounded-xl border-2 border-tg-line px-3 py-1.5 text-left text-sm font-extrabold hover:bg-tg-bg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">{c.title}</button>
                </li>
              ))}
            </ul>
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="text-xs font-bold text-tg-muted">{t.shortlistNote}</p>
              {saved.length >= 2 && <Link to="/compare" search={{ jobs: saved.slice(0, 3).map((c) => c.id).join(',') }} className={`${btnBlue} px-4 py-2 text-xs`}>{t.compareSaved}</Link>}
            </div>
          </section>
        )}

        <p className="mt-6 text-sm font-black text-tg-muted" aria-live="polite">{t.count(shown.length)}</p>
        <p className="sr-only" aria-live="polite">{status}</p>

        {shown.length === 0 ? (
          <div className="tg-card mt-3 flex flex-col items-center p-8 text-center">
            <Img src={icParol} className="h-14 w-14 object-contain" />
            <p className="mt-2 font-black">{t.none}</p>
            {filtersActive && (
              <button type="button" onClick={() => navigate({ search: { tier: 'all', strand: 'all', industry: 'all', q: '', sort, job: '' }, replace: true })} className={`${btnWhite} mt-4 px-5 py-2.5`}>{t.clear}</button>
            )}
          </div>
        ) : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {shown.map((c) => {
              const { tier: ct } = careerTier(c);
              const m = scores ? matchCareer(scores, c) : null;
              const isSaved = shortlist.includes(c.id);
              return (
                <li key={c.id} className="tg-card flex flex-col p-4">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                    <Img src={careerIcon(c)} className="h-12 w-12 object-contain" />
                    <div className="min-w-0">
                      <h3 className="text-lg font-black leading-tight">{c.title}</h3>
                      <p className="text-xs font-bold text-tg-muted">{t.industries[c.industry]}</p>
                    </div>
                    <button type="button" onClick={() => toggleSave(c)} aria-pressed={isSaved} aria-label={isSaved ? t.unsaveLbl(c.title) : t.saveLbl(c.title)}
                      className="grid h-11 w-11 place-items-center rounded-xl border-2 border-tg-line hover:bg-tg-bg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
                      <Star className={`h-5 w-5 ${isSaved ? 'fill-tg-gold text-tg-gold-lip' : 'text-tg-muted'}`} strokeWidth={2.5} aria-hidden />
                    </button>
                  </div>
                  {search.q.trim() && <div className="mt-2 flex flex-wrap gap-1 text-xs font-bold text-tg-blue">{c.title.toLowerCase().includes(search.q.trim().toLowerCase()) && <span className="rounded-lg border border-tg-line px-2 py-1">{lang === 'fil' ? 'Tugma sa pangalan ng trabaho' : 'Job title match'}</span>}{c.skills.filter(skill => skill.toLowerCase().includes(search.q.trim().toLowerCase())).map(skill => <span key={skill} className="rounded-lg border border-tg-line px-2 py-1">{lang === 'fil' ? 'Kasanayan' : 'Skill'}: {skill}</span>)}</div>}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <TierBadge tier={ct} label={t.tiers[ct].short} />
                    {complexityPill(c)}
                  </div>
                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
                    {payLine(c)}
                    {m && <MatchMeter level={m.level} label={t.match[m.level]} />}
                  </div>
                  {m && m.shared.length > 0 && (
                    <p className="mt-1 text-xs font-bold text-tg-muted">{t.shares}: {m.shared.map((k) => types[k].name).join(', ')}</p>
                  )}
                  <button type="button" onClick={() => update({ job: c.id })} className={`${btnWhite} mt-4 w-full px-4 py-2.5 text-sm`}>{t.details}</button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Sector complexity */}
        <section aria-labelledby="sec-h" className="mt-10">
          <h2 id="sec-h" className="text-2xl font-black">{t.sectorsTitle}</h2>
          <p className="font-bold text-tg-muted">{t.sectorsSub}</p>
          <ul className="tg-card mt-4 divide-y-2 divide-tg-line px-4">
            {SECTORS.map((s) => {
              const listed = CAREERS.some((c) => c.sector === s.id);
              return (
                <li key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <Img src={SECTOR_ICON[s.id]} className="h-10 w-10 object-contain" />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-black">
                      <span>{s.name}</span>
                      <span className={`rounded-md px-1.5 py-0.5 text-[11px] uppercase ${listed ? 'bg-tg-blue text-tg-white' : 'border border-tg-lip text-tg-muted'}`}>{listed ? t.hasJobs : t.comingSoon}</span>
                    </p>
                    <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-tg-line" aria-hidden>
                      <div className="h-full origin-left rounded-full bg-tg-blue" style={{ transform: `scaleX(${s.mean / 10})` }} />
                    </div>
                  </div>
                  <span className="w-12 text-right text-lg font-black tabular-nums">{s.mean}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm font-bold text-tg-muted">{t.sectorNote}</p>
        </section>

        {/* Method */}
        <section aria-labelledby="how-h" className="mt-10">
          <h2 id="how-h" className="text-2xl font-black">{t.howTitle}</h2>
          <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
            {t.how.map(([title, body]) => (
              <details key={title} className="tg-card group p-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
                  <span className="min-w-0">{title}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-tg-blue transition-transform group-open:rotate-180" strokeWidth={3} aria-hidden />
                </summary>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-tg-muted">{body}</p>
              </details>
            ))}
          </div>
          <div className="tg-card mt-3 overflow-x-auto p-4">
            <table className="w-full min-w-[22rem] text-left text-sm">
              <caption className="mb-2 text-left font-black">PSCI · {t.pay}</caption>
              <thead><tr className="text-xs uppercase tracking-wider text-tg-muted"><th className="py-1 pr-3">PSCI</th><th className="py-1 pr-3">Band</th><th className="py-1 text-right">Median</th></tr></thead>
              <tbody className="font-bold">
                {PSCI_BANDS.map((b) => (
                  <tr key={b.id} className="border-t-2 border-tg-line"><td className="py-1.5 pr-3 tabular-nums">{b.min}–{b.max}</td><td className="py-1.5 pr-3">{t.bands[b.id]}</td><td className="py-1.5 text-right tabular-nums">{formatPeso(b.median)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10 rounded-2xl border-b-4 border-tg-blue-lip bg-tg-blue p-5 text-tg-white">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <Img src={icParol} className="h-14 w-14 object-contain" />
            <div className="min-w-0">
              <h2 className="text-xl font-black leading-tight">{t.nextTitle}</h2>
              <p className="mt-1 text-sm font-bold opacity-90">{t.nextBody}</p>
            </div>
          </div>
          <Link to="/compare" search={saved.length > 0 ? { jobs: saved.slice(0, 3).map((c) => c.id).join(',') } : {}} className="tg-press mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-tg-lip bg-tg-card px-6 py-3 font-black uppercase tracking-wide text-tg-blue focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.compare}</Link>
          <Link to="/" hash="quest" className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-2xl px-6 py-2 text-sm font-black uppercase tracking-wide text-tg-white underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-tg-gold">{t.toMap}</Link>
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm font-bold text-tg-muted">
          <Img src={icKubo} className="h-8 w-8 shrink-0 object-contain" />{t.privacy}
        </p>
      </main>

      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) update({ job: '' }); }}>
        {selected && (() => {
          const c = selected;
          const { tier: ct, basis } = careerTier(c);
          const m = scores ? matchCareer(scores, c) : null;
          const isSaved = shortlist.includes(c.id);
          const seiMean = SECTORS.find((s) => s.id === 'sei')?.mean ?? 0;
          return (
            <DialogContent className="max-w-xl border-tg-line bg-tg-card p-5 font-tg text-tg-ink sm:p-6">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 pr-10">
                <Img src={careerIcon(c)} className="h-14 w-14 object-contain" />
                <div className="min-w-0">
                  <DialogTitle className="text-xl font-black leading-tight">{c.title}</DialogTitle>
                  <DialogDescription className="text-sm font-bold text-tg-muted">{t.industries[c.industry]}</DialogDescription>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-tg-line bg-tg-bg p-3">
                <TierBadge tier={ct} label={`${t.tiers[ct].short} · ${t.tiers[ct].name}`} />
                <p className="mt-2 text-sm font-bold">{t.tiers[ct].desc}</p>
                <p className="mt-1 text-xs font-bold text-tg-muted">{t.tierBasis[basis]}</p>
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.complexity}</h3>
                {c.psci !== null ? (
                  <>
                    <div className="mt-2 grid grid-cols-10 gap-1" role="img" aria-label={t.psciOf(c.psci)}>
                      {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-3 rounded-full ${i < (c.psci ?? 0) ? 'bg-tg-blue' : 'bg-tg-line'}`} />)}
                    </div>
                    <p className="mt-1 text-sm font-black">{t.psciOf(c.psci)} · {t.bands[psciBand(c.psci).id]}</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm font-bold text-tg-muted">{t.noPsci(seiMean)}</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.pay}</h3>
                <div className="mt-1">{payLine(c)}</div>
              </div>

              {c.has && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-2xl border-2 border-tg-blue p-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-tg-blue">{t.have}</h3>
                    <p className="mt-1 text-sm font-bold">{c.has[lang]}</p>
                  </div>
                  {c.needs && (
                    <div className="rounded-2xl border-2 border-tg-line p-3">
                      <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.need}</h3>
                      <p className="mt-1 text-sm font-bold">{c.needs[lang]}</p>
                    </div>
                  )}
                </div>
              )}
              {c.pqf && (
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.qual}</h3>
                  <p className="mt-1 text-sm font-black">{pqfLabel(c.pqf, lang)}</p>
                </div>
              )}

              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.skills}</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {c.skills.map((s) => <li key={s} className="rounded-lg border-2 border-tg-line px-2 py-0.5 text-xs font-extrabold">{s}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.strands}</h3>
                <p className="mt-1 text-sm font-bold">{c.strands.length === STRANDS.length ? t.allStrands : c.strands.join(' · ')}</p>
              </div>

              <div className="rounded-2xl border-2 border-tg-line p-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-tg-muted">{t.why}</h3>
                {m ? (
                  <>
                    <div className="mt-1"><MatchMeter level={m.level} label={t.match[m.level]} /></div>
                    {m.shared.length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {m.shared.map((k) => (
                          <li key={k} className="inline-flex items-center gap-1 rounded-full border-2 border-tg-blue px-2 py-0.5 text-xs font-black text-tg-blue">
                            <Img src={TYPE_ICONS[k]} className="h-4 w-4 object-contain" />{types[k].name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <p className="mt-1 text-sm font-bold text-tg-muted">{t.whyNone}</p>
                )}
              </div>

              <details className="group rounded-2xl border-2 border-tg-line p-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm font-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">
                  <span className="min-w-0">{t.forCounselors}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-tg-blue transition-transform group-open:rotate-180" strokeWidth={3} aria-hidden />
                </summary>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-tg-muted">{t.sources[c.source]}</p>
                {c.codes && <p className="mt-1 text-xs font-semibold text-tg-muted">PSOC {c.codes.psoc} · O*NET-SOC {c.codes.onet} · ISCO-08 {c.codes.isco}</p>}
                <p className="mt-1 text-xs font-semibold text-tg-muted">{t.interestDraft(c.interest)}</p>
              </details>

              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={() => toggleSave(c)} aria-pressed={isSaved} className={`${isSaved ? btnWhite : btnBlue} gap-2 px-4 py-3`}>
                  <Star className={`h-5 w-5 ${isSaved ? 'fill-tg-gold text-tg-gold-lip' : ''}`} aria-hidden />{isSaved ? t.saved : t.save}
                </button>
                <button type="button" onClick={() => update({ job: '' })} className={`${btnWhite} px-4 py-3`}>{t.close}</button>
              </div>
              <Link to="/pathway" search={{ job: c.id }} className="inline-flex min-h-11 items-center justify-center rounded-lg px-1 text-sm font-extrabold text-tg-blue hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-tg-blue">{t.mapPath} →</Link>
            </DialogContent>
          );
        })()}
      </Dialog>
    </div>
  );
}
