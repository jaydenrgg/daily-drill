import { createRng } from '@/lib/random';
import {
  adaptiveDifficulty,
  expectedScore,
  pickAdaptive,
  QUESTION_RATING,
  START_RATING,
  suggestedLevel,
  updateRating,
  type Ratings,
} from '@/lib/rating';
import { questionsForTrack } from '@/lib/bank';

describe('Elo rating', () => {
  it('gives a 50% chance against an equal question', () => {
    expect(expectedScore(1300, 1300)).toBeCloseTo(0.5);
    expect(expectedScore(1700, 1300)).toBeCloseTo(10 / 11, 5);
  });

  it('starts from the level and moves with results', () => {
    const first = updateRating(undefined, 'intermediate', 2, true);
    expect(first.attempts).toBe(1);
    expect(first.rating).toBeGreaterThan(START_RATING.intermediate);
    const miss = updateRating(undefined, 'intermediate', 2, false);
    expect(miss.rating).toBeLessThan(START_RATING.intermediate);
  });

  it('rewards beating a hard question more than an easy one', () => {
    const hard = updateRating(undefined, 'intermediate', 3, true).rating;
    const easy = updateRating(undefined, 'intermediate', 1, true).rating;
    expect(hard).toBeGreaterThan(easy);
  });

  it('settles as attempts grow', () => {
    const early = updateRating({ rating: 1300, attempts: 0 }, 'beginner', 2, true).rating - 1300;
    const late = updateRating({ rating: 1300, attempts: 100 }, 'beginner', 2, true).rating - 1300;
    expect(early).toBeGreaterThan(late);
  });

  it('converges toward a player who always gets difficulty 2 right and 3 wrong', () => {
    let r = { rating: START_RATING.beginner, attempts: 0 };
    for (let i = 0; i < 200; i++) {
      r = updateRating(r, 'beginner', 2, true);
      r = updateRating(r, 'beginner', 3, false);
    }
    expect(r.rating).toBeGreaterThan(QUESTION_RATING[2]);
    expect(r.rating).toBeLessThan(QUESTION_RATING[3]);
  });
});

describe('adaptive selection', () => {
  const tally = (rating: number) => {
    const rng = createRng(1);
    const counts = { 1: 0, 2: 0, 3: 0 };
    for (let i = 0; i < 3000; i++) counts[adaptiveDifficulty(rng, rating)]++;
    return counts;
  };

  it('serves mostly easy questions to a low rating and hard ones to a high rating', () => {
    const low = tally(900);
    const high = tally(1750);
    expect(low[1]).toBeGreaterThan(low[3]);
    expect(high[3]).toBeGreaterThan(high[1]);
  });

  it('picks distinct questions weighted to the rating', () => {
    const pool = questionsForTrack('quant');
    const picked = pickAdaptive(createRng(4), pool, 1700, 8);
    expect(new Set(picked.map((q) => q.id)).size).toBe(8);
    const avg = picked.reduce((s, q) => s + q.difficulty, 0) / picked.length;
    const poolAvg = pool.reduce((s, q) => s + q.difficulty, 0) / pool.length;
    expect(avg).toBeGreaterThan(poolAvg);
  });

  it('never asks for more than the pool holds', () => {
    expect(pickAdaptive(createRng(1), questionsForTrack('swe').slice(0, 3), 1200, 8)).toHaveLength(
      3,
    );
  });
});

describe('suggestedLevel', () => {
  const strong: Ratings = {
    arithmetic: { rating: 1600, attempts: 30 },
    puzzle: { rating: 1580, attempts: 10 },
  };

  it('waits for enough answers', () => {
    expect(
      suggestedLevel({ arithmetic: { rating: 1800, attempts: 5 } }, 'intermediate'),
    ).toBeNull();
  });

  it('suggests moving up or down', () => {
    expect(suggestedLevel(strong, 'intermediate')).toBe('advanced');
    expect(suggestedLevel(strong, 'advanced')).toBeNull();
    const weak: Ratings = { arithmetic: { rating: 1100, attempts: 40 } };
    expect(suggestedLevel(weak, 'advanced')).toBe('intermediate');
  });
});
