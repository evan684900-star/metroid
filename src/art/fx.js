// Lumières et particules.
import { canvas, css, hash, paint, wave } from './pixels.js';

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

/** L'étoile de la parade : quatre longues branches effilées, un cœur blanc. */
export const gleam = () => paint(47, 47, (x, y) => {
  const u = Math.abs(x - 23), v = Math.abs(y - 23), far = Math.max(u, v), thin = Math.min(u, v), k = thin * 1.0 + 0.12 * far - 2.9 * (1 - far / 24) ** 1.4, r = Math.hypot(u, v);
  if (r < 4.2 || k < -1.15) return 0xffffff;
  if (k < -0.35 && far < 21) return 0xfff0b8;
  return k < 0.5 && far < 23.5 ? 0xffb63a : -1;
});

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

// --- Combat et pouvoirs ------------------------------------------------------

/** Éclat d'impact : une étoile irrégulière qui s'ouvre puis se vide. */
export const IMPACT = { size: 44, frames: 4 };
export function impactSheet() {
  const { size: S, frames } = IMPACT, c = canvas(S * frames, S), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(paint(S, S, (x, y) => {
      const dx = x - S / 2 + 0.5, dy = y - S / 2 + 0.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      let ray = 0;
      for (let i = 0; i < 7; i++) {
        const at = i * 0.898 + 0.35, long = [16, 21, 12, 19, 14, 22, 11][i] * [0.55, 0.95, 1, 1][f];
        const off = Math.abs(Math.atan2(Math.sin(a - at), Math.cos(a - at))) * r;
        if (r < long && r > [0, 0, long * 0.4, long * 0.72][f] && off < 2.3 * (1 - r / long) + 0.35) ray = Math.max(ray, 1 - r / long);
      }
      const core = r < [7, 5, 0, 0][f];
      if (!ray && !core) return -1;
      return core || ray > 0.55 ? 0xffffff : ray > 0.25 ? 0xfff0c8 : 0xf4b45c;
    }), f * S, 0);
  }
  return c;
}

/** Entaille : le trait que laisse un coup en travers de sa cible. */
export const GASH = { width: 84, height: 13, frames: 5 };
export function gashSheet() {
  const { width: W, height: H, frames } = GASH, c = canvas(W * frames, H), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const tail = [0, 0, 0.12, 0.4, 0.68][f], head = [0.72, 1, 1, 1, 1][f], fat = [5, 4.4, 2.8, 1.7, 0.9][f];
    ctx.drawImage(paint(W, H, (x, y) => {
      const t = (x + 0.5) / W;
      if (t < tail || t > head) return -1;
      const half = fat * Math.sin(Math.PI * t) ** 1.4 * (0.82 + 0.18 * Math.sin(t * 31 + f)), d = Math.abs(y - H / 2 + 0.5 - Math.sin(t * 3.1) * 1.1);
      return d > half + 0.25 ? -1 : d < half * 0.5 ? 0xffffff : d < half * 0.8 ? 0xfff0c8 : 0xf4b45c;
    }), f * W, 0);
  }
  return c;
}

/** Croissant sonore de l'Onde spectrale. */
export const WAVE = { width: 44, height: 64, frames: 4 };
export function waveSheet() {
  const { width: W, height: H, frames } = WAVE, c = canvas(W * frames, H), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(paint(W, H, (x, y) => {
      const v = (y - H / 2 + 0.5) / (H / 2);
      if (Math.abs(v) > 0.98) return -1;
      const front = W - 5 - 22 * v * v;
      for (let ring = 0; ring < 3; ring++) {
        const off = front - ring * 9 - Math.sin(v * 9 + f * 1.57 + ring) * 1.3 - x, wide = (3.4 - ring) * (1 - v * v * 0.8);
        if (Math.abs(v) < 0.98 - ring * 0.2 && off > -0.5 && off < wide) return [0xffffff, 0xaef5e6, 0x4fd0c8, 0x1f7d92][Math.min(3, ring + (off > wide * 0.5 ? 1 : 0))];
      }
      return -1;
    }), f * W, 0);
  }
  return c;
}

