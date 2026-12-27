// Ce que les armes lancent, tracent et laissent derrière elles, peint au pixel.
import { hash, paint } from './pixels.js';

const GOLD = [0xfffbe6, 0xffe39a, 0xf2b84c, 0xa86a2c], STEEL = [0xeef4f2, 0xaebfc1, 0x6f7f8f, 0x262a3c];

/** Une flèche de l'Arc-harpe : une corde qui file, et sa note au bout. */
export const arrow = () => paint(30, 7, (x, y) => {
  const d = Math.abs(y - 3), tail = x / 29;
  if (x > 23) return d <= (29 - x) * 0.55 ? (d < 1 ? 0xffffff : 0xf2c67c) : -1;
  if (x > 3 && x < 8 && d < 3 && (x + d) % 2 === 0) return 0xd8fff4;            // l'empennage
  return d < 1 && (x > 9 || hash(x, y, 3) < tail * 2.4) ? (x > 16 ? 0xffffff : 0x9ff5e6) : -1;
});

/** Le trait chargé : les cordes tirées toutes ensemble. */
export const bolt = () => paint(62, 15, (x, y) => {
  const d = Math.abs(y - 7), t = x / 61;
  if (x > 47) return d <= (61 - x) * 0.5 ? (d < 2 ? 0xffffff : d < 4 ? 0xfff0c6 : 0xf2c67c) : -1;
  const strand = Math.abs(d - 3 * (1 - t) - 1.4);
  if (strand < 0.7 && hash(x, y, 8) < t * 1.7) return t > 0.5 ? 0xfff0c6 : 0xf2c67c;
  return d < 1 && hash(x, y, 5) < t * 2 ? 0xffffff : -1;
});

/** Trois fentes, pour qu'elles ne se ressemblent pas. */
export const crack = (n) => {
  const branches = [];
  for (let b = 0; b < 3; b++) {
    let x = 11, y = 11, a = b * 2.1 + n * 0.8;
    for (let i = 0; i < 9; i++) {
      branches.push([x, y, 1 - i / 9]);
      a += (hash(i, b, n + 40) - 0.5) * 1.5;
      x += Math.cos(a) * 1.15; y += Math.sin(a) * 1.15;
    }
  }
  return paint(23, 23, (x, y) => {
    let near = 9, wide = 0;
    for (const [bx, by, w] of branches) { const d = Math.hypot(x - bx, y - by) - w * 0.8; if (d < near) { near = d; wide = w; } }
    return near < 0.35 ? (wide > 0.55 ? 0xffffff : 0xffe0b0) : near < 1 ? 0x2a1220 : -1;
  });
};

/** L'anneau de la mesure, celui qui se referme avant le bon moment. */
export const measure = () => paint(64, 64, (x, y) => {
  const dx = x - 31.5, dy = y - 31.5, r = Math.hypot(dx, dy), beat = (Math.atan2(dy, dx) / Math.PI * 8 + 16) % 2;
  return r > 28.4 && r < 30.4 ? 0xffffff : r > 25 && r <= 28.4 && beat < 0.22 ? 0xffd8b0 : -1;
});

/** Le Cadran tranchant vu de face, quand il vole : huit dents, un cercle d'heures, deux aiguilles. */
export const disc = () => paint(34, 34, (x, y) => {
  const dx = x - 16.5, dy = y - 16.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), tooth = ((a / Math.PI) * 4 + 8) % 1, edge = 12.4 + 4 * (1 - tooth);
  if (r > edge) return -1;
  if (r > 11.2) return r > edge - 1.2 ? STEEL[0] : dx + dy < 0 ? STEEL[1] : STEEL[2];
  if (r > 10) return STEEL[3];
  if (r > 8 && ((a / Math.PI) * 6 + 12.2) % 1 < 0.36) return 0x4c2824;
  const hand = (angle, long) => { const along = dx * Math.cos(angle) + dy * Math.sin(angle), off = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)); return along > -2 && along < long && off < 0.9; };
  if (hand(-Math.PI / 2, 7.4) || hand(0.4, 5)) return 0x8a2434;
  return r < 1.6 ? GOLD[2] : dx + dy < -4 ? 0xfff6d8 : dx + dy > 7 ? 0xc9a06a : 0xf0dcae;
});

