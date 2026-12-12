# Daily Drill

**Five questions a day to sharpen mental math and prepare for quant, finance and software interviews.**

Daily Drill is an iOS and Android app built with React Native and Expo. Every day it serves the same five-question drill to every user: three mental-arithmetic warm-ups that get harder, then two real interview-style questions. Finish it to keep your streak alive, and a daily reminder nudges you if you haven't.

![CI](https://github.com/jaydenrgg/daily-drill/actions/workflows/ci.yml/badge.svg)

**There's a website too:** a Wordle-style daily game at https://jaydenrgg.github.io/daily-drill/. Its code is in [`web/`](web/README.md).

## Features

- **Daily drill.** Five questions, the same set for everyone on a given date, unlocked at local midnight.
- **Streaks.** A current and best streak, plus a seven-day history strip.
- **Daily reminder.** A local notification at a time you choose, whose text mentions your current streak.
- **Interview packs.** 51 hand-written questions across quant (probability, expected value, brainteasers), finance (valuation, accounting, time value of money) and software (bits, complexity, data structures), each with a worked explanation.
- **2-minute sprint.** Endless procedurally generated arithmetic that ramps in difficulty, modelled on trading-firm speed tests. Tracks your best score.
- **Flexible answers.** Type `3/8`, `0.375` or `37.5%` and all are marked correct for a probability. `$1,210` works too.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On a computer with Node 22 or later:
   ```bash
   git clone https://github.com/jaydenrgg/daily-drill.git
   cd daily-drill
   npm install
   npx expo start --tunnel
   ```
3. Scan the QR code. On iPhone use the Camera app; on Android use Expo Go's scanner.

Reminders use local notifications, which work inside Expo Go on both platforms.

## How it works

```
src/
  app/                 Screens (Expo Router: file = route)
    (tabs)/index.tsx   Today: daily drill, streak, week strip
    (tabs)/practice.tsx
    (tabs)/settings.tsx  Reminder time, reset
    session/[mode].tsx Interview packs and the sprint
  components/          QuestionCard (timer, input, feedback), Card, Button
  lib/                 Pure, framework-free logic (fully unit tested)
    random.ts          Seeded PRNG (mulberry32) and FNV-1a hash
    generator.ts       Procedural arithmetic by difficulty
    daily.ts           Builds the daily drill, practice packs and sprint stream
    answers.ts         Parses fractions, percents and currency; checks with tolerance
    streak.ts          Streak rules on local calendar days
    notifications.ts   Daily reminder scheduling
  data/questions.json  Curated interview question bank
  state/               App data model, AsyncStorage persistence, React context
```

### Design decisions

- **A shared daily drill without a server.** The drill is generated from a PRNG seeded with a hash of the date (`"daily:2026-12-06"`), so every phone produces the same questions offline. This keeps the MVP serverless while leaving room for a global leaderboard later, since everyone answers the same set.
- **Logic separated from UI.** All rules (streaks, answer checking, question generation) live in `src/lib` as pure functions with no React or Expo imports. That makes them easy to test and portable to a backend later.
- **Generated questions are checked independently.** The generator test parses each prompt and evaluates it separately, so a bug in the generator can't hide behind its own answer. It runs 1,500 generated questions per test run.
- **Streaks use local calendar days.** Dates are stored as `YYYY-MM-DD` keys in the user's time zone, and day gaps are computed in UTC to avoid daylight-saving errors.
- **Versioned, forgiving storage.** Saved data carries a version, and loading merges it over defaults so new fields never break an older install.

## Development

```bash
npm test             # Jest unit and component tests
npm run typecheck    # TypeScript, strict
npm run lint         # ESLint (expo config)
npm run format       # Prettier
```

CI runs typecheck, lint, formatting, tests with coverage, and an iOS and Android bundle on every push and pull request.

## Roadmap

- [x] **MVP:** daily drill, timer, streaks, daily reminder, interview packs, sprint
- [ ] Stats screen: accuracy and speed by topic over time
- [ ] Adaptive difficulty with an Elo-style rating per topic
- [ ] Accounts and a daily leaderboard (Supabase)
- [ ] Full 80-in-8 timed test mode
- [ ] App Store and Google Play release

## Dev log

See [DEVLOG.md](DEVLOG.md) for what I built each week and what I learned.

## License

MIT
