import { DEFAULT_DATA, hydrate } from '@/state/model';
import { summarize, formatSeconds } from '@/lib/stats';

describe('hydrate', () => {
  it('returns defaults for junk', () => {
    expect(hydrate(null)).toEqual(DEFAULT_DATA);
    expect(hydrate('nope')).toEqual(DEFAULT_DATA);
  });

  it('fills in fields missing from older saves', () => {
    const data = hydrate({ streak: { current: 3, best: 7, lastCompleted: '2026-12-05' } });
    expect(data.streak.best).toBe(7);
    expect(data.settings).toEqual(DEFAULT_DATA.settings);
    expect(data.history).toEqual({});
    expect(data.profile).toBeNull();
    expect(data.version).toBe(3);
    expect(data.ratings).toEqual({});
    expect(data.log).toEqual([]);
    expect(data.streak.freezes).toBe(0);
  });

  it('keeps a saved profile', () => {
    const profile = { name: 'Jay', goal: 'quant', level: 'advanced' };
    expect(hydrate({ profile }).profile).toEqual(profile);
  });
});

describe('stats', () => {
  it('summarizes a session', () => {
    expect(
      summarize([
        { questionId: 'a', correct: true, ms: 2000 },
        { questionId: 'b', correct: false, ms: 4000 },
      ]),
    ).toEqual({ correct: 1, total: 2, totalMs: 6000, averageMs: 3000 });
    expect(summarize([]).averageMs).toBe(0);
  });

  it('formats durations', () => {
    expect(formatSeconds(4200)).toBe('4.2s');
    expect(formatSeconds(75_000)).toBe('1:15');
  });
});
