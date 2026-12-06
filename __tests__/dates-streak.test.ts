import { daysBetween, toDateKey } from '@/lib/dates';
import {
  completedToday,
  displayedStreak,
  EMPTY_STREAK,
  recordCompletion,
  type StreakState,
} from '@/lib/streak';

describe('dates', () => {
  it('formats local dates as YYYY-MM-DD', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('counts days across month and year boundaries', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2); // leap year
    expect(daysBetween('2026-03-10', '2026-03-03')).toBe(-7);
  });
});

describe('streak', () => {
  it('starts at 1 on the first completion', () => {
    const s = recordCompletion(EMPTY_STREAK, '2026-12-06');
    expect(s).toEqual({ current: 1, best: 1, lastCompleted: '2026-12-06', freezes: 0 });
  });

  it('extends on consecutive days', () => {
    let s: StreakState = EMPTY_STREAK;
    for (const day of ['2026-12-30', '2026-12-31', '2027-01-01']) s = recordCompletion(s, day);
    expect(s.current).toBe(3);
    expect(s.best).toBe(3);
  });

  it('is idempotent within a day', () => {
    const once = recordCompletion(EMPTY_STREAK, '2026-12-06');
    expect(recordCompletion(once, '2026-12-06')).toBe(once);
  });

  it('resets after a missed day but keeps the best', () => {
    let s: StreakState = { current: 5, best: 5, lastCompleted: '2026-12-01', freezes: 0 };
    s = recordCompletion(s, '2026-12-03');
    expect(s).toEqual({ current: 1, best: 5, lastCompleted: '2026-12-03', freezes: 0 });
  });

  it('shows the streak until a day is missed', () => {
    const s: StreakState = { current: 4, best: 4, lastCompleted: '2026-12-05', freezes: 0 };
    expect(displayedStreak(s, '2026-12-05')).toBe(4);
    expect(displayedStreak(s, '2026-12-06')).toBe(4);
    expect(displayedStreak(s, '2026-12-07')).toBe(0);
    expect(displayedStreak(EMPTY_STREAK, '2026-12-07')).toBe(0);
  });

  it('knows whether today is done', () => {
    const s = recordCompletion(EMPTY_STREAK, '2026-12-06');
    expect(completedToday(s, '2026-12-06')).toBe(true);
    expect(completedToday(s, '2026-12-07')).toBe(false);
  });

  it('earns a freeze every 7 days, up to 2', () => {
    let s: StreakState = EMPTY_STREAK;
    const start = new Date(2027, 0, 1);
    for (let i = 0; i < 21; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      s = recordCompletion(s, toDateKey(d));
      if (i === 5) expect(s.freezes).toBe(0);
      if (i === 6) expect(s.freezes).toBe(1);
    }
    expect(s.current).toBe(21);
    expect(s.freezes).toBe(2);
  });

  it('spends freezes to cover missed days', () => {
    const s: StreakState = { current: 10, best: 10, lastCompleted: '2026-12-01', freezes: 2 };
    expect(displayedStreak(s, '2026-12-04')).toBe(10); // missed the 2nd and 3rd
    const after = recordCompletion(s, '2026-12-04');
    expect(after).toEqual({ current: 11, best: 11, lastCompleted: '2026-12-04', freezes: 0 });
  });

  it('resets when the gap is longer than the freezes cover', () => {
    const s: StreakState = { current: 10, best: 10, lastCompleted: '2026-12-01', freezes: 1 };
    expect(displayedStreak(s, '2026-12-04')).toBe(0);
    expect(recordCompletion(s, '2026-12-04').current).toBe(1);
    expect(recordCompletion(s, '2026-12-04').freezes).toBe(1);
  });

  it('handles saves from before freezes existed', () => {
    const old = { current: 3, best: 3, lastCompleted: '2026-12-01' } as StreakState;
    expect(recordCompletion(old, '2026-12-02').current).toBe(4);
    expect(displayedStreak(old, '2026-12-03')).toBe(0);
  });
});
