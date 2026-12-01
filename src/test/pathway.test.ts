import { describe, expect, it } from 'vitest';
import { CAREERS, complexityKey, careerTier } from '../lib/careers';
import { careersByIds } from '../lib/compare';
import { MAX_STEP_GAP, buildPathway, careerLadder, nextJobs, otherPaths, pickTarget, strandFits } from '../lib/pathway';
import type { Scores } from '../lib/riasec';

const job = (id: string) => careersByIds([id])[0]!;
const ids = (list: { id: string }[]) => list.map((c) => c.id);

describe('pathway: ladder follows PSCI §6.3', () => {
  it('matches the PSCI §6.2 progression for Network Administrator', () => {
    expect(ids(careerLadder(job('network-administrator')))).toEqual(['contact-center-agent', 'it-support-specialist', 'network-administrator']);
  });

  it('matches the PSCI §6.2 progression for Junior Web Developer', () => {
    expect(ids(careerLadder(job('junior-web-developer')))).toEqual(['contact-center-agent', 'it-support-specialist', 'junior-web-developer']);
  });

  it('every ladder climbs in one industry, at most 2 points per step, ending at the goal', () => {
    for (const c of CAREERS) {
      const ladder = careerLadder(c);
      expect(ladder[ladder.length - 1]?.id).toBe(c.id);
      for (let i = 1; i < ladder.length; i++) {
        const gap = complexityKey(ladder[i]!) - complexityKey(ladder[i - 1]!);
        expect(gap).toBeGreaterThan(0);
        expect(gap).toBeLessThanOrEqual(MAX_STEP_GAP);
        expect(ladder[i]!.industry).toBe(c.industry);
      }
    }
  });

  it('stops at the first job open right after Grade 12', () => {
    const ladder = careerLadder(job('network-administrator'));
    expect(careerTier(ladder[0]!).tier).toBe('ready');
    expect(ids(careerLadder(job('data-encoder')))).toEqual(['data-encoder']);
  });

  it('never invents a step when no job sits within 2 points below', () => {
    expect(ids(careerLadder(job('data-architect')))).toEqual(['data-architect']);
  });
});

describe('pathway: training and skills per step', () => {
  it('short course for Bridge jobs, a degree for Postsecondary jobs, nothing for Ready jobs', () => {
    expect(buildPathway(job('network-administrator')).steps.map((s) => s.training)).toEqual(['none', 'short', 'degree']);
    expect(buildPathway(job('data-architect')).steps.map((s) => s.training)).toEqual(['degree']);
  });

  it('within a tier, a higher PQF link needs a higher qualification; otherwise skills are added while working', () => {
    expect(buildPathway(job('ic-design-engineer')).steps.map((s) => s.training)).toEqual(['none', 'short', 'short', 'degree', 'degree', 'upskill']);
    expect(buildPathway(job('junior-web-developer')).steps.map((s) => s.training)).toEqual(['none', 'short', 'upskill']);
  });

  it('marks skills carried over from earlier steps and new skills to learn', () => {
    const [, support, admin] = buildPathway(job('network-administrator')).steps;
    expect(support?.learn).toEqual(['Computer servicing', 'Basic networking']);
    expect(admin?.carry).toEqual(['Basic networking']);
    expect(admin?.learn).toEqual([]);
  });

  it('flags PQF-based tiers as provisional', () => {
    expect(buildPathway(job('network-administrator')).provisional).toBe(false);
    expect(buildPathway(job('process-engineer')).provisional).toBe(true);
  });
});

describe('pathway: what comes next', () => {
  it('lists higher jobs in the same industry up to 2 points above', () => {
    const next = nextJobs(job('data-encoder'));
    expect(ids(next)).toContain('contact-center-agent');
    next.forEach((c) => {
      expect(complexityKey(c) - complexityKey(job('data-encoder'))).toBeLessThanOrEqual(2);
      expect(c.industry).toBe('itbpm');
    });
    expect(nextJobs(job('network-administrator'))).toEqual([]);
  });
});

describe('pathway: picking the goal and other paths', () => {
  const realistic: Scores = { R: 25, I: 20, A: 5, S: 5, E: 5, C: 15 };

  it('opens the saved plan, then the shortlist, then the best quiz match', () => {
    expect(pickTarget('junior-web-developer', ['data-encoder'], realistic)).toBe('junior-web-developer');
    expect(pickTarget('unknown', ['data-encoder'], realistic)).toBe('data-encoder');
    expect(pickTarget(null, [], null)).toBeNull();
    expect(pickTarget(null, [], realistic)).not.toBeNull();
  });

  it('offers up to 3 other paths, shortlist first, never the goal', () => {
    const others = otherPaths('data-encoder', ['data-encoder', 'network-administrator'], null, 'TVL-ICT');
    expect(others).toHaveLength(3);
    expect(others[0]?.id).toBe('network-administrator');
    expect(ids(others)).not.toContain('data-encoder');
    others.slice(1).forEach((c) => expect(strandFits(c, 'TVL-ICT')).toBe(true));
  });
});
