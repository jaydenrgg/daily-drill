# Daily Drill: the website

A Wordle-style daily maths game. Everyone gets the same five problems each day:

| Slot | Category               | Par  |
| ---- | ---------------------- | ---- |
| 1    | Arithmetic, warm-up    | 8 s  |
| 2    | Arithmetic, harder     | 15 s |
| 3    | Brain teaser           | 40 s |
| 4    | Problem solving        | 60 s |
| 5    | Interview word problem | 60 s |

Each problem scores up to 200: 100 for a correct answer, plus a speed bonus of up
to 100 (full at par, zero at 4× par). A perfect day is 1,000.

Built with React + TypeScript + Vite. It's a static site: no server, no database,
so hosting is free on GitHub Pages.

## Run it on your computer

Open PowerShell in the repo folder and run:

```powershell
cd web
npm install
npm run dev
```

- `cd web` changes directory into the website's folder. The mobile app lives in
  the repo root; the website has its own `package.json`, so its commands run
  from here.
- `npm install` reads `package.json` and downloads every library the site needs
  into `web/node_modules`. Run it once, and again whenever `package.json`
  changes (for example after you pull someone's PR).
- `npm run dev` runs the `"dev"` script from `package.json`, which starts Vite's
  development server. Open the address it prints (http://localhost:5173). Every
  time you save a file the page updates by itself.

The site borrows code from the app (`../src/lib`), whose settings extend Expo's.
If the build complains about `expo/tsconfig.base`, run `npm install` once in the
repo root too.

Other commands, all run inside `web/`:

| Command             | What it does                                                          | When to use it                 |
| ------------------- | --------------------------------------------------------------------- | ------------------------------ |
| `npm test`          | Runs the Vitest tests in `src/**/*.test.ts` once                      | Before every commit            |
| `npm run typecheck` | Asks TypeScript to check every file for type errors, without building | Before every commit            |
| `npm run build`     | Typechecks, then bundles the site into `web/dist`                     | To check the real build works  |
| `npm run preview`   | Serves `web/dist` locally, like the live site                         | After `build`, to click around |

## How the code is organised

```
web/
  index.html            the single HTML page, plus link-preview tags
  public/               files copied as-is (favicon, og.png preview image)
  src/
    main.tsx            entry point: loads fonts and CSS, mounts <App/>
    App.tsx             header, footer, and which page to show
    router.ts           tiny hash router (#/archive, #/pro, ...)
    styles.css          the whole design system: colours, type, components
    lib/                pure logic, no React; this is where the tests are
      puzzles.ts        36 puzzle templates (teasers, problem solving, word problems)
      drill.ts          picks today's five problems from the date
      scoring.ts        points, speed bonus, grid colours, ranks
      share.ts          share text and challenge links
      shareImage.ts     draws the result card image
      storage.ts        saves results in localStorage; streaks and stats
      pro.ts            prices and the (not yet real) Pro switch
      analytics.ts      optional event counting
    components/         reusable pieces: the drill runner, results, countdown
    pages/              one file per page
```

Shared with the mobile app through the `@shared` alias (see `vite.config.ts`):
`random.ts` (seeded random numbers), `generator.ts` (arithmetic), `answers.ts`
(parsing and checking answers) and `dates.ts`.

### Why is everyone's drill the same without a server?

`drill.ts` turns the date (`2026-12-12`) into a number with a hash function, and
uses it as the seed for a pseudo-random generator. Same seed, same "random"
numbers, same puzzles, on every device. The puzzle templates are rotated so none
repeats until all have been used.

## Maintaining it

**Daily:** nothing. New drills appear at midnight on their own.

**Weekly (15 minutes):**

- Look at analytics once it's set up: visitors, how many finish, how many share.
- Read GitHub issues and any feedback.
- Play the drill yourself. If a puzzle is confusing, fix its wording.

**Adding a puzzle (a good first PR):**

1. Copy a template in `src/lib/puzzles.ts`, change the story and maths, and
   wrap it in `addedOn('YYYY-MM-DD', ...)` with a date after you'll deploy.
   Add it to the end of its list.
2. Add a brute-force check in `src/lib/puzzles.test.ts` that solves it a
   second way, then run `npm test`.
3. The `addedOn` date matters: days before it keep exactly the puzzles they
   had, so nobody's drill changes mid-day and saved results still match the
   archive. Never edit or remove an existing template's maths for the same
   reason; fix wording only.

**Monthly:** update libraries with `npm outdated` (lists what's old) and
`npm update` (updates within the allowed ranges), then run the tests.

**Deploying:** merge to `main`. The `Website` workflow in
`.github/workflows/web.yml` tests, builds and publishes to
https://jaydenrgg.github.io/daily-drill/. One-time setup: on GitHub, open
Settings > Pages and set Source to "GitHub Actions".

## Turning on payments and analytics

- **Waitlist first:** make a free Tally form, then on GitHub go to Settings >
  Secrets and variables > Actions > Variables and add `VITE_WAITLIST_URL`.
  The Pro button links there.
- **Real checkout:** create a Stripe Payment Link and add it as
  `VITE_CHECKOUT_URL`. Unlocking Pro properly then needs a server that confirms
  payment (Stripe webhook or RevenueCat Web Billing into Supabase), because
  anything decided only in the browser can be faked. That's the next big step.
- **Analytics:** add Plausible's script tag to `index.html`; the events in
  `analytics.ts` start flowing automatically.

For local testing, copy `.env.example` to `.env` and fill it in.
