import type { AttemptResult } from './types';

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
