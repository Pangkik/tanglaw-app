// Level 4 Map Your Pathway rules. Pure: works only on the job data in careers.ts.
//
// Sources: PSCI Technical Paper v3.0 §6.2 (Maria's progression) and §6.3
// ("career pathways are ordered by increasing PSCI, with a maximum gap of 2
// points between adjacent steps"); TOR §6 pathway shape: skills profile →
// accessible occupation → skills gap → bridging intervention → entry-level job →
// more skills → higher-level or adjacent jobs, with multiple pathways offered.
import { CAREERS, careerTier, complexityKey, isStrand, matchCareer, type Career, type Strand, type Tier, type TierBasis } from './careers';
import type { Scores } from './riasec';

/** PSCI §6.3: adjacent pathway steps differ by at most 2 complexity points. */
export const MAX_STEP_GAP = 2;
export const MAX_OTHER_PATHS = 3;

const TIER_RANK: Record<Tier, number> = { ready: 0, bridge: 1, post: 2 };
const STOP_WORDS = new Set(['and', 'the', 'for', 'basic', 'skills', 'with']);

/** Whole words from a job's skill names (never title fragments, audit ISS-03). */
export function skillWords(c: Career): Set<string> {
  const words = c.skills.flatMap((s) => s.toLowerCase().split(/[^a-z0-9+#]+/));
  return new Set(words.filter((w) => w.length >= 3 && !STOP_WORDS.has(w)));
}

function wordOverlap(a: Career, b: Career): number {
  const wb = skillWords(b);
  let n = 0;
  for (const w of skillWords(a)) if (wb.has(w)) n++;
  return n;
}

function within(lower: Career, upper: Career): boolean {
  const gap = complexityKey(upper) - complexityKey(lower);
  return gap > 0 && gap <= MAX_STEP_GAP + 1e-9;
}

/**
 * Steps down from the target to a job open right after Grade 12, each step in the
 * same industry and at most 2 complexity points below the next. Prefers the step
 * whose skills carry over best, then the lower one. Returns easiest job first.
 */
export function careerLadder(target: Career, pool: Career[] = CAREERS): Career[] {
  const chain: Career[] = [target];
  let cur = target;
  while (careerTier(cur).tier !== 'ready') {
    const top = cur;
    const options = pool.filter((c) => c.industry === top.industry && !chain.includes(c) && within(c, top));
    options.sort((a, b) => wordOverlap(b, top) - wordOverlap(a, top) || complexityKey(a) - complexityKey(b) || a.title.localeCompare(b.title));
    const next = options[0];
    if (!next) break;
    chain.unshift(next);
    cur = next;
  }
  return chain;
}

/** Higher-level or adjacent jobs: same industry, up to 2 complexity points above. */
export function nextJobs(c: Career, pool: Career[] = CAREERS, limit = 3): Career[] {
  return pool
    .filter((o) => o.id !== c.id && o.industry === c.industry && within(c, o))
    .sort((a, b) => wordOverlap(b, c) - wordOverlap(a, c) || complexityKey(a) - complexityKey(b) || a.title.localeCompare(b.title))
    .slice(0, limit);
}

/**
 * none = apply right away; short = TESDA NC, certificate or bootcamp;
 * degree = college degree or a higher one; upskill = add skills while working.
 */
export type Training = 'none' | 'short' | 'degree' | 'upskill';

export interface PathStep {
  career: Career;
  tier: Tier;
  basis: TierBasis;
  training: Training;
  /** Skills this job lists that an earlier step already used. */
  carry: string[];
  /** Skills this job lists that no earlier step used. */
  learn: string[];
}

export interface Pathway {
  target: Career;
  steps: PathStep[];
  next: Career[];
  /** True when any step's tier comes from a PQF link instead of a PSCI score. */
  provisional: boolean;
}

function byTier(tier: Tier): Training {
  if (tier === 'ready') return 'none';
  return tier === 'bridge' ? 'short' : 'degree';
}

/** First step and tier rises follow the tier; within a tier a higher PQF link means a higher qualification. */
function trainingFor(c: Career, tier: Tier, prev: { career: Career; tier: Tier } | null): Training {
  if (!prev || TIER_RANK[tier] > TIER_RANK[prev.tier]) return byTier(tier);
  if (c.pqf && prev.career.pqf && c.pqf[0] > prev.career.pqf[0]) return c.pqf[0] >= 5 ? 'degree' : 'short';
  return 'upskill';
}

export function buildPathway(target: Career, pool: Career[] = CAREERS): Pathway {
  const ladder = careerLadder(target, pool);
  const seen = new Set<string>();
  let prev: { career: Career; tier: Tier } | null = null;
  const steps: PathStep[] = ladder.map((career) => {
    const { tier, basis } = careerTier(career);
    const carry = career.skills.filter((s) => seen.has(s.toLowerCase()));
    const learn = career.skills.filter((s) => !seen.has(s.toLowerCase()));
    career.skills.forEach((s) => seen.add(s.toLowerCase()));
    const step: PathStep = { career, tier, basis, training: trainingFor(career, tier, prev), carry, learn };
    prev = { career, tier };
    return step;
  });
  return { target, steps, next: nextJobs(target, pool), provisional: steps.some((s) => s.basis === 'pqf') };
}

/** Draft strand links: true when the job lists the learner's strand. */
export function strandFits(c: Career, strand: Strand): boolean {
  return c.strands.includes(strand);
}

/** Goal job to open with: the saved plan, then the first shortlisted job, then the best quiz match. */
export function pickTarget(saved: string | null, shortlist: string[], scores: Scores | null, pool: Career[] = CAREERS): string | null {
  const known = new Set(pool.map((c) => c.id));
  if (saved && known.has(saved)) return saved;
  const fromList = shortlist.find((id) => known.has(id));
  if (fromList) return fromList;
  if (!scores) return null;
  const best = [...pool].sort((a, b) => matchCareer(scores, b).r - matchCareer(scores, a).r)[0];
  return best?.id ?? null;
}

/**
 * Other pathways to keep open (TOR: multiple pathways, not one destination):
 * shortlisted jobs first, then best quiz matches, then jobs that fit the strand,
 * easiest first. Never the target; at most 3.
 */
export function otherPaths(targetId: string, shortlist: string[], scores: Scores | null, strand: Strand | null, pool: Career[] = CAREERS): Career[] {
  const out: Career[] = [];
  const add = (c: Career | undefined) => {
    if (c && c.id !== targetId && !out.includes(c) && out.length < MAX_OTHER_PATHS) out.push(c);
  };
  shortlist.forEach((id) => add(pool.find((c) => c.id === id)));
  if (scores) [...pool].sort((a, b) => matchCareer(scores, b).r - matchCareer(scores, a).r).forEach(add);
  [...pool]
    .filter((c) => (strand ? strandFits(c, strand) : true))
    .sort((a, b) => complexityKey(a) - complexityKey(b) || a.title.localeCompare(b.title))
    .forEach(add);
  return out;
}

export function parseStrand(raw: string | undefined): Strand | null {
  return raw && isStrand(raw) ? raw : null;
}

// ---------- On-device plan ----------

export const PLAN_KEY = 'tanglaw.pathway.v1';

export interface SavedPlan { job: string | null; strand: Strand | null }

export function loadPlan(): SavedPlan {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(PLAN_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return { job: null, strand: null };
    const job = (raw as Record<string, unknown>)['job'];
    const strand = (raw as Record<string, unknown>)['strand'];
    return {
      job: typeof job === 'string' && CAREERS.some((c) => c.id === job) ? job : null,
      strand: typeof strand === 'string' ? parseStrand(strand) : null,
    };
  } catch {
    return { job: null, strand: null };
  }
}

export function savePlan(plan: SavedPlan) {
  try { window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan)); } catch { /* ignore */ }
}
