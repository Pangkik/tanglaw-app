import { describe, expect, it } from 'vitest';
import {
  QUIZ_ITEMS, QUIZ_SEQUENCE, hollandCode, interleavedItems, isFlatProfile, rankTypes, scoreAnswers,
  type Answers, type Rating,
} from '../lib/riasec';

function answerAll(byType: Record<string, Rating>): Answers {
  const a: Answers = {};
  for (const q of QUIZ_ITEMS) a[q.id] = byType[q.type] ?? 3;
  return a;
}

describe('RIASEC quiz', () => {
  it('keeps the original mapping: R 1–5, I 6–10, A 11–15, S 16–20, E 21–25, C 26–30', () => {
    const typeOf = (id: number) => QUIZ_ITEMS.find((q) => q.id === id)?.type;
    expect([1, 5].map(typeOf)).toEqual(['R', 'R']);
    expect([6, 10].map(typeOf)).toEqual(['I', 'I']);
    expect([11, 15].map(typeOf)).toEqual(['A', 'A']);
    expect([16, 20].map(typeOf)).toEqual(['S', 'S']);
    expect([21, 25].map(typeOf)).toEqual(['E', 'E']);
    expect([26, 30].map(typeOf)).toEqual(['C', 'C']);
    expect(QUIZ_ITEMS).toHaveLength(30);
  });

  it('never shows two statements of the same type back to back', () => {
    const seq = interleavedItems();
    expect(seq).toHaveLength(30);
    for (let i = 1; i < seq.length; i++) expect(seq[i]!.type).not.toBe(seq[i - 1]!.type);
    expect(new Set(QUIZ_SEQUENCE.map((q) => q.id)).size).toBe(30);
  });

  it('scores each type from 0 (all 1s) to 100 (all 5s)', () => {
    const s = scoreAnswers(answerAll({ R: 5, I: 1, A: 3, S: 4, E: 2, C: 3 }));
    expect(s).toEqual({ R: 100, I: 0, A: 50, S: 75, E: 25, C: 50 });
  });

  it('builds the Holland code from the top three types', () => {
    const s = scoreAnswers(answerAll({ R: 5, I: 4, A: 1, S: 2, E: 1, C: 3 }));
    expect(hollandCode(s)).toBe('RIC');
  });

  it('keeps a strong second interest instead of erasing it', () => {
    // Realistic 100 + Investigative 80 student from the audit: both must lead the code.
    const s = { R: 100, I: 80, A: 20, S: 30, E: 10, C: 40 };
    expect(rankTypes(s).slice(0, 2)).toEqual(['R', 'I']);
  });

  it('breaks ties in R-I-A-S-E-C order', () => {
    expect(hollandCode({ R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 })).toBe('RIA');
    expect(hollandCode({ R: 10, I: 10, A: 90, S: 90, E: 10, C: 10 })).toBe('ASR');
  });

  it('flags a flat profile when every score is within 15 points', () => {
    expect(isFlatProfile({ R: 75, I: 75, A: 80, S: 75, E: 70, C: 75 })).toBe(true);
    expect(isFlatProfile({ R: 100, I: 80, A: 20, S: 30, E: 10, C: 40 })).toBe(false);
  });
});
