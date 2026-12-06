import { pick, randInt, type Rng } from './random';
import type { Difficulty, Question } from './types';

/**
 * Procedurally generated mental-arithmetic questions, modelled on the speed
 * tests used by trading firms (e.g. "80 questions in 8 minutes").
 * Every question has an exact answer, so no tolerance is needed.
 */
type Maker = (rng: Rng) => { prompt: string; answer: number; unit?: string };

const easy: Maker[] = [
  (r) => {
    const a = randInt(r, 12, 99);
    const b = randInt(r, 12, 99);
    return { prompt: `${a} + ${b}`, answer: a + b };
  },
  (r) => {
    const a = randInt(r, 40, 150);
    const b = randInt(r, 11, a - 1);
    return { prompt: `${a} − ${b}`, answer: a - b };
  },
  (r) => {
    const a = randInt(r, 3, 9);
    const b = randInt(r, 12, 49);
    return { prompt: `${a} × ${b}`, answer: a * b };
  },
  (r) => {
    const d = randInt(r, 3, 9);
    const q = randInt(r, 4, 25);
    return { prompt: `${d * q} ÷ ${d}`, answer: q };
  },
];

const medium: Maker[] = [
  (r) => {
    const a = randInt(r, 11, 49);
    const b = randInt(r, 11, 29);
    return { prompt: `${a} × ${b}`, answer: a * b };
  },
  (r) => {
    const a = randInt(r, 200, 999);
    const b = randInt(r, 101, 899);
    return r() < 0.5
      ? { prompt: `${a} + ${b}`, answer: a + b }
      : { prompt: `${Math.max(a, b)} − ${Math.min(a, b)}`, answer: Math.abs(a - b) };
  },
  (r) => {
    const d = randInt(r, 6, 19);
    const q = randInt(r, 12, 60);
    return { prompt: `${d * q} ÷ ${d}`, answer: q };
  },
  (r) => {
    const pct = pick(r, [10, 20, 25, 50, 75]);
    const base = randInt(r, 2, 40) * 20;
    return { prompt: `${pct}% of ${base}`, answer: (pct * base) / 100 };
  },
];

const hard: Maker[] = [
  (r) => {
    const a = randInt(r, 21, 99);
    return { prompt: `${a}²`, answer: a * a };
  },
  (r) => {
    const a = randInt(r, 31, 99);
    const b = randInt(r, 31, 99);
    return { prompt: `${a} × ${b}`, answer: a * b };
  },
  (r) => {
    const pct = pick(r, [5, 15, 35, 45, 65]);
    const base = randInt(r, 3, 60) * 20;
    return { prompt: `${pct}% of ${base}`, answer: (pct * base) / 100 };
  },
  (r) => {
    // A quarter-multiple decimal times an integer, e.g. 0.75 × 48.
    const dec = pick(r, [0.25, 0.75, 1.25, 1.5, 2.5]);
    const n = randInt(r, 3, 30) * 4;
    return { prompt: `${dec} × ${n}`, answer: dec * n };
  },
  (r) => {
    const [num, den] = pick(r, [
      [1, 8],
      [3, 8],
      [5, 8],
      [7, 8],
      [3, 16],
      [1, 16],
      [7, 20],
      [9, 40],
    ] as const);
    return { prompt: `${num}/${den} as a decimal`, answer: num / den };
  },
];

const MAKERS: Record<Difficulty, Maker[]> = { 1: easy, 2: medium, 3: hard };

export function generateArithmetic(rng: Rng, difficulty: Difficulty, id: string): Question {
  const made = pick(rng, MAKERS[difficulty])(rng);
  return { id, track: 'arithmetic', difficulty, ...made };
}
