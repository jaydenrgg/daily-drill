-- Daily leaderboard. Run this once in the Supabase dashboard: SQL Editor → New query → Run.

create table if not exists public.daily_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  display_name text not null check (char_length(display_name) between 1 and 40),
  correct smallint not null check (correct between 0 and 5),
  total_ms integer not null check (total_ms between 1000 and 3600000),
  created_at timestamptz not null default now(),
  -- One score per person per day: no retrying for a better result.
  unique (user_id, day)
);

create index if not exists daily_scores_board
  on public.daily_scores (day, level, correct desc, total_ms asc);

-- Row Level Security: the database itself enforces who can do what,
-- because the publishable key in the app is public.
alter table public.daily_scores enable row level security;

-- Anyone, signed in or not, can read the leaderboard.
create policy "Leaderboard is public"
  on public.daily_scores for select
  to anon, authenticated
  using (true);

-- Signed-in users can add only their own score, and only for roughly today
-- (± 1 day covers every time zone).
create policy "Users submit their own score"
  on public.daily_scores for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and day between (now() at time zone 'utc')::date - 1
                and (now() at time zone 'utc')::date + 1
  );

-- No update or delete policies, so a submitted score can't be changed.
