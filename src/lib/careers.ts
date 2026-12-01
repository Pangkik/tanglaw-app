// Level 2 Career & Strand Explorer data and rules. Pure and browser-safe.
//
// Sources (uploaded by the TANGLAW team):
// - PSCI = "The Philippine Skills Complexity Index", TANGLAW Skills Intelligence
//   Foundation Technical Paper v3.0 (July 2026): §4.1 tiers and medians, §4.2
//   sector means, §4.3 extreme occupations, §6.2–6.3 Maria example and tier rule.
// - TOR = Terms of Reference, Philippine Skills Taxonomy Pilot (21 Sept 2026):
//   §V.4 readiness categories, Annex B candidate SEI occupations (provisional).
// Interest codes per job are drafts (not in either document) pending validation.

import { RIASEC_ORDER, rankTypes, type QuizLang, type RiasecType, type Scores } from './riasec';

export type Tier = 'ready' | 'bridge' | 'post';
export type Industry = 'itbpm' | 'sei';
export type Strand = 'STEM' | 'ABM' | 'HUMSS' | 'GAS' | 'TVL-ICT' | 'TVL-IA' | 'TVL-HE';
export type SourceId = 'psci-6' | 'psci-4.3' | 'tor-b' | 'psci-4.3+tor-b';
export type Bilingual = { en: string; fil: string };

export const TIERS: Tier[] = ['ready', 'bridge', 'post'];
export const INDUSTRIES: Industry[] = ['itbpm', 'sei'];
export const STRANDS: Strand[] = ['STEM', 'ABM', 'HUMSS', 'GAS', 'TVL-ICT', 'TVL-IA', 'TVL-HE'];

/** PSCI paper §4.1: complexity bands and median monthly pay from 2026 postings. */
export const PSCI_BANDS = [
  { id: 'foundational', min: 1, max: 2, median: 12000, occupations: 2842, share: 24.0 },
  { id: 'operational', min: 3, max: 4, median: 18500, occupations: 3281, share: 27.7 },
  { id: 'technical', min: 5, max: 6, median: 30000, occupations: 2409, share: 20.3 },
  { id: 'professional', min: 7, max: 8, median: 55000, occupations: 2109, share: 17.8 },
  { id: 'expert', min: 9, max: 10, median: 95000, occupations: 1201, share: 10.1 },
] as const;
export type PsciBand = (typeof PSCI_BANDS)[number];

/** PSCI paper §4.2: mean PSCI per pilot sector. */
export const SECTORS = [
  { id: 'analytics', name: 'Analytics & AI', mean: 7.8, industry: 'itbpm' },
  { id: 'software', name: 'Software Development', mean: 7.2, industry: 'itbpm' },
  { id: 'sei', name: 'Electronics & Semiconductors', mean: 6.5, industry: 'sei' },
  { id: 'health-info', name: 'Health Information Management', mean: 6.1, industry: 'itbpm' },
  { id: 'game', name: 'Game Development', mean: 5.8, industry: 'itbpm' },
  { id: 'digital-art', name: 'Digital Art & Animation', mean: 5.2, industry: 'itbpm' },
  { id: 'gic', name: 'Global In-House Centers', mean: 4.8, industry: 'itbpm' },
  { id: 'bpm', name: 'Contact Center & BPM', mean: 3.5, industry: 'itbpm' },
] as const;
export type SectorId = (typeof SECTORS)[number]['id'];

/** PQF level names, used to describe the qualification an Annex B job links to. */
export const PQF_LEVELS: Record<number, Bilingual> = {
  1: { en: 'NC I', fil: 'NC I' },
  2: { en: 'NC II', fil: 'NC II' },
  3: { en: 'NC III', fil: 'NC III' },
  4: { en: 'NC IV', fil: 'NC IV' },
  5: { en: 'Diploma', fil: 'Diploma' },
  6: { en: "Bachelor's degree", fil: 'Bachelor’s degree' },
  7: { en: "Post-baccalaureate / Master's", fil: 'Post-baccalaureate / Master’s' },
  8: { en: 'Doctoral', fil: 'Doctoral' },
};

