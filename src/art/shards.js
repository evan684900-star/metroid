// Casser un objet du décor : son propre dessin, découpé en tessons, et ce qui reste au sol.
import { ART } from './manifest.js';
import { canvas, hash } from './pixels.js';

const PIECES = 12, GAP = 1;
const cut = new Map();

/** `{ shards: [{ frame, x, y }], sheet, remains }` : la place de chaque tesson, comptée depuis le pied de l'objet. */
export function shatter(scene, key) {
  if (cut.has(key) && scene.textures.exists(`${key}-tessons`)) return cut.get(key);
  const { w, h, ox, oy } = ART.props[key], source = canvas(w, h), brush = source.getContext('2d', { willReadFrequently: true });
  brush.drawImage(scene.textures.get(key).getSourceImage(), 0, 0);
  const pixels = brush.getImageData(0, 0, w, h).data, full = (x, y) => pixels[(y * w + x) * 4 + 3] > 40;
  const inside = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (full(x, y)) inside.push([x, y]);
  const seeds = Array.from({ length: PIECES }, (_, i) => inside[Math.floor(((i + hash(i, w, 5) * 0.8) / PIECES) * inside.length)]);
  // Chaque pixel va au germe le plus proche ; un peu de hasard rend la cassure irrégulière.
  const boxes = seeds.map(() => ({ x0: w, y0: h, x1: -1, y1: -1, list: [] }));
  for (const [x, y] of inside) {
    let best = 0, near = Infinity;
    seeds.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, (y - sy) * 1.2) + hash(x >> 1, y >> 1, i) * 2.4; if (d < near) { near = d; best = i; } });
    const b = boxes[best];
    b.list.push([x, y]); b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y);
  }
  const used = boxes.filter((b) => b.list.length > 5), sheet = canvas(used.reduce((n, b) => n + b.x1 - b.x0 + 1 + GAP, 0), h), ctx = sheet.getContext('2d');
  const shards = []; let at = 0;
  for (const b of used) {
    for (const [x, y] of b.list) ctx.drawImage(source, x, y, 1, 1, at + x - b.x0, y - b.y0, 1, 1);
    const bw = b.x1 - b.x0 + 1, bh = b.y1 - b.y0 + 1;
    shards.push({ at, w: bw, h: bh, x: b.x0 + bw / 2 - ox, y: b.y0 + bh / 2 - oy });
    at += bw + GAP;
  }
  const texture = scene.textures.addCanvas(`${key}-tessons`, sheet);
  shards.forEach((s, i) => { s.frame = i; texture.add(i, 0, s.at, 0, s.w, s.h); });
  // Le fond de l'objet reste en place, cassé net à une hauteur différente à chaque pas.
  const rest = canvas(w, h), left = rest.getContext('2d');
  for (let x = 0; x < w; x++) { const tall = 2 + Math.round(hash(x >> 2, w, 8) * 6 + hash(x, w, 9) * 2); for (let y = Math.max(0, oy - tall); y < h; y++) if (full(x, y)) left.drawImage(source, x, y, 1, 1, x, y, 1, 1); }
  scene.textures.addCanvas(`${key}-casse`, rest);
  const made = { shards, sheet: `${key}-tessons`, remains: `${key}-casse` };
  cut.set(key, made);
  return made;
}
