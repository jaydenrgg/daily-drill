import type { BankTrack, Difficulty } from './types';

export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'brain' | 'quant' | 'finance' | 'swe';

export interface Profile {
  name: string;
  goal: Goal;
  level: Level;
  /** Set once the user has signed in to an account. */
  email?: string;
}

export const LEVELS: { value: Level; label: string; blurb: string }[] = [
  { value: 'beginner', label: 'Beginner', blurb: 'Build speed and confidence.' },
  { value: 'intermediate', label: 'Intermediate', blurb: 'Interview-standard questions.' },
  { value: 'advanced', label: 'Advanced', blurb: 'The hardest questions we have.' },
];

export const GOALS: { value: Goal; label: string; blurb: string }[] = [
  { value: 'brain', label: 'Brain training', blurb: 'Mental math, puzzles and game theory.' },
  { value: 'quant', label: 'Quant trading', blurb: 'Probability, expected value, games.' },
  { value: 'finance', label: 'Finance / IB', blurb: 'Valuation, accounting, markets.' },
  { value: 'swe', label: 'Software engineering', blurb: 'Bits, complexity, data structures.' },
];

/** Question difficulties (1–3) that suit each level. */
export function difficultiesFor(level: Level): Difficulty[] {
  switch (level) {
    case 'beginner':
      return [1];
    case 'intermediate':
      return [1, 2];
    case 'advanced':
      return [2, 3];
  }
}

/** Difficulty of the three arithmetic warm-ups in the daily drill. */
export function warmupDifficulties(level: Level): [Difficulty, Difficulty, Difficulty] {
  switch (level) {
    case 'beginner':
      return [1, 1, 2];
    case 'intermediate':
      return [1, 2, 3];
    case 'advanced':
      return [2, 3, 3];
  }
}

/** Practice packs in the order a user with this goal should see them. */
export function packsForGoal(goal: Goal): { forYou: BankTrack[]; more: BankTrack[] } {
  const forYou: Record<Goal, BankTrack[]> = {
    brain: ['puzzle', 'gametheory'],
    quant: ['quant', 'gametheory', 'puzzle'],
    finance: ['finance'],
    swe: ['swe', 'puzzle'],
  };
  const all: BankTrack[] = ['puzzle', 'gametheory', 'quant', 'finance', 'swe'];
  return { forYou: forYou[goal], more: all.filter((t) => !forYou[goal].includes(t)) };
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'Enter your name.';
  if (trimmed.length > 40) return 'Keep it under 40 characters.';
  return null;
}

export function validateEmail(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Enter a valid email address.';
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use letters and numbers.';
  return null;
}
