import raw from '../data/questions.json';
import type { BankTrack, Difficulty, Question } from './types';

export const QUESTION_BANK: readonly Question[] = raw as Question[];

export function questionsForTrack(
  track: BankTrack,
  difficulties?: readonly Difficulty[],
): Question[] {
  return QUESTION_BANK.filter(
    (q) => q.track === track && (!difficulties || difficulties.includes(q.difficulty)),
  );
}