/** Trois entailles dans l'air. */
export const RIFT = { width: 76, height: 72, frames: 6 };
export function riftSheet() {
  const { width: W, height: H, frames } = RIFT, c = canvas(W * frames, H), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(paint(W, H, (x, y) => {
      for (let i = 0; i < 3; i++) {
        const start = i * 0.9, open = Math.max(0, Math.min(1, (f + 0.6 - start) / 1.4)), close = Math.max(0, (f - 2.6 - i * 0.5) / 3);
        const t = (y - 4 - i * 3) / (H - 14);
        if (t < close || t > open) continue;
        const cx = 16 + i * 18 + (0.5 - t) * 22 + Math.sin(t * 11 + i * 2) * 1.6, half = 4.6 * Math.sin(Math.PI * Math.min(1, t * 1.02)) * (1 - close) + 0.5;
        const d = Math.abs(x - cx) / half;
        if (d < 1) return d < 0.35 ? 0x0b0418 : d < 0.62 ? 0x5a2a9a : d < 0.85 ? 0xb07cf0 : 0xf2e4ff;
      }
      return -1;
    }), f * W, 0);
  }
  return c;
}

/** Orbe que crachent les esprits ; quatre couleurs, du cœur au bord. */
export const ORB = { size: 18, frames: 4 };
export const ORB_COLORS = { orb: [0xffffff, 0xffd0c0, 0xe04a5a, 0x7a1840], 'orb-souffle': [0xffffff, 0xe6ffc4, 0x86c878, 0x24604a], 'orb-note': [0xffffff, 0xe6ccff, 0x9a62e0, 0x3d1c74], 'orb-eclair': [0xffffff, 0xc4f6ff, 0x52b4f0, 0x1c4a94], 'orb-encre': [0xc8c0ff, 0x7a6ad8, 0x2c2068, 0x0c0820], 'orb-ami': [0xffffff, 0xfff0c0, 0xf0c060, 0x7a5020] };
export function orbSheet([core, inner, body, edge]) {
  const { size: S, frames } = ORB, c = canvas(S * frames, S), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(paint(S, S, (x, y) => {
      const dx = x - 8.5, dy = y - 8.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rim = 6 + Math.sin(a * 3 + f * 1.57) * 1.4;
      if (r > rim) return -1;
      return r < 2 ? core : r < 3.6 ? inner : r < rim - 1.2 ? body : edge;
    }), f * S, 0);
  }
  return c;
}

/** Fumée des voiles d'ombre : une nappe qui boucle dans les deux sens. */
export function veil() {
  const S = 96, k = (Math.PI * 2) / S;
  return paint(S, S, (x, y) => {
    const n = Math.sin(x * k * 2 + Math.sin(y * k) * 2) * 0.4 + Math.sin(y * k * 3 + Math.sin(x * k * 2) * 1.6) * 0.35 + Math.sin((x + y) * k * 5) * 0.16 + Math.sin((x * 2 - y) * k * 4 + 2) * 0.14;
    return n > 0.62 ? 0x8f5fd0 : n > 0.4 ? 0x53308e : n > 0.05 ? 0x2a1656 : n > -0.4 ? 0x160b34 : 0x0a0520;
  });
}

/** Cicatrice lumineuse posée sur un mur blessé. */
export function scar(w, h) {
  return paint(w, h, (x, y) => {
    for (let i = 0; i < 3; i++) {
      const t = (y - 3 - i * 4) / (h - 14);
      if (t < 0 || t > 1) continue;
      const cx = w * (0.26 + i * 0.24) + (0.5 - t) * w * 0.34 + Math.sin(t * 9 + i * 2.1) * 1.3, half = 2.5 * Math.sin(Math.PI * t) + 0.3, d = Math.abs(x - cx);
      if (d < half) return d < half * 0.45 ? 0xf2e4ff : d < half * 0.75 ? 0xb07cf0 : 0x5a2a9a;
    }
    return -1;
  });
}

/** Petite braise d'Echo, ou de vie, lâchée par un ennemi. */
export const mote = (colors) => paint(7, 7, (x, y) => {
  const d = Math.abs(x - 3) + Math.abs(y - 3);
  return d > 3 ? -1 : colors[d];
});

// --- Menaces des ennemis et des boss ---------------------------------------------------

