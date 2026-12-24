// Boîte à outils du pixel art procédural.

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Hasard reproductible : mêmes entrées, même valeur entre 0 et 1. */
export function hash(x, y = 0, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function rng(seed) {
  let i = 0;
  return () => hash(++i, seed * 31 + 7, seed);
}

/** Bruit doux à une dimension, entre 0 et 1. */
export function wave(x, scale, seed) {
  const p = x / scale;
  const i = Math.floor(p);
  const f = p - i;
  const s = f * f * (3 - 2 * f);
  return hash(i, 0, seed) * (1 - s) + hash(i + 1, 0, seed) * s;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Seuil de tramage 4×4, entre 0 et 1. */
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Choisit une couleur d'une palette ordonnée (sombre → clair) avec tramage. */
export function shade(ramp, value, x, y) {
  const t = Math.max(0, Math.min(0.9999, value)) * (ramp.length - 1);
  const i = Math.floor(t);
  return t - i > bayer(x, y) ? ramp[i + 1] : ramp[i];
}

/** Peint pixel par pixel. `fn(x, y)` renvoie 0xRRGGBB, ou -1 pour du vide. */
export function paint(w, h, fn) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  const image = ctx.createImageData(w, h);
  const out = new Uint32Array(image.data.buffer);
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const color = fn(x, y);
      if (color >= 0) out[i] = toABGR(color);
    }
  }
  ctx.putImageData(image, 0, 0);
  return c;
}

export const toABGR = (rgb, alpha = 255) =>
  ((alpha << 24) | ((rgb & 0xff) << 16) | (rgb & 0xff00) | ((rgb >> 16) & 0xff)) >>> 0;

export const css = (rgb, alpha = 1) => `rgba(${rgb >> 16},${(rgb >> 8) & 255},${rgb & 255},${alpha})`;
