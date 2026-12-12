/**
 * Draws a result card (1080 × 1350, the shape Instagram and WhatsApp like) on
 * a <canvas>, entirely in the browser. Images get more taps than text, and the
 * card carries the site's look and address wherever it's posted.
 */
import { drillNumber } from './drill';
import { rankFor, type Mark } from './scoring';
import { formatTime } from './share';

const COLOURS: Record<Mark, string> = {
  fast: '#1f8a4c',
  slow: '#c98a00',
  wrong: '#c8322b',
  skip: '#4a443b',
};

const SERIF = '"Fraunces Variable", Georgia, serif';
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';
const SANS = '"Inter Tight Variable", system-ui, sans-serif';

export async function renderResultCard(opts: {
  dateKey: string;
  score: number;
  marks: Mark[];
  totalMs: number;
  streak: number;
  url: string;
}): Promise<Blob> {
  // Make sure the web fonts are ready, or the canvas falls back to defaults.
  await Promise.all([
    document.fonts.load(`800 100px ${SERIF}`),
    document.fonts.load(`600 40px ${MONO}`),
    document.fonts.load(`500 40px ${SANS}`),
  ]).catch(() => undefined);

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Paper and graph lines.
  ctx.fillStyle = '#f3eee3';
  ctx.fillRect(0, 0, W, H);
  for (let x = 0; x <= W; x += 36) {
    ctx.fillStyle = x % 180 === 0 ? 'rgba(23,20,15,0.09)' : 'rgba(23,20,15,0.05)';
    ctx.fillRect(x, 0, 2, H);
  }
  for (let y = 0; y <= H; y += 36) {
    ctx.fillStyle = y % 180 === 0 ? 'rgba(23,20,15,0.09)' : 'rgba(23,20,15,0.05)';
    ctx.fillRect(0, y, W, 2);
  }

  const ink = '#17140f';
  const signal = '#ff5a1f';
  const pad = 90;

  // Wordmark and issue number.
  ctx.fillStyle = ink;
  // Upright: canvas can't switch off the italic's wonky letterforms.
  ctx.font = `800 72px ${SERIF}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Daily', pad, 170);
  const dailyW = ctx.measureText('Daily ').width;
  ctx.fillStyle = signal;
  ctx.fillText('Drill', pad + dailyW, 170);

  ctx.font = `600 34px ${MONO}`;
  ctx.fillStyle = ink;
  ctx.textAlign = 'right';
  ctx.fillText(`№ ${String(drillNumber(opts.dateKey)).padStart(3, '0')}`, W - pad, 165);
  ctx.textAlign = 'left';

  ctx.fillRect(pad, 210, W - pad * 2, 4);

  // Score.
  ctx.font = `800 320px ${SERIF}`;
  ctx.fillText(String(opts.score), pad - 12, 540);
  ctx.font = `500 40px ${MONO}`;
  ctx.fillStyle = '#7a7062';
  ctx.fillText('/ 1000 points', pad, 610);

  // Rank stamp.
  const rank = rankFor(opts.score).title.toUpperCase();
  ctx.save();
  ctx.translate(pad + 10, 720);
  ctx.rotate(-0.05);
  ctx.font = `800 46px ${MONO}`;
  const rw = ctx.measureText(rank).width + 56;
  ctx.strokeStyle = signal;
  ctx.lineWidth = 6;
  ctx.strokeRect(0, -58, rw, 84);
  ctx.fillStyle = signal;
  ctx.fillText(rank, 28, 0);
  ctx.restore();

  // Tiles.
  const size = 150;
  const gap = (W - pad * 2 - size * 5) / 4;
  opts.marks.forEach((m, i) => {
    const x = pad + i * (size + gap);
    const y = 850;
    ctx.fillStyle = COLOURS[m];
    roundRect(ctx, x, y, size, size, 22);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 44px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1).padStart(2, '0'), x + size / 2, y + size / 2 + 16);
    ctx.textAlign = 'left';
  });

  // Time and streak.
  ctx.fillStyle = ink;
  ctx.font = `600 46px ${MONO}`;
  ctx.fillText(`⏱ ${formatTime(opts.totalMs)}`, pad, 1110);
  if (opts.streak > 1) {
    ctx.textAlign = 'right';
    ctx.fillText(`${opts.streak}-day streak`, W - pad, 1110);
    ctx.textAlign = 'left';
  }

  // Footer band.
  ctx.fillStyle = ink;
  ctx.fillRect(0, H - 150, W, 150);
  ctx.fillStyle = '#f3eee3';
  ctx.font = `500 36px ${SANS}`;
  ctx.fillText('5 problems. Every day. Can you beat me?', pad, H - 82);
  ctx.fillStyle = signal;
  ctx.font = `600 30px ${MONO}`;
  ctx.fillText(opts.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), pad, H - 36);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not draw image'))), 'image/png'),
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