/** Le cadran de lumière du Treizième Coup : douze heures, et une place pour celle de trop. */
export const face = () => paint(172, 172, (x, y) => {
  const dx = x - 85.5, dy = y - 85.5, r = Math.hypot(dx, dy), turn = ((Math.atan2(dy, dx) / (Math.PI * 2)) * 12 + 15) % 12, off = Math.abs(turn - Math.round(turn));
  if (r > 81 && r < 84) return GOLD[1];
  if (r > 77 && r < 78.4) return GOLD[3];
  const quarter = Math.round(turn) % 3 === 0;
  if (r > (quarter ? 58 : 65) && r < 74 && off * r * 0.52 < (quarter ? 2.2 : 1.1)) return quarter ? GOLD[0] : GOLD[2];
  if (r > 70 && r < 74 && ((turn * 5) % 1) * r < 9) return GOLD[3];
  const petal = 30 + 9 * Math.cos(turn * Math.PI);
  return Math.abs(r - petal) < 0.9 ? GOLD[3] : -1;
});

/** Son aiguille. */
export const needle = () => paint(17, 80, (x, y) => {
  const d = Math.abs(x - 8), t = 1 - y / 79, wide = t > 0.72 ? (1 - t) * 24 : t > 0.6 ? (t - 0.6) * 56 : 1.4;
  if (t > 0.6 && t < 0.9 && d < wide - 2.4) return -1;                     // elle est ajourée
  return d <= wide ? (d < 1 ? GOLD[0] : GOLD[1]) : -1;
});

/** Là où partira le Ricochet : trois chevrons qui s'affinent. */
export const aimMark = () => paint(38, 19, (x, y) => {
  const d = Math.abs(y - 9);
  for (let i = 0; i < 3; i++) { const u = x - 2 - i * 10 + d, w = 4.4 - i * 0.7; if (d < 9 - i * 1.8 && u >= 9 && u < 9 + w) return u < 10 ? 0x1f5a6e : i === 2 ? 0xffffff : i ? 0xaef5e6 : 0x4fd0c8; }
  return -1;
});

/** La déchirure de la Faille, quatre images : ses bords remuent, et on voit la nuit au travers. */
export const RIFT = [26, 48];
export const rift = () => paint(26 * 4, 48, (x, y) => {
  const n = Math.floor(x / 26), u = x % 26 - 12.5, v = (y - 23.5) / 23, a = n * Math.PI / 2;
  if (Math.abs(v) > 1) return -1;
  const wave = Math.sin(v * 7 + a) * 1.6 + Math.sin(v * 15 - a * 2) * 0.7, half = 7.2 * (1 - v * v) ** 0.8 + Math.sin(v * 11 + a) * 0.6, d = Math.abs(u - wave) - half;
  if (d > 1.6) return hash(x, y, 9) > 0.985 && d < 4 ? 0xb07cf0 : -1;
  if (d > 0.5) return 0x8a4ae0;
  if (d > -0.7) return 0xf2e4ff;
  if (d > -1.8) return 0xb07cf0;
  return hash(x - n * 26, y, 21) > 0.95 ? 0xf2e4ff : d > -3.4 ? 0x3d1c74 : 0x120828;
});

/** Une grosse luciole, quatre battements d'ailes. */
export const BUG = [24, 22];
export const firefly = () => paint(24 * 4, 22, (x, y) => {
  const n = Math.floor(x / 24), u = x % 24 - 11.5, v = y - 13, beat = [1, 0.45, -0.2, 0.45][n];
  const tail = Math.hypot((u + 1.5) / 4.6, v / 3.6), head = Math.hypot(u - 4.6, v + 1.4);
  if (tail < 1) return tail < 0.45 ? 0xffffff : tail < 0.75 ? 0xfff2b0 : 0xffc45a;
  if (head < 2.7) return u > 5 && v < -1 && head < 1.9 ? 0xffe0a0 : 0x4a2c3a;
  if (tail < 1.28) return 0x6a3a2c;
  for (const s of [0, 1]) {                                                       // deux ailes, qui montent et descendent
    const a = -1.1 - beat * 0.7 - s * 0.5, wx = u * Math.cos(a) + (v + 3) * Math.sin(a), wy = -u * Math.sin(a) + (v + 3) * Math.cos(a), e = Math.hypot((wx - 5.4) / 5.6, wy / 2.1);
    if (e < 1) return e > 0.72 ? 0xaef5e6 : (Math.round(wx) % 3 === 0 ? 0x9fd8d8 : 0xe8fffa);
  }
  return (Math.abs(u - 7.4 - (v + 5) * -0.4) < 0.6 && v < -3 && v > -8) ? 0x4a2c3a : -1;
});

/** Toutes, sous le nom que le jeu leur donne ; un second terme quand c'est une planche. */
export const ARMORY = {
  fleche: [arrow], 'trait-or': [bolt], 'felure-0': [() => crack(0)], 'felure-1': [() => crack(1)], 'felure-2': [() => crack(2)], mesure: [measure],
  'cadran-vole': [disc], 'cadran-lumiere': [face], 'aiguille-lumiere': [needle], visee: [aimMark], 'faille-ouverte': [rift, RIFT], luciole: [firefly, BUG],
};
