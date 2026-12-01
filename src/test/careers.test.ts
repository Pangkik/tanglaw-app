import { describe, expect, it } from 'vitest';
import {
  CAREERS, careerPay, careerTier, filterCareers, interestVector, matchCareer, profileCorrelation,
  psciBand, sortCareers, tierFromPqf, tierFromPsci,
} from '../lib/careers';
import type { Scores } from '../lib/riasec';

const byId = (id: string) => {
  const c = CAREERS.find((x) => x.id === id);
  if (!c) throw new Error(`missing ${id}`);
  return c;
};
const noFilter = { tier: 'all', strand: 'all', industry: 'all', q: '' } as const;

describe('readiness tiers', () => {
  it('follows the PSCI paper rule: ≤3 SHS-Ready, 4–6 SHS-Plus-Bridge, ≥7 Postsecondary', () => {
    expect([1, 2, 3].map(tierFromPsci)).toEqual(['ready', 'ready', 'ready']);
    expect([4, 5, 6].map(tierFromPsci)).toEqual(['bridge', 'bridge', 'bridge']);
    expect([7, 9, 10].map(tierFromPsci)).toEqual(['post', 'post', 'post']);
  });

  it('matches the Maria example table (PSCI §6.2)', () => {
    expect(careerTier(byId('data-encoder')).tier).toBe('ready');
    expect(careerTier(byId('contact-center-agent')).tier).toBe('ready');
    expect(careerTier(byId('it-support-specialist')).tier).toBe('bridge');
    expect(careerTier(byId('junior-web-developer')).tier).toBe('bridge');
    expect(careerTier(byId('network-administrator')).tier).toBe('post');
  });

  it('uses the lowest PQF link when no PSCI score exists', () => {
    expect(tierFromPqf(2)).toBe('ready');
    expect(tierFromPqf(3)).toBe('bridge');
    expect(tierFromPqf(4)).toBe('bridge');
    expect(tierFromPqf(5)).toBe('post');
    expect(careerTier(byId('electromechanical-assembler'))).toEqual({ tier: 'ready', basis: 'pqf' });
    expect(careerTier(byId('semiconductor-processing-technician')).tier).toBe('bridge');
    expect(careerTier(byId('process-engineer')).tier).toBe('post');
  });

  it('never marks a degree-level job as SHS-Ready (audit ISS-01)', () => {
    for (const c of CAREERS) {
      if (c.pqf && c.pqf[0] >= 5) expect(careerTier(c).tier).toBe('post');
    }
  });
});

describe('pay', () => {
  it('uses the PSCI band medians from §4.1', () => {
    expect(psciBand(2).median).toBe(12000);
    expect(psciBand(3).median).toBe(18500);
    expect(psciBand(6).median).toBe(30000);
    expect(psciBand(7).median).toBe(55000);
    expect(psciBand(10).median).toBe(95000);
  });

  it('prefers the exact §4.3 figure, then the band median, then nothing', () => {
    expect(careerPay(byId('ic-design-engineer'))).toEqual({ kind: 'exact', amount: 130000 });
    expect(careerPay(byId('ai-research-scientist'))).toEqual({ kind: 'exact', amount: 180000 });
    const it = careerPay(byId('it-support-specialist'));
    expect(it.kind).toBe('band');
    expect(it.kind !== 'none' && it.amount).toBe(30000);
    expect(careerPay(byId('process-engineer'))).toEqual({ kind: 'none' });
  });
});

describe('interest matching', () => {
  const s = (R: number, I: number, A: number, S: number, E: number, C: number): Scores => ({ R, I, A, S, E, C });

  it('builds a 6-type profile from the job code', () => {
    expect(interestVector('RIC')).toEqual(s(3, 2, 0, 0, 0, 1));
    expect(interestVector('CR')).toEqual(s(2, 0, 0, 0, 0, 3));
  });

  it('counts second and third interests, not only the first (audit ISS-02)', () => {
    const learner = s(100, 80, 10, 10, 10, 40); // R + I, then C
    const tech = matchCareer(learner, byId('it-support-specialist')); // RIC
    const assembler = matchCareer(learner, byId('electromechanical-assembler')); // RC
    expect(tech.r).toBeGreaterThan(assembler.r);
    expect(tech.shared).toEqual(['R', 'I', 'C']);
    expect(tech.level).toBe('strong');
  });

  it('ranks people-facing work first for a Social–Enterprising–Conventional learner', () => {
    const learner = s(10, 10, 20, 90, 80, 70);
    const ranked = sortCareers(CAREERS, 'match', learner);
    expect(ranked[0]?.id).toBe('contact-center-agent');
  });

  it('returns no correlation for a perfectly flat profile', () => {
    expect(profileCorrelation(s(50, 50, 50, 50, 50, 50), interestVector('RIC'))).toBe(0);
  });
});

describe('filters', () => {
  it('filters by tier, strand and industry together', () => {
    const out = filterCareers(CAREERS, { tier: 'bridge', strand: 'TVL-ICT', industry: 'itbpm', q: '' });
    expect(out.map((c) => c.id).sort()).toEqual(['it-support-specialist', 'junior-web-developer']);
  });

  it('matches whole-word prefixes only, so "art" does not match inside other words (audit ISS-03)', () => {
    expect(filterCareers(CAREERS, { ...noFilter, q: 'art' })).toHaveLength(0);
    expect(filterCareers(CAREERS, { ...noFilter, q: 'circuit' }).length).toBeGreaterThan(0);
  });

  it('sorts by complexity when there is no quiz result', () => {
    const ranked = sortCareers(CAREERS, 'match', null);
    expect(ranked[0]?.id).toBe('data-encoder');
  });
});
