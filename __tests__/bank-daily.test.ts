import { isCorrect } from '@/lib/answers';
import { QUESTION_BANK, questionsForTrack } from '@/lib/bank';
import { buildDailyDrill, buildPracticeSet, DAILY_SIZE, sprintQuestion } from '@/lib/daily';
import { toDateKey } from '@/lib/dates';
import { difficultiesFor, warmupDifficulties } from '@/lib/profile';

describe('question bank', () => {
  it('has unique ids', () => {
    const ids = QUESTION_BANK.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(QUESTION_BANK.map((q) => [q.id, q] as const))('%s is well formed', (_id, q) => {
    expect(['puzzle', 'gametheory', 'quant', 'finance', 'swe']).toContain(q.track);
    expect([1, 2, 3]).toContain(q.difficulty);
    expect(q.prompt.length).toBeGreaterThan(10);
    expect(Number.isFinite(q.answer)).toBe(true);
    expect(q.explanation).toBeTruthy();
    expect(isCorrect(String(q.answer), q)).toBe(true);
  });

  it('covers every track at every difficulty', () => {
    for (const track of ['puzzle', 'gametheory', 'quant', 'finance', 'swe']) {
      for (const d of [1, 2, 3]) {
        expect(QUESTION_BANK.some((q) => q.track === track && q.difficulty === d)).toBe(true);
      }
    }
  });
});

describe('daily drill', () => {
  const levels = ['beginner', 'intermediate', 'advanced'] as const;

  it('is the same for everyone at a level on a given date', () => {
    expect(buildDailyDrill('2026-12-06', 'beginner')).toEqual(
      buildDailyDrill('2026-12-06', 'beginner'),
    );
  });

  it('changes from day to day', () => {
    const a = buildDailyDrill('2026-12-06').map((q) => q.prompt);
    const b = buildDailyDrill('2026-12-07').map((q) => q.prompt);
    expect(a).not.toEqual(b);
  });

  it.each(levels)('has 3 warm-ups, then problem solving and game theory (%s)', (level) => {
    const drill = buildDailyDrill('2026-12-06', level);
    expect(drill).toHaveLength(DAILY_SIZE);
    expect(drill.map((q) => q.track)).toEqual([
      'arithmetic',
      'arithmetic',
      'arithmetic',
      'puzzle',
      'gametheory',
    ]);
    expect(drill.slice(0, 3).map((q) => q.difficulty)).toEqual(warmupDifficulties(level));
    for (const q of drill.slice(3)) expect(difficultiesFor(level)).toContain(q.difficulty);
  });

  it('never includes finance or software questions', () => {
    for (let d = 1; d <= 28; d++) {
      const key = `2027-02-${String(d).padStart(2, '0')}`;
      for (const level of levels) {
        for (const q of buildDailyDrill(key, level)) {
          expect(['finance', 'swe', 'quant']).not.toContain(q.track);
        }
      }
    }
  });

  it('does not repeat a bank question until the pool is used up', () => {
    const pool = questionsForTrack('puzzle', difficultiesFor('advanced'));
    const ids = Array.from({ length: pool.length }, (_, i) => {
      const date = new Date(2027, 0, 1 + i);
      return buildDailyDrill(toDateKey(date), 'advanced')[3]!.id;
    });
    expect(new Set(ids).size).toBe(pool.length);
  });

  it('gets harder with the level', () => {
    const avg = (level: (typeof levels)[number]) =>
      buildDailyDrill('2026-12-06', level).reduce((sum, q) => sum + q.difficulty, 0);
    expect(avg('beginner')).toBeLessThan(avg('intermediate'));
    expect(avg('intermediate')).toBeLessThan(avg('advanced'));
  });
});

describe('practice', () => {
  it('builds a track pack sorted by difficulty with no repeats', () => {
    const pack = buildPracticeSet('finance', 8, 123);
    expect(pack).toHaveLength(8);
    expect(pack.every((q) => q.track === 'finance')).toBe(true);
    expect(new Set(pack.map((q) => q.id)).size).toBe(8);
    const diffs = pack.map((q) => q.difficulty);
    expect(diffs).toEqual([...diffs].sort());
  });

  it("filters a pack to the user's level", () => {
    const pack = buildPracticeSet('quant', 8, 7, 'advanced');
    expect(pack.every((q) => q.difficulty >= 2)).toBe(true);
    const beginner = buildPracticeSet('swe', 8, 7, 'beginner');
    expect(beginner.every((q) => q.difficulty === 1)).toBe(true);
  });

  it('widens a pack when the level pool is too small', () => {
    // Game theory has only 3 beginner questions, so it falls back to all of them.
    expect(buildPracticeSet('gametheory', 8, 7, 'beginner').length).toBeGreaterThan(3);
  });

  it('adapts a pack to the rating', () => {
    const strong = buildPracticeSet('puzzle', 6, 9, 'beginner', 1750);
    const weak = buildPracticeSet('puzzle', 6, 9, 'advanced', 900);
    const avg = (qs: { difficulty: number }[]) =>
      qs.reduce((s, q) => s + q.difficulty, 0) / qs.length;
    expect(avg(strong)).toBeGreaterThan(avg(weak));
  });

  it('gives a challenge sprint identical questions for everyone', () => {
    const a = Array.from({ length: 30 }, (_, i) => sprintQuestion(42, i).prompt);
    const b = Array.from({ length: 30 }, (_, i) => sprintQuestion(42, i).prompt);
    expect(a).toEqual(b);
  });

  it('ramps sprint difficulty', () => {
    expect(sprintQuestion(1, 0).difficulty).toBe(1);
    expect(sprintQuestion(1, 30).difficulty).toBeGreaterThanOrEqual(2);
  });
});
