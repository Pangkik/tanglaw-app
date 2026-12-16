import { CAREERS, matchCareer, sortCareers, type Career } from './careers';
import { isFlatProfile, type Scores } from './riasec';

/** Reuse Level 2 ordering. Do not infer eligibility or invent scores. */
export function careerLandscape(scores: Scores | null, careers: Career[] = CAREERS) {
  const ranked = sortCareers(careers, 'match', scores);
  if (!scores || !ranked.length || isFlatProfile(scores)) {
    return { ranked, featured: [] as Career[] };
  }
  const strongest = matchCareer(scores, ranked[0]!).r;
  // No positive fit signal means no single recommendation.
  const featured = strongest > 0
    ? ranked.filter((career) => Math.abs(matchCareer(scores, career).r - strongest) < 1e-9)
    : [];
  return { ranked, featured };
}

/** A readable initial map; ensure both available industries are represented. */
export function landscapeSample(ranked: Career[], limit = 9): Career[] {
  const selected = ranked.slice(0, limit);
  if (limit < 2) return selected;
  for (const industry of ['itbpm', 'sei'] as const) {
    if (!selected.some((career) => career.industry === industry)) {
      const alternative = ranked.find((career) => career.industry === industry);
      if (alternative) {
        if (selected.length >= limit) selected[selected.length - 1] = alternative;
        else selected.push(alternative);
      }
    }
  }
  return selected;
}
