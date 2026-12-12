export type Track = 'arithmetic' | 'puzzle' | 'gametheory' | 'quant' | 'finance' | 'swe';

/** Tracks that come from the hand-written question bank. */
export type BankTrack = Exclude<Track, 'arithmetic'>;

export type Difficulty = 1 | 2 | 3;

export interface Question {
  id: string;
  track: Track;
  difficulty: Difficulty;
  prompt: string;
  /** Canonical numeric answer. */
  answer: number;
  /** Human-friendly form of the answer shown after attempting, e.g. "1/221 ≈ 0.0045". */
  answerText?: string;
  /** Absolute tolerance accepted when checking an answer. Defaults to exact match. */
  tolerance?: number;
  /** Unit shown next to the input, e.g. "%", "$", "years". */
  unit?: string;
  explanation?: string;
}

export interface AttemptResult {
  questionId: string;
  correct: boolean;
  /** Milliseconds spent on the question. */
  ms: number;
}

export const TRACK_LABELS: Record<Track, string> = {
  arithmetic: 'Mental Math',
  puzzle: 'Problem Solving',
  gametheory: 'Game Theory',
  quant: 'Quant',
  finance: 'Finance',
  swe: 'Software',
};