export interface Career {
  id: string;
  title: string;
  industry: Industry;
  sector?: SectorId;
  /** PSCI score 1–10 when a source document publishes one. */
  psci: number | null;
  /** PQF link from TOR Annex B, [low, high]. */
  pqf: [number, number] | null;
  /** Monthly pay for this exact occupation when PSCI §4.3 publishes it. */
  salary: number | null;
  /** Draft 2–3 letter Holland code (not in the source documents). */
  interest: string;
  strands: Strand[];
  skills: string[];
  has?: Bilingual;
  needs?: Bilingual;
  codes?: { psoc: string; onet: string; isco: string };
  source: SourceId;
}

const ALL: Strand[] = [...STRANDS];

export const CAREERS: Career[] = [
  // ---- PSCI §6.2 (Maria, Grade 12 TVL-ICT) ----
  {
    id: 'data-encoder', title: 'Data Encoder', industry: 'itbpm', psci: 2, pqf: null, salary: null,
    interest: 'CR', strands: ['TVL-ICT', 'ABM', 'GAS'], skills: ['Office software', 'Basic typing'],
    has: { en: 'Office software and basic typing (from the ICT strand).', fil: 'Office software at basic typing (mula sa ICT strand).' },
    needs: { en: 'Nothing more. You can apply right after Grade 12.', fil: 'Wala na. Pwede kang mag-apply pagkatapos ng Grade 12.' },
    source: 'psci-6',
  },
  {
    id: 'contact-center-agent', title: 'Contact Center Agent', industry: 'itbpm', sector: 'bpm', psci: 3, pqf: null, salary: null,
    interest: 'CES', strands: ALL, skills: ['English proficiency', 'Basic computer skills'],
    has: { en: 'English proficiency and basic computer skills.', fil: 'Husay sa English at basic computer skills.' },
    needs: { en: 'Product-specific training, which the employer provides.', fil: 'Training tungkol sa produkto, na ibinibigay ng employer.' },
    source: 'psci-6',
  },
  {
    id: 'it-support-specialist', title: 'IT Support Specialist', industry: 'itbpm', psci: 5, pqf: null, salary: null,
    interest: 'RIC', strands: ['TVL-ICT', 'STEM'], skills: ['Computer servicing', 'Basic networking'],
    has: { en: 'Computer servicing and basic networking (from the ICT strand).', fil: 'Computer servicing at basic networking (mula sa ICT strand).' },
    needs: { en: 'CompTIA A+ certification or a TESDA NC II, about 3–6 months.', fil: 'CompTIA A+ certification o TESDA NC II, mga 3–6 na buwan.' },
    source: 'psci-6',
  },
  {
    id: 'junior-web-developer', title: 'Junior Web Developer', industry: 'itbpm', sector: 'software', psci: 6, pqf: null, salary: null,
    interest: 'ICA', strands: ['TVL-ICT', 'STEM'], skills: ['Programming fundamentals', 'HTML', 'CSS', 'JavaScript'],
    has: { en: 'Programming fundamentals (from the ICT strand).', fil: 'Programming fundamentals (mula sa ICT strand).' },
    needs: { en: 'An HTML/CSS/JavaScript certification or bootcamp, about 3–6 months.', fil: 'HTML/CSS/JavaScript certification o bootcamp, mga 3–6 na buwan.' },
    source: 'psci-6',
  },
  {
    id: 'network-administrator', title: 'Network Administrator', industry: 'itbpm', psci: 7, pqf: null, salary: null,
    interest: 'ICR', strands: ['TVL-ICT', 'STEM'], skills: ['Basic networking'],
    has: { en: 'Basic networking (from the ICT strand).', fil: 'Basic networking (mula sa ICT strand).' },
    needs: { en: 'A CCNA certification or a BSIT degree, 1–4 years.', fil: 'CCNA certification o BSIT degree, 1–4 na taon.' },
    source: 'psci-6',
  },
  // ---- PSCI §4.3 highest-PSCI occupations ----
  {
    id: 'ai-research-scientist', title: 'AI Research Scientist', industry: 'itbpm', sector: 'analytics', psci: 10, pqf: null, salary: 180000,
    interest: 'IAC', strands: ['STEM'], skills: ['Machine learning architecture', 'Advanced computing'],
    source: 'psci-4.3',
  },
  {
    id: 'data-architect', title: 'Data Architect', industry: 'itbpm', sector: 'analytics', psci: 10, pqf: null, salary: 165000,
    interest: 'ICE', strands: ['STEM', 'TVL-ICT'], skills: ['Advanced computing'],
    source: 'psci-4.3',
  },
  // ---- TOR Annex B candidate SEI occupations (provisional mappings) ----
  {
    id: 'ic-design-engineer', title: 'IC / Semiconductor Design Engineer', industry: 'sei', sector: 'sei', psci: 9, pqf: [6, 8], salary: 130000,
    interest: 'IRC', strands: ['STEM'], skills: ['VLSI/EDA tools', 'HDL', 'Circuit design', 'Circuit simulation', 'Design verification'],
    codes: { psoc: '2151', onet: '17-2061.00 / 17-2072.00', isco: '2151' }, source: 'psci-4.3+tor-b',
  },
  {
    id: 'process-engineer', title: 'Process Engineer (Wafer Fab / ATP)', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 7], salary: null,
    interest: 'IRC', strands: ['STEM'], skills: ['SPC', 'FMEA', 'DoE', 'Process optimization', 'Root cause analysis'],
    codes: { psoc: '2141', onet: '17-2112.00 / 17-2071.00', isco: '2141' }, source: 'tor-b',
  },
  {
    id: 'test-equipment-engineer', title: 'Test / Equipment Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 6], salary: null,
    interest: 'RIC', strands: ['STEM'], skills: ['ATE programming', 'Handler setup', 'Equipment calibration and maintenance'],
    codes: { psoc: '2141', onet: '17-2072.00 / 17-3023.00', isco: '2141' }, source: 'tor-b',
  },
  {
    id: 'semiconductor-processing-technician', title: 'Semiconductor Processing Technician', industry: 'sei', sector: 'sei', psci: null, pqf: [3, 4], salary: null,
    interest: 'RCI', strands: ['TVL-IA', 'STEM'], skills: ['Cleanroom operation', 'Fine motor precision', 'ESD control', 'Process monitoring', 'MES systems'],
    codes: { psoc: '3114', onet: '51-9141.00', isco: '3114' }, source: 'tor-b',
  },
  {
    id: 'electronics-engineering-technician', title: 'Electronics Engineering Technician', industry: 'sei', sector: 'sei', psci: null, pqf: [4, 5], salary: null,
    interest: 'RIC', strands: ['TVL-IA', 'STEM'], skills: ['Circuit testing', 'PCB troubleshooting', 'Instrument calibration', 'Equipment operation'],
    codes: { psoc: '3114', onet: '17-3023.00', isco: '3114' }, source: 'tor-b',
  },
  {
    id: 'automation-mechatronics-engineer', title: 'Automation / Mechatronics Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [5, 6], salary: null,
    interest: 'RIC', strands: ['STEM', 'TVL-IA'], skills: ['PLC', 'Robotics', 'SCADA', 'Machine vision', 'Root cause analysis', 'Continuous improvement'],
    codes: { psoc: '2151', onet: '17-2199.00 / 17-3024.00', isco: '2151' }, source: 'tor-b',
  },
  {
    id: 'quality-reliability-engineer', title: 'Quality / Reliability Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 6], salary: null,
    interest: 'ICR', strands: ['STEM'], skills: ['SPC', 'IATF 16949', 'FMEA', 'Reliability modeling', 'Data analysis', 'Failure investigation'],
    codes: { psoc: '2141', onet: '17-2112.00 / 51-9061.00', isco: '2141' }, source: 'tor-b',
  },
  {
    id: 'electromechanical-assembler', title: 'Electromechanical Assembler', industry: 'sei', sector: 'sei', psci: null, pqf: [2, 3], salary: null,
    interest: 'RC', strands: ['TVL-IA', 'GAS'], skills: ['Manual dexterity', 'Fine motor precision', 'ESD control', 'Visual inspection', 'Shift coordination'],
    codes: { psoc: '7421', onet: '51-2028.00', isco: '7421' }, source: 'tor-b',
  },
  {
    id: 'ehs-facilities-engineer', title: 'EHS / Facilities Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 6], salary: null,
    interest: 'IRC', strands: ['STEM'], skills: ['Occupational health and safety', 'Chemical hazard management', 'DENR/DOLE EHS standards', 'Environmental stewardship'],
    codes: { psoc: '2141', onet: '17-2071.00 / 47-4011.00', isco: '2141' }, source: 'tor-b',
  },
  {
    id: 'embedded-firmware-engineer', title: 'Embedded Systems / Firmware Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 7], salary: null,
    interest: 'ICR', strands: ['STEM', 'TVL-ICT'], skills: ['C/C++', 'RTOS', 'Hardware interfaces', 'FPGA', 'Debugging', 'Hardware–software verification'],
    codes: { psoc: '2153', onet: '15-1252.00 / 17-2072.00', isco: '2153' }, source: 'tor-b',
  },
  {
    id: 'supply-chain-production-manager', title: 'Supply Chain / Production Manager', industry: 'sei', sector: 'sei', psci: null, pqf: [6, 7], salary: null,
    interest: 'ECR', strands: ['ABM', 'STEM'], skills: ['ERP', 'Supply chain optimization', 'Operational analytics', 'People management'],
    codes: { psoc: '1324', onet: '11-3051.00 / 13-1081.00', isco: '1324' }, source: 'tor-b',
  },
  {
    id: 'research-scientist-phd-engineer', title: 'Research Scientist / PhD Engineer', industry: 'sei', sector: 'sei', psci: null, pqf: [7, 8], salary: null,
    interest: 'IRC', strands: ['STEM'], skills: ['Original research', 'Innovation', 'Systems thinking', 'Advanced process R&D'],
    codes: { psoc: '2131', onet: '19-2031.00 / 17-2061.00', isco: '2131' }, source: 'tor-b',
  },
];

