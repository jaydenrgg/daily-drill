# Dev log

Short notes on what changed, what I decided, and what I learned. Newest first.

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
