# Changelog

All notable changes to Daily Drill. Format based on [Keep a Changelog](https://keepachangelog.com).

## [0.3.0] - 2026-12-06

### Added

- **Stats tab:** streak, drill accuracy, sprint best, a 28-day heatmap, and per-topic accuracy, average time and rating. It also names your weakest topic.
- **Adaptive difficulty:** an Elo-style rating per topic (`src/lib/rating.ts`). Practice packs and the sprint serve questions you have about a 60% chance of getting right. Stats suggests a level change once your ratings move well past your level.
- **Daily leaderboard:** most correct, then fastest, per level per day, backed by a Supabase `daily_scores` table with Row Level Security (`supabase/migrations/0001_daily_scores.sql`). Scores submit automatically when a signed-in user finishes the drill. You get one submission per day, and it can't be edited.
- **Share result:** a spoiler-free Wordle-style grid (`Daily Drill #6 · Advanced 🟩🟩🟥🟩🟩 4/5 in 1:42 🔥 7-day streak`).
- **Drill numbers:** each day's drill is numbered from launch, starting with #1 on 2026-12-01.
- **Friend challenges:** after a sprint, share a link that gives your friend the exact same questions and your score to beat.
- **Streak freezes:** earn one every 7 days of streak, bank up to 2. Each covers one missed day.

### Changed

- Every answer is logged on the device (last 2,000) to power stats and ratings.
- The sprint moved into its own component (`src/components/Sprint.tsx`).
- Saved data is now version 3. Older saves upgrade automatically.

## [0.2.0] - 2026-12-06

### Added

- First-launch profile: name, goal and level.
- Optional email and password accounts with Supabase Auth.
- 18 problem-solving and 11 game theory questions.

### Changed

- The daily drill is now arithmetic, problem solving and game theory only.
- Level filters question difficulty, and goal orders the practice packs.

## [0.1.0] - 2026-12-06

### Added

- MVP: daily five-question drill, timer, streaks, daily reminder, practice packs and the 2-minute sprint.
