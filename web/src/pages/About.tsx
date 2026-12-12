import { RANKS } from '../lib/scoring';

export function About() {
  return (
    <div className="wrap narrow">
      <p className="kicker">About</p>
      <h1 className="display">
        How the <em>drill</em> works.
      </h1>
      <p className="lede">
        Daily Drill is a five-minute maths habit for people heading into finance, quant and tech
        interviews, or anyone who likes a puzzle with their coffee.
      </p>

      <h2>The five slots</h2>
      <ol>
        <li>
          <b>Arithmetic, warm-up.</b> Two- and three-digit sums, products and percentages.
        </li>
        <li>
          <b>Arithmetic, harder.</b> Squares, bigger products, fractions to decimals.
        </li>
        <li>
          <b>Brain teaser.</b> A short puzzle where the first answer that pops into your head is
          usually wrong.
        </li>
        <li>
          <b>Problem solving.</b> Rates, probability and counting.
        </li>
        <li>
          <b>Word problem.</b> The business maths asked in banking, consulting and trading
          interviews.
        </li>
      </ol>

      <h2>Scoring</h2>
      <p>
        Each problem is worth up to 200 points: 100 for a correct answer and up to 100 for speed.
        Answer within par for the full speed bonus. It then falls steadily to zero at four times
        par. Wrong or skipped answers score 0. A perfect day is 1,000.
      </p>
      <p>
        Answers can be typed as whole numbers, decimals, fractions (
        <span className="mono">5/36</span>) or percentages (<span className="mono">25%</span>).
        Probabilities are accepted within 0.001.
      </p>
      <h3>Ranks</h3>
      <ul>
        {RANKS.map((r) => (
          <li key={r.title}>
            <b>{r.title}</b> <span className="mono muted">{r.min}+</span>
          </li>
        ))}
      </ul>

      <h2>Same puzzle for everyone</h2>
      <p>
        The day's date is the seed for a random number generator, so everyone gets the same five
        problems without a server. A new drill unlocks at midnight in your time zone.
      </p>

      <h2>Who made this</h2>
      <p>
        Built by Jayden, a student in Singapore heading into computer science, with AI assistance
        (Claude). The code is open source on{' '}
        <a href="https://github.com/jaydenrgg/daily-drill" target="_blank" rel="noreferrer">
          GitHub
        </a>
        , and there's a mobile app version too.
      </p>
    </div>
  );
}
