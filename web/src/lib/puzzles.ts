/**
 * Puzzle templates for the website's three "thinking" slots.
 *
 * Every template is a small function that takes a seeded random number
 * generator and builds one puzzle with fresh numbers. Because the numbers are
 * computed, the answer is always computed too, so it can never be wrong, and
 * the bank never runs out: a template can make thousands of different puzzles.
 *
 * Want to add your own? Copy a template, change the story and the maths, wrap
 * it in addedOn(...) with tomorrow's date or later, add it to the END of its
 * list, and add a brute-force check in puzzles.test.ts.
 */
import { pick, randInt, type Rng } from '@shared/random';

export interface Puzzle {
  prompt: string;
  /** The exact numeric answer. */
  answer: number;
  /** What to show as the answer, if a plain number isn't clear enough. */
  answerText?: string;
  /** How far off an answer may be and still count (for decimals). */
  tolerance?: number;
  /** Shown next to the input box, e.g. "%", "$", "days". */
  unit?: string;
  /** One or two sentences on how to solve it. Shown after answering. */
  explanation: string;
}

export type Template = ((rng: Rng) => Puzzle) & {
  /** First day this template may appear ("YYYY-MM-DD"). Set it on every new template. */
  since?: string;
};

/**
 * Wrap a NEW template with the first day it may appear, e.g.
 *   addedOn('2027-01-05', function myPuzzle(r) { ... })
 * Use a date after you deploy. Days before it keep exactly the puzzles they
 * had, so nobody's drill changes halfway through a day and the archive stays
 * the same.
 */
export function addedOn(date: string, template: (rng: Rng) => Puzzle): Template {
  return Object.assign(template, { since: date });
}

// ---------- small helpers ----------

