import { daysBetween } from './dates';
import { LEVELS, type Level } from './profile';
import { formatSeconds } from './stats';

/** Day 1 of Daily Drill. Drill numbers count up from here, like Wordle's. */
export const LAUNCH_DAY = '2026-12-01';

/** Where shared posts send people. Change this to the store link at launch. */
export const APP_URL = 'https://github.com/jaydenrgg/daily-drill';

export function drillNumber(dateKey: string): number {
  return daysBetween(LAUNCH_DAY, dateKey) + 1;
}

/**
 * A spoiler-free result, like Wordle's grid: one square per question, plus the
 * time and streak. It reveals how you did, never the questions.
 */
export function formatShareText(opts: {
  dateKey: string;
  level: Level;
  marks: boolean[];
  totalMs: number;
  streak: number;
}): string {
  const levelLabel = LEVELS.find((l) => l.value === opts.level)?.label ?? opts.level;
  const correct = opts.marks.filter(Boolean).length;
  const grid = opts.marks.map((m) => (m ? '🟩' : '🟥')).join('');
  const lines = [
    `Daily Drill #${drillNumber(opts.dateKey)} · ${levelLabel}`,
    `${grid} ${correct}/${opts.marks.length} in ${formatSeconds(opts.totalMs)}`,
  ];
  if (opts.streak > 1) lines.push(`🔥 ${opts.streak}-day streak`);
  lines.push(APP_URL);
  return lines.join('\n');
}

export function formatChallengeText(opts: { name: string; score: number; url: string }): string {
  return [
    `⚡ ${opts.name} got ${opts.score} in the Daily Drill 2-minute sprint.`,
    'Same questions, same clock. Can you beat it?',
    opts.url,
  ].join('\n');
}
