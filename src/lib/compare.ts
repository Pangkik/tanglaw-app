// Level 3 Compare Pay & Skills rules. Pure: works only on the job data in careers.ts.
import { CAREERS, careerPay, careerTier, complexityKey, matchCareer, type Career, type Tier } from './careers';
import type { Scores } from './riasec';

export const MAX_COMPARE = 3;

const TIER_RANK: Record<Tier, number> = { ready: 0, bridge: 1, post: 2 };

/** Reads the `jobs` URL value ("id1,id2"): known ids only, no repeats, at most 3. */
export function parseCompareIds(raw: string): string[] {
  const known = new Set(CAREERS.map((c) => c.id));
  const out: string[] = [];
  for (const id of raw.split(',').map((x) => x.trim())) {
    if (id && known.has(id) && !out.includes(id)) out.push(id);
    if (out.length === MAX_COMPARE) break;
  }
  return out;
}

export function careersByIds(ids: string[]): Career[] {
  return ids.map((id) => CAREERS.find((c) => c.id === id)).filter((c): c is Career => c !== undefined);
}

export interface SharedSkill {
  skill: string;
  ids: string[];
}

/** Skills that two or more of the compared jobs list (case-insensitive). */
export function sharedSkills(list: Career[]): SharedSkill[] {
  const map = new Map<string, SharedSkill>();
  for (const c of list) {
    for (const s of c.skills) {
      const key = s.toLowerCase();
      const entry = map.get(key) ?? { skill: s, ids: [] };
      if (!entry.ids.includes(c.id)) entry.ids.push(c.id);
      map.set(key, entry);
    }
  }
  return [...map.values()].filter((e) => e.ids.length >= 2);
}

/** Skills only this job lists among the compared jobs. */
export function uniqueSkills(c: Career, list: Career[]): string[] {
  const others = new Set(list.filter((o) => o.id !== c.id).flatMap((o) => o.skills.map((s) => s.toLowerCase())));
  return c.skills.filter((s) => !others.has(s.toLowerCase()));
}

/** Quickest to reach after Grade 12: lowest readiness tier, then lowest complexity. */
export function quickestToReach(list: Career[]): Career | null {
  const sorted = [...list].sort(
    (a, b) => TIER_RANK[careerTier(a).tier] - TIER_RANK[careerTier(b).tier] || complexityKey(a) - complexityKey(b),
  );
  return sorted[0] ?? null;
}

/** Highest pay among jobs that have a published figure (exact or PSCI band); null when none do. */
export function highestPay(list: Career[]): Career | null {
  let best: Career | null = null;
  let bestAmount = -1;
  for (const c of list) {
    const p = careerPay(c);
    if (p.kind !== 'none' && p.amount > bestAmount) { best = c; bestAmount = p.amount; }
  }
  return best;
}

/** Best interest match for the learner; null without a quiz result. */
export function bestMatch(list: Career[], scores: Scores | null): Career | null {
  if (!scores || list.length === 0) return null;
  return [...list].sort((a, b) => matchCareer(scores, b).r - matchCareer(scores, a).r)[0] ?? null;
}

/** Largest published monthly pay among the compared jobs, for scaling pay bars. */
export function maxPay(list: Career[]): number {
  return list.reduce((m, c) => {
    const p = careerPay(c);
    return p.kind === 'none' ? m : Math.max(m, p.amount);
  }, 0);
}
