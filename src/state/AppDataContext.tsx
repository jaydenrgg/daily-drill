import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { toDateKey } from '@/lib/dates';
import { scheduleDailyReminder } from '@/lib/notifications';
import { summarize } from '@/lib/stats';
import { recordCompletion } from '@/lib/streak';
import type { AttemptResult } from '@/lib/types';

import { DEFAULT_DATA, type AppData, type Settings } from './model';
import { loadData, saveData } from './storage';

interface AppDataValue {
  data: AppData;
  loaded: boolean;
  completeDaily: (results: AttemptResult[]) => void;
  recordSprint: (score: number) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => void;
}

const AppDataContext = createContext<AppDataValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadData().then((stored) => {
      setData(stored);
      setLoaded(true);
    });
  }, []);

  const update = useCallback((fn: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      saveData(next).catch(() => {});
      return next;
    });
  }, []);

  const completeDaily = useCallback(
    (results: AttemptResult[]) => {
      const today = toDateKey(new Date());
      update((prev) => {
        const { correct, total, totalMs } = summarize(results);
        const streak = recordCompletion(prev.streak, today);
        const { reminderEnabled, reminderHour, reminderMinute } = prev.settings;
        if (reminderEnabled) {
          // Refresh the reminder text so it mentions the new streak.
          scheduleDailyReminder(reminderHour, reminderMinute, streak.current).catch(() => {});
        }
        return {
          ...prev,
          streak,
          history: { ...prev.history, [today]: { correct, total, totalMs } },
        };
      });
    },
    [update],
  );

  const recordSprint = useCallback(
    (score: number) =>
      update((prev) => ({ ...prev, sprintBest: Math.max(prev.sprintBest, score) })),
    [update],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) =>
      update((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } })),
    [update],
  );

  const resetProgress = useCallback(
    () => update((prev) => ({ ...DEFAULT_DATA, settings: prev.settings })),
    [update],
  );

  const value = useMemo(
    () => ({ data, loaded, completeDaily, recordSprint, updateSettings, resetProgress }),
    [data, loaded, completeDaily, recordSprint, updateSettings, resetProgress],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