/** 1234.5 -> "$1,234.50", 1200 -> "$1,200". */
export function money(n: number): string {
  const decimals = Number.isInteger(n) ? 0 : 2;
  const digits = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${n < 0 ? '−' : ''}$${digits}`;
}

/** 1234567 -> "1,234,567". */
export function num(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/** A fraction in lowest terms with its decimal: "5/36 ≈ 0.139". */
function fractionText(top: number, bottom: number): string {
  const g = gcd(top, bottom);
  const t = top / g;
  const b = bottom / g;
  return b === 1 ? `${t}` : `${t}/${b} ≈ ${Number((t / b).toFixed(3))}`;
}

function choose(n: number, k: number): number {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}

// ---------- brain teasers: short, with a trap for fast intuition ----------

export const TEASERS: Template[] = [
  function batAndBall(r) {
    const ball = pick(r, [5, 10, 15, 20, 25]);
    const diff = pick(r, [100, 150, 200]);
    const total = 2 * ball + diff;
    return {
      prompt: `A bat and a ball cost ${money(total / 100)} in total. The bat costs ${money(diff / 100)} more than the ball. How many cents does the ball cost?`,
      answer: ball,
      unit: 'cents',
      explanation: `Ball + (ball + ${money(diff / 100)}) = ${money(total / 100)}, so 2 × ball = ${total - diff}¢ and the ball is ${ball}¢. The gut answer, ${total - diff}¢, is the trap.`,
    };
  },
  function lilyPads(r) {
    const days = randInt(r, 20, 60);
    const triples = r() < 0.4;
    const twoSteps = r() < 0.5;
    const grows = triples ? 'triples' : 'doubles';
    const part = triples
      ? twoSteps
        ? 'one ninth'
        : 'one third'
      : twoSteps
        ? 'one quarter'
        : 'half';
    const answer = days - (twoSteps ? 2 : 1);
    return {
      prompt: `A patch of lily pads ${grows} in size every day. It covers the whole lake on day ${days}. On which day did it cover ${part} of the lake?`,
      answer,
      unit: 'day',
      explanation: `Work backwards: one day earlier it was a ${triples ? 'third' : 'half'} the size. ${twoSteps ? 'Two days' : 'One day'} before day ${days} is day ${answer}.`,
    };
  },
  function snailInWell(r) {
    const up = randInt(r, 3, 6);
    const down = randInt(r, 1, up - 1);
    const depth = randInt(r, up + 5, 30);
    const answer = Math.ceil((depth - up) / (up - down)) + 1;
    return {
      prompt: `A snail is at the bottom of a ${depth} m well. Each day it climbs ${up} m, and each night it slides back ${down} m. On which day does it reach the top?`,
      answer,
      unit: 'day',
      explanation: `It gains ${up - down} m per full day, but on the last day it climbs out before sliding. It needs to get within ${up} m of the top (${depth - up} m), which takes ${answer - 1} days, then climbs out on day ${answer}.`,
    };
  },
  function machines(r) {
    const a = randInt(r, 3, 8);
    const b = a * randInt(r, 2, 5);
    const j = randInt(r, 2, 4);
    const c = b * j;
    return {
      prompt: `If ${a} machines make ${a} widgets in ${a} minutes, how many minutes do ${b} machines take to make ${c} widgets?`,
      answer: j * a,
      unit: 'min',
      explanation: `One machine makes one widget every ${a} minutes. ${b} machines make ${b} widgets every ${a} minutes, so ${c} widgets take ${j} rounds × ${a} min = ${j * a} min.`,
    };
  },
  function handshakes(r) {
    const n = randInt(r, 8, 30);
    return {
      prompt: `${n} people meet, and every person shakes hands with every other person exactly once. How many handshakes are there?`,
      answer: (n * (n - 1)) / 2,
      explanation: `Each of the ${n} people shakes ${n - 1} hands, but that counts every handshake twice: ${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2}.`,
    };
  },
  function squaresOnBoard(r) {
    const n = randInt(r, 3, 8);
    const answer = (n * (n + 1) * (2 * n + 1)) / 6;
    return {
      prompt: `How many squares of any size are there on a ${n} × ${n} grid?`,
      answer,
      explanation: `Count by size: ${n}² of size 1, ${n - 1}² of size 2, and so on down to 1² of size ${n}. 1² + 2² + … + ${n}² = ${answer}.`,
    };
  },
  function clockAngle(r) {
    const h = randInt(r, 1, 11);
    const m = randInt(r, 1, 29) * 2;
    const raw = Math.abs(30 * h - 5.5 * m);
    const answer = Math.min(raw, 360 - raw);
    return {
      prompt: `What is the smaller angle, in degrees, between the hour and minute hands of a clock at ${h}:${String(m).padStart(2, '0')}?`,
      answer,
      unit: '°',
      explanation: `The minute hand is at ${m} × 6 = ${6 * m}°. The hour hand is at ${h} × 30 + ${m} × 0.5 = ${30 * h + 0.5 * m}°. The gap is ${raw}°${raw > 180 ? `, and the smaller side is 360 − ${raw} = ${answer}°` : ''}.`,
    };
  },
  function socks(r) {
    const colours = pick(r, [
      ['red', 'blue'],
      ['red', 'blue', 'green'],
      ['black', 'white', 'grey', 'navy'],
    ]);
    const counts = colours.map(() => randInt(r, 4, 12));
    const list = colours.map((c, i) => `${counts[i]} ${c}`).join(', ');
    const specific = r() < 0.5;
    const target = colours[0]!;
    const others = counts.slice(1).reduce((s, x) => s + x, 0);
    return specific
      ? {
          prompt: `A drawer holds ${list} socks, all mixed up. In the dark, how many socks must you take out to be sure of getting two ${target} ones?`,
          answer: others + 2,
          explanation: `Worst case you first pull every non-${target} sock (${others}), then 2 ${target} ones: ${others + 2}.`,
        }
      : {
          prompt: `A drawer holds ${list} socks, all mixed up. In the dark, how many socks must you take out to be sure of a matching pair?`,
          answer: colours.length + 1,
          explanation: `With ${colours.length} colours you could pull one of each and still have no pair. The next sock must match: ${colours.length + 1}. The counts don't matter.`,
        };
  },
  function sequence(r) {
    const kind = randInt(r, 0, 3);
    const terms: number[] = [];
    let rule = '';
    if (kind === 0) {
      const s = randInt(r, 1, 6);
      const c = randInt(r, -3, 5);
      for (let i = 0; i < 6; i++) terms.push((s + i) ** 2 + c);
      const shift = c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${-c}`;
      rule = `The terms are ${s}²${shift}, ${s + 1}²${shift}, …, so next is ${s + 5}²${shift}.`;
    } else if (kind === 1) {
      let t = randInt(r, 1, 9);
      let d = randInt(r, 1, 5);
      const e = randInt(r, 1, 4);
      for (let i = 0; i < 6; i++) {
        terms.push(t);
        t += d;
        d += e;
      }
      rule = `The gaps grow by ${e} each time.`;
    } else if (kind === 2) {
      let t = randInt(r, 1, 5);
      const c = randInt(r, 1, 4);
      for (let i = 0; i < 6; i++) {
        terms.push(t);
        t = 2 * t + c;
      }
      rule = `Each term is double the last, plus ${c}.`;
    } else {
      let a = randInt(r, 1, 5);
      let b = randInt(r, a, 8);
      for (let i = 0; i < 6; i++) {
        terms.push(a);
        [a, b] = [b, a + b];
      }
      rule = 'Each term is the sum of the two before it.';
    }
    return {
      prompt: `What comes next? ${terms.slice(0, 5).join(', ')}, ?`,
      answer: terms[5]!,
      explanation: rule,
    };
  },
  function fatherSon(r) {
    const son = randInt(r, 4, 14);
    const father = 2 * son + randInt(r, 3, 18);
    const x = father - 2 * son;
    return {
      prompt: `A father is ${father} and his son is ${son}. In how many years will the father be exactly twice as old as his son?`,
      answer: x,
      unit: 'years',
      explanation: `${father} + x = 2 × (${son} + x), so x = ${father} − ${2 * son} = ${x}.`,
    };
  },
  function pageDigits(r) {
    const n = randInt(r, 120, 999);
    const answer = 9 + 180 + 3 * (n - 99);
    return {
      prompt: `A book's pages are numbered from 1 to ${n}. How many digits are printed in total?`,
      answer,
      explanation: `Pages 1–9 use 9 digits, 10–99 use 90 × 2 = 180, and 100–${n} use ${n - 99} × 3 = ${3 * (n - 99)}. Total ${answer}.`,
    };
  },
  function trailingZeros(r) {
    const n = randInt(r, 25, 200);
    let answer = 0;
    for (let p = 5; p <= n; p *= 5) answer += Math.floor(n / p);
    return {
      prompt: `How many zeros are at the end of ${n}! (${n} factorial)?`,
      answer,
      explanation: `Each zero needs a 5 (2s are plentiful). Count multiples of 5, 25 and 125 up to ${n}: ${answer}.`,
    };
  },
  function nuggets(r) {
    const [a, b] = pick(r, [
      [3, 5],
      [4, 7],
      [5, 7],
      [3, 8],
      [5, 8],
      [4, 9],
      [7, 9],
      [5, 9],
    ] as const);
    const answer = a * b - a - b;
    return {
      prompt: `A shop only sells nuggets in boxes of ${a} and boxes of ${b}. What is the largest number of nuggets you cannot buy exactly?`,
      answer,
      explanation: `For two box sizes with no common factor, the largest impossible amount is ${a} × ${b} − ${a} − ${b} = ${answer}. Every number above it can be made.`,
    };
  },
  function lockers(r) {
    const n = randInt(r, 50, 1000);
    const answer = Math.floor(Math.sqrt(n));
    return {
      prompt: `${n} lockers start closed. Person 1 toggles every locker, person 2 toggles every 2nd, person 3 every 3rd, and so on up to person ${n}. How many lockers end up open?`,
      answer,
      explanation: `A locker is toggled once per divisor. Only perfect squares have an odd number of divisors, so the open lockers are 1, 4, 9, …: there are ⌊√${n}⌋ = ${answer}.`,
    };
  },
];

