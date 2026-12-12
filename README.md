# Daily Drill

**Five questions a day to sharpen mental math and prepare for quant, finance and software interviews.**

Daily Drill is an iOS and Android app built with React Native and Expo. Every day it serves the same five-question drill to everyone at your level: three mental-arithmetic warm-ups that get harder, one problem-solving question and one game theory question. Finish it to keep your streak alive, and a daily reminder nudges you if you haven't. Practice packs then focus on what you're training for: quant, finance, software or pure brain training.

![CI](https://github.com/jaydenrgg/daily-drill/actions/workflows/ci.yml/badge.svg)

**There's a website too:** a Wordle-style daily game at https://jaydenrgg.github.io/daily-drill/. Its code is in [`web/`](web/README.md).

## Features

- **Profile on first launch.** Name, goal (brain training, quant, finance or software) and level (beginner, intermediate or advanced). The goal orders your practice packs, and the level filters question difficulty everywhere.
- **Optional account.** Email and password sign-up through Supabase Auth. Without it, the app works fully offline.
- **Daily drill.** Five questions using no finance or coding knowledge, the same set for everyone at a level on a given date, unlocked at local midnight. Bank questions rotate through the whole pool before any repeat.
- **Streaks.** A current and best streak, plus a seven-day history strip.
- **Daily reminder.** A local notification at a time you choose, whose text mentions your current streak.
- **Practice packs.** 80 hand-written questions across problem solving, game theory, quant (probability, expected value), finance (valuation, accounting, time value of money) and software (bits, complexity, data structures), each with a worked explanation.
- **2-minute sprint.** Endless procedurally generated arithmetic that ramps in difficulty, modelled on trading-firm speed tests. Tracks your best score.
- **Stats.** Per-topic accuracy, speed and rating, a 28-day heatmap, and your weakest topic.
- **Adaptive difficulty.** An Elo rating per topic picks questions you have about a 60% chance of getting right, and suggests a level change when you outgrow yours.
- **Daily leaderboard.** Ranked by most correct, then fastest, for each level.
- **Built to be shared.** A spoiler-free Wordle-style result grid, numbered drills, sprint challenges that give a friend your exact questions, and streak freezes so one missed day doesn't kill a long streak.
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

### Turning on accounts (optional)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the dashboard, open **Project Settings → API Keys** and copy the project URL and the publishable key.
3. Copy `.env.example` to `.env` and paste them in, then restart `npx expo start`.

The publishable key is designed to ship inside apps. Never put the secret key in the app.

4. For the leaderboard, open **SQL Editor** in the dashboard and run [`supabase/migrations/0001_daily_scores.sql`](supabase/migrations/0001_daily_scores.sql). It creates the `daily_scores` table and the Row Level Security policies that stop anyone faking or editing scores.

## How it works

```
src/
  app/                 Screens (Expo Router: file = route)
    onboarding.tsx     First-launch profile: name, goal, level, optional account
    (tabs)/index.tsx   Today: daily drill, streak, week strip
    (tabs)/practice.tsx
    (tabs)/stats.tsx   Ratings, accuracy, heatmap
    (tabs)/settings.tsx  Profile, account, reminder time, reset
    leaderboard.tsx    Today's ranking per level
    challenge.tsx      Opened from a friend's sprint challenge link
    session/[mode].tsx Interview packs and the sprint
  components/          QuestionCard (timer, input, feedback), Card, Button
  lib/                 Pure, framework-free logic (fully unit tested)
    random.ts          Seeded PRNG (mulberry32) and FNV-1a hash
    generator.ts       Procedural arithmetic by difficulty
    daily.ts           Builds the daily drill, practice packs and sprint stream
    answers.ts         Parses fractions, percents and currency; checks with tolerance
    streak.ts          Streak rules on local calendar days
    notifications.ts   Daily reminder scheduling
    profile.ts         Levels, goals, validation
    rating.ts          Elo ratings and adaptive question selection
    leaderboard.ts     Submit and rank daily scores
    share.ts           Wordle-style share text and challenge messages
    supabase.ts        Optional auth client (null when not configured)
  data/questions.json  Curated interview question bank
  state/               App data model, AsyncStorage persistence, React context
```

### Design decisions

- **A shared daily drill without a server.** The drill is generated from a PRNG seeded with a hash of the date (`"daily:2026-12-06"`), so every phone produces the same questions offline. This keeps the MVP serverless while leaving room for a global leaderboard later, since everyone answers the same set.
- **Accounts are optional by design.** The Supabase client is `null` when no keys are configured, and the UI hides account features. A new user can try the app in seconds, and contributors can run it without any backend. Passwords never touch local storage: Supabase stores them hashed and the app keeps only a session token.
- **One drill everyone can do.** The shared daily drill uses only arithmetic, logic and game theory, so a future software engineer and a future banker compete on equal terms. Specialist questions live in the practice packs.
- **Logic separated from UI.** All rules (streaks, answer checking, question generation) live in `src/lib` as pure functions with no React or Expo imports. That makes them easy to test and portable to a backend later.
- **Generated questions are checked independently.** The generator test parses each prompt and evaluates it separately, so a bug in the generator can't hide behind its own answer. It runs 1,500 generated questions per test run.
- **Streaks use local calendar days.** Dates are stored as `YYYY-MM-DD` keys in the user's time zone, and day gaps are computed in UTC to avoid daylight-saving errors.
- **Elo for adaptive difficulty.** Each answer is a "match" between you and a question rated by difficulty. Questions are picked where you have about a 60% chance, which is hard enough to learn from but not so hard it's discouraging.
- **The database enforces the rules.** The app's Supabase key is public by design, so Row Level Security policies, not app code, guarantee that people can only submit their own score, once a day, for today.
- **Designed to spread.** A shared puzzle with a number (#6), a result you can post without spoilers, and challenges that are fair because both players get identical questions.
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
- [x] Profiles, levels, optional accounts, and a problem-solving and game theory daily drill
- [x] Stats, adaptive difficulty, daily leaderboard, share grid, challenges, streak freezes
- [ ] Full 80-in-8 timed test mode
- [ ] App Store and Google Play release

## Dev log

See [DEVLOG.md](DEVLOG.md) for what I built each week and what I learned, and [CHANGELOG.md](CHANGELOG.md) for every release.

## License

MIT
