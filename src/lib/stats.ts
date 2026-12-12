import type { AttemptResult, Difficulty, Track } from './types';

export interface SessionSummary {
  correct: number;
  total: number;
  totalMs: number;
  /** Mean time per question in ms; 0 for an empty session. */
  averageMs: number;
}

export function summarize(results: readonly AttemptResult[]): SessionSummary {
  const correct = results.filter((r) => r.correct).length;
  const totalMs = results.reduce((sum, r) => sum + r.ms, 0);
  return {
    correct,
    total: results.length,
    totalMs,
    averageMs: results.length ? Math.round(totalMs / results.length) : 0,
  };
}

export function formatSeconds(ms: number): string {
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

export interface AttemptLog {
  /** Date key the question was answered. */
  date: string;
  track: Track;
  difficulty: Difficulty;
  correct: boolean;
  ms: number;
}

export interface TrackStats {
  track: Track;
  attempted: number;
  correct: number;
  /** 0–1; 0 when nothing attempted. */
  accuracy: number;
  averageMs: number;
}

export function statsByTrack(log: readonly AttemptLog[]): TrackStats[] {
  const groups = new Map<Track, AttemptLog[]>();
  for (const a of log) groups.set(a.track, [...(groups.get(a.track) ?? []), a]);
  return [...groups.entries()]
    .map(([track, items]) => {
      const correct = items.filter((i) => i.correct).length;
      return {
        track,
        attempted: items.length,
        correct,
        accuracy: correct / items.length,
        averageMs: Math.round(items.reduce((s, i) => s + i.ms, 0) / items.length),
      };
    })
    .sort((a, b) => b.attempted - a.attempted);
}

/** The topic with the lowest accuracy, among those with enough attempts to judge. */
export function weakestTrack(stats: readonly TrackStats[], minAttempts = 5): TrackStats | null {
  const eligible = stats.filter((s) => s.attempted >= minAttempts);
  if (eligible.length < 2) return null;
  return eligible.reduce((worst, s) => (s.accuracy < worst.accuracy ? s : worst));
}

/** Keep the attempt log from growing without bound on the phone. */
export const MAX_LOG = 2000;

export function appendLog(log: readonly AttemptLog[], entry: AttemptLog): AttemptLog[] {
  const next = [...log, entry];
  return next.length > MAX_LOG ? next.slice(next.length - MAX_LOG) : next;
}
