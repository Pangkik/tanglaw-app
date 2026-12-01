import { describe, expect, it } from 'vitest';
import { bestMatch, careersByIds, highestPay, maxPay, parseCompareIds, quickestToReach, sharedSkills, uniqueSkills } from '../lib/compare';
import type { Scores } from '../lib/riasec';

describe('compare: job selection', () => {
  it('keeps known ids only, drops repeats and stops at 3', () => {
    expect(parseCompareIds('data-encoder,nope,data-encoder,it-support-specialist')).toEqual(['data-encoder', 'it-support-specialist']);
    expect(parseCompareIds('data-encoder,it-support-specialist,junior-web-developer,network-administrator')).toHaveLength(3);
    expect(parseCompareIds('')).toEqual([]);
  });
});

describe('compare: skills', () => {
  it('finds skills two jobs share and the ones only one job lists', () => {
    const list = careersByIds(['semiconductor-processing-technician', 'electromechanical-assembler']);
    expect(sharedSkills(list).map((s) => s.skill).sort()).toEqual(['ESD control', 'Fine motor precision']);
    expect(uniqueSkills(list[0]!, list)).toEqual(['Cleanroom operation', 'Process monitoring', 'MES systems']);
  });

  it('returns no shared skills for unrelated jobs', () => {
    expect(sharedSkills(careersByIds(['contact-center-agent', 'ic-design-engineer']))).toEqual([]);
  });
});

describe('compare: summary picks', () => {
  it('quickest to reach prefers the lower readiness tier', () => {
    const list = careersByIds(['network-administrator', 'it-support-specialist', 'data-encoder']);
    expect(quickestToReach(list)?.id).toBe('data-encoder');
  });

  it('highest pay ignores jobs without published pay', () => {
    const list = careersByIds(['process-engineer', 'it-support-specialist', 'contact-center-agent']);
    expect(highestPay(list)?.id).toBe('it-support-specialist');
    expect(maxPay(list)).toBe(30000);
    expect(highestPay(careersByIds(['process-engineer']))).toBeNull();
  });

  it('best match needs a quiz result', () => {
    const list = careersByIds(['contact-center-agent', 'it-support-specialist']);
    const social: Scores = { R: 10, I: 10, A: 20, S: 90, E: 80, C: 70 };
    expect(bestMatch(list, null)).toBeNull();
    expect(bestMatch(list, social)?.id).toBe('contact-center-agent');
  });
});
