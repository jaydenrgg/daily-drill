import { questionsForTrack } from './bank';
import { dayIndex } from './dates';
import { generateArithmetic } from './generator';
import { createRng, hashString, pick, shuffle } from './random';
import type { Question, Track } from './types';

export const DAILY_SIZE = 5;

/** Which two interview tracks feature on a given day; rotates every day. */
const ROTATION: [Exclude<Track, 'arithmetic'>, Exclude<Track, 'arithmetic'>][] = [
  ['quant', 'finance'],
  ['finance', 'swe'],
  ['swe', 'quant'],
];

/**
 * Build the daily drill for a date: three mental-math warm-ups that get harder,
 * then two interview questions. Deterministic, so everyone gets the same set.
 */
export function buildDailyDrill(dateKey: string): Question[] {
  const rng = createRng(hashString(`daily:${dateKey}`));
  const warmups = ([1, 2, 3] as const).map((d) =>
    generateArithmetic(rng, d, `daily-${dateKey}-arith-${d}`),
  );
  const tracks = ROTATION[dayIndex(dateKey) % ROTATION.length]!;
  const interview = tracks.map((track, i) => {
    const pool = questionsForTrack(track).filter((q) => q.difficulty >= (i === 0 ? 1 : 2));
    return pick(rng, pool);
  });
  return [...warmups, ...interview];
}

/** A shuffled practice set for one interview track. */
export function buildPracticeSet(
  track: Exclude<Track, 'arithmetic'>,
  size: number,
  seed: number,
): Question[] {
  const rng = createRng(seed);
  return shuffle(rng, questionsForTrack(track))
    .slice(0, size)
    .sort((a, b) => a.difficulty - b.difficulty);
}

/** An endless stream of arithmetic for the sprint mode. */
export function sprintQuestion(seed: number, index: number): Question {
  const rng = createRng(hashString(`sprint:${seed}:${index}`));
  const difficulty =
    index < 5 ? 1 : index < 15 ? pick(rng, [1, 2] as const) : pick(rng, [2, 3] as const);
  return generateArithmetic(rng, difficulty, `sprint-${seed}-${index}`);
}
