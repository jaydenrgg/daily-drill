import { questionsForTrack } from './bank';
import { dayIndex } from './dates';
import { generateArithmetic } from './generator';
import { difficultiesFor, warmupDifficulties, type Level } from './profile';
import { createRng, hashString, shuffle } from './random';
import { adaptiveDifficulty, pickAdaptive } from './rating';
import type { BankTrack, Question } from './types';

export const DAILY_SIZE = 5;

/**
 * Walk through a fixed shuffle of the pool one question per day, so a question
 * only repeats once the whole pool has been used.
 */
function rotate(pool: Question[], dateKey: string, salt: string): Question {
  const order = shuffle(createRng(hashString(salt)), pool);
  return order[dayIndex(dateKey) % order.length]!;
}

/**
 * The daily drill: three mental-math warm-ups, one problem-solving question and
 * one game theory question. It uses no finance or coding knowledge, so it
 * suits everyone. Everyone at the same level gets the same set on a date.
 */
export function buildDailyDrill(dateKey: string, level: Level = 'intermediate'): Question[] {
  const rng = createRng(hashString(`daily:${dateKey}:${level}`));
  const warmups = warmupDifficulties(level).map((d, i) =>
    generateArithmetic(rng, d, `daily-${dateKey}-${level}-arith-${i}`),
  );
  const difficulties = difficultiesFor(level);
  const tracks: BankTrack[] = ['puzzle', 'gametheory'];
  const bank = tracks.map((track) =>
    rotate(questionsForTrack(track, difficulties), dateKey, `${track}:${level}`),
  );
  return [...warmups, ...bank];
}

/** Smallest pool we accept before widening to every difficulty. */
const MIN_POOL = 4;

/**
 * A practice pack for one track. With a rating it adapts: questions near the
 * player's rating are most likely. Otherwise it filters to the level.
 */
export function buildPracticeSet(
  track: BankTrack,
  size: number,
  seed: number,
  level?: Level,
  rating?: number,
): Question[] {
  const rng = createRng(seed);
  if (rating !== undefined) {
    return pickAdaptive(rng, questionsForTrack(track), rating, size).sort(
      (a, b) => a.difficulty - b.difficulty,
    );
  }
  let pool = level ? questionsForTrack(track, difficultiesFor(level)) : questionsForTrack(track);
  if (pool.length < MIN_POOL) pool = questionsForTrack(track);
  return shuffle(rng, pool)
    .slice(0, size)
    .sort((a, b) => a.difficulty - b.difficulty);
}

/**
 * An endless stream of arithmetic for the sprint. With a rating it adapts to
 * the player. Without one it follows a fixed ramp for the level, so a friend
 * challenge gives both players exactly the same questions.
 */
export function sprintQuestion(
  seed: number,
  index: number,
  level: Level = 'intermediate',
  rating?: number,
): Question {
  const rng = createRng(hashString(`sprint:${seed}:${index}`));
  const id = `sprint-${seed}-${index}`;
  if (rating !== undefined && index >= 3) {
    return generateArithmetic(rng, adaptiveDifficulty(rng, rating), id);
  }
  const [first, middle, last] = warmupDifficulties(level);
  const difficulty = index < 5 ? first : index < 15 ? middle : last;
  return generateArithmetic(rng, difficulty, id);
}
