import { isCorrect } from '@/lib/answers';
import { QUESTION_BANK } from '@/lib/bank';
import { buildDailyDrill, buildPracticeSet, DAILY_SIZE, sprintQuestion } from '@/lib/daily';

describe('question bank', () => {
  it('has unique ids', () => {
    const ids = QUESTION_BANK.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(QUESTION_BANK.map((q) => [q.id, q] as const))('%s is well formed', (_id, q) => {
    expect(['quant', 'finance', 'swe']).toContain(q.track);
    expect([1, 2, 3]).toContain(q.difficulty);
    expect(q.prompt.length).toBeGreaterThan(10);
    expect(Number.isFinite(q.answer)).toBe(true);
    expect(q.explanation).toBeTruthy();
    expect(isCorrect(String(q.answer), q)).toBe(true);
  });

  it('covers every track at every difficulty', () => {
    for (const track of ['quant', 'finance', 'swe']) {
      for (const d of [1, 2, 3]) {
        expect(QUESTION_BANK.some((q) => q.track === track && q.difficulty === d)).toBe(true);
      }
    }
  });
});

describe('daily drill', () => {
  it('is the same for everyone on a given date', () => {
    expect(buildDailyDrill('2026-12-06')).toEqual(buildDailyDrill('2026-12-06'));
  });

  it('changes from day to day', () => {
    const a = buildDailyDrill('2026-12-06').map((q) => q.prompt);
    const b = buildDailyDrill('2026-12-07').map((q) => q.prompt);
    expect(a).not.toEqual(b);
  });

  it('has three warm-ups of rising difficulty then two interview questions', () => {
    const drill = buildDailyDrill('2026-12-06');
    expect(drill).toHaveLength(DAILY_SIZE);
    expect(drill.slice(0, 3).map((q) => [q.track, q.difficulty])).toEqual([
      ['arithmetic', 1],
      ['arithmetic', 2],
      ['arithmetic', 3],
    ]);
    const tracks = drill.slice(3).map((q) => q.track);
    expect(new Set(tracks).size).toBe(2);
    expect(tracks).not.toContain('arithmetic');
  });

  it('rotates through all interview tracks over three days', () => {
    const tracks = new Set(
      ['2026-12-06', '2026-12-07', '2026-12-08'].flatMap((d) =>
        buildDailyDrill(d)
          .slice(3)
          .map((q) => q.track),
      ),
    );
    expect(tracks).toEqual(new Set(['quant', 'finance', 'swe']));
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

  it('ramps sprint difficulty', () => {
    expect(sprintQuestion(1, 0).difficulty).toBe(1);
    expect(sprintQuestion(1, 30).difficulty).toBeGreaterThanOrEqual(2);
  });
});
