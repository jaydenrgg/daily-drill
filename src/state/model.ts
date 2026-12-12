import type { Profile } from '@/lib/profile';
import type { Ratings } from '@/lib/rating';
import type { AttemptLog } from '@/lib/stats';
import { EMPTY_STREAK, type StreakState } from '@/lib/streak';

export interface DailyRecord {
  correct: number;
  total: number;
  totalMs: number;
  /** Right or wrong for each question in order; used for the share grid. */
  marks?: boolean[];
}

export interface Settings {
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
}

export interface AppData {
  version: 3;
  /** null until the user finishes onboarding. */
  profile: Profile | null;
  streak: StreakState;
  /** Daily drill results keyed by date ("YYYY-MM-DD"). */
  history: Record<string, DailyRecord>;
  sprintBest: number;
  settings: Settings;
  /** Adaptive-difficulty rating per topic. */
  ratings: Ratings;
  /** Recent answers, newest last, for the stats screen. */
  log: AttemptLog[];
}

export const DEFAULT_DATA: AppData = {
  version: 3,
  profile: null,
  streak: EMPTY_STREAK,
  history: {},
  sprintBest: 0,
  settings: { reminderEnabled: false, reminderHour: 8, reminderMinute: 0 },
  ratings: {},
  log: [],
};

/** Merge stored JSON over defaults so new fields don't break older saves. */
export function hydrate(stored: unknown): AppData {
  if (!stored || typeof stored !== 'object') return DEFAULT_DATA;
  const s = stored as Partial<AppData>;
  return {
    ...DEFAULT_DATA,
    ...s,
    version: 3,
    profile: s.profile ?? null,
    streak: { ...DEFAULT_DATA.streak, ...s.streak },
    settings: { ...DEFAULT_DATA.settings, ...s.settings },
    history: s.history ?? {},
    ratings: s.ratings ?? {},
    log: Array.isArray(s.log) ? s.log : [],
  };
}
