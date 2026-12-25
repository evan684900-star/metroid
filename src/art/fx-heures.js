// Ce que lancent les gardiens de la treizième heure, dessiné au pixel : linge, dents de
// roue, aiguilles, épingles, mousse et flammes.
import { canvas, css, hash } from './pixels.js';

const TAU = Math.PI * 2;
/** Une planche d'images : `ink(x, y, i)` rend une couleur, ou -1 pour rien. */
function sheet(w, h, frames, ink) {
  const c = canvas(w * frames, h), ctx = c.getContext('2d');
  for (let i = 0; i < frames; i++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = ink(x, y, i);
    if (v >= 0) { ctx.fillStyle = css(v); ctx.fillRect(i * w + x, y, 1, 1); }
  }
  return c;
}
const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];

/** Un petit drap plaqué par le vent, avec deux pinces et un ourlet rose. */
export const SHEET = { width: 52, height: 38, frames: 6 };
const LINEN = [0x4a5478, 0x7a88a4, 0xa8b6c4, 0xd6e0e0, 0xf6faf0];
export const sheetSheet = () => sheet(52, 38, 6, (x, y, i) => {
  const t = i / 6 * TAU, u = (x - 6) / 40;
  if (u < 0 || u > 1) return -1;
  const wave = Math.sin(u * 5.4 - t) * (1 + u * 3.4), top = 6 + wave, long = 21 + Math.sin(u * 3 - t + 1) * 2.6 - u * 2, v = (y - top) / long;
  const peg = (u > 0.86 && u < 0.93) || (u > 0.68 && u < 0.75);
  if (peg && y >= top - 4 && y < top + 3) return y < top - 2 ? 0xe0b070 : 0x9a6a3c;
  if (v < 0 || v > 1) return -1;
  if (v > 0.9 || u < 0.03 || u > 0.975 || v < 0.05) return 0x2e3452;
  if (v > 0.8) return Math.floor(x / 2 + y) % 2 ? 0xe08a94 : 0xf4c2be;
  const fold = 0.62 + Math.cos(u * 5.4 - t) * 0.3 + Math.sin(u * 15 + v * 3 - t) * 0.13 - v * 0.16;
  return pick(LINEN, fold);
});

/** Roue dentée : six images pour une dent, elle roule sans couture. */
export const COG = { size: 36, frames: 6 };
export const cogSheet = () => sheet(36, 36, 6, (x, y, i) => {
  const dx = x - 17.5, dy = y - 17.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - i / 6 * TAU / 8;
  const tooth = Math.cos(a * 8) > 0.05, out = tooth ? 16.6 : 12.8;
  if (r > out) return -1;
  if (r > out - 1.3) return 0x24140e;
  const spoke = Math.abs(Math.sin(a * 2)) * r < 2.1, light = -(dx + dy) / r / 1.414;
  if (r > 5 && r < 9.4 && !spoke) return r > 8.4 ? 0x24140e : -1;
  if (r < 2.4) return r < 1.3 ? 0x24140e : 0xffe6a8;
  const k = 0.5 + light * 0.36 + (r > 10.6 ? 0.1 : -0.06) + (hash(Math.round(a * 9), Math.round(r)) - 0.5) * 0.14;
  return pick([0x5a3420, 0x8a5a2c, 0xc08a44, 0xe8bc6c, 0xffe6a8], k);
});

/** Aiguille d'horloge, pointe à droite. */
const HAND = ['.....##...................', '....#oo#.......##.........', '#####..o########oo######..', 'ooooo..ooooooooo**ooooooo#', '#####..o########oo######..', '....#oo#.......##.........', '.....##...................'];
export const handImage = () => sheet(26, 7, 1, (x, y) => ({ '#': 0x5a3420, o: 0xf0c870, '*': 0xfff4d0 }[HAND[y][x]] ?? -1));