/** Vague de poussière et de pierres qui court au sol. */
export const TREMOR = { width: 38, height: 34, frames: 4 };
export function tremorSheet() {
  const { width: W, height: H, frames } = TREMOR, c = canvas(W * frames, H), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(paint(W, H, (x, y) => {
      const u = x / W, up = H - 1 - y, crest = (4 + 24 * u ** 1.7 * (1 - Math.max(0, u - 0.8) * 4.6)) * (0.78 + 0.34 * hash(Math.floor(x / 3), f, 5));
      if (up > crest) return hash(x >> 1, (y >> 1) + f * 9, 7) > 0.965 && up < crest + 9 && u > 0.35 ? 0xc9b7a0 : -1;
      const d = crest - up;
      return d < 2 ? 0xfff2d6 : d < 5 ? 0xd9b98e : d < 10 ? 0x9b7560 : hash(x >> 1, y >> 1, f) > 0.4 ? 0x5d4450 : 0x3b2c3d;
    }), f * W, 0);
  }
  return c;
}

/** Cercle de son, dessiné à plusieurs tailles pour garder un trait net en grandissant. */
export const HALO = { size: 300, radii: [10, 18, 28, 40, 52, 64, 78, 92, 106, 120, 133, 146] };
export function haloSheet() {
  const { size: S, radii } = HALO, c = canvas(S * radii.length, S), ctx = c.getContext('2d');
  radii.forEach((R, f) => {
    const side = Math.min(S, 2 * R + 10);
    ctx.drawImage(paint(side, side, (x, y) => {
      const dx = x - side / 2 + 0.5, dy = y - side / 2 + 0.5, r = Math.hypot(dx, dy);
      if (r > R + 3 || r < R - 9) return -1;
      const a = Math.atan2(dy, dx), front = R + Math.sin(a * 9 + f) * 1.1, d = front - r;
      if (d < -0.6) return -1;
      if (d < 1.1) return 0xffffff;
      if (d < 2.6) return 0x9a9a9a;
      return d > 5 && d < 6.2 && Math.sin(a * 13 + f * 2) > -0.2 ? 0x5e5e5e : -1;
    }), f * S + Math.floor((S - side) / 2), Math.floor((S - side) / 2));
  });
  return c;
}

/** Racine tordue ou côte brisée qui sort du sol. */
export const ROOT = { width: 34, height: 66, frames: 5 };
export function rootSheet([light, mid, dark, line], thorns) {
  const { width: W, height: H, frames } = ROOT, c = canvas(W * frames, H), ctx = c.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const tall = [14, 40, 62, 60, 60][f];
    ctx.drawImage(paint(W, H, (x, y) => {
      let best = -1;
      for (const [off, size, seed] of [[0, 1, 0], [-8, 0.55, 3], [8, 0.42, 6]]) {
        const h = tall * size, v = (H - 1 - y) / h;
        if (v > 1 || v < 0) continue;
        const cx = W / 2 + off * (1 - v * 0.3) + Math.sin(v * (thorns ? 6.5 : 2.4) + seed) * (thorns ? 3.4 : 5) * v, half = (thorns ? 5.4 : 4.6) * size ** 0.6 * (1 - v) ** 0.6 + 0.6, d = (x - cx) / half;
        if (Math.abs(d) < 1) { best = Math.abs(d) > 0.82 ? line : d < -0.25 ? light : d < 0.3 ? mid : dark; if (thorns && (y + seed) % 9 < 2 && d > -0.1) best = dark; continue; }
        // Épines, une à gauche, une à droite.
        const k = Math.floor((y + seed) / 8), side = k % 2 ? 1 : -1, tip = 3.6 * (1 - v) * (1 - Math.abs(((y + seed) % 8) - 3) / 4);
        if (thorns && v > 0.12 && Math.sign(d) === side && (Math.abs(d) - 1) * half < tip) best = side < 0 ? mid : line;
      }
      return best;
    }), f * W, 0);
  }
  return c;
}

/** Tranche de rayon, étirée sur toute sa longueur. */
export const ray = () => paint(32, 14, (x, y) => {
  const d = Math.abs(y - 6.5) + (hash(x, 1) - 0.5) * 1.2;
  return d < 2.4 ? 0xffffff : d < 4 ? 0xffd9c4 : d < 5.4 ? 0xe8505a : d < 6.6 ? 0x6e1434 : -1;
});

/** Caillou craché. */
export const pebble = () => paint(14, 13, (x, y) => {
  const dx = x - 6.5, dy = y - 6, r = Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 5) * 0.9;
  return r > 6 ? -1 : r > 5 ? 0x2a1c22 : dx + dy < -4 ? 0xd2ae8a : dx + dy < 2 ? 0x8f6d58 : 0x57413a;
});

