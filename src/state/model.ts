import type { Profile } from '@/lib/profile';
import { EMPTY_STREAK, type StreakState } from '@/lib/streak';

export interface DailyRecord {
  correct: number;
  total: number;
  totalMs: number;
}

export interface Settings {
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
}

export interface AppData {
  version: 2;
  /** null until the user finishes onboarding. */
  profile: Profile | null;
  streak: StreakState;
  /** Daily drill results keyed by date ("YYYY-MM-DD"). */
  history: Record<string, DailyRecord>;
  sprintBest: number;
  settings: Settings;
}

export const DEFAULT_DATA: AppData = {
  version: 2,
  profile: null,
  streak: EMPTY_STREAK,
  history: {},
  sprintBest: 0,
  settings: { reminderEnabled: false, reminderHour: 8, reminderMinute: 0 },
};

/** Merge stored JSON over defaults so new fields don't break older saves. */
export function hydrate(stored: unknown): AppData {
  if (!stored || typeof stored !== 'object') return DEFAULT_DATA;
  const s = stored as Partial<AppData>;
  return {
    ...DEFAULT_DATA,
    ...s,
    version: 2,
    profile: s.profile ?? null,
    streak: { ...DEFAULT_DATA.streak, ...s.streak },
    settings: { ...DEFAULT_DATA.settings, ...s.settings },
    history: s.history ?? {},
  };
}
