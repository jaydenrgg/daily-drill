import { formatAnswer, isCorrect, parseAnswer } from '@/lib/answers';
import type { Question } from '@/lib/types';

const q = (over: Partial<Question>): Question => ({
  id: 't',
  track: 'quant',
  difficulty: 1,
  prompt: '',
  answer: 0,
  ...over,
});

describe('parseAnswer', () => {
  it.each([
    ['42', 42],
    [' 1,210 ', 1210],
    ['$952.38', 952.38],
    ['-7.5', -7.5],
    ['−25', -25],
    ['.5', 0.5],
    ['3/8', 0.375],
    ['1/221', 1 / 221],
  ])('parses %p as %p', (input, expected) => {
    expect(parseAnswer(input)?.value).toBeCloseTo(expected, 10);
  });

  it('flags percentages', () => {
    expect(parseAnswer('25%')).toEqual({ value: 25, isPercent: true });
  });

  it.each(['', 'abc', '1/0', '1..2', '--3', '5x'])('rejects %p', (input) => {
    expect(parseAnswer(input)).toBeNull();
  });
});

describe('isCorrect', () => {
  it('requires an exact match by default', () => {
    expect(isCorrect('56', q({ answer: 56 }))).toBe(true);
    expect(isCorrect('57', q({ answer: 56 }))).toBe(false);
  });

  it('accepts a fraction, decimal or percent for a probability', () => {
    const p = q({ answer: 0.375, tolerance: 0.001 });
    expect(isCorrect('3/8', p)).toBe(true);
    expect(isCorrect('0.375', p)).toBe(true);
    expect(isCorrect('37.5%', p)).toBe(true);
    expect(isCorrect('0.38', p)).toBe(false);
  });

  it('treats percent-unit answers as whole numbers', () => {
    const margin = q({ answer: 40, unit: '%' });
    expect(isCorrect('40', margin)).toBe(true);
    expect(isCorrect('40%', margin)).toBe(true);
    expect(isCorrect('0.4', margin)).toBe(false);
  });

  it('respects tolerance', () => {
    const bond = q({ answer: 1000 / 1.05, tolerance: 1 });
    expect(isCorrect('952', bond)).toBe(true);
    expect(isCorrect('950', bond)).toBe(false);
  });

  it('is false for unparseable input', () => {
    expect(isCorrect('', q({ answer: 0 }))).toBe(false);
  });
});

describe('formatAnswer', () => {
  it('prefers answerText', () => {
    expect(formatAnswer(q({ answer: 1 / 221, answerText: '1/221' }))).toBe('1/221');
  });

  it('formats units', () => {
    expect(formatAnswer(q({ answer: 1210, unit: '$' }))).toBe('$1,210');
    expect(formatAnswer(q({ answer: 40, unit: '%' }))).toBe('40%');
    expect(formatAnswer(q({ answer: 9, unit: 'years' }))).toBe('9 years');
  });
});
