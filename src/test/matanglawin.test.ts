import { describe, expect, it } from 'vitest';
import { CAREERS, sortCareers, matchCareer } from '../lib/careers';
import { careerLandscape, landscapeSample } from '../lib/matanglawin';
import type { Scores } from '../lib/riasec';

describe('maTANGLAWin landscape', () => {
  const scores: Scores = { R: 100, I: 80, A: 15, S: 20, E: 25, C: 60 };
  it('uses the same ordering as the Explorer', () => {
    expect(careerLandscape(scores).ranked.map(c => c.id))
      .toEqual(sortCareers(CAREERS, 'match', scores).map(c => c.id));
  });
  it('does not claim a personal match without results or with a flat profile', () => {
    expect(careerLandscape(null).featured).toEqual([]);
    expect(careerLandscape({R:50,I:50,A:50,S:50,E:50,C:50}).featured).toEqual([]);
  });
  it('preserves tied highest interest matches', () => {
    const { ranked, featured } = careerLandscape(scores);
    const highest = matchCareer(scores, ranked[0]!).r;
    expect(featured.map(c => c.id)).toEqual(ranked.filter(c => Math.abs(matchCareer(scores,c).r-highest)<1e-9).map(c=>c.id));
  });
  it('keeps the first map readable and includes both pilot industries', () => {
    const sample = landscapeSample(careerLandscape(scores).ranked);
    expect(sample.length).toBeLessThanOrEqual(9);
    expect(new Set(sample.map(c => c.industry))).toEqual(new Set(['itbpm','sei']));
    expect(new Set(sample.map(c => c.id)).size).toBe(sample.length);
  });
});
