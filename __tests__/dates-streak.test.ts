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
    expect(s).toEqual({ current: 1, best: 1, lastCompleted: '2026-12-06' });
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
    let s: StreakState = { current: 5, best: 5, lastCompleted: '2026-12-01' };
    s = recordCompletion(s, '2026-12-03');
    expect(s).toEqual({ current: 1, best: 5, lastCompleted: '2026-12-03' });
  });

  it('shows the streak until a day is missed', () => {
    const s: StreakState = { current: 4, best: 4, lastCompleted: '2026-12-05' };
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
});
