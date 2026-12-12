import { daysBetween } from './dates';

export interface StreakState {
  current: number;
  best: number;
  /** Date key of the last day the daily drill was completed. */
  lastCompleted: string | null;
  /** Streak freezes banked. Each covers one missed day. */
  freezes: number;
}

export const EMPTY_STREAK: StreakState = { current: 0, best: 0, lastCompleted: null, freezes: 0 };

/** You earn a freeze every this many days of streak... */
export const FREEZE_EVERY = 7;
/** ...and can bank at most this many. */
export const MAX_FREEZES = 2;

/** Record completing the daily drill on `today`. Idempotent within a day. */
export function recordCompletion(state: StreakState, today: string): StreakState {
  if (state.lastCompleted === today) return state;
  const freezes = state.freezes ?? 0;
  let current = 1;
  let remaining = freezes;
  if (state.lastCompleted !== null) {
    const missed = daysBetween(state.lastCompleted, today) - 1;
    if (missed === 0) {
      current = state.current + 1;
    } else if (missed > 0 && missed <= freezes) {
      // Freezes cover the missed days, so the streak survives.
      current = state.current + 1;
      remaining = freezes - missed;
    }
  }
  const earned = current % FREEZE_EVERY === 0 ? 1 : 0;
  return {
    current,
    best: Math.max(state.best, current),
    lastCompleted: today,
    freezes: Math.min(MAX_FREEZES, remaining + earned),
  };
}

/**
 * The streak to display on `today`. A streak survives until the end of the day
 * after the last completion, plus one extra day per banked freeze.
 */
export function displayedStreak(state: StreakState, today: string): number {
  if (state.lastCompleted === null) return 0;
  const missed = daysBetween(state.lastCompleted, today) - 1;
  return missed <= (state.freezes ?? 0) ? state.current : 0;
}

export function completedToday(state: StreakState, today: string): boolean {
  return state.lastCompleted === today;
}
