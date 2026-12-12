import type { Level } from './profile';
import { supabase } from './supabase';

/**
 * Daily leaderboard backed by the `daily_scores` table
 * (see supabase/migrations). Everyone at a level plays the same drill, so
 * scores compare fairly: most correct first, then fastest.
 */
export interface ScoreEntry {
  userId: string;
  displayName: string;
  correct: number;
  totalMs: number;
}

export interface RankedEntry extends ScoreEntry {
  rank: number;
}

/** Sort by correct (desc) then time (asc). Equal results share a rank (1, 2, 2, 4). */
export function rankEntries(entries: readonly ScoreEntry[]): RankedEntry[] {
  const sorted = [...entries].sort((a, b) => b.correct - a.correct || a.totalMs - b.totalMs);
  let rank = 0;
  return sorted.map((e, i) => {
    const prev = sorted[i - 1];
    if (!prev || prev.correct !== e.correct || prev.totalMs !== e.totalMs) rank = i + 1;
    return { ...e, rank };
  });
}

export type LeaderboardResult =
  { ok: true; entries: RankedEntry[]; me: RankedEntry | null } | { ok: false; error: string };

interface Row {
  user_id: string;
  display_name: string;
  correct: number;
  total_ms: number;
}

const toEntry = (r: Row): ScoreEntry => ({
  userId: r.user_id,
  displayName: r.display_name,
  correct: r.correct,
  totalMs: r.total_ms,
});

export async function currentUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Submit today's score once. A second submission for the same day is ignored. */
export async function submitDailyScore(score: {
  day: string;
  level: Level;
  displayName: string;
  correct: number;
  totalMs: number;
}): Promise<void> {
  if (!supabase || !(await currentUserId())) return;
  const { error } = await supabase.from('daily_scores').insert({
    day: score.day,
    level: score.level,
    display_name: score.displayName.slice(0, 40),
    correct: score.correct,
    total_ms: Math.round(score.totalMs),
  });
  // 23505 = unique violation: already submitted today, which is fine.
  if (error && error.code !== '23505') throw new Error(error.message);
}

export async function fetchLeaderboard(
  day: string,
  level: Level,
  limit = 50,
): Promise<LeaderboardResult> {
  if (!supabase) return { ok: false, error: 'Leaderboards are not set up yet.' };
  const { data, error } = await supabase
    .from('daily_scores')
    .select('user_id, display_name, correct, total_ms')
    .eq('day', day)
    .eq('level', level)
    .order('correct', { ascending: false })
    .order('total_ms', { ascending: true })
    .limit(limit);
  if (error) return { ok: false, error: error.message };

  const entries = rankEntries((data as Row[]).map(toEntry));
  const userId = await currentUserId();
  let me = entries.find((e) => e.userId === userId) ?? null;

  if (userId && !me) {
    // Outside the top `limit`: count how many people beat us.
    const { data: mine } = await supabase
      .from('daily_scores')
      .select('user_id, display_name, correct, total_ms')
      .eq('day', day)
      .eq('user_id', userId)
      .maybeSingle();
    if (mine) {
      const m = toEntry(mine as Row);
      const { count } = await supabase
        .from('daily_scores')
        .select('id', { count: 'exact', head: true })
        .eq('day', day)
        .eq('level', level)
        .or(`correct.gt.${m.correct},and(correct.eq.${m.correct},total_ms.lt.${m.totalMs})`);
      me = { ...m, rank: (count ?? 0) + 1 };
    }
  }
  return { ok: true, entries, me };
}
