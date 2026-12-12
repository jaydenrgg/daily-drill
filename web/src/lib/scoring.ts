/**
 * Scoring: each problem is worth up to 200 points, so a perfect day is 1,000.
 *
 *   correct answer  -> 100 points for accuracy
 *   speed bonus     -> up to 100 more: full bonus at or under par, falling in a
 *                      straight line to 0 at four times par
 *   wrong / skipped -> 0
 */
import type { Problem } from './drill';

export const MAX_PER_PROBLEM = 200;
export const SLOW_FACTOR = 4;

export interface Attempt {
  /** What the player typed ('' when skipped). */
  given: string;
  correct: boolean;
  /** Milliseconds spent on the problem. */
  ms: number;
}

export function speedBonus(ms: number, parSeconds: number): number {
  const t = ms / 1000;
  if (t <= parSeconds) return 100;
  const slowest = parSeconds * SLOW_FACTOR;
  if (t >= slowest) return 0;
  return Math.round((100 * (slowest - t)) / (slowest - parSeconds));
}

export function problemScore(problem: Problem, attempt: Attempt): number {
  return attempt.correct ? 100 + speedBonus(attempt.ms, problem.par) : 0;
}

export function totalScore(problems: Problem[], attempts: Attempt[]): number {
  return attempts.reduce((sum, a, i) => sum + (problems[i] ? problemScore(problems[i], a) : 0), 0);
}

/** One square per problem, like Wordle: fast, correct-but-slow, wrong, skipped. */
export type Mark = 'fast' | 'slow' | 'wrong' | 'skip';

export function markFor(problem: Problem, attempt: Attempt): Mark {
  if (attempt.given === '') return 'skip';
  if (!attempt.correct) return 'wrong';
  return attempt.ms / 1000 <= problem.par * 2 ? 'fast' : 'slow';
}

export const MARK_EMOJI: Record<Mark, string> = {
  fast: '🟩',
  slow: '🟨',
  wrong: '🟥',
  skip: '⬛',
};

/** Titles for score bands. Kept playful: the goal is a screenshot-worthy result. */
export const RANKS = [
  { min: 900, title: 'Market Maker', blurb: 'Fast, accurate, unflappable. Desks would hire you.' },
  { min: 750, title: 'Quant', blurb: 'Sharp work. A couple of seconds from the top.' },
  { min: 600, title: 'Analyst', blurb: 'Solid. Speed is where the next points are.' },
  { min: 400, title: 'Intern', blurb: 'Good foundations. Come back tomorrow and climb.' },
  { min: 200, title: 'Applicant', blurb: 'Every expert started here. Read the explanations.' },
  { min: 0, title: 'Walk-in', blurb: 'Tough day. The streak starts again tomorrow.' },
] as const;

export function rankFor(score: number): (typeof RANKS)[number] {
  return RANKS.find((r) => score >= r.min) ?? RANKS[RANKS.length - 1]!;
}
