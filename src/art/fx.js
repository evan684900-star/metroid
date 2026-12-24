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
      image.data[i] = 150; image.data[i + 1] = 226; image.data[i + 2] = 216;
      image.data[i + 3] = 78 * (1 - u * u) * stripes * (1 - t) ** 1.2 * Math.min(1, t * 9);
    }
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

export function fog(p) {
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
      image.data[i] = p.fog >> 16; image.data[i + 1] = (p.fog >> 8) & 255; image.data[i + 2] = p.fog & 255;
      image.data[i + 3] = Math.max(0, n) * Math.sin((y / H) * Math.PI) ** 1.6 * 105;
    }
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

export const dot = (size) => paint(size, size, () => 0xffffff);

/** Ligne d'eau animée par défilement. */
export function ripple(p, seed) {
  return paint(96, 3, (x, y) => {
    const n = 0.5 + 0.5 * Math.sin((x / 96) * Math.PI * 2 * 3 + seed) * Math.sin((x / 96) * Math.PI * 2 * 5 + seed * 2);
    if (y === 0) return n > 0.42 ? p.foam : -1;
    return n > 0.62 + y * 0.1 ? 0x4b9c9c : -1;
  });
}
