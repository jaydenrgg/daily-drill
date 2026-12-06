import type { Question } from './types';

export interface ParsedAnswer {
  value: number;
  isPercent: boolean;
}

/**
 * Parse what a user typed into a number. Accepts integers, decimals,
 * negatives, thousands separators, a leading "$", fractions ("1/221") and
 * percentages ("25%"). Returns null if it isn't a number.
 */
export function parseAnswer(raw: string): ParsedAnswer | null {
  let text = raw
    .trim()
    .replace(/[\s,$]/g, '')
    .replace(/[−–]/g, '-');
  if (text === '') return null;

  let isPercent = false;
  if (text.endsWith('%')) {
    isPercent = true;
    text = text.slice(0, -1);
  }

  const fraction = text.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const den = Number(fraction[2]);
    if (den === 0) return null;
    return { value: Number(fraction[1]) / den, isPercent };
  }

  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) return null;
  return { value: Number(text), isPercent };
}

const EPSILON = 1e-9;

export function isCorrect(raw: string, question: Question): boolean {
  const parsed = parseAnswer(raw);
  if (!parsed) return false;

  const tolerance = (question.tolerance ?? 0) + EPSILON;
  const candidates = [parsed.value];
  // "50%" for a probability question whose answer is 0.5.
  if (parsed.isPercent && question.unit !== '%') candidates.push(parsed.value / 100);

  return candidates.some((value) => Math.abs(value - question.answer) <= tolerance);
}

export function formatAnswer(question: Question): string {
  if (question.answerText) return question.answerText;
  const n = Number.isInteger(question.answer)
    ? question.answer.toLocaleString('en-US')
    : String(Number(question.answer.toFixed(4)));
  if (!question.unit) return n;
  return question.unit === '$'
    ? `$${n}`
    : `${n}${question.unit === '%' ? '' : ' '}${question.unit}`;
}