// ---------- problem solving: rates, probability, counting ----------

export const SOLVING: Template[] = [
  function workTogether(r) {
    const [a, b, t] = pick(r, [
      [3, 6, 2],
      [4, 12, 3],
      [6, 12, 4],
      [10, 15, 6],
      [12, 24, 8],
      [20, 30, 12],
      [6, 3, 2],
      [12, 4, 3],
      [5, 20, 4],
    ] as const);
    return {
      prompt: `Ana can paint a fence in ${a} hours. Ben can paint it in ${b} hours. Working together, how many hours does it take them?`,
      answer: t,
      unit: 'hours',
      explanation: `Add their rates: 1/${a} + 1/${b} = 1/${t} of the fence per hour, so together it takes ${t} hours.`,
    };
  },
  function trainsMeet(r) {
    const v1 = randInt(r, 4, 9) * 10;
    const v2 = randInt(r, 4, 9) * 10;
    const minutes = pick(r, [30, 60, 90, 120]);
    const d = ((v1 + v2) * minutes) / 60;
    return {
      prompt: `Two trains start ${d} km apart and head towards each other, one at ${v1} km/h and the other at ${v2} km/h. How many minutes until they meet?`,
      answer: minutes,
      unit: 'min',
      explanation: `They close the gap at ${v1} + ${v2} = ${v1 + v2} km/h. ${d} ÷ ${v1 + v2} = ${minutes / 60} h = ${minutes} min.`,
    };
  },
  function roundTripSpeed(r) {
    const [a, b] = pick(r, [
      [30, 60],
      [40, 60],
      [20, 30],
      [60, 90],
      [45, 90],
      [30, 70],
      [60, 120],
    ] as const);
    const answer = (2 * a * b) / (a + b);
    return {
      prompt: `You drive to a town at ${a} km/h and come back the same way at ${b} km/h. What is your average speed for the whole trip, in km/h?`,
      answer,
      unit: 'km/h',
      explanation: `Not ${(a + b) / 2}: you spend longer at the slow speed. Average speed = 2 × ${a} × ${b} ÷ (${a} + ${b}) = ${answer}.`,
    };
  },
  function diceSum(r) {
    const s = randInt(r, 3, 11);
    const ways = 6 - Math.abs(s - 7);
    return {
      prompt: `You roll two fair dice. What is the probability that they add up to ${s}? (A fraction or a decimal is fine.)`,
      answer: ways / 36,
      answerText: fractionText(ways, 36),
      tolerance: 0.001,
      explanation: `There are 36 equally likely outcomes, and ${ways} of them add up to ${s}: ${fractionText(ways, 36)}.`,
    };
  },
  function urnBothRed(r) {
    const red = randInt(r, 3, 7);
    const blue = randInt(r, 2, 7);
    const n = red + blue;
    const top = red * (red - 1);
    const bottom = n * (n - 1);
    return {
      prompt: `A bag has ${red} red and ${blue} blue balls. You draw two without putting the first back. What is the probability both are red?`,
      answer: top / bottom,
      answerText: fractionText(top, bottom),
      tolerance: 0.001,
      explanation: `${red}/${n} for the first, then ${red - 1}/${n - 1} for the second: ${red}/${n} × ${red - 1}/${n - 1} = ${fractionText(top, bottom)}.`,
    };
  },
  function expectedValue(r) {
    return pick(r, [
      {
        prompt: 'On average, how many times do you have to roll a fair die to get your first 6?',
        answer: 6,
        unit: 'rolls',
        explanation:
          'Each roll succeeds with chance 1/6, and the expected wait for a 1-in-p event is 1/p = 6 rolls.',
      },
      {
        prompt:
          'You roll a fair die and are paid its face value in dollars. After seeing the roll, you may roll once more, but then you must keep the second roll. With the best strategy, what is the game worth?',
        answer: 4.25,
        unit: '$',
        explanation:
          'Re-roll on 1, 2 or 3, since a fresh roll is worth 3.5. Value = ½ × 5 (average of 4, 5, 6) + ½ × 3.5 = 4.25.',
      },
      {
        prompt: 'On average, how many fair coin flips does it take to get two heads in a row?',
        answer: 6,
        unit: 'flips',
        explanation:
          'Let E be the wait from scratch. E = ½(1 + E) + ¼(2 + E) + ¼ × 2, which solves to E = 6.',
      },
      {
        prompt: 'You roll two fair dice and keep the higher number. What is its expected value?',
        answer: 161 / 36,
        answerText: '161/36 ≈ 4.47',
        tolerance: 0.01,
        explanation: 'P(max = k) = (2k − 1)/36. Sum k(2k − 1)/36 for k = 1 to 6 = 161/36 ≈ 4.47.',
      },
    ]);
  },
  function committee(r) {
    const n = randInt(r, 6, 12);
    const k = randInt(r, 2, 4);
    const answer = choose(n, k);
    return {
      prompt: `In how many ways can you pick a committee of ${k} people from a group of ${n}?`,
      answer,
      explanation: `Order doesn't matter, so it is ${n} choose ${k} = ${answer}.`,
    };
  },
  function upThenDown(r) {
    const x = pick(r, [10, 20, 25, 30, 40, 50]);
    const answer = (x * x) / 100;
    return {
      prompt: `A price goes up by ${x}%, then the new price goes down by ${x}%. By what percentage is the final price lower than the original?`,
      answer,
      unit: '%',
      explanation: `1.${String(x).padStart(2, '0')} × 0.${String(100 - x).padStart(2, '0')} = ${1 - answer / 100}, so it ends ${answer}% lower, not back where it started.`,
    };
  },
  function dilute(r) {
    const options: [number, number, number][] = [];
    for (const l of [10, 20, 30, 40])
      for (const a of [20, 30, 40, 50, 60])
        for (const b of [10, 15, 20, 25, 30])
          if (b < a && (l * a) % b === 0) options.push([l, a, b]);
    const [l, a, b] = pick(r, options);
    const answer = (l * a) / b - l;
    return {
      prompt: `You have ${l} litres of juice that is ${a}% fruit. How many litres of water must you add to make it ${b}% fruit?`,
      answer,
      unit: 'litres',
      explanation: `The fruit stays at ${(l * a) / 100} L. For that to be ${b}%, the total must be ${(l * a) / b} L, so add ${answer} L of water.`,
    };
  },
  function divisibleByEither(r) {
    const [a, b] = pick(r, [
      [2, 3],
      [3, 5],
      [4, 6],
      [2, 5],
      [3, 7],
      [4, 10],
      [6, 9],
    ] as const);
    const n = randInt(r, 100, 300);
    const lcm = (a * b) / gcd(a, b);
    const answer = Math.floor(n / a) + Math.floor(n / b) - Math.floor(n / lcm);
    return {
      prompt: `How many whole numbers from 1 to ${n} are divisible by ${a} or by ${b} (or both)?`,
      answer,
      explanation: `${Math.floor(n / a)} multiples of ${a} plus ${Math.floor(n / b)} of ${b}, minus the ${Math.floor(n / lcm)} multiples of ${lcm} counted twice: ${answer}.`,
    };
  },
];

