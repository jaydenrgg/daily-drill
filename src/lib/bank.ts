import raw from '../data/questions.json';
import type { Question, Track } from './types';

export const QUESTION_BANK: readonly Question[] = raw as Question[];

export function questionsForTrack(track: Exclude<Track, 'arithmetic'>): Question[] {
  return QUESTION_BANK.filter((q) => q.track === track);
}