// ---------- Readiness tiers ----------

/** PSCI paper §6.3: PSCI ≤ 3 = SHS-Ready; 4–6 = SHS-Plus-Bridge; ≥ 7 = Postsecondary. */
export function tierFromPsci(psci: number): Tier {
  if (psci <= 3) return 'ready';
  if (psci <= 6) return 'bridge';
  return 'post';
}

/**
 * Provisional rule for Annex B jobs without a PSCI score, from the lowest PQF
 * link: PQF 1–2 (NC I–II) = SHS-Ready, PQF 3–4 (NC III–IV) = SHS-Plus-Bridge,
 * PQF 5+ (diploma or degree) = Postsecondary.
 */
export function tierFromPqf(lowestPqf: number): Tier {
  if (lowestPqf <= 2) return 'ready';
  if (lowestPqf <= 4) return 'bridge';
  return 'post';
}

export type TierBasis = 'psci' | 'pqf';

export function careerTier(c: Career): { tier: Tier; basis: TierBasis } {
  if (c.psci !== null) return { tier: tierFromPsci(c.psci), basis: 'psci' };
  return { tier: tierFromPqf(c.pqf ? c.pqf[0] : 8), basis: 'pqf' };
}

export function psciBand(psci: number): PsciBand {
  const p = Math.min(10, Math.max(1, Math.round(psci)));
  return PSCI_BANDS.find((b) => p >= b.min && p <= b.max) ?? PSCI_BANDS[0];
}

