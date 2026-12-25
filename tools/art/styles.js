// La matière de chaque région : roche des mines, racines de la forêt, pierre de
// taille de la cathédrale, marbre du royaume, chair de l'Abîme.
// Chaque style décrit un relief `h`, une lumière `L` et une matière `m`
// (1 : pierre, 3 : ce qui pousse, coule ou brille) pour un pixel du terrain.
import { vnoise } from './sculpt.js';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y = 0, s = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const fbm = (x, y, s) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 3) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 7) * 0.15;

/** Cellules irrégulières : distance au centre, à la frontière, et identité. */
function cell(x, y, size, s) {
  const X = x / size, Y = y / size, i = Math.floor(X), j = Math.floor(Y);
  let a = 9, b = 9, id = 0, dx = 0, dy = 0;
  for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
    const cx = i + u + hash(i + u, j + v, s), cy = j + v + hash(i + u, j + v, s + 1), d = Math.hypot(X - cx, Y - cy);
    if (d < a) { b = a; a = d; id = Math.imul(i + u, 7919) ^ Math.imul(j + v, 104729); dx = X - cx; dy = Y - cy; } else if (d < b) b = d;
  }
  return { edge: (b - a) * size, near: a, id, dx, dy };
}

/** Roche taillée au pic : grandes facettes penchées, cassées en plus petites. */
function facets(x, y, s, big = 34, small = 12) {
  const wx = x + (vnoise(x / 11, y / 11, s) - 0.5) * 12, wy = y * 1.25 + (vnoise(x / 11, y / 11, s + 1) - 0.5) * 12;
  const A = cell(wx, wy, big, s + 2), B = cell(wx, wy, small, s + 4);
  const tilt = (c, k) => (c.dx * (hash(c.id, 1, s) - 0.5) + c.dy * (hash(c.id, 2, s) - 0.5)) * k;
  let h = 6 + tilt(A, 26) + tilt(B, 8) + fbm(x / 6, y / 6, s + 6) * 1.6 + Math.sin(y / 5 + vnoise(x / 40, y / 30, s + 7) * 9) * 0.5;
  let L = 0.94 + (hash(A.id, 3, s) - 0.5) * 0.34 + (hash(B.id, 4, s) - 0.5) * 0.14;
  if (A.edge < 1.7) { h -= 3; L -= 0.24; } else if (B.edge < 0.9) { h -= 1.2; L -= 0.08; }
  return { h, L };
}

/** Racines entrelacées : des tubes d'écorce qui passent les uns sur les autres. */
function roots(x, y, s, scale = 1) {
  let h = 1 + fbm(x / 7, y / 7, s) * 2.4, L = 0.5 + (fbm(x / 24, y / 24, s + 1) - 0.5) * 0.3;
  for (let k = 0; k < 4; k++) {
    const flat = k % 2 === 0, sx = (flat ? 62 : 24) * scale, sy = (flat ? 20 : 66) * scale;
    const wx = x + (vnoise(x / 30, y / 30, s + 10 + k) - 0.5) * 34, wy = y + (vnoise(x / 30, y / 30, s + 20 + k) - 0.5) * 34;
    const v = Math.abs(vnoise(wx / sx, wy / sy, s + 30 + k) - 0.5), w = 0.05 + 0.055 * vnoise(x / 60, y / 60, s + 40 + k);
    if (v >= w) { if (v < w * 1.35 && h > 2) { h -= 1.4; L -= 0.14; } continue; }
    const t = v / w; h = 4 + k * 1.7 + Math.sqrt(1 - t * t) * 6 + (vnoise(flat ? x / 11 : x / 1.8, flat ? y / 1.8 : y / 11, s + 50) - 0.5) * 2;
    L = 0.86 + k * 0.07 - t * 0.12;
  }
  return { h, L };
}

/** Chair : muscles gonflés, plis noirs, veines de braise. */
function flesh(x, y, s, size = 26) {
  const wx = x + (vnoise(x / 19, y / 19, s) - 0.5) * 30, wy = y + (vnoise(x / 19, y / 19, s + 1) - 0.5) * 30;
  const c = cell(wx, wy * 1.3, size, s + 2), fibre = vnoise(wx / 2.6 + wy / 9, wy / 15, s + 5);
  let h = 3 + Math.sqrt(Math.max(0, 1 - c.near * c.near * 0.9)) * 9 + (fibre - 0.5) * 2.6, L = 0.9 + (hash(c.id, 1, s) - 0.5) * 0.2 - c.near * 0.16, m = 1;
  if (c.edge < 2.2) { h -= 3; L -= 0.26; }
  const v = Math.abs(vnoise(wx / 40, wy / 40, s + 8) - 0.5);
  if (v < 0.014) { m = 3; h += 2; L = 0.92; } else if (v < 0.03) L += 0.08;
  return { h, L, m };
}

/** Écailles d'ardoise, posées en rangs décalés. */
function scales(x, y, s, w, h) {
  const wy = y + (vnoise(x / 60, y / 60, s) - 0.5) * 7, r = Math.floor(wy / h), ox = x + (r % 2) * w * 0.5, k = Math.floor(ox / w), dx = ox - k * w - w / 2, dy = wy - r * h, tone = hash(k, r, s), round = h * (0.62 + 0.3 * (1 - (dx / (w / 2)) ** 2));
  const o = { h: 4 + dy / h * 3 + tone * 1.4 + (vnoise(x / 2.2, y / 5, s + 1) - 0.5), L: 0.8 + dy / h * 0.16 + (tone - 0.5) * 0.3, m: 1 };
  if (dy > round) { o.h = 1.5; o.L = 0.46; } else if (Math.abs(dx) > w / 2 - 1) { o.h -= 2; o.L -= 0.2; } else if (dy > round - 1.4) o.L += 0.14;
  if (tone > 0.95) { o.h = 1; o.L = 0.36; }
  return o;
}

