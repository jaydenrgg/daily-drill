import { isCorrect } from '@/lib/answers';
import { generateArithmetic } from '@/lib/generator';
import { createRng } from '@/lib/random';
import type { Difficulty } from '@/lib/types';

/** Independently evaluate a generated prompt so we don't trust the generator's own answer. */
function evaluate(prompt: string): number {
  let m = prompt.match(/^(\d+)²$/);
  if (m) return Number(m[1]) ** 2;
  m = prompt.match(/^(\d+)% of (\d+)$/);
  if (m) return (Number(m[1]) / 100) * Number(m[2]);
  m = prompt.match(/^(\d+)\/(\d+) as a decimal$/);
  if (m) return Number(m[1]) / Number(m[2]);
  m = prompt.match(/^([\d.]+) ([+−×÷]) ([\d.]+)$/);
  if (!m) throw new Error(`Unrecognised prompt: ${prompt}`);
  const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    default:
      return a / b;
  }
}

describe('generateArithmetic', () => {
  it.each([1, 2, 3] as Difficulty[])('produces correct answers at difficulty %i', (d) => {
    const rng = createRng(d * 1000);
    for (let i = 0; i < 500; i++) {
      const question = generateArithmetic(rng, d, `t-${i}`);
      expect(question.answer).toBeCloseTo(evaluate(question.prompt), 9);
      expect(question.difficulty).toBe(d);
      expect(question.track).toBe('arithmetic');
    }
  });

  it('never produces negative results or non-terminating decimals', () => {
    const rng = createRng(99);
    for (let i = 0; i < 1000; i++) {
      const { answer } = generateArithmetic(rng, ((i % 3) + 1) as Difficulty, 'x');
      expect(answer).toBeGreaterThanOrEqual(0);
      // At most 4 decimal places, so the answer can be typed exactly.
      expect(Math.round(answer * 1e4) / 1e4).toBe(answer);
    }
  });

  it('accepts its own answer as typed by a user', () => {
    const question = generateArithmetic(createRng(5), 3, 'x');
    expect(isCorrect(String(question.answer), question)).toBe(true);
  });
});
