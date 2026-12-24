// Peint le terrain d'une salle entière, sans tuile répétée : chaque brique,
// fissure et touffe de mousse dépend de sa position dans le monde.
import { TILE } from '../config/constants.js';
import { canvas, hash, wave, shade, toABGR, bayer } from './pixels.js';

export const CHUNK = 512;
const FAR = 60;

/** `grid` : { width, height, solid(x, y) } en tuiles. */
export function paintTerrain(grid, palette) {
  const W = grid.width * TILE;
  const H = grid.height * TILE;
  const solid = new Uint8Array(W * H);
  for (let ty = 0; ty < grid.height; ty++) {
    for (let tx = 0; tx < grid.width; tx++) {
      if (!grid.solid(tx, ty)) continue;
      for (let y = 0; y < TILE; y++) solid.fill(1, (ty * TILE + y) * W + tx * TILE, (ty * TILE + y) * W + tx * TILE + TILE);
    }
  }
  const toAir = distance(solid, W, H, 0);
  const toStone = distance(solid, W, H, 1);

  const pixels = new Uint32Array(W * H);
  const depthBelowTop = new Uint8Array(W).fill(255);
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i++) {
      if (!solid[i]) {
        depthBelowTop[x] = 0;
        // Ombre douce de l'air contre la pierre.
        const d = toStone[i];
        if (d < 14 && bayer(x, y) < 0.75 - d / 18) pixels[i] = toABGR(palette.void, 90);
        continue;
      }
      const top = depthBelowTop[x];
      if (top < 255) depthBelowTop[x]++;
      const color = stonePixel(x, y, toAir[i], top, palette);
      if (color >= 0) pixels[i] = toABGR(color);
    }
  }

  // La mousse déborde un peu au-dessus du sol.
  for (let y = 1; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!solid[i] || solid[i - W]) continue;
      const tall = Math.floor(wave(x, 23, 5) * 3 + hash(x, y, 9) * 2.4 - 1.7);
      for (let k = 1; k <= tall; k++) pixels[i - k * W] = toABGR(palette.moss[Math.min(3, 1 + k)]);
    }
  }

  const chunks = [];
  for (let cy = 0; cy < H; cy += CHUNK) {
    for (let cx = 0; cx < W; cx += CHUNK) {
      const w = Math.min(CHUNK, W - cx);
      const h = Math.min(CHUNK, H - cy);
      const c = canvas(w, h);
      const image = new ImageData(w, h);
      const out = new Uint32Array(image.data.buffer);
      for (let y = 0; y < h; y++) out.set(pixels.subarray((cy + y) * W + cx, (cy + y) * W + cx + w), y * w);
      c.getContext('2d').putImageData(image, 0, 0);
      chunks.push({ x: cx, y: cy, canvas: c });
    }
  }
  return chunks;
}

function stonePixel(x, y, d, top, palette) {
  // Bords ébréchés (jamais sur le dessus : les pieds d'Eon doivent s'y poser).
  if (top > 3 && d <= 2 && hash(x >> 1, y >> 1, 3) < (d === 1 ? 0.34 : 0.12)) return -1;

  // Dessus : dalles claires et mousse.
  if (top < 5) {
    const moss = wave(x, 23, 5) * 4.6 + hash(x, 0, 6) * 1.6 - 1.4;
    if (top < moss) return palette.moss[top === 0 ? 2 + (hash(x, y, 8) > 0.6 ? 1 : 0) : top < 2 ? 1 : 0];
    const slab = Math.floor((x + hash(y - top, 0, 4) * 20) / 19);
    const joint = (x + Math.floor(hash(y - top, 0, 4) * 20)) % 19 === 0;
    if (joint && top > 0) return palette.stone[1];
    return palette.stone[[6, 5, 4, 4, 1][top] - (top > 0 && top < 4 && hash(slab, y - top, 2) > 0.6 ? 1 : 0)];
  }

  // Maçonnerie : rangées de 8 px, briques de largeurs variées.
  const row = y >> 3;
  const offset = Math.floor(hash(row, 0, 11) * 24);
  const wide = hash(row, 1, 11) > 0.5 ? 22 : 15;
  const col = Math.floor((x + offset) / wide);
  const bx = (x + offset) % wide;
  const by = y & 7;
  let light = 0.66 - d / 40 + (hash(col, row, 12) - 0.5) * 0.24;
  if (top < 14) light += (14 - top) * 0.014;
  if (bx === 0 || by === 7) light -= 0.26;
  else if (by === 0) light += 0.09;
  if (hash(col, row, 13) > 0.86 && Math.abs(bx - 7 - by * (hash(col, row, 14) - 0.5) * 2.5) < 0.8) light -= 0.3;
  if (d <= 1) light = 0.8;

  // Coulures de mousse depuis les rebords.
  const drip = 6 + wave(x, 5, 21) * 16 * wave(x, 31, 5);
  if (top < drip && hash(x >> 1, y >> 1, 22) > 0.42) return palette.moss[d > 8 ? 0 : top < drip * 0.5 ? 1 : 0];

  return shade(palette.stone, Math.max(0, light) * 0.86, x, y);
}

/** Distance (approchée, plafonnée) au plus proche pixel valant `target`. */
function distance(map, W, H, target) {
  const d = new Uint8Array(W * H);
  for (let i = 0; i < d.length; i++) d[i] = map[i] === target ? 0 : FAR;
  for (let y = 0, i = 0; y < H; y++) {
    for (let x = 0; x < W; x++, i++) {
      if (!d[i]) continue;
      let v = d[i];
      if (x) v = Math.min(v, d[i - 1] + 1);
      if (y) v = Math.min(v, d[i - W] + 1);
      d[i] = v;
    }
  }
  for (let y = H - 1, i = W * H - 1; y >= 0; y--) {
    for (let x = W - 1; x >= 0; x--, i--) {
      if (!d[i]) continue;
      let v = d[i];
      if (x < W - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < H - 1) v = Math.min(v, d[i + W] + 1);
      d[i] = v;
    }
  }
  return d;
}