/** Plaques de métal rivetées, chacune à sa patine. */
function plates(x, y, s, w, h) {
  const r = Math.floor(y / h), ox = x + (hash(r, 1, s) * w | 0), k = Math.floor(ox / w), dx = ox - k * w, dy = y - r * h, e = Math.min(dx, w - 1 - dx, dy, h - 1 - dy), tone = hash(k, r, s);
  const o = { h: e < 1 ? 1 : e < 3 ? 5 : 4.4 + fbm(x / 16, y / 16, s) * 1.2, L: 0.82 + (tone - 0.5) * 0.24 - (e < 1 ? 0.3 : 0) + (vnoise(x / 24, y / 1.6, s + 3) - 0.5) * 0.12, m: 1 };
  const cx = Math.min(dx, w - 1 - dx) - 6, cy = Math.min(dy, h - 1 - dy) - 6; if (Math.hypot(cx, cy) < 2.4) { o.h += 3; o.L += 0.14; } else if (Math.hypot(cx, cy) < 3.4) o.L -= 0.14;
  const run = vnoise(x / 3, y / 60, s + 5); if (run > 0.72) o.L -= (run - 0.72) * 1.1;
  return o;
}

function bricks(x, y, s, w, h) {
  const r = Math.floor(y / h), ox = x + (r % 2) * w / 2, k = Math.floor(ox / w), dx = ox - k * w, dy = y - r * h, e = Math.min(dx, w - 1 - dx, dy, h - 1 - dy), tone = hash(k, r, s);
  const o = { h: e < 1 ? 1.4 : 4 + tone * 1.6 + fbm(x / 5, y / 5, s) * 1.2, L: e < 1 ? 0.5 : 0.82 + (tone - 0.5) * 0.34, m: 1 };
  if (tone > 0.955) { o.h = 0.6; o.L = 0.34; }
  return o;
}

/** Bancs couchés les uns sur les autres : grès gris, puis houille, qui casse en miroirs. */
function strata(x, y, s) {
  const t = y + x * 0.16 + Math.sin(x / 61 + vnoise(x / 90, y / 90, s) * 5) * 7 + (vnoise(x / 13, y / 11, s + 1) - 0.5) * 5, band = t / 21 + vnoise(x / 150, 0, s) * 0.6, n = Math.floor(band), f = band - n, coal = hash(n, 5, s) > 0.55;
  if (coal) {
    const c = cell(x + t * 0.3, t * 1.4, 7.5, s + 20 + n), shine = hash(c.id, 3, s);
    const o = { h: 4 + c.dx * 9 + c.dy * 4 + shine * 2, L: 0.42 + shine * 0.3 - (c.edge < 0.8 ? 0.18 : 0), m: 1 };
    if (shine > 0.9) o.L = 1.08;                                  // un éclat accroche la lampe
    return o;
  }
  const c = cell(x * 0.5, t, 12, s + 30 + n), o = { h: 5 + (hash(n, 2, s) - 0.5) * 2 + fbm(x / 9, t / 3, s + 4) * 2.6, L: 0.82 + (hash(n, 3, s) - 0.5) * 0.2 + (vnoise(x / 30, t / 1.8, s + 6) - 0.5) * 0.22, m: 1 };
  if (f < 0.06 || c.edge < 0.6) { o.h -= 2.4; o.L -= 0.24; }
  return o;
}

/** Empreintes : des crêtes qui tournent autour de quelques centres, jamais les mêmes. */
function print(x, y, s, scale) {
  const c = cell(x + (vnoise(x / 60, y / 60, s) - 0.5) * 60, y, 96 * scale, s + 2), wx = c.dx * 96 * scale, wy = c.dy * 96 * scale, a = hash(c.id, 1, s) * 6.28;
  const r = Math.hypot(wx * (1.1 + 0.5 * Math.cos(a)), wy * (1.1 - 0.4 * Math.cos(a))) + (vnoise(x / 22, y / 22, s + 3) - 0.5) * 16, line = Math.sin(r / (1.5 * scale) + a);
  const o = { h: 4 + line * 1.5, L: 0.86 + line * 0.1 + (hash(c.id, 2, s) - 0.5) * 0.1, m: 1 };
  if (c.edge < 2.4) { o.h = 2; o.L -= 0.26; } else if (c.edge < 4) o.L += 0.06;
  if (c.near < 0.05) { o.m = 3; o.L = 0.9; }
  return o;
}
const tint = (x, y, s) => hash(Math.floor(x / 17), Math.floor(y / 8), s + 77);

/** Encadrement de pierre autour des fenêtres du fond. */
const frame = (o, f, y) => { if (f < 8) { o.m = 2; o.h = 6 - Math.abs(f - 4) * 0.8; o.L = 0.9 - f * 0.02; if (y % 19 === 0) o.L -= 0.16; } else if (f < 10) o.L -= 0.2; return o; };

const deepen = (o, d, x, y, s, force = 0.8) => { const k = step(12, 52, d + (fbm(x / 26, y / 26, s + 8) - 0.5) * 30); o.L *= 1 - k * force; o.h *= 1 - k * 0.35; if (o.m === 3 && k > 0.5) o.m = 1; return o; };

