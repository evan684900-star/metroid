// Tracés des lames : des croissants peints au pixel près, une couleur par arme.
import { canvas, hash } from './pixels.js';

const FRAMES = 5;
const DEG = Math.PI / 180;
// Angles comptés depuis l'avant d'Eon, positifs vers le haut ; `flat` écrase le cercle.
const ARCS = {
  taille: { from: 118, to: -58, thick: 0.34 },
  remonte: { from: -62, to: 112, thick: 0.32 },
  dome: { from: 12, to: 172, thick: 0.34 },
  ronde: { from: 200, to: -160, thick: 0.4, flat: 0.42 },
  plongeon: { from: 215, to: 325, thick: 0.36 },
};
export const SLASHES = [...Object.keys(ARCS), 'estoc'];
export const SLASH_FRAMES = FRAMES;

const HEAD = [0.62, 1, 1, 1, 1], TAIL = [0, 0.12, 0.38, 0.62, 0.82];

function arcTone(shape, size, f, x, y) {
  const { from, to, thick, flat = 1 } = ARCS[shape];
  const yy = y / flat, r = Math.hypot(x, yy) / size;
  if (r > 1 || r < 0.3) return -1;
  let a = Math.atan2(-yy, x) / DEG;
  const lo = Math.min(from, to), hi = Math.max(from, to);
  while (a < lo) a += 360;
  while (a > hi && a - 360 >= lo) a -= 360;
  if (a > hi) return -1;
  const u = (a - from) / (to - from);
  if (u > HEAD[f] || u < TAIL[f]) return -1;
  const v = (u - TAIL[f]) / (HEAD[f] - TAIL[f]);            // 0 à la traîne, 1 à la pointe
  const wide = thick * Math.sin(Math.min(1, v * 1.12) ** 0.8 * Math.PI * 0.62) * (f < 2 ? 1 : 1 - (f - 1) * 0.2);
  const d = (1 - r) / Math.max(0.012, wide);
  if (d > 1) return -1;
  // Le bord intérieur s'effiloche, puis tout le tracé se troue.
  if (d > 0.55 && hash(Math.round(r * size / 2), Math.round(a / 7), 3) < (d - 0.4) * 1.1 + f * 0.09) return -1;
  if (f > 2 && hash(x >> 1, y >> 1, f) < (f - 2) * 0.3) return -1;
  const tone = d * 2.6 + (1 - v) * 1.3 + f * 0.42;
  return Math.min(3, Math.floor(tone));
}

function thrustTone(size, f, x, y) {
  const head = [0.7, 1, 1, 1, 1][f], tail = [0, 0.06, 0.3, 0.55, 0.78][f], u = x / size;
  if (u < tail || u > head) return -1;
  const v = (u - tail) / (head - tail), wide = size * 0.1 * Math.sin(Math.PI * Math.min(1, v ** 0.7)) * (1 - f * 0.13);
  const streak = Math.abs(Math.abs(y) - size * 0.13) < 0.7 && v > 0.15 && v < 0.75 - f * 0.1 && hash(x >> 3, Math.sign(y), 5) > 0.4;
  const d = Math.abs(y) / Math.max(0.6, wide);
  if (d > 1) return streak ? 3 : -1;
  if (f > 2 && hash(x >> 1, y, f) < (f - 2) * 0.3) return -1;
  return Math.min(3, Math.floor(d * 2.2 + (1 - v) * 1.1 + f * 0.4));
}

/** Planche de cinq images, centrée sur la main d'Eon. */
export function slashSheet(shape, size, colors) {
  const W = size * 2 + 4, H = W, sheet = canvas(W * FRAMES, H), ctx = sheet.getContext('2d');
  const image = ctx.createImageData(W * FRAMES, H), half = W / 2;
  for (let f = 0; f < FRAMES; f++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - half, dy = y - half;
    const tone = shape === 'estoc' ? thrustTone(size, f, dx, dy) : arcTone(shape, size, f, dx, dy);
    if (tone < 0) continue;
    const c = colors[tone], i = (y * W * FRAMES + f * W + x) * 4;
    image.data[i] = c >> 16; image.data[i + 1] = (c >> 8) & 255; image.data[i + 2] = c & 255;
    image.data[i + 3] = [255, 235, 190, 130][tone];
  }
  ctx.putImageData(image, 0, 0);
  return sheet;
}
