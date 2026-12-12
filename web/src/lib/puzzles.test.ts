import { describe, expect, it } from 'vitest';
import { isCorrect } from '@shared/answers';
import { createRng } from '@shared/random';
import { SOLVING, TEASERS, WORD, type Puzzle, type Template } from './puzzles';

const ALL: [string, Template[]][] = [
  ['teasers', TEASERS],
  ['solving', SOLVING],
  ['word', WORD],
];

/** Make one puzzle from a named template with a given seed. */
function make(list: Template[], name: string, seed: number): Puzzle {
  const t = list.find((f) => f.name === name);
  if (!t) throw new Error(`no template ${name}`);
  return t(createRng(seed));
}

/** Pull every number out of a prompt, e.g. "A 12 m well..." -> [12]. */
function numbers(text: string): number[] {
  return [...text.replace(/,/g, '').matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
}

describe.each(ALL)('%s templates', (_, list) => {
  it.each(list.map((t) => [t.name, t] as const))(
    '%s makes sound puzzles for 300 seeds',
    (_n, t) => {
      for (let seed = 0; seed < 300; seed++) {
        const p = t(createRng(seed));
        const text = `${p.prompt} ${p.explanation} ${p.answerText ?? ''}`;
        expect(text).not.toMatch(/NaN|undefined|Infinity|\[object/);
        expect(Number.isFinite(p.answer)).toBe(true);
        // Typing the answer itself (rounded to 4 places) must count as correct.
        const typed = String(Number(p.answer.toFixed(4)));
        expect(isCorrect(typed, { ...p, id: 'x', track: 'quant', difficulty: 1 })).toBe(true);
      }
    },
  );
});

// Brute-force checks: solve each puzzle a second, independent way.
describe('answers match a brute-force solution', () => {
  it('snail in a well', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = make(TEASERS, 'snailInWell', seed);
      const [depth, up, down] = numbers(p.prompt) as [number, number, number];
      let h = 0;
      let day = 0;
      for (;;) {
        day++;
        h += up;
        if (h >= depth) break;
        h -= down;
      }
      expect(p.answer).toBe(day);
    }
  });

  it('clock angle', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = make(TEASERS, 'clockAngle', seed);
      const [, h, m] = p.prompt.match(/at (\d+):(\d+)/)!.map(Number) as [number, number, number];
      const minute = m * 6;
      const hour = (h % 12) * 30 + m / 2;
      const gap = Math.abs(minute - hour) % 360;
      expect(p.answer).toBeCloseTo(Math.min(gap, 360 - gap));
    }
  });

  it('lockers', () => {
    for (let seed = 0; seed < 30; seed++) {
      const p = make(TEASERS, 'lockers', seed);
      const n = numbers(p.prompt)[0]!;
      const open = new Array<boolean>(n + 1).fill(false);
      for (let k = 1; k <= n; k++) for (let i = k; i <= n; i += k) open[i] = !open[i];
      expect(p.answer).toBe(open.filter(Boolean).length);
    }
  });

  it('nuggets', () => {
    for (let seed = 0; seed < 50; seed++) {
      const p = make(TEASERS, 'nuggets', seed);
      const [a, b] = numbers(p.prompt) as [number, number];
      const can = (x: number) => {
        for (let i = 0; i * a <= x; i++) if ((x - i * a) % b === 0) return true;
        return false;
      };
      let largest = 0;
      for (let x = 1; x < a * b; x++) if (!can(x)) largest = x;
      expect(p.answer).toBe(largest);
    }
  });

  it('squares on a grid, handshakes, page digits, trailing zeros', () => {
    for (let seed = 0; seed < 50; seed++) {
      const sq = make(TEASERS, 'squaresOnBoard', seed);
      const n = numbers(sq.prompt)[0]!;
      let count = 0;
      for (let size = 1; size <= n; size++) count += (n - size + 1) ** 2;
      expect(sq.answer).toBe(count);

      const hs = make(TEASERS, 'handshakes', seed);
      const people = numbers(hs.prompt)[0]!;
      let shakes = 0;
      for (let i = 0; i < people; i++) for (let j = i + 1; j < people; j++) shakes++;
      expect(hs.answer).toBe(shakes);

      const pg = make(TEASERS, 'pageDigits', seed);
      const pages = numbers(pg.prompt).at(-1)!;
      let digits = 0;
      for (let i = 1; i <= pages; i++) digits += String(i).length;
      expect(pg.answer).toBe(digits);

      const tz = make(TEASERS, 'trailingZeros', seed);
      const f = numbers(tz.prompt)[0]!;
      let fact = 1n;
      for (let i = 2n; i <= BigInt(f); i++) fact *= i;
      const zeros = String(fact).length - String(fact).replace(/0+$/, '').length;
      expect(tz.answer).toBe(zeros);
    }
  });

  it('dice, urn and committee probabilities', () => {
    for (let seed = 0; seed < 50; seed++) {
      const d = make(SOLVING, 'diceSum', seed);
      const s = numbers(d.prompt).at(-1)!;
      let hits = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) hits++;
      expect(d.answer).toBeCloseTo(hits / 36);

      const u = make(SOLVING, 'urnBothRed', seed);
      const [red, blue] = numbers(u.prompt) as [number, number];
      const balls = [...Array(red).fill('r'), ...Array(blue).fill('b')];
      let both = 0;
      let total = 0;
      balls.forEach((x, i) =>
        balls.forEach((y, j) => {
          if (i === j) return;
          total++;
          if (x === 'r' && y === 'r') both++;
        }),
      );
      expect(u.answer).toBeCloseTo(both / total);
    }
  });

  it('divisible by either', () => {
    for (let seed = 0; seed < 50; seed++) {
      const p = make(SOLVING, 'divisibleByEither', seed);
      const [n, a, b] = numbers(p.prompt).slice(1) as [number, number, number];
      let count = 0;
      for (let i = 1; i <= n; i++) if (i % a === 0 || i % b === 0) count++;
      expect(p.answer).toBe(count);
    }
  });

  it('the bat costs exactly the difference more than the ball', () => {
    for (let seed = 0; seed < 50; seed++) {
      const p = make(TEASERS, 'batAndBall', seed);
      const [total, diff] = numbers(p.prompt).map((x) => Math.round(x * 100)) as [number, number];
      const ball = p.answer;
      expect(ball + (ball + diff)).toBe(total);
    }
  });
});
