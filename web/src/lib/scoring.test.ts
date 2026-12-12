import { describe, expect, it } from 'vitest';
import type { Problem } from './drill';
import { markFor, problemScore, rankFor, speedBonus, totalScore } from './scoring';

const p: Problem = {
  id: 'p',
  category: 'solving',
  prompt: '',
  answer: 1,
  explanation: '',
  par: 60,
};

describe('scoring', () => {
  it('gives the full speed bonus at or under par', () => {
    expect(speedBonus(10_000, 60)).toBe(100);
    expect(speedBonus(60_000, 60)).toBe(100);
  });

  it('drops the bonus in a straight line to zero at four times par', () => {
    expect(speedBonus(150_000, 60)).toBe(50);
    expect(speedBonus(240_000, 60)).toBe(0);
    expect(speedBonus(999_000, 60)).toBe(0);
  });

  it('scores 0 for wrong answers however fast', () => {
    expect(problemScore(p, { given: '2', correct: false, ms: 1 })).toBe(0);
    expect(problemScore(p, { given: '1', correct: true, ms: 1 })).toBe(200);
  });

  it('totals to 1000 for a perfect day', () => {
    const five = Array.from({ length: 5 }, () => p);
    const attempts = five.map(() => ({ given: '1', correct: true, ms: 1000 }));
    expect(totalScore(five, attempts)).toBe(1000);
  });

  it('marks fast, slow, wrong and skipped', () => {
    expect(markFor(p, { given: '1', correct: true, ms: 100_000 })).toBe('fast');
    expect(markFor(p, { given: '1', correct: true, ms: 130_000 })).toBe('slow');
    expect(markFor(p, { given: '3', correct: false, ms: 1 })).toBe('wrong');
    expect(markFor(p, { given: '', correct: false, ms: 1 })).toBe('skip');
  });

  it('ranks scores', () => {
    expect(rankFor(1000).title).toBe('Market Maker');
    expect(rankFor(899).title).toBe('Quant');
    expect(rankFor(0).title).toBe('Walk-in');
  });
});
