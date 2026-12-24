// Lumières et particules.
import { canvas, css, paint, wave } from './pixels.js';

export function radial(size, color, stops) {
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, alpha] of stops) g.addColorStop(at, css(color, alpha));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

/** Rayon de lumière oblique, plus large et plus faible vers le bas. */
export function beam() {
  const W = 180, H = 280;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const image = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const t = y / H;
    for (let x = 0; x < W; x++) {
      const u = (x - (120 - t * 55)) / (16 + t * 44);
      if (Math.abs(u) > 1) continue;
      const stripes = 0.55 + 0.45 * wave(u * 40 + 80, 7, 6);
      const i = (y * W + x) * 4;
      image.data[i] = 176; image.data[i + 1] = 220; image.data[i + 2] = 205;
      image.data[i + 3] = 78 * (1 - u * u) * stripes * (1 - t) ** 1.2 * Math.min(1, t * 9);
    }
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

export function fog(color) {
  const W = 512, H = 96;
  const c = canvas(W, H);
  const ctx = c.getContext('2d');
  const image = ctx.createImageData(W, H);
  // Somme de sinus périodiques : la nappe boucle sans couture.
  const k = (Math.PI * 2) / W;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = 0.5 + 0.2 * Math.sin(x * k * 3 + y * 0.05) + 0.17 * Math.sin(x * k * 5 - y * 0.08 + 2) + 0.13 * Math.sin(x * k * 11 + y * 0.11);
      const i = (y * W + x) * 4;
      image.data[i] = color >> 16; image.data[i + 1] = (color >> 8) & 255; image.data[i + 2] = color & 255;
      image.data[i + 3] = Math.max(0, n) * Math.sin((y / H) * Math.PI) ** 1.6 * 105;
    }
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

export const dot = (size) => paint(size, size, () => 0xffffff);

/** Flamme : un bruit qui monte et se déchire, cerné de quatre tons chauds. */
const HEAT = [0xb5402a, 0xef7d31, 0xffc45a, 0xfff4c8];
export const FLAME = { width: 16, height: 26, frames: 12 };
export function flameSheet() {
  const { width: w, height: h, frames } = FLAME;
  const sheet = canvas(w * frames, h), ctx = sheet.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const a = (f / frames) * Math.PI * 2;
    ctx.drawImage(paint(w, h, (x, y) => {
      const t = (h - 1 - y) / h;                       // 0 en bas, 1 à la pointe
      const lick = Math.sin(t * 7 - a) * 1.7 * t + Math.sin(t * 13 - a * 2 + 1) * 0.9 * t;
      const half = 5.2 * Math.sin(Math.min(1, t * 2.4 + 0.22) * Math.PI * 0.5) * (1 - t) ** 0.75 * (1 + 0.12 * Math.sin(a * 2 + t * 9));
      const u = Math.abs(x - 7.5 - lick) / Math.max(0.35, half);
      const spark = t > 0.72 && Math.abs(x - 7.5 - lick * 1.6) < 0.8 && Math.sin(t * 30 - a * 3) > 0.55;
      if (u > 1 && !spark) return -1;
      const heat = (1 - u) * 1.25 + (1 - t) * 0.75 - 0.15;
      return HEAT[heat > 1.25 ? 3 : heat > 0.8 ? 2 : heat > 0.35 ? 1 : 0];
    }), f * w, 0);
  }
  return sheet;
}

const SEA = [0x0b1c38, 0x123150, 0x1d4e6b, 0x3b8191, 0x8fd0c3, 0xe6f6d8];
/** Eau : aplats horizontaux qui bouclent en largeur. `glint` : seulement les reflets clairs. */
export function water(glint) {
  const W = 192, H = 48, k = (Math.PI * 2) / W;
  return paint(W, H, (x, y) => {
    const s = 1 + y / 16;
    const n = Math.sin(x * k * 4 + y * 1.1) * 0.35 + Math.sin(x * k * 9 - y * 0.7 + 2) * 0.3 + Math.sin(x * k * 15 + y * 2.3 + 4) * 0.25;
    if (glint) return n > 0.42 + s * 0.09 && y % 3 === 0 ? SEA[y < 5 ? 5 : y < 16 ? 4 : 3] : -1;
    return SEA[y < 1 ? 4 : y < 2 ? 3 : n > 0.3 && y % 2 === 0 ? 2 : n < -0.35 ? 0 : 1];
  });
}

// Petites bêtes dessinées à la main, une lettre par pixel.
const INK = { a: 0xe9e2cf, b: 0xb7b0b4, c: 0x6f7088, d: 0x2c2d45, e: 0xedb84c, f: 0xfff4c8, g: 0xc9a06a };
const BIRD = [
  ['.........', '......ab.', '.....aada', '....bbbae', '..bbccb..', 'dcccccb..', '.ddccc...', '....e.e..'],
  ['.........', '.........', '......ab.', '...bbbada', '..bbccbae', 'dccccccb.', '.ddccc...', '....e.e..'],
  ['..b...b..', '..bb.bb..', '...bbba..', 'dcccbbaad', '..ccccbbe', '....cc...', '.........', '.........'],
  ['.........', '.........', '.......ab', 'dccbbbbad', '..ccccbbe', '..bb.bb..', '.bb...bb.', '.b.....b.'],
];
const MOTH = [['f.f', 'fgf', '.g.'], ['...', 'fgf', 'fgf']];
const drawn = (rows) => paint(rows[0].length, rows.length, (x, y) => INK[rows[y][x]] ?? -1);
function strip(list) {
  const w = list[0][0].length, h = list[0].length, c = canvas(w * list.length, h);
  list.forEach((rows, i) => c.getContext('2d').drawImage(drawn(rows), i * w, 0));
  return c;
}
export const birdSheet = () => strip(BIRD);
export const mothSheet = () => strip(MOTH);

/** Planche d'Eon changée en souvenir : braise et or, qui s'efface vers les pieds. */
export function ghostSheet(source, height) {
  const c = canvas(source.width, source.height), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, c.width, c.height), d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = Math.min(1, (d[i] * 0.4 + d[i + 1] * 0.45 + d[i + 2] * 0.25) / 190), y = Math.floor(i / 4 / c.width) % height;
    d[i] = 90 + 165 * l; d[i + 1] = 26 + 190 * l; d[i + 2] = 10 + 120 * l * l;
    d[i + 3] = 255 * (0.25 + 0.75 * l) * Math.max(0, Math.min(1, (height - 4 - y) / 26));
  }
  ctx.putImageData(image, 0, 0);
  return c;
}
