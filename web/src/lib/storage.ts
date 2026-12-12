/**
 * Everything the site remembers lives in the browser's localStorage: no
 * account, no server. That keeps the MVP free to run. The catch is that it is
 * per browser, so a later version can sync it to Supabase for logged-in users.
 */
import { daysBetween } from '@shared/dates';
import { rankFor, RANKS, type Attempt } from './scoring';

const KEY = 'dailydrill:v1';

export interface DayRecord {
  attempts: Attempt[];
  /** When the current (unanswered) problem appeared, so a refresh can't reset its clock. */
  shownAt?: number;
  score?: number;
  /** True once all five are answered. */
  done?: boolean;
  /** Played on its own date (counts for streaks), rather than from the archive. */
  onTime?: boolean;
}

export interface Saved {
  days: Record<string, DayRecord>;
  name?: string;
}

const empty = (): Saved => ({ days: {} });

export function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...(JSON.parse(raw) as Saved) } : empty();
  } catch {
    return empty();
  }
}

export function save(data: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private mode or storage full: the game still works, it just won't remember.
  }
}

function playedOnTime(data: Saved, key: string): boolean {
  const d = data.days[key];
  return Boolean(d?.done && d.onTime);
}

/** Yesterday/tomorrow as "YYYY-MM-DD" without timezone surprises. */
export function shiftKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Days in a row played on the day. If today isn't played yet the streak is
 * still alive, so we start counting from yesterday.
 */
export function currentStreak(data: Saved, today: string): number {
  let day = playedOnTime(data, today) ? today : shiftKey(today, -1);
  let streak = 0;
  while (playedOnTime(data, day)) {
    streak++;
    day = shiftKey(day, -1);
  }
  return streak;
}

export function maxStreak(data: Saved): number {
  const keys = Object.keys(data.days)
    .filter((k) => playedOnTime(data, k))
    .sort();
  let best = 0;
  let run = 0;
  keys.forEach((k, i) => {
    run = i > 0 && daysBetween(keys[i - 1]!, k) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export interface Stats {
  played: number;
  average: number;
  best: number;
  streak: number;
  maxStreak: number;
  /** How many days landed in each rank, best rank first. */
  distribution: { title: string; count: number }[];
}

export function stats(data: Saved, today: string): Stats {
  const scores = Object.values(data.days)
    .filter((d) => d.done)
    .map((d) => d.score ?? 0);
  const distribution = RANKS.map((r) => ({
    title: r.title,
    count: scores.filter((s) => rankFor(s).title === r.title).length,
  }));
  return {
    played: scores.length,
    average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
    best: scores.length ? Math.max(...scores) : 0,
    streak: currentStreak(data, today),
    maxStreak: maxStreak(data),
    distribution,
  };
}