/** Épingle de couturier, tête rouge à l'arrière. */
const PIN = ['.##.............', '#rR#############', '#RR#wwwwwwwwwww#', '.##.############'];
export const pinImage = () => sheet(16, 4, 1, (x, y) => ({ '#': 0x3a2034, r: 0xffb0a8, R: 0xe0485a, w: 0xf4f0e4 }[PIN[y][x]] ?? -1));

/** Pince à linge. */
const PEG = ['###.....###', '#oo#####oo#', '.#ooo*ooo#.', '#oo#####oo#', '###.....###'];
export const pegImage = () => sheet(11, 5, 1, (x, y) => ({ '#': 0x4a2c1c, o: 0xd8a064, '*': 0xc8d4dc }[PEG[y][x]] ?? -1));

/** Bout de ruban tordu, larme de verre, trois confettis. */
const RIBBON = ['..##......', '.#rr#..##.', '#rR.#r#rr#', '#R..#rrR.#', '.#..#R##.#', '......#..#'];
export const ribbonImage = () => sheet(10, 6, 1, (x, y) => ({ '#': 0x541a2c, r: 0xffb090, R: 0xd85a48 }[RIBBON[y][x]] ?? -1));
const TEAR = ['...#...', '...#...', '..#w#..', '..#w#..', '.#wbb#.', '#wbbbb#', '#wbbbB#', '#bbbBB#', '.#BBB#.', '..###..'];
export const tearImage = () => sheet(7, 10, 1, (x, y) => ({ '#': 0x24406a, w: 0xffffff, b: 0x9fd0ff, B: 0x5a8ed0 }[TEAR[y][x]] ?? -1));
const SCRAPS = ['aa......', 'aa...bb.', '.....bbb', '..cc....', '.ccc..aa', '.......a'];
export const scrapsImage = () => sheet(8, 6, 1, (x, y) => ({ a: 0xffd070, b: 0xf4708a, c: 0x7fd0e0 }[SCRAPS[y][x]] ?? -1));

/** Colonne de mousse : la lessive déborde. */
export const COLUMN = { width: 34, height: 66, frames: 5 };
const FOAM = [0x5a7a9c, 0x9cc0d0, 0xd4ecec, 0xffffff];
export const foamSheet = () => sheet(34, 66, 5, (x, y, i) => {
  const grow = [0.16, 0.5, 0.86, 1, 0.95][i], top = 64 - 58 * grow;
  let best = -1, shade = 0;
  for (let k = 0; k < 26; k++) {
    const v = k / 26, cy = 64 - (64 - top) * v * 0.93, wide = 9 * (1 - v * 0.55) + 2, cx = 17 + (hash(k, 3) - 0.5) * wide * 1.5 + Math.sin(k + i * 1.3) * 1.2, r = 3 + hash(k, 7) * 4.4 * (1 - v * 0.35), d = Math.hypot(x - cx, y - cy);
    if (d < r && k >= best) { best = k; shade = d > r - 1 ? 0 : 0.55 - ((x - cx) + (y - cy)) / r * 0.42; }
  }
  return best < 0 ? -1 : pick(FOAM, shade);
});

/** Colonne de feu. */
export const blazeSheet = () => sheet(34, 66, 5, (x, y, i) => {
  const grow = [0.22, 0.6, 1, 0.94, 0.98][i], h = 62 * grow, v = (65 - y) / h;
  if (v < 0 || v > 1) return -1;
  const sway = Math.sin(v * 5 + i * 1.9) * 3.4 * v + Math.sin(v * 11 - i * 2.3) * 1.5 * v, half = (8.6 * Math.pow(1 - v, 0.62) + 1.2) * (0.86 + 0.24 * Math.sin(v * 9 + i * 2)), d = Math.abs(x - 17 - sway) / half;
  if (d > 1 || hash(x + i * 7, y) < (v - 0.7) * 1.2) return -1;
  const heat = (1 - d) * 0.9 + (1 - v) * 0.42;
  return heat > 1 ? 0xfff6d0 : heat > 0.72 ? 0xffd070 : heat > 0.46 ? 0xff8a34 : heat > 0.24 ? 0xd8402c : 0x7a1c30;
});