/** Terrain : `u` pixels sous le sol, `above` pixels au-dessus du plafond, `d` distance au vide. */
export const GROUND = {
  roche(x, y, { d, u, above, seed: s }) {
    const o = { ...facets(x, y, s), m: 1 };
    if (u < 8) { const c = cell(x, y * 0.4, 15, s + 60); o.h = 7 + (hash(c.id, 1, s) - 0.5) * 2.4 + fbm(x / 5, y / 4, s) * 1.6 - (c.edge < 1 ? 3 : 0); o.L = 1.16 - u * 0.055 + (hash(c.id, 2, s) - 0.5) * 0.18 + (u === 0 ? 0.16 : 0); } else if (u < 11) o.L -= 0.26;
    // Filons de cristal
    const wx = x + (vnoise(x / 17, y / 17, s + 70) - 0.5) * 26, v = Math.abs(vnoise(wx / 58, y / 44, s + 71) - 0.5), rich = vnoise(x / 120, y / 100, s + 72);
    if (rich > 0.56 && v < 0.03 && u > 8) { const b = cell(x, y, 5, s + 73); if (b.edge > 0.8) { o.m = 3; o.h += 3 + b.dx * 6; o.L = 0.55 + hash(b.id, 1, s) * 0.5; } else { o.h -= 1; o.L -= 0.2; } }
    if (above < 4) o.L -= 0.1;
    return deepen(o, d, x, y, s);
  },

  racine(x, y, { d, u, above, seed: s }) {
    const o = { ...roots(x, y, s), m: 1 };
    if (u < 9) { o.h = 7 + Math.sin((x + vnoise(x / 40, y, s) * 60) / 9) * 1.2 + (vnoise(x / 9, y / 1.7, s + 60) - 0.5) * 3; o.L = 1.02 - u * 0.05; }
    // Mousse épaisse sur tout ce qui regarde le ciel
    const damp = fbm(x / 70, y / 90, s + 30), reach = 5 + (damp - 0.3) * 26 + vnoise(x / 3.4, 0, s + 31) * 8 + (vnoise(x / 13, y / 40, s + 32) - 0.5) * 14;
    if (u < reach && above > 5) { const c = vnoise(x / 2.3, y / 1.6, s + 33); if (u < reach * 0.6 || c > 0.42) { o.m = 3; o.h += 2 + c * 4; o.L = 1.04 - u * 0.026 + (c - 0.5) * 0.28 + (u === 0 ? 0.12 : 0) - (u > reach - 3 ? 0.14 : 0); } }
    else if (d < 7 && u > 30 && fbm(x / 18, y / 18, s + 34) > 0.6 && vnoise(x / 2.2, y / 2, s + 35) > 0.45) { o.m = 3; o.L = 0.5; }
    return deepen(o, d, x, y, s, 0.76);
  },

  taille(x, y, { d, u, above, seed: s }) {
    const o = { h: 0, L: 1, m: 1 };
    if (u < 13) {
      // Moulure : filet, gorge, tore, denticules
      const round = (c, r) => Math.sqrt(Math.max(0, r * r - (u - c) ** 2));
      o.h = u < 3 ? 9 : u < 4 ? 4 : u < 9 ? 5 + round(6, 3) * 1.2 : (x % 8 < 5 ? 6 : 1.5);
      o.L = u < 3 ? 1.16 - u * 0.04 + (u === 0 ? 0.14 : 0) : u < 4 ? 0.5 : u < 9 ? 1.02 - (u - 4) * 0.05 : x % 8 < 5 ? 0.78 : 0.34;
      if (Math.floor(x + hash(Math.floor(x / 46), 3, s) * 9) % 46 === 0) { o.h -= 3; o.L -= 0.2; }
      if (vnoise(x / 13, y / 9, s + 63) > 0.74) { o.h -= 3; o.L -= 0.16; }
    } else {
      const r = Math.floor((y + 4) / 20), k = Math.floor((x + (r % 2) * 22) / 44), dx = (x + (r % 2) * 22) % 44, dy = (y + 4) % 20, tone = hash(k, r, s);
      const e = Math.min(dx, 43 - dx, dy, 19 - dy);
      o.h = 4 + Math.min(1.6, e) * 1.1 + tone * 0.9 + fbm(x / 10, y / 10, s) * 1.3 + (hash(x, y, 2) - 0.5) * 0.3; o.L = 0.9 + (tone - 0.5) * 0.18 - (e < 1 ? 0.18 : 0);
      if (tone > 0.965 && d > 8) { o.h = 1; o.L = 0.34; }
      // Une rosace aveugle de loin en loin
      const rx = ((x % 176) + 176) % 176 - 88, ry = u - 40; if (u < 70 && above > 70 && hash(Math.floor(x / 176), Math.floor((y - u) / 16), s + 5) > 0.5) { const q = Math.hypot(rx, ry), a = Math.atan2(ry, rx); if (q < 24) { const petal = Math.hypot(q - 13, Math.sin(a * 3) * 6); o.h = q > 20 ? 7 : petal < 6 ? 1.5 : 5.5; o.L = q > 20 ? 0.95 : petal < 6 ? 0.36 : 0.8; } }
    }
    // Cire rouge figée en coulures
    const drip = (vnoise(x / 2.7, 0, s + 31) - 0.62) * 60 * step(0.5, 0.62, vnoise(x / 44, y / 200, s + 32));
    if (above > 5 && u < drip) { o.m = 3; o.h = 7 + (vnoise(x / 2.7, y / 14, s + 33)) * 4; o.L = 0.95 - u * 0.008 + (u > drip - 4 ? 0.12 : 0); }
    return deepen(o, d, x, y, s, 0.82);
  },

  marbre(x, y, { d, u, above, seed: s }) {
    const o = { h: 0, L: 1, m: 1 }, vein = Math.abs(vnoise((x + fbm(x / 20, y / 20, s) * 50) / 30, (y + fbm(x / 18, y / 22, s + 2) * 40) / 40, s + 3) - 0.5);
    if (u < 12) {
      o.h = u < 4 ? 9 : u < 6 ? 6 : u < 9 ? 8 : 4; o.L = u < 4 ? 1.2 - u * 0.05 + (u === 0 ? 0.12 : 0) : u < 6 ? 0.86 : u < 9 ? 1 : 0.5;
      if (u === 4 || u === 5) { o.m = 3; o.L = 0.9 + hash(x >> 2, 1, s) * 0.12; }
    } else if (u < 26 && d > 4) {
      // Frise de grecques dorées
      const gx = ((x % 16) + 16) % 16, gy = u - 13; const key = gy === 0 || gy === 11 || (gx === 1 && gy < 9) || (gy === 8 && gx < 12 && gx > 0) || (gx === 11 && gy > 2 && gy < 9) || (gy === 3 && gx > 4 && gx < 12) || (gx === 5 && gy > 2 && gy < 6);
      const gone = vnoise(x / 17, y / 11, s + 61) > 0.62;
      o.h = key && !gone ? 6 : 3; o.L = key && !gone ? 0.88 : 0.5; if (key && !gone) o.m = 3;
    } else {
      const r = Math.floor(y / 32), k = Math.floor((x + (r % 2) * 24) / 48), dx = (x + (r % 2) * 24) % 48, dy = y % 32, e = Math.min(dx, 47 - dx, dy, 31 - dy), tone = hash(k, r, s);
      o.h = e < 1 ? 1.5 : e < 5 ? 6 : e < 6 ? 4 : 5.4 + fbm(x / 12, y / 12, s) * 1.2; o.L = 0.94 + (tone - 0.5) * 0.2 - (e < 1 ? 0.3 : e === 5 ? 0.14 : 0);
      if (tone > 0.9 && d > 6) { const f = facets(x, y, s + 4, 22, 9); o.h = f.h * 0.5; o.L = f.L * 0.52; }
    }
    if (o.m === 1) { if (vein < 0.014) o.L -= 0.2; else if (vein < 0.03) o.L += 0.07; }
    const cr = Math.abs(vnoise(x / 36 + 3, y / 30, s + 44) - 0.5); if (cr < 0.01) { o.h -= 3; o.L -= 0.2; if (o.m === 3) o.m = 1; }
    return deepen(o, d, x, y, s, 0.8);
  },

  chair(x, y, { d, u, seed: s }) {
    const o = flesh(x, y, s);
    if (u < 11) { const c = cell(x + vnoise(x / 23, 1, s) * 20, y * 0.8, 15, s + 60), swell = Math.sqrt(Math.max(0, 1 - c.near * c.near)); o.h = 4 + swell * 9; o.L = 0.72 + swell * 0.42 - u * 0.03 + (u === 0 ? 0.18 : 0); o.m = 1; if (c.edge < 1.4 && u > 1) { o.h -= 3; o.L -= 0.3; } if (hash(c.id, 5, s) > 0.9 && c.near < 0.26) { o.m = 3; o.L = 1; } }
    return deepen(o, d, x, y, s, 0.74);
  },

  // Toits d'ardoise des Hauts Vents : des écailles, et de la bruyère qui s'accroche.
  ardoise(x, y, { d, u, above, seed: s }) {
    const o = scales(x, y, s, 17, 11), grow = 4 + (fbm(x / 60, y / 80, s + 30) - 0.34) * 22 + vnoise(x / 2.8, 0, s + 31) * 7;
    if (u < 6) { o.h = 9 - Math.abs(u - 2.5) * 0.7; o.L = 1.12 - u * 0.05 + (u === 0 ? 0.14 : 0); if (((x % 34) + 34) % 34 < 1) { o.h -= 3; o.L -= 0.26; } } else if (u < 9) { o.h -= 3; o.L -= 0.26; }
    if (above > 5 && u < grow && vnoise(x / 34, y / 200, s + 35) > 0.42) { const c = vnoise(x / 1.9, y / 1.7, s + 33); if (u < grow * 0.55 || c > 0.46) { o.m = 3; o.h += 2 + c * 4; o.L = 0.98 - u * 0.03 + (c - 0.5) * 0.4 + (u === 0 ? 0.14 : 0); } }
    return deepen(o, d, x, y, s, 0.76);
  },

  // Le Rouage : plaques de laiton rivetées, tuyaux, vert-de-gris.
  laiton(x, y, { d, u, above, seed: s }) {
    const o = plates(x, y, s, 56, 40);
    if (u < 10) { o.m = 1; o.h = u < 2 ? 9 : u < 8 ? 7.4 : 3; o.L = u < 2 ? 1.2 - u * 0.05 : u < 8 ? 0.9 - (u - 2) * 0.03 : 0.42; const r = ((x % 14) + 14) % 14; if (u > 2 && u < 8 && Math.hypot(r - 7, u - 5) < 2.2) { o.h += 2.6; o.L += 0.12; } }
    else {
      const pipe = Math.abs(vnoise(Math.floor(y / 88), 3, s + 60) * 88 - (((y % 88) + 88) % 88)), low = hash(Math.floor(y / 88), 7, s) > 0.45;
      if (low && pipe < 6 && d > 9) { o.m = 3; o.h = 5 + Math.sqrt(36 - pipe * pipe) * 1.5; o.L = 0.9 - (((x % 70) + 70) % 70 < 5 ? -0.14 : 0); if (((x % 70) + 70) % 70 < 5) { o.h += 2; o.m = 1; } }
      const damp = fbm(x / 22, y / 30, s + 44); if (o.m === 1 && damp > 0.62) { o.m = 3; o.L *= 0.92; }
    }
    if (above < 4) o.L -= 0.1;
    return deepen(o, d, x, y, s, 0.82);
  },

  // La Ville : pavés dessus, briques dessous, et parfois une fenêtre murée.
  pave(x, y, { d, u, above, seed: s }) {
    let o;
    if (u < 11) { const c = cell(x, y * 1.5, 11, s + 60), dome = Math.sqrt(Math.max(0, 1 - c.near * c.near)); o = { h: 3 + dome * 7, L: 0.72 + dome * 0.42 - u * 0.03 + (hash(c.id, 2, s) - 0.5) * 0.2 + (u === 0 ? 0.14 : 0), m: 1 }; if (c.edge < 1) { o.h -= 3; o.L -= 0.3; } }
    else {
      o = bricks(x, y, s, 16, 8);
      const gx = Math.floor(x / 74), gy = Math.floor(y / 92), wx = x - gx * 74 - 37, wy = y - gy * 92 - 46;
      if (d > 14 && hash(gx, gy, s + 5) > 0.5 && Math.abs(wx) < 17 && wy > -26 && wy < 28) {
        const arch = wy < -8 ? Math.hypot(wx, wy + 8) : Math.abs(wx), rim = arch > 13;
        if (arch < 18) { if (rim || wy > 23) { o.m = 1; o.h = 9; o.L = 1.02; } else { const b = bricks(x + 5, y + 3, s + 9, 13, 7); o = { ...b, h: b.h - 2.4, L: b.L * 0.7, m: hash(gx, gy, s + 6) > 0.72 ? 3 : 1 }; } }
      }
    }
    if (above < 4) o.L -= 0.12;
    return deepen(o, d, x, y, s, 0.84);
  },

  // Le Théâtre : un plancher de scène, des dorures, puis du velours qui tombe en plis.
  velours(x, y, { d, u, above, seed: s }) {
    const o = { h: 0, L: 1, m: 1 };
    if (u < 6) { o.m = 3; const k = ((x + Math.floor(y / 400) * 13) % 38 + 38) % 38; o.h = 7 + (vnoise(x / 14, y / 1.3, s) - 0.5) * 1.6; o.L = 0.62 - u * 0.03 + (vnoise(x / 11, y / 1.2, s + 2) - 0.5) * 0.18 + (u === 0 ? 0.2 : 0); if (k < 1) { o.h -= 4; o.L -= 0.3; } }
    else if (u < 14) { const b = ((x % 12) + 12) % 12 - 6, v = u - 10; o.m = 3; o.h = Math.hypot(b, v) < 3.4 ? 8 + Math.sqrt(11.6 - b * b - v * v) : u < 8 || u > 12 ? 9 : 3; o.L = Math.hypot(b, v) < 3.4 ? 0.95 : u < 8 || u > 12 ? 0.82 : 0.34; }
    else {
      const w = x + Math.sin(y / 50 + vnoise(x / 60, 0, s) * 6) * 3, fold = Math.sin(w / 5.4 + vnoise(x / 26, 1, s + 3) * 5), fine = Math.sin(w / 2.1 + y / 90);
      o.h = 5 + fold * 4 + fine * 0.8; o.L = 0.84 + fold * 0.26 + fine * 0.05 + (vnoise(x / 3, y / 12, s + 4) - 0.5) * 0.08;
      const hem = ((y % 128) + 128) % 128 + Math.cos(w / 5.4) * 1.6; if (hem < 5) { o.m = 3; o.h += 3; o.L = 0.7 + fold * 0.2; } else if (hem < 13 && x % 3) { o.m = 3; o.L = 0.44 + fold * 0.14; }
      const worn = fbm(x / 20, y / 26, s + 44); if (worn > 0.68) { o.L -= 0.22; o.h -= 2; }
    }
    return deepen(o, d, x, y, s, 0.8);
  },

  // La Fosse : des bancs de grès et des veines de houille, qui penchent tous du même côté.
  houille(x, y, { d, u, above, seed: s }) {
    const o = strata(x, y, s);
    if (u < 9) { const c = cell(x, y * 0.5, 8, s + 60); o.m = 1; o.h = 6 + (hash(c.id, 1, s) - 0.5) * 3 - (c.edge < 0.8 ? 2 : 0); o.L = 1.02 - u * 0.05 + (hash(c.id, 2, s) - 0.5) * 0.24 + (u === 0 ? 0.16 : 0); } else if (u < 11) o.L -= 0.24;
    // Queues de bois serrées au plafond, là où le toit pousse.
    if (above < 7 && u > 20 && fbm(x / 70, y / 60, s + 47) > 0.46) { const k = ((x % 26) + 26) % 26; o.m = 3; o.h = 8 - Math.abs(above - 3) * 0.8; o.L = 0.66 - above * 0.03 + (vnoise(x / 12, y / 1.4, s + 48) - 0.5) * 0.3; if (k < 1) { o.h -= 5; o.L -= 0.34; } } else if (above < 9 && u > 20) o.L -= 0.1;
    return deepen(o, d, x, y, s, 0.82);
  },

  // Schiste : des écailles qui ne tiennent à rien, et du feu dessous. On peut y nager.
  schiste(x, y, { d, u, seed: s }) {
    const wx = x + (vnoise(x / 15, y / 13, s) - 0.5) * 9, tilt = y + Math.sin(x / 38 + vnoise(x / 70, y / 60, s) * 6) * 5, c = cell(wx, tilt * 1.9, 8.5, s + 2), b = cell(wx, tilt * 1.6, 25, s + 5);
    const o = { h: 4 + c.dx * 5 + hash(c.id, 1, s) * 3, L: 0.74 + (hash(c.id, 2, s) - 0.5) * 0.44 - c.near * 0.12 - (b.edge < 1.4 ? 0.2 : 0), m: 1 };
    if (c.edge < 0.8) { o.h -= 2.4; o.L -= 0.2; }
    const hot = Math.abs(vnoise(wx / 34, tilt / 26, s + 71) - 0.5), rich = fbm(x / 90, y / 70, s + 72);
    if (rich > 0.5 && hot < 0.05 * (rich - 0.44) * 6 && d > 3) { o.m = 3; o.h += 1; o.L = 0.95 - hot * 9 + (hash(c.id, 4, s) - 0.5) * 0.3; }
    if (u < 5) { o.m = 1; o.L += 0.24 - u * 0.03 + (u === 0 ? 0.16 : 0); }
    o.L *= 1 - step(30, 90, d) * 0.4;
    return o;
  },

  // Les Corons : la brique, un bandeau de grès, et ce qui s'est posé dessus (neige ou herbe).
  coron(x, y, { d, u, above, seed: s }) {
    const o = bricks(x, y, s, 17, 8), deep = 5 + vnoise(x / 19, 0, s + 30) * 6 + vnoise(x / 5, 1, s + 31) * 2.4;
    if (tint(x, y, s) > 0.9) o.L += 0.12;
    if (u < 13) { const k = ((x % 30) + 30) % 30; o.m = 1; o.h = 7; o.L = 0.92 - u * 0.02; if (k < 1 || u === 12) { o.h -= 3; o.L -= 0.3; } }
    if (above > 5 && u < deep) { o.m = 3; o.h = 8 + Math.sin(x / 7) * 0.8 + vnoise(x / 3, y / 2.4, s + 33) * 1.6; o.L = 0.98 - u * 0.035 + (u === 0 ? 0.12 : 0) - (u > deep - 1.6 ? 0.2 : 0); }
    if (above < 5 && u > 20) { o.h = 7; o.L = 0.62; if (((x % 9) + 9) % 9 < 1) { o.h -= 3; o.L -= 0.24; } }
    return deepen(o, d, x, y, s, 0.84);
  },

  // Le Clocher : une poutre de chêne sous les pieds, de la pierre blonde dessous.
  beffroi(x, y, { d, u, above, seed: s }) {
    let o;
    if (u < 12) { const k = ((x + Math.floor((y - u) / 16) * 37) % 92 + 92) % 92; o = { m: 3, h: 8 - (u > 9 ? 2 : 0) + (vnoise(x / 22, y / 1.5, s) - 0.5) * 2.4, L: 0.86 - u * 0.035 + (vnoise(x / 17, y / 1.3, s + 2) - 0.5) * 0.3 + (u === 0 ? 0.16 : 0) }; if (k < 1.4) { o.h -= 4; o.L -= 0.36; } if (Math.hypot(k - 8, u - 5.5) < 2 || Math.hypot(k - 85, u - 5.5) < 2) { o.m = 1; o.h += 2.4; o.L = 0.4; } } else {
      const r = Math.floor((y + 3) / 17), W = 36, ox = x + (r % 2) * 18, k = Math.floor(ox / W), dx = ox - k * W, dy = (y + 3) - r * 17, e = Math.min(dx, W - 1 - dx, dy, 16 - dy), tone = hash(k, r, s);
      o = { m: 1, h: 3.4 + Math.min(1.5, e) * 1.2 + tone + fbm(x / 7, y / 7, s) * 2, L: 0.88 + (tone - 0.5) * 0.22 - (e < 1 ? 0.24 : 0) }; if (u < 15) o.L -= 0.3;
      const run = vnoise(x / 3.6, y / 70, s + 46); if (run > 0.66) o.L -= (run - 0.66) * 0.9;
    }
    if (above < 4) o.L -= 0.1;
    return deepen(o, d, x, y, s, 0.78);
  },

  // Le Quartier Muré : tout ce qu'ils avaient sous la main, empilé pour tenir l'air dehors.
  mure(x, y, { d, u, above, seed: s }) {
    const zone = vnoise(x / 52, y / 44, s + 11), o = zone > 0.52 ? bricks(x, y, s, 15, 9) : { ...strata(x, y, s + 3) };
    if (Math.abs(zone - 0.52) < 0.018) { o.h -= 2; o.L -= 0.2; }
    if (o.m === 3 && zone > 0.52) o.m = 1;
    if (u < 8) { o.m = 1; o.h = 6 + fbm(x / 9, y / 5, s + 5) * 3; o.L = 1 - u * 0.05 + (u === 0 ? 0.14 : 0) + (vnoise(x / 3, y / 2, s) - 0.5) * 0.12; } else if (u < 10) o.L -= 0.2;
    if (above < 7 && u > 20) { const k = ((x % 40) + 40) % 40; o.m = 3; o.h = 8 - Math.abs(above - 3); o.L = 0.6 + (vnoise(x / 14, y / 1.4, s + 48) - 0.5) * 0.3; if (k < 1) { o.h -= 5; o.L -= 0.3; } }
    return deepen(o, d, x, y, s, 0.84);
  },

  // L'Envers : pas de pierre. Des lignes, comme au bout d'un doigt.
  envers(x, y, { d, u, seed: s }) {
    const { h, L, m } = print(x, y, s, 1), o = { h, L, m };
    if (u < 5) { o.h = 8 - u * 0.4; o.L = 1.1 - u * 0.05 + (u === 0 ? 0.1 : 0); o.m = 1; }
    if (d < 4) o.L += 0.1;
    const k = step(16, 70, d + (fbm(x / 30, y / 30, s + 8) - 0.5) * 26); o.L *= 1 - k * 0.62;
    if (k > 0.6 && o.m === 3) o.m = 1;
    return o;
  },
};