/** Ce que l'air transporte, une case de 12 pixels par forme (voir world/Weather.js). */
export const AIR = { size: 12, frames: 13 };
const FLECKS = [
  ['#'], ['..-..', '.-o-.', '-o#o-', '.-o-.', '..-..'], ['.#.', '-#-', '.#.', '.o.', '.-.'],      // grain, spore, braise
  ['.##', '###', '##.'], ['####', '.##.'], ['##.', '###', '.##'], ['.#', '##', '#.'],      // feuille qui tournoie
  ['##', '.#'], ['.##', '##.'],                                                  // cendre
  ['##', '##'], ['#', '#'], ['##'],                                              // écaille qui miroite
];
export function airSheet() {
  const { size, frames } = AIR, c = canvas(size * frames, size), ctx = c.getContext('2d');
  const shade = { '#': 1, o: 0.6, '-': 0.22 };
  FLECKS.forEach((rows, i) => rows.forEach((row, y) => [...row].forEach((v, x) => {
    if (!shade[v]) return;
    ctx.fillStyle = css(0xffffff, shade[v]);
    ctx.fillRect(i * size + Math.floor((size - row.length) / 2) + x, Math.floor((size - rows.length) / 2) + y, 1, 1);
  })));
  ctx.drawImage(radial(size, 0xffffff, [[0, 1], [0.35, 0.8], [0.75, 0.25], [1, 0]]), (frames - 1) * size, 0);
  return c;
}

/** Lisière d'encre : des doigts noirs, des gouttes en avance. Se répète en hauteur. */
export function inkEdge() {
  const W = 72, H = 256, k = (Math.PI * 2) / H;
  return paint(W, H, (x, y) => {
    const tide = 34 + 13 * Math.sin(y * k * 3 + 1) + 9 * Math.sin(y * k * 7) + 6 * Math.sin(y * k * 17 + 2) + (hash(Math.floor(y / 2), 5) - 0.5) * 9;
    if (x > tide) return 0x040510;
    const cx = Math.floor(x / 9), cy = Math.floor(y / 9), r = hash(cx, cy, 8) * 4.2 * (x / tide) ** 2;
    return Math.hypot(x - cx * 9 - 4.5, y - cy * 9 - 4.5) < r ? 0x040510 : -1;
  });
}

// --- L'acte de la treizième heure ----------------------------------------------------------

/** Toile d'ombre tendue dans un passage : des fils qui rayonnent, et des ronds qui pendent. */
export function web(w, h, seed) {
  const cx = w / 2, cy = h * 0.42, arms = 13;
  return paint(w, h, (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy * 0.62), a = Math.atan2(dy * 0.62, dx), k = ((a / (Math.PI * 2) + 1) * arms) % 1, i = Math.floor(((a / (Math.PI * 2) + 1) * arms) % arms);
    const off = Math.min(k, 1 - k) * (r * Math.PI * 2) / arms, sag = r + Math.sin(k * Math.PI) * 3.4, turn = (sag + hash(i, seed, 5) * 3) % 8;
    if (off < 0.75) return r % 5 < 3.6 ? 0x6a5494 : 0x3a2a5e;
    if (turn < 1.05 && hash(i, Math.floor(sag / 8), seed) > 0.16) return turn < 0.6 ? 0x4a3874 : 0x2c2048;
    const n = hash(x, y, seed);
    return n > 0.42 ? 0x0c0818 : n > 0.3 ? 0x150e28 : -1;          // et la nuit collée entre les fils
  });
}

/** Rideau de pluie, qui se répète dans les deux sens. */
export const rain = () => paint(48, 64, (x, y) => {
  for (let i = 0; i < 7; i++) { const cx = Math.floor(hash(i, 1, 81) * 48), top = Math.floor(hash(i, 2, 81) * 64), long = 9 + Math.floor(hash(i, 3, 81) * 13), d = (y - top + 64) % 64; if (x === cx && d < long) return d > long - 4 ? 0xcfe6f2 : d > long / 2 ? 0x7fa6c0 : 0x476a88; }
  return -1;
});

/** Tige d'une presse : fonte graissée, une bague tous les seize pixels. */
export const piston = () => paint(10, 16, (x, y) => (y < 3 ? [0x140d0a, 0x4a3424, 0x8a6844, 0xd0a870, 0x8a6844, 0x6a4c30, 0x4a3424, 0x33241a, 0x20160f, 0x140d0a][x] : x < 2 || x > 7 ? -1 : [0, 0, 0x140d0a, 0x7c8698, 0xc2ccd8, 0x5c6678, 0x343c4c, 0x140d0a][x]));