export type PayInfo =
  | { kind: 'exact'; amount: number }
  | { kind: 'band'; amount: number; band: PsciBand }
  | { kind: 'none' };

/** Exact pay when PSCI §4.3 lists it; otherwise the PSCI band median; otherwise none. */
export function careerPay(c: Career): PayInfo {
  if (c.salary !== null) return { kind: 'exact', amount: c.salary };
  if (c.psci !== null) {
    const band = psciBand(c.psci);
    return { kind: 'band', amount: band.median, band };
  }
  return { kind: 'none' };
}

export function formatPeso(n: number): string {
  return `₱${n.toLocaleString('en-PH')}`;
}

export function pqfLabel(pqf: [number, number], lang: QuizLang): string {
  const [lo, hi] = pqf;
  const name = (n: number) => PQF_LEVELS[n]?.[lang] ?? '';
  return lo === hi ? `PQF ${lo} · ${name(lo)}` : `PQF ${lo}–${hi} · ${name(lo)} – ${name(hi)}`;
}

// ---------- Interest matching ----------

/** Turns a 2–3 letter Holland code into a 6-score profile: 1st = 3, 2nd = 2, 3rd = 1, rest = 0. */
export function interestVector(code: string): Scores {
  const v: Scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const weights = [3, 2, 1];
  code.split('').forEach((ch, i) => {
    if ((RIASEC_ORDER as string[]).includes(ch)) v[ch as RiasecType] = weights[i] ?? 0;
  });
  return v;
}

