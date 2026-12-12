# Dev log

Short notes on what changed, what I decided, and what I learned. Newest first.

## 2026-12-13: Website redesign

- Restyled the website in a "Swiss Cobalt" look: white page, black type, one electric blue, a strict grid, the Archivo and IBM Plex Mono fonts, thin rules and square corners.
- Chosen from four drafted directions because the first version (cream paper, serif, orange) looked generic.
- The share image, link preview and favicon match the new look.

## 2026-12-12: Website

**Built**

- A Wordle-style website in `web/` (React + TypeScript + Vite): five problems a day (two arithmetic, a brain teaser, problem solving, an interview word problem), scored out of 1,000 for accuracy and speed.
- 36 puzzle templates that generate fresh numbers every day, each checked against a brute-force solution in the tests.
- Share grid, a downloadable result image, challenge links, streaks, stats and an archive.
- A Pro page with pricing and an archive paywall, ready for a waitlist or Stripe link.
- GitHub Pages deploy workflow.

**Decisions**

- A separate Vite site instead of Expo web: full control over the design, a much lighter page, and link previews. It imports the app's pure logic from `src/lib`, so there's one copy of the answer checker and generators.
- No server yet. Results live in the browser; accounts and leaderboards come later with Supabase.

## 2026-12-06: Stats, adaptive difficulty, leaderboard and sharing

**Built**

- Stats tab, Elo-based adaptive difficulty, a daily leaderboard on Supabase, a Wordle-style share grid, sprint challenges and streak freezes.

**Decisions**

- The daily drill stays level-based, not adaptive. The leaderboard only means something if everyone at a level gets the same questions. Adaptivity lives in practice and the sprint.
- Leaderboard rules (one score per day, your own only, today only) are enforced by database policies, because anyone can read the app's key.
- Streak freezes protect long streaks. Losing a 40-day streak to one busy day is the main reason people quit habit apps.

**Next**

- Get 10 testers, then watch the share rate and day-7 retention.

## 2026-12-06: Profiles, levels and a fairer daily drill

**Built**

- First-launch profile: name, goal and level. Goal orders the practice packs, and level filters difficulty everywhere.
- Optional email and password accounts with Supabase Auth. The app still works offline without them.
- Rebuilt the daily drill around arithmetic, problem solving and game theory, with 29 new questions.

**Decisions**

- Dropped finance and software questions from the daily drill. Everyone does it, and not everyone knows what NPV or a heap is.
- Daily questions walk through a fixed shuffle of the pool, so nothing repeats until every question has been seen.
- Accounts are optional, so a new user can start a drill within seconds of opening the app.

## 2026-12-06: MVP

**Built**

- Expo (SDK 58) + React Native + TypeScript project with Expo Router tabs: Today, Practice, Settings.
- Daily drill of five questions: three generated arithmetic warm-ups, then two interview questions from a rotating pair of tracks (quant + finance, finance + software, software + quant).
- 51-question bank with worked explanations, and a procedural arithmetic generator across three difficulty levels.
- Streaks, a seven-day history strip, a 2-minute sprint mode, and a daily local reminder.
- 112 tests, strict TypeScript, ESLint, Prettier and GitHub Actions CI.

**Decisions**

- Seeded the daily drill from the date so every user gets the same questions without a backend.
- Kept all logic in pure functions under `src/lib` so it can be tested without a phone.
- Used local notifications for the reminder: they work in Expo Go, so no push server is needed yet.

**Next**

- Put it in front of 10 friends and watch where they get stuck.
- Stats screen, then adaptive difficulty.
