import type { Level } from './profile';
import type { Rng } from './random';
import type { Difficulty, Question, Track } from './types';

/**
 * Adaptive difficulty with an Elo-style rating per topic. Each question has a
 * fixed rating by difficulty. Answering a question is a "match" between you
 * and the question: beat a hard one and your rating rises a lot, miss an easy
 * one and it falls.
 */
export interface TopicRating {
  rating: number;
  attempts: number;
}

export type Ratings = Partial<Record<Track, TopicRating>>;

export const QUESTION_RATING: Record<Difficulty, number> = { 1: 1000, 2: 1300, 3: 1600 };

export const START_RATING: Record<Level, number> = {
  beginner: 1000,
  intermediate: 1250,
  advanced: 1500,
};

/** Probability the player answers correctly, by the standard Elo formula. */
export function expectedScore(player: number, question: number): number {
  return 1 / (1 + 10 ** ((question - player) / 400));
}

/** Move faster while we're still learning a player's level. */
function kFactor(attempts: number): number {
  return attempts < 10 ? 48 : attempts < 40 ? 32 : 20;
}

export function updateRating(
  current: TopicRating | undefined,
  level: Level,
  difficulty: Difficulty,
  correct: boolean,
): TopicRating {
  const base = current ?? { rating: START_RATING[level], attempts: 0 };
  const expected = expectedScore(base.rating, QUESTION_RATING[difficulty]);
  const delta = kFactor(base.attempts) * ((correct ? 1 : 0) - expected);
  return { rating: Math.round(base.rating + delta), attempts: base.attempts + 1 };
}

export function ratingFor(ratings: Ratings, track: Track, level: Level): number {
  return ratings[track]?.rating ?? START_RATING[level];
}

/**
 * How well a question suits a player: highest when the player has about a 60%
 * chance of getting it right, the sweet spot for learning.
 */
export function suitability(player: number, difficulty: Difficulty): number {
  const target = player - 70; // ≈ 60% expected score
  const gap = (QUESTION_RATING[difficulty] - target) / 250;
  return Math.exp(-gap * gap);
}

/** Pick a difficulty at random, weighted by suitability. */
export function adaptiveDifficulty(rng: Rng, player: number): Difficulty {
  const options: Difficulty[] = [1, 2, 3];
  const weights = options.map((d) => suitability(player, d));
  let roll = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < options.length; i++) {
    roll -= weights[i]!;
    if (roll <= 0) return options[i]!;
  }
  return 3;
}

/** Weighted sample without replacement, favouring questions near the player's rating. */
export function pickAdaptive(rng: Rng, pool: Question[], player: number, size: number): Question[] {
  const remaining = [...pool];
  const out: Question[] = [];
  while (out.length < size && remaining.length > 0) {
    const weights = remaining.map((q) => suitability(player, q.difficulty) + 0.02);
    let roll = rng() * weights.reduce((a, b) => a + b, 0);
    let index = 0;
    for (; index < remaining.length - 1; index++) {
      roll -= weights[index]!;
      if (roll <= 0) break;
    }
    out.push(remaining.splice(index, 1)[0]!);
  }
  return out;
}

/** Suggest moving up a level once the core topics are rated well above it. */
export function suggestedLevel(ratings: Ratings, level: Level): Level | null {
  const core: Track[] = ['arithmetic', 'puzzle', 'gametheory'];
  const rated = core.map((t) => ratings[t]).filter((r): r is TopicRating => !!r);
  const attempts = rated.reduce((sum, r) => sum + r.attempts, 0);
  if (attempts < 20) return null;
  const avg = rated.reduce((sum, r) => sum + r.rating, 0) / rated.length;
  if (level === 'beginner' && avg >= START_RATING.intermediate + 50) return 'intermediate';
  if (level === 'intermediate' && avg >= START_RATING.advanced + 50) return 'advanced';
  if (level === 'advanced' && avg < START_RATING.intermediate - 50) return 'intermediate';
  if (level === 'intermediate' && avg < START_RATING.beginner - 50) return 'beginner';
  return null;
}
