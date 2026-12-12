import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { toDateKey } from '@/lib/dates';
import { submitDailyScore } from '@/lib/leaderboard';
import { scheduleDailyReminder } from '@/lib/notifications';
import type { Profile } from '@/lib/profile';
import { updateRating } from '@/lib/rating';
import { appendLog, summarize } from '@/lib/stats';
import { recordCompletion } from '@/lib/streak';
import type { AttemptResult, Question } from '@/lib/types';

import { DEFAULT_DATA, type AppData, type Settings } from './model';
import { loadData, saveData } from './storage';

interface AppDataValue {
  data: AppData;
  loaded: boolean;
  /** Log one answer and update that topic's adaptive rating. */
  recordAttempt: (question: Question, correct: boolean, ms: number) => void;
  completeDaily: (results: AttemptResult[]) => void;
  recordSprint: (score: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  saveProfile: (profile: Profile) => void;
  resetProgress: () => void;
}

const AppDataContext = createContext<AppDataValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [loaded, setLoaded] = useState(false);
  // The latest data, readable from callbacks without re-creating them.
  const ref = useRef<AppData>(DEFAULT_DATA);

  useEffect(() => {
    loadData().then((stored) => {
      ref.current = stored;
      setData(stored);
      setLoaded(true);
    });
  }, []);

  const commit = useCallback((next: AppData) => {
    ref.current = next;
    setData(next);
    saveData(next).catch(() => {});
  }, []);

  const recordAttempt = useCallback(
    (question: Question, correct: boolean, ms: number) => {
      const prev = ref.current;
      const level = prev.profile?.level ?? 'intermediate';
      commit({
        ...prev,
        ratings: {
          ...prev.ratings,
          [question.track]: updateRating(
            prev.ratings[question.track],
            level,
            question.difficulty,
            correct,
          ),
        },
        log: appendLog(prev.log, {
          date: toDateKey(new Date()),
          track: question.track,
          difficulty: question.difficulty,
          correct,
          ms,
        }),
      });
    },
    [commit],
  );

  const completeDaily = useCallback(
    (results: AttemptResult[]) => {
      const prev = ref.current;
      const today = toDateKey(new Date());
      if (prev.history[today]) return;
      const { correct, total, totalMs } = summarize(results);
      const streak = recordCompletion(prev.streak, today);
      const marks = results.map((r) => r.correct);
      commit({
        ...prev,
        streak,
        history: { ...prev.history, [today]: { correct, total, totalMs, marks } },
      });

      const { reminderEnabled, reminderHour, reminderMinute } = prev.settings;
      if (reminderEnabled) {
        // Refresh the reminder text so it mentions the new streak.
        scheduleDailyReminder(reminderHour, reminderMinute, streak.current).catch(() => {});
      }
      if (prev.profile?.email) {
        submitDailyScore({
          day: today,
          level: prev.profile.level,
          displayName: prev.profile.name,
          correct,
          totalMs,
        }).catch(() => {});
      }
    },
    [commit],
  );

  const recordSprint = useCallback(
    (score: number) => {
      const prev = ref.current;
      commit({ ...prev, sprintBest: Math.max(prev.sprintBest, score) });
    },
    [commit],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const prev = ref.current;
      commit({ ...prev, settings: { ...prev.settings, ...patch } });
    },
    [commit],
  );

  const saveProfile = useCallback(
    (profile: Profile) => commit({ ...ref.current, profile }),
    [commit],
  );

  const resetProgress = useCallback(() => {
    const prev = ref.current;
    commit({ ...DEFAULT_DATA, profile: prev.profile, settings: prev.settings });
  }, [commit]);

  const value = useMemo(
    () => ({
      data,
      loaded,
      recordAttempt,
      completeDaily,
      recordSprint,
      updateSettings,
      saveProfile,
      resetProgress,
    }),
    [
      data,
      loaded,
      recordAttempt,
      completeDaily,
      recordSprint,
      updateSettings,
      saveProfile,
      resetProgress,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
