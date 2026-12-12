/**
 * Sharing is the growth engine (it's how Wordle spread): a spoiler-free grid
 * people paste into group chats, plus challenge links that open the site with
 * "your friend scored 812, beat it" at the top.
 */
import type { Problem } from './drill';
import { drillNumber } from './drill';
import { MARK_EMOJI, markFor, type Attempt, type Mark } from './scoring';

/** The site's public address, e.g. https://jaydenrgg.github.io/daily-drill/ */
export function siteUrl(): string {
  return new URL(import.meta.env.BASE_URL, window.location.origin).toString();
}

export function formatTime(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function marksFor(problems: Problem[], attempts: Attempt[]): Mark[] {
  return attempts.map((a, i) => markFor(problems[i]!, a));
}

export function shareText(opts: {
  dateKey: string;
  score: number;
  marks: Mark[];
  totalMs: number;
  streak: number;
  url: string;
}): string {
  const grid = opts.marks.map((m) => MARK_EMOJI[m]).join('');
  const lines = [
    `Daily Drill #${drillNumber(opts.dateKey)} · ${opts.score}/1000`,
    `${grid} ${formatTime(opts.totalMs)}`,
  ];
  if (opts.streak > 1) lines.push(`🔥 ${opts.streak}-day streak`);
  lines.push(opts.url);
  return lines.join('\n');
}

// ---------- challenge links ----------

export interface Challenge {
  /** Date key of the drill. */
  d: string;
  /** Score. */
  s: number;
  /** Marks as letters: f(ast) s(low) w(rong) x (skipped). */
  g: string;
  /** Optional first name. */
  n?: string;
}

const LETTER: Record<Mark, string> = { fast: 'f', slow: 's', wrong: 'w', skip: 'x' };
const FROM_LETTER: Record<string, Mark> = { f: 'fast', s: 'slow', w: 'wrong', x: 'skip' };

export function gridLetters(marks: Mark[]): string {
  return marks.map((m) => LETTER[m]).join('');
}

export function lettersToMarks(letters: string): Mark[] {
  return [...letters].map((c) => FROM_LETTER[c] ?? 'skip');
}

/** URL-safe base64 of the challenge JSON. Not secret, just tidy. */
export function encodeChallenge(c: Challenge): string {
  const bytes = new TextEncoder().encode(JSON.stringify(c));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeChallenge(code: string): Challenge | null {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const c = JSON.parse(new TextDecoder().decode(bytes)) as Challenge;
    const valid =
      /^\d{4}-\d{2}-\d{2}$/.test(c.d) &&
      Number.isInteger(c.s) &&
      c.s >= 0 &&
      c.s <= 1000 &&
      /^[fswx]{1,5}$/.test(c.g);
    if (!valid) return null;
    return { d: c.d, s: c.s, g: c.g, n: typeof c.n === 'string' ? c.n.slice(0, 20) : undefined };
  } catch {
    return null;
  }
}

export function challengeUrl(c: Challenge): string {
  return `${siteUrl()}?c=${encodeChallenge(c)}`;
}