// ---------- interview word problems: business maths in plain English ----------

export const WORD: Template[] = [
  function breakEven(r) {
    const cost = randInt(r, 2, 20);
    const marginPerUnit = randInt(r, 5, 40);
    const units = randInt(r, 2, 50) * 100;
    const fixed = marginPerUnit * units;
    return {
      prompt: `A start-up sells phone cases for ${money(cost + marginPerUnit)} each. Each case costs ${money(cost)} to make, and rent and salaries cost ${money(fixed)} a month. How many cases must it sell each month to break even?`,
      answer: units,
      unit: 'cases',
      explanation: `Each case leaves ${money(marginPerUnit)} towards fixed costs. ${money(fixed)} ÷ ${money(marginPerUnit)} = ${num(units)} cases.`,
    };
  },
  function coffeeRevenue(r) {
    const cups = randInt(r, 15, 40) * 10;
    const price = pick(r, [3.5, 4, 4.5, 5, 6]);
    const days = 300;
    const answer = cups * price * days;
    return {
      prompt: `A café sells ${cups} coffees a day at ${money(price)} each. It opens 6 days a week for 50 weeks a year. What is its yearly coffee revenue, in dollars?`,
      answer,
      unit: '$',
      explanation: `6 × 50 = 300 days. ${cups} × ${money(price)} = ${money(cups * price)} a day, × 300 = ${money(answer)}.`,
    };
  },
  function profitMargin(r) {
    const revenue = randInt(r, 10, 45) * 20;
    const margin = randInt(r, 2, 8) * 5;
    const costs = revenue - (revenue * margin) / 100;
    return {
      prompt: `A company had revenue of $${revenue} million and total costs of $${costs} million. What was its profit margin?`,
      answer: margin,
      unit: '%',
      explanation: `Profit is ${revenue} − ${costs} = $${revenue - costs}m. Margin = profit ÷ revenue = ${revenue - costs} ÷ ${revenue} = ${margin}%.`,
    };
  },
  function compound(r) {
    const p = randInt(r, 1, 9) * 1000;
    const rate = pick(r, [5, 10, 20]);
    const years = 2;
    const answer = Math.round(p * (1 + rate / 100) ** years * 100) / 100;
    return {
      prompt: `You invest ${money(p)} at ${rate}% a year, compounded once a year. How much do you have after ${years} years?`,
      answer,
      unit: '$',
      tolerance: 0.01,
      explanation: `${money(p)} × ${1 + rate / 100} × ${1 + rate / 100} = ${money(answer)}. The extra over simple interest is interest on interest.`,
    };
  },
  function stackedDiscount(r) {
    const d1 = randInt(r, 1, 4) * 10;
    const d2 = randInt(r, 2, 6) * 5;
    const answer = 100 - ((100 - d1) * (100 - d2)) / 100;
    return {
      prompt: `A jacket is ${d1}% off, and at the till you get a further ${d2}% off the sale price. What is the total discount on the original price?`,
      answer,
      unit: '%',
      explanation: `You pay ${(100 - d1) / 100} × ${(100 - d2) / 100} = ${(100 - answer) / 100} of the price, so the total discount is ${answer}%, less than ${d1 + d2}%.`,
    };
  },
  function ruleOf72(r) {
    const rate = pick(r, [3, 4, 6, 8, 9, 12]);
    return {
      prompt: `Using the rule of 72, roughly how many years does money take to double at ${rate}% a year?`,
      answer: 72 / rate,
      unit: 'years',
      explanation: `Divide 72 by the rate: 72 ÷ ${rate} = ${72 / rate} years. It's a quick, close estimate for compound growth.`,
    };
  },
  function coinGame(r) {
    const win = randInt(r, 3, 15);
    const lose = randInt(r, 1, 12);
    const answer = 50 * (win - lose);
    return {
      prompt: `In a game, a fair coin is flipped. Heads, you win ${money(win)}. Tails, you lose ${money(lose)}. What is your expected profit after 100 flips, in dollars?`,
      answer,
      unit: '$',
      explanation: `Each flip is worth ½ × ${win} − ½ × ${lose} = ${money((win - lose) / 2)}. Over 100 flips that is ${money(answer)}${answer < 0 ? ', so you should not play' : ''}.`,
    };
  },
  function paybackPeriod(r) {
    const perMonth = randInt(r, 5, 40);
    const months = randInt(r, 3, 18);
    const cac = perMonth * months;
    return {
      prompt: `An app spends ${money(cac)} on ads to win each new customer. Each customer then brings in ${money(perMonth)} of profit a month. How many months until a customer pays back what it cost to win them?`,
      answer: months,
      unit: 'months',
      explanation: `${money(cac)} ÷ ${money(perMonth)} per month = ${months} months. Investors call this the CAC payback period.`,
    };
  },
  function portfolio(r) {
    const w = randInt(r, 1, 9) * 10;
    const stocks = randInt(r, -10, 20);
    const bonds = randInt(r, 1, 6);
    const answer = (w * stocks + (100 - w) * bonds) / 100;
    return {
      prompt: `A portfolio is ${w}% stocks and ${100 - w}% bonds. This year stocks returned ${stocks}% and bonds returned ${bonds}%. What did the whole portfolio return?`,
      answer,
      unit: '%',
      explanation: `Weight each return: ${w / 100} × ${stocks} + ${(100 - w) / 100} × ${bonds} = ${answer}%.`,
    };
  },
  function webFunnel(r) {
    const visitors = randInt(r, 2, 20) * 1000;
    const conv = pick(r, [1, 2, 2.5, 4, 5]);
    const basket = randInt(r, 4, 24) * 5;
    const answer = (visitors * conv * basket) / 100;
    return {
      prompt: `An online shop gets ${num(visitors)} visitors a day. ${conv}% of them buy, and the average order is ${money(basket)}. What is its daily revenue, in dollars?`,
      answer,
      unit: '$',
      explanation: `${num(visitors)} × ${conv}% = ${num((visitors * conv) / 100)} orders, × ${money(basket)} = ${money(answer)}.`,
    };
  },
  function airline(r) {
    const flights = randInt(r, 4, 12);
    const seats = randInt(r, 6, 10) * 20;
    const full = randInt(r, 14, 19) * 5;
    const ticket = randInt(r, 8, 30) * 10;
    const passengers = (flights * seats * full) / 100;
    const answer = passengers * ticket;
    return {
      prompt: `An airline runs ${flights} flights a day on one route. Each plane has ${seats} seats and flies ${full}% full, and the average ticket is ${money(ticket)}. What is the route's daily ticket revenue, in dollars?`,
      answer,
      unit: '$',
      explanation: `${seats} × ${full}% = ${(seats * full) / 100} passengers a flight, × ${flights} flights = ${num(passengers)}, × ${money(ticket)} = ${money(answer)}.`,
    };
  },
  function tradeProfit(r) {
    const shares = randInt(r, 2, 20) * 50;
    const buy = randInt(r, 10, 80);
    const sell = buy + randInt(r, -5, 12);
    const fee = pick(r, [5, 10, 15, 20]);
    const answer = shares * (sell - buy) - 2 * fee;
    return {
      prompt: `You buy ${shares} shares at ${money(buy)} and later sell them all at ${money(sell)}. Your broker charges ${money(fee)} per trade. What is your profit, in dollars? (Use a minus sign for a loss.)`,
      answer,
      unit: '$',
      explanation: `${shares} × (${sell} − ${buy}) = ${money(shares * (sell - buy))}, minus two fees of ${money(fee)} = ${money(answer)}.`,
    };
  },
];