/** Murs du fond, plus calmes que le terrain. `f` : distance au bord d'une fenêtre. */
export const WALL = {
  roche(x, y, { seed: s }) { const o = facets(x, y, s + 80, 58, 21); return { h: o.h * 0.75, L: 0.62 * o.L + 0.06, m: 2 }; },
  racine(x, y, { seed: s }) { const o = roots(x, y, s + 80, 1.5), moss = fbm(x / 26, y / 30, s + 90) > 0.6 && vnoise(x / 2.6, y / 2.1, s + 91) > 0.44; return { h: o.h * 0.7, L: moss ? 0.46 : 0.18 + o.L * 0.5, m: moss ? 3 : 2 }; },
  chair(x, y, { seed: s }) { const o = flesh(x, y, s + 80, 46); return { h: o.h * 0.6, L: o.m === 3 ? 0.62 : o.L * 0.62, m: o.m === 3 ? 3 : 2 }; },
  taille(x, y, { f, seed: s }) {
    const r = Math.floor(y / 26), dx = (x + (r % 2) * 29) % 58, dy = y % 26, e = Math.min(dx, 57 - dx, dy, 25 - dy), tone = hash(Math.floor((x + (r % 2) * 29) / 58), r, s);
    const o = { h: 3 + Math.min(1.4, e) + fbm(x / 12, y / 12, s) * 1.4, L: 0.6 + (tone - 0.5) * 0.13 - (e < 1 ? 0.12 : 0), m: 2 };
    if (f < 9) { o.h = 6 - Math.abs(f - 4.5) * 0.8 + (f < 2 ? 2 : 0); o.L = 0.94 - f * 0.02; if ((y + (x >> 5)) % 13 === 0) o.h -= 2; } else if (f < 11) o.L -= 0.24;
    // Faisceaux de colonnettes qui montent jusqu'à la voûte
    const p = Math.abs(((x + 96) % 192) - 96); if (f > 12 && p < 13) { const t = ((p + 2.2) % 4.4) - 2.2; o.h = 6 + Math.sqrt(Math.max(0, 4.84 - t * t)) * 2; o.L = 0.8 - (Math.abs(t) > 1.7 ? 0.2 : 0); if (y % 96 < 5) { o.h = 10; o.L = 0.88; } } else if (f > 12 && p < 16) o.L -= 0.2;
    const soot = vnoise(x / 9, y / 110, s + 46); if (soot > 0.58) o.L -= (soot - 0.58) * 0.8;
    return o;
  },
  marbre(x, y, { f, seed: s }) {
    const dx = ((x % 80) + 80) % 80, dy = y % 112, e = Math.min(dx, 79 - dx, dy, 111 - dy), vein = Math.abs(vnoise((x + fbm(x / 20, y / 20, s) * 50) / 30, y / 44, s + 3) - 0.5);
    const o = { h: e < 3 ? 6 : e < 5 ? 3 : e < 7 ? 5 : 4 + fbm(x / 14, y / 14, s), L: 0.62 - (e >= 3 && e < 5 ? 0.18 : 0) + (hash(Math.floor(x / 80), Math.floor(y / 112), s) - 0.5) * 0.08, m: 2 };
    if (e === 5) { o.m = 3; o.L = 0.62; }
    if (vein < 0.012) o.L -= 0.13;
    if (f < 9) { o.h = 6 - Math.abs(f - 4.5) * 0.8; o.L = 0.92 - f * 0.02; o.m = f > 5 && f < 8 ? 3 : 2; if (o.m === 3) o.L = 0.76; } else if (f < 11) o.L -= 0.22;
    const p = Math.abs(((x + 120) % 240) - 120); if (f > 12 && p < 14) { o.m = 2; o.h = 6 + Math.abs(Math.sin(p * 0.9)) * 2.4; o.L = 0.84; if (y % 224 < 7) { o.m = 3; o.L = 0.7; } } else if (f > 12 && p < 17) o.L -= 0.2;
    const cr = Math.abs(vnoise(x / 40, y / 44, s + 44) - 0.5); if (cr < 0.008) { o.h -= 3; o.L -= 0.18; }
    return o;
  },

  ardoise(x, y, { f, seed: s }) { const o = scales(x, y, s + 80, 23, 15), moss = fbm(x / 26, y / 30, s + 90) > 0.63 && vnoise(x / 2.4, y / 2, s + 91) > 0.5; o.h *= 0.6; o.L = moss ? 0.5 : 0.16 + o.L * 0.46; o.m = moss ? 3 : 2; return frame(o, f, y); },
  laiton(x, y, { f, seed: s }) {
    const o = plates(x, y, s + 80, 74, 58), k = 210, gx = Math.floor(x / k), gy = Math.floor(y / k), cx = (hash(gx, gy, s) * 0.4 + 0.3) * k, cy = (hash(gx, gy, s + 1) * 0.4 + 0.3) * k, px = x - gx * k - cx, py = y - gy * k - cy, R = Math.hypot(px, py), r = 34 + hash(gx, gy, s + 2) * 26, a = Math.atan2(py, px), teeth = Math.round(r / 3.4);
    o.h *= 0.6; o.L = 0.16 + o.L * 0.46; o.m = o.m === 3 ? 3 : 2;
    // Des roues dorment dans l'épaisseur du mur.
    const rim = r + (Math.sin(a * teeth) > 0 ? 6 : 0); if (R < rim) { const spoke = Math.abs(Math.sin(a * 3)) * R; if (R > r - 9 || R < 11 || spoke < 5) { o.h = 8 - (R < 5 ? 4 : 0); o.L = 0.72 + (R > r - 2 ? 0.08 : 0); o.m = 2; } else { o.h = 1; o.L = 0.24; } } else if (R < rim + 3) o.L -= 0.16;
    return frame(o, f, y);
  },
  pave(x, y, { f, seed: s }) {
    const o = bricks(x, y, s + 80, 20, 9), gx = Math.floor(x / 104), gy = Math.floor(y / 116), wx = x - gx * 104 - 52, wy = y - gy * 116 - 58;
    o.h *= 0.7; o.L = 0.14 + o.L * 0.48; o.m = 2;
    if (hash(gx, gy, s + 15) > 0.42 && Math.abs(wx) < 25 && wy > -40 && wy < 40) { const arch = wy < -16 ? Math.hypot(wx, wy + 16) : Math.abs(wx); if (arch < 24) { if (arch > 18 || wy > 34) { o.h = 7; o.L = 0.74; } else { const b = bricks(x + 4, y + 2, s + 88, 15, 8); o.h = b.h * 0.5; o.L = 0.08 + b.L * 0.36; const crack = hash(gx, gy, s + 16) > 0.8 && Math.abs(wx + Math.sin(wy / 6) * 4) < 1.6; if (crack) { o.m = 3; o.L = 0.9; } } } }
    return frame(o, f, y);
  },
  houille(x, y, { f, seed: s }) {
    const o = strata(x * 0.7, y * 0.7, s + 80), p = Math.abs(((x + 88) % 176) - 88), q = ((y % 118) + 118) % 118;
    o.h *= 0.6; o.L = 0.1 + o.L * 0.42; o.m = 2;
    // Boisage : montants, chapeaux, et les planches qui retiennent le reste
    if (p < 7) { o.h = 6 + Math.sqrt(49 - p * p) * 0.8; o.L = 0.62 - p * 0.02 + (vnoise(x / 1.8, y / 22, s + 90) - 0.5) * 0.3; o.m = 3; } else if (p < 9) o.L -= 0.12;
    if (q < 9 && p >= 7) { o.h = 8 - Math.abs(q - 4.5) * 0.6; o.L = 0.58 + (vnoise(x / 22, y / 1.6, s + 91) - 0.5) * 0.3; o.m = 3; } else if (q < 12 && p >= 7) o.L -= 0.12;
    return frame(o, f, y);
  },
  coron(x, y, { f, seed: s }) {
    const o = bricks(x, y, s + 80, 19, 9), dado = ((y % 192) + 192) % 192;
    o.h *= 0.7; o.L = 0.12 + o.L * 0.5; o.m = 2;
    if (dado > 116) { const k = ((x % 14) + 14) % 14; o.h = k < 1 ? 2 : 5; o.L = 0.42 + (vnoise(x / 1.6, y / 30, s) - 0.5) * 0.14 - (k < 1 ? 0.16 : 0); if (dado < 121) { o.h = 7; o.L = 0.62; } o.m = 3; }
    return frame(o, f, y);
  },
  beffroi(x, y, { f, seed: s }) {
    const k = ((x % 13) + 13) % 13, o = { h: k < 1 ? 1 : 4, L: 0.46 + (vnoise(x / 1.7, y / 34, s) - 0.5) * 0.24 - (k < 1 ? 0.2 : 0) + (hash(Math.floor(x / 13), 2, s) - 0.5) * 0.12, m: 3 };
    // Croix de Saint-André, à chaque travée
    const W = 168, H = 150, ux = ((x % W) + W) % W, uy = ((y % H) + H) % H, a = Math.abs(ux / W - uy / H) * W * 0.67, b = Math.abs(ux / W + uy / H - 1) * W * 0.67, e = Math.min(ux, W - ux), g = Math.min(uy, H - uy), beam = Math.min(a, b, e, g);
    if (beam < 6) { o.h = 8 + (6 - beam) * 0.3; o.L = 0.72 + (vnoise(x / 5, y / 5, s + 3) - 0.5) * 0.24; } else if (beam < 9) o.L -= 0.14;
    return frame(o, f, y);
  },
  mure(x, y, { f, seed: s }) {
    const W = 128, H = 144, gx = Math.floor(x / W), gy = Math.floor(y / H), ux = x - gx * W - 64, uy = y - gy * H - 60, o = strata(x * 0.8, y * 0.8, s + 80);
    o.h *= 0.6; o.L = 0.1 + o.L * 0.4; o.m = 2;
    // Une arche sur deux a été fermée à la brique, de ce côté-ci.
    const arch = uy < 0 ? Math.hypot(ux, uy) : Math.abs(ux); if (uy < 62 && arch < 44) { if (arch > 36) { o.h = 7; o.L = 0.62 - (((Math.atan2(uy, ux) * 6 + 60) % 1) < 0.14 ? 0.18 : 0); } else if (hash(gx, gy, s + 6) > 0.36) { const b = bricks(x, y, s + 88, 15, 8); o.h = b.h * 0.6; o.L = 0.1 + b.L * 0.42; o.m = 3; } else { o.h = 0.5; o.L = 0.12; } } else if (arch < 47 && uy < 62) o.L -= 0.12;
    return frame(o, f, y);
  },
  envers(x, y, { f, seed: s }) { const o = print(x, y, s + 80, 2.1); return frame({ h: o.h * 0.5, L: 0.2 + o.L * 0.46, m: 2 }, f, y); },
  velours(x, y, { f, seed: s }) {
    const dy = ((y % 176) + 176) % 176, low = dy > 112, w = x + Math.sin(y / 70) * 3, o = { h: 3, L: 0.5, m: 2 };
    if (low) { const dx = ((x % 64) + 64) % 64, e = Math.min(dx, 63 - dx, dy - 112, 175 - dy); o.h = e < 2 ? 6 : e < 7 ? 5 : e < 9 ? 2 : 4; o.L = 0.44 + (e < 2 ? 0.14 : e >= 7 && e < 9 ? -0.14 : 0) + (vnoise(x / 2, y / 24, s) - 0.5) * 0.1; if (e === 6) { o.m = 3; o.L = 0.6; } }
    else { const fold = Math.sin(w / 9 + vnoise(x / 40, 0, s) * 4); o.h = 4 + fold * 2.6; o.L = 0.52 + fold * 0.15; const q = Math.hypot(((x % 48) + 48) % 48 - 24, (dy % 56) - 28); if (Math.abs(q - 9) < 1.2 || q < 2.6) { o.m = 3; o.L = 0.52 + fold * 0.12; } }
    if (dy > 106 && dy < 113) { o.m = 3; o.h = 8; o.L = 0.74 - (dy - 106) * 0.03; }
    return frame(o, f, y);
  },
};
