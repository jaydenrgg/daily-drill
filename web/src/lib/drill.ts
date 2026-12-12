/**
 * The daily drill: five problems that are the same for everyone on a date.
 *
 *   1. Arithmetic   – a warm-up sum (shared generator from the mobile app)
 *   2. Arithmetic   – a harder one
 *   3. Brain teaser – a short puzzle with a trap for fast intuition
 *   4. Problem solving – rates, probability or counting
 *   5. Word problem – business maths, like an interview question
 *
 * "The same for everyone" works without a server: the date (e.g. 2026-12-12)
 * is turned into a number (a seed), and a seeded random generator always
 * produces the same sequence from the same seed.
 */
import { dayIndex, daysBetween, toDateKey } from '@shared/dates';
import { generateArithmetic } from '@shared/generator';
import { createRng, hashString, shuffle, type Rng } from '@shared/random';
import { SOLVING, TEASERS, WORD, type Puzzle, type Template } from './puzzles';

export type Category = 'arithmetic' | 'teaser' | 'solving' | 'word';

export interface Problem extends Puzzle {
  id: string;
  category: Category;
  /** Seconds a strong solver needs. Faster than par earns the full speed bonus. */
  par: number;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  arithmetic: 'Arithmetic',
  teaser: 'Brain teaser',
  solving: 'Problem solving',
  word: 'Word problem',
};

/** Day 1 of Daily Drill (shared with the app). Drill numbers count up from here. */
export const LAUNCH_DAY = '2026-12-01';

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function drillNumber(dateKey: string): number {
  return daysBetween(LAUNCH_DAY, dateKey) + 1;
}

/**
 * Pick a template so that none repeats until every one has been used: the
 * templates are shuffled once per "cycle" of days and handed out in order.
 * Templates added later (with a `since` date) only join from that date, so
 * earlier days never change.
 */
export function pickTemplate(all: Template[], dateKey: string, salt: string): Template {
  const templates = all.filter((t) => !t.since || t.since <= dateKey);
  const day = dayIndex(dateKey);
  const cycle = Math.floor(day / templates.length);
  const order = shuffle(createRng(hashString(`${salt}:${cycle}`)), templates);
  return order[day % templates.length]!;
}

function fromTemplate(
  templates: Template[],
  dateKey: string,
  category: Category,
  par: number,
  rng: Rng,
): Problem {
  const puzzle = pickTemplate(templates, dateKey, category)(rng);
  return { ...puzzle, id: `${dateKey}-${category}`, category, par };
}

export function buildDrill(dateKey: string): Problem[] {
  const rng = createRng(hashString(`web:${dateKey}`));
  const arithmetic = ([2, 3] as const).map((difficulty, i): Problem => {
    const q = generateArithmetic(rng, difficulty, `${dateKey}-arith-${i}`);
    return {
      id: q.id,
      category: 'arithmetic',
      prompt: `${q.prompt} = ?`,
      answer: q.answer,
      par: i === 0 ? 8 : 15,
      explanation: arithmeticTip(q.prompt),
    };
  });
  return [
    ...arithmetic,
    fromTemplate(TEASERS, dateKey, 'teaser', 40, rng),
    fromTemplate(SOLVING, dateKey, 'solving', 60, rng),
    fromTemplate(WORD, dateKey, 'word', 60, rng),
  ];
}

/** A short mental-math tip that matches the kind of sum. */
function arithmeticTip(prompt: string): string {
  if (prompt.includes('²'))
    return 'Square near a round number: (a − b)² = a² − 2ab + b², e.g. 48² = 50² − 200 + 4.';
  if (prompt.includes('%')) return 'Split the percentage: 35% = 25% + 10%, or 15% = 10% + 5%.';
  if (prompt.includes('as a decimal'))
    return 'Learn the eighths: 1/8 = 0.125, so 3/8 = 0.375 and so on.';
  if (prompt.includes('×')) return 'Break one number apart: 47 × 23 = 47 × 20 + 47 × 3.';
  if (prompt.includes('÷'))
    return 'Think of the times table backwards: what times the divisor gives this?';
  if (prompt.includes('−')) return 'Count up from the smaller number to the larger one.';
  return 'Add the tens first, then the units.';
}
