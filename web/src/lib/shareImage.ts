/**
 * Draws a result card (1080 × 1350, the shape Instagram and WhatsApp like) on
 * a <canvas>, entirely in the browser. Images get more taps than text, and the
 * card carries the site's look and address wherever it's posted.
 */
import { drillNumber } from './drill';
import { rankFor, type Mark } from './scoring';
import { formatTime } from './share';

const COLOURS: Record<Mark, string> = {
  fast: '#1f3dff',
  slow: '#8fa1ff',
  wrong: '#e5484d',
  skip: '#c4c4c4',
};

const SANS = '"Archivo Variable", "Helvetica Neue", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';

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
    document.fonts.load(`900 100px ${SANS}`),
    document.fonts.load(`600 40px ${MONO}`),
    document.fonts.load(`400 40px ${MONO}`),
  ]).catch(() => undefined);

  const W = 1080;
  const H = 1350;
  const pad = 80;
  const ink = '#0a0a0a';
  const blue = '#1f3dff';
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Header: blue square, wordmark, issue number, rule.
  ctx.fillStyle = blue;
  ctx.fillRect(pad, 96, 44, 44);
  ctx.fillStyle = ink;
  ctx.font = `900 44px ${SANS}`;
  ctx.fillText('DAILY DRILL', pad + 66, 136);
  ctx.font = `400 30px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(`No. ${String(drillNumber(opts.dateKey)).padStart(3, '0')}`, W - pad, 132);
  ctx.textAlign = 'left';
  ctx.fillRect(pad, 184, W - pad * 2, 4);

  // Score and rank.
  ctx.font = `400 30px ${MONO}`;
  ctx.fillStyle = '#5c5c5c';
  ctx.fillText('SCORE / 1000', pad, 268);
  ctx.fillStyle = ink;
  ctx.font = `900 330px ${SANS}`;
  ctx.fillText(String(opts.score), pad - 14, 560);

  const rank = rankFor(opts.score).title.toUpperCase();
  ctx.font = `600 38px ${MONO}`;
  const rw = ctx.measureText(rank).width + 48;
  ctx.fillStyle = blue;
  ctx.fillRect(pad, 610, rw, 72);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(rank, pad + 24, 659);

  // Tiles.
  const gap = 16;
  const size = (W - pad * 2 - gap * 4) / 5;
  opts.marks.forEach((m, i) => {
    const x = pad + i * (size + gap);
    const y = 760;
    ctx.fillStyle = COLOURS[m];
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = m === 'fast' || m === 'wrong' ? '#ffffff' : ink;
    ctx.font = `600 40px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1).padStart(2, '0'), x + size / 2, y + size / 2 + 14);
    ctx.textAlign = 'left';
  });

  // Time and streak, between rules.
  ctx.fillStyle = ink;
  ctx.fillRect(pad, 1000, W - pad * 2, 2);
  ctx.font = `600 40px ${MONO}`;
  ctx.fillText(`TIME ${formatTime(opts.totalMs)}`, pad, 1068);
  if (opts.streak > 1) {
    ctx.textAlign = 'right';
    ctx.fillText(`STREAK ${opts.streak}`, W - pad, 1068);
    ctx.textAlign = 'left';
  }
  ctx.fillRect(pad, 1100, W - pad * 2, 2);

  // Footer band.
  ctx.fillStyle = blue;
  ctx.fillRect(0, H - 160, W, 160);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 44px ${SANS}`;
  ctx.fillText('Five problems. Beat my score.', pad, H - 92);
  ctx.font = `400 30px ${MONO}`;
  ctx.fillText(opts.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), pad, H - 44);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not draw image'))), 'image/png'),
  );
}
