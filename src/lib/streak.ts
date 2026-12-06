import { daysBetween } from './dates';

export interface StreakState {
  current: number;
  best: number;
  /** Date key of the last day the daily drill was completed. */
  lastCompleted: string | null;
}

export const EMPTY_STREAK: StreakState = { current: 0, best: 0, lastCompleted: null };

/** Record completing the daily drill on `today`. Idempotent within a day. */
export function recordCompletion(state: StreakState, today: string): StreakState {
  if (state.lastCompleted === today) return state;
  const continues = state.lastCompleted !== null && daysBetween(state.lastCompleted, today) === 1;
  const current = continues ? state.current + 1 : 1;
  return { current, best: Math.max(state.best, current), lastCompleted: today };
}

/**
 * The streak to display on `today`. A streak survives until the end of the day
 * after the last completion, so missing yesterday resets it to 0.
 */
export function displayedStreak(state: StreakState, today: string): number {
  if (state.lastCompleted === null) return 0;
  const gap = daysBetween(state.lastCompleted, today);
  return gap <= 1 ? state.current : 0;
}

export function completedToday(state: StreakState, today: string): boolean {
  return state.lastCompleted === today;
}