/** Pearson correlation across all six interest types; 0 when either side is flat. */
export function profileCorrelation(a: Scores, b: Scores): number {
  const xs = RIASEC_ORDER.map((t) => a[t]);
  const ys = RIASEC_ORDER.map((t) => b[t]);
  const mx = xs.reduce((s, x) => s + x, 0) / 6;
  const my = ys.reduce((s, y) => s + y, 0) / 6;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < 6; i++) {
    const ax = (xs[i] ?? 0) - mx;
    const by = (ys[i] ?? 0) - my;
    num += ax * by; dx += ax * ax; dy += by * by;
  }
  if (dx === 0 || dy === 0) return 0;
  return num / Math.sqrt(dx * dy);
}

export type MatchLevel = 'strong' | 'good' | 'some' | 'low';

export interface CareerMatch {
  r: number;
  level: MatchLevel;
  /** The learner's top-3 types that also appear in the job's interest code. */
  shared: RiasecType[];
}

export function matchLevel(r: number): MatchLevel {
  if (r >= 0.6) return 'strong';
  if (r >= 0.3) return 'good';
  if (r >= 0) return 'some';
  return 'low';
}

export function matchCareer(scores: Scores, c: Career): CareerMatch {
  const r = profileCorrelation(scores, interestVector(c.interest));
  const shared = rankTypes(scores).slice(0, 3).filter((t) => c.interest.includes(t));
  return { r, level: matchLevel(r), shared };
}

// ---------- Filtering and sorting ----------

export type SortKey = 'match' | 'psci' | 'pay';

export interface CareerFilters {
  tier: Tier | 'all';
  strand: Strand | 'all';
  industry: Industry | 'all';
  q: string;
}

export function filterCareers(list: Career[], f: CareerFilters): Career[] {
  const q = f.q.trim().toLowerCase();
  return list.filter((c) => {
    if (f.tier !== 'all' && careerTier(c).tier !== f.tier) return false;
    if (f.strand !== 'all' && !c.strands.includes(f.strand)) return false;
    if (f.industry !== 'all' && c.industry !== f.industry) return false;
    if (q) {
      const hay = [c.title, ...c.skills].join(' ').toLowerCase();
      // Whole-word prefix match, so "art" never hits "b-art-ender" (audit ISS-03).
      const words = hay.split(/[^a-z0-9+#]+/);
      const terms = q.split(/\s+/).filter(Boolean);
      if (!terms.every((t) => words.some((w) => w.startsWith(t)))) return false;
    }
    return true;
  });
}

/** Comparable complexity: the PSCI score, or the lowest PQF link stretched to the 1–10 scale. */
export function complexityKey(c: Career): number {
  if (c.psci !== null) return c.psci;
  return c.pqf ? c.pqf[0] * 1.25 : 10;
}

function payKey(c: Career): number {
  const p = careerPay(c);
  return p.kind === 'none' ? -1 : p.amount;
}

export function sortCareers(list: Career[], sort: SortKey, scores: Scores | null): Career[] {
  const byComplexity = (a: Career, b: Career) => complexityKey(a) - complexityKey(b) || a.title.localeCompare(b.title);
  const copy = [...list];
  if (sort === 'match' && scores) {
    return copy.sort((a, b) => matchCareer(scores, b).r - matchCareer(scores, a).r || byComplexity(a, b));
  }
  if (sort === 'pay') return copy.sort((a, b) => payKey(b) - payKey(a) || byComplexity(a, b));
  return copy.sort(byComplexity);
}

export function isTier(v: string): v is Tier { return (TIERS as string[]).includes(v); }
export function isStrand(v: string): v is Strand { return (STRANDS as string[]).includes(v); }
export function isIndustry(v: string): v is Industry { return (INDUSTRIES as string[]).includes(v); }
export function isSortKey(v: string): v is SortKey { return v === 'match' || v === 'psci' || v === 'pay'; }

// ---------- On-device shortlist ----------

export const SHORTLIST_KEY = 'tanglaw.careers.v1.shortlist';

export function loadShortlist(): string[] {
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const ids = new Set(CAREERS.map((c) => c.id));
    return parsed.filter((x): x is string => typeof x === 'string' && ids.has(x));
  } catch {
    return [];
  }
}

export function saveShortlist(ids: string[]) {
  try { window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids)); } catch { /* ignore */ }
}
