// Les emblèmes de l'interface : armes, pouvoirs et gestes. Volontairement simples :
// une seule forme franche chacun, deux ou trois couleurs, un bord d'ombre en bas à
// droite et un vide d'un pixel entre les pièces. On doit les lire d'un coup d'œil.
import { paint } from './pixels.js';

export const EMBLEM = 24;

// [couleur, ombre]
const BONE = [0xf6eed8, 0xa9a1b4], GOLD = [0xffc45a, 0xb8702c], CYAN = [0x86ece0, 0x3390a0];
const VIOLET = [0xb98af6, 0x6a42b4], RED = [0xf0705a, 0x9c2a40];

/** Trait qui suit une courbe passant par `points`, d'épaisseur variable. */
function stroke(points, widths, steps = 9) {
  const P = [points[0], ...points, points.at(-1)], path = [];
  const n = points.length - 1;
  for (let i = 0; i < n; i++) for (let k = i ? 1 : 0; k <= steps; k++) {
    const t = k / steps, [a, b, c, d] = P.slice(i, i + 4);
    const at = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
    const u = ((i + t) / n) * (widths.length - 1), w = Math.min(widths.length - 2, Math.floor(u));
    path.push([at(0), at(1), widths[w] + (widths[w + 1] - widths[w]) * (u - w)]);
  }
  return (x, y) => {
    let best = 99;
    for (let i = 1; i < path.length; i++) {
      const [ax, ay, aw] = path[i - 1], [bx, by, bw] = path[i], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1e-6;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
      best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t) - aw - (bw - aw) * t);
    }
    return best;
  };
}
const line = (a, b, w, w2 = w) => stroke([a, b], [w, w2], 1);
const disc = (cx, cy, r, ry = r) => (x, y) => (Math.hypot((x - cx) / r, (y - cy) / ry) - 1) * Math.min(r, ry);
const join = (...s) => (x, y) => Math.min(...s.map((f) => f(x, y)));
const cut = (s, ...holes) => (x, y) => Math.max(s(x, y), ...holes.map((f) => -f(x, y)));
/** Un crochet ouvert vers le bas, et un triangle plein. */
const arc3 = (cx, cy, r = 5.2) => (x, y) => Math.max(Math.abs(Math.hypot(x - cx, y - cy) - r) - 1.4, y > cy + 0.4 ? cx - 1 - x : -9);
const poly3 = (a, b, c) => (x, y) => {
  const side = ([px, py], [qx, qy]) => ((x - px) * (qy - py) - (y - py) * (qx - px)) / Math.hypot(qx - px, qy - py), s = [side(a, b), side(b, c), side(c, a)];
  return Math.min(Math.max(...s), Math.max(...s.map((v) => -v)));
};
const mirror = (s) => (x, y) => s(EMBLEM - x, y);
const both = (s) => join(s, mirror(s));
/** Amande : deux arcs qui se rejoignent en pointe. */
const almond = (cx, cy, w, h) => { const R = (w * w + h * h) / (2 * h); return (x, y) => Math.max(Math.hypot(x - cx, y - cy - R + h), Math.hypot(x - cx, y - cy + R - h)) - R; };

const box = (cx, cy, w, h) => (x, y) => Math.max(Math.abs(x - cx) - w, Math.abs(y - cy) - h);
const ring = (cx, cy, r, w) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) - w;
/** Tourne une forme autour du centre, en degrés. */
const turn = (s, deg, cx = 12, cy = 12) => { const c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180); return (x, y) => s(cx + (x - cx) * c + (y - cy) * n, cy - (x - cx) * n + (y - cy) * c); };
/** Étoile à quatre branches. */
const star = (cx, cy, r) => (x, y) => ((Math.sqrt(Math.abs(x - cx) / r) + Math.sqrt(Math.abs(y - cy) / r)) ** 2 - 1) * r * 0.42;
/** Cloche : `top` son sommet, `h` sa hauteur, `w` la demi-largeur de sa bouche. */
const bell = (cx, top, h, w) => (x, y) => { const t = Math.max(0, Math.min(1, (y - top) / h)), half = w * (t < 0.72 ? 0.3 + 0.42 * Math.sqrt(t / 0.72) : 0.72 + 0.28 * ((t - 0.72) / 0.28) ** 1.4); return Math.max(Math.abs(x - cx) - half, top - y, y - top - h); };
const heart = both(join(disc(7.3, 8.4, 5), stroke([[7.6, 9.4], [12, 21]], [4.9, 0.3], 1), disc(12, 12, 3)));

/** Losange pointé en haut à droite. */
const kite = (cx, cy, w, l) => (x, y) => (Math.abs((x - cx) + (y - cy)) / Math.SQRT2 / w + Math.abs((x - cx) - (y - cy)) / Math.SQRT2 / l - 1) * w * 0.8;

/** Le capuchon d'Eon, lancé : deux pans au vent, deux yeux. */
const spirit = (color) => [
  [cut(join(disc(16.8, 11.6, 6, 7), stroke([[15, 7], [8, 6], [1.2, 8.6]], [2.6, 2, 0.3]), stroke([[15, 13.4], [8.4, 14], [2, 18]], [4.4, 2.6, 0.3])),
    line([16.5, 10.4], [16.5, 13.6], 0.9), line([19.9, 10.4], [19.9, 13.6], 0.9)), color],
];
/** Deux ailes déployées. */
const wings = (color) => [
  [both(stroke([[9.4, 18.6], [5.6, 15.4], [2.6, 10.6]], [2, 2.3, 0.5])), color],
  [both(stroke([[9.8, 12], [5.6, 7.6], [2, 1]], [1.9, 2.8, 0.4])), color],
];
const arc = (r, w) => stroke([-58, -29, 0, 29, 58].map((a) => [5 + r * Math.cos(a * Math.PI / 180), 12 + r * Math.sin(a * Math.PI / 180)]), [0.4, w, w, w, 0.4]);

const DRAWINGS = {
  // --- les règles d'une partie, et ses tombes
  tombe: [
    [cut(join(disc(12, 8.6, 6.4), box(12, 13.6, 6.4, 5.4)), line([12, 6], [12, 14.6], 0.9), line([9, 8.8], [15, 8.8], 0.9)), BONE],
    [join(box(12, 20.6, 9.6, 1.2), stroke([[4, 19.6], [3, 16.6]], [0.7, 0.3]), stroke([[20, 19.6], [21.2, 15.8]], [0.7, 0.3])), CYAN],
  ],
  soif: [
    [cut((x, y) => Math.min(disc(12, 14.6, 6.6)(x, y), poly3([12, 1.4], [17.4, 11.4], [6.6, 11.4])(x, y)), stroke([[8.4, 14.4], [9.4, 17.4], [12, 18.6]], [0.8, 0.9, 0.7])), CYAN],
    [line([3, 21.4], [21, 3.6], 1.3), RED],
  ],
  hate: [
    [cut(ring(14.4, 13, 6.6, 1.2), box(14.4, 4, 1, 1)), BONE], [box(14.4, 4, 1.4, 1.4), BONE],
    [join(line([14.4, 13], [14.4, 9], 0.9), line([14.4, 13], [17.6, 14.6], 0.9)), RED],
    [join(line([1.6, 8.6], [6, 8.6], 0.8), line([0.8, 13], [5, 13], 0.8), line([1.6, 17.4], [6, 17.4], 0.8)), GOLD],
  ],
  verre: [
    [cut(heart, stroke([[13.6, 2], [10.4, 8.4], [14, 11.6], [11, 21]], [0.9, 0.9, 0.9, 0.7])), CYAN],
    [join(line([18.4, 19], [20.6, 21.6], 0.8), line([4.6, 19.4], [2.8, 21.4], 0.8)), BONE],
  ],
  meute: [
    [cut(join(disc(8.4, 13, 5.6), poly3([3.4, 10], [4.2, 3.6], [8, 8]), poly3([13.4, 10], [12.6, 3.6], [8.8, 8])), disc(6.4, 12.6, 1.1), disc(10.4, 12.6, 1.1)), BONE],
    [cut(join(disc(17, 17, 4.6), poly3([13, 14.6], [13.8, 9.2], [16.6, 13]), poly3([21, 14.6], [20.4, 9.2], [17.4, 13])), disc(15.4, 16.8, 0.9), disc(18.8, 16.8, 0.9)), RED],
  ],
  chaine: [
    [stroke([[8.4, 15.6], [15.4, 8.6], [21.4, 2.6]], [1.8, 1.8, 0.3]), BONE],
    [join(ring(6, 18, 3.6, 1.1), ring(12.4, 18.8, 2.5, 1), ring(18, 18.8, 2.5, 1)), GOLD],
  ],
  'bourse-noire': [
    [cut(join(disc(12, 14.4, 7), box(12, 6.8, 2.6, 2.4), both(line([10, 4.6], [7, 2], 1, 0.4))), disc(15.4, 17.4, 2)), BONE],
    [disc(18.6, 21, 1.6), GOLD], [line([8.8, 8.2], [15.2, 8.2], 0.8), RED],
  ],
  encore: [
    [cut(ring(12, 12.6, 7.6, 1.4), poly3([12, 12.6], [22, 0], [22, 9.6])), BONE],
    [poly3([14.4, 2.4], [21, 5.2], [15.4, 9.6]), BONE],
    [join(line([12, 9], [12, 16.2], 1.1), line([8.4, 12.6], [15.6, 12.6], 1.1)), GOLD],
  ],
  'fiole-noire': [
    [cut(join(disc(12, 15.4, 6.8), box(12, 6.4, 2.2, 3.6), box(12, 2.8, 3.4, 1.1)), both(disc(9.4, 14.6, 1.6)), poly3([12, 16.4], [13.4, 18.8], [10.6, 18.8])), RED],
  ],
  puits: [
    [join(box(12, 11.4, 9, 1.4), box(12, 16.6, 7.2, 4.4)), BONE], [disc(12, 16.4, 3.6, 3), RED],
    [join(line([5.2, 10], [5.2, 3.4], 0.9), line([18.8, 10], [18.8, 3.4], 0.9), line([3.4, 3.4], [20.6, 3.4], 1.1)), GOLD],
    [line([12, 3.4], [12, 8.4], 0.6), GOLD],
  ],
  // --- poser le jeu sur l'écran d'accueil
  partager: [
    [cut(box(12, 14.6, 7.4, 7), box(12, 14.2, 5, 4.8), box(12, 8, 3, 2.4)), BONE],
    [join(line([12, 14.6], [12, 3.4], 1.1), line([12, 2.6], [8, 6.6], 1.1), line([12, 2.6], [16, 6.6], 1.1)), GOLD],
  ],
  ajouter: [
    [cut(box(12, 12, 9, 9), box(12, 12, 6.8, 6.8)), BONE],
    [join(line([12, 7.6], [12, 16.4], 1.2), line([7.6, 12], [16.4, 12], 1.2)), GOLD],
  ],
  avion: [
    [join(line([12, 3], [12, 20.4], 1.7, 1.1), line([12, 9.4], [3.2, 14.6], 1.5, 0.7), line([12, 9.4], [20.8, 14.6], 1.5, 0.7), line([12, 18.6], [8.2, 21], 1, 0.6), line([12, 18.6], [15.8, 21], 1, 0.6)), CYAN],
  ],
  // --- les deux façons de commencer, et le bestiaire
  melange: [
    [cut(turn(box(10.4, 13.6, 7.6, 7.6), 14), disc(6.6, 10.6, 1.7), disc(10.4, 13.6, 1.7), disc(14.2, 16.6, 1.7)), BONE],
    [star(19.4, 5, 4.4), GOLD],
  ],
  bestiaire: [
    [join(disc(12, 16.6, 5.6, 4.6), disc(8, 18.6, 3, 2.6), disc(16, 18.6, 3, 2.6)), BONE],
    [join(disc(3.8, 11.4, 2.3, 3), disc(8.8, 6, 2.4, 3.3), disc(15.2, 6, 2.4, 3.3), disc(20.2, 11.4, 2.3, 3)), RED],
  ],
  // --- armes
  epee: [
    [line([6.6, 17.4], [3, 21], 1.3), GOLD],
    [stroke([[7, 17], [16, 8], [22.4, 1.6]], [2.2, 2.2, 0.3]), BONE],
    [line([3.8, 13], [11, 20.2], 1.3), GOLD],
  ],
  spectrale: [
    [line([6.6, 17.4], [3, 21], 1.3), BONE],
    [stroke([[7.4, 16.8], [15, 13], [19.6, 7], [21, 1]], [1.8, 2.7, 2, 0.3]), CYAN],
    [line([4.6, 13.8], [10.2, 19.4], 1.3), BONE],
  ],
  lance: [
    [line([1.8, 22.2], [13, 11], 1.1), BONE],
    [kite(16.6, 7.4, 3.9, 8.2), VIOLET],
  ],
  faux: [
    [line([4, 22.4], [8.6, 3], 1.2), BONE],
    [stroke([[7.6, 3.4], [15, 2.6], [20.6, 7.6], [21.6, 17]], [1.8, 2.8, 2.4, 0.2]), RED],
  ],
  ciseaux: [
    [join(line([9, 16.4], [17.2, 1.6], 1.7, 0.4), line([15, 16.4], [6.8, 1.6], 1.7, 0.4)), BONE],
    [join(ring(6.6, 19, 2.6, 1.1), ring(17.4, 19, 2.6, 1.1)), RED],
  ],
  marteau: [
    [line([2.6, 21.4], [13, 11], 1.3), BONE],
    [turn(bell(13.6, 2, 14, 7.8), -42, 13.6, 9.6), GOLD],
    [disc(18.6, 15.2, 1.7), BONE],
  ],
  plume: [
    [line([2.6, 21.6], [7.4, 16.4], 0.5, 1.3), GOLD],
    [cut(stroke([[8, 15.6], [12.4, 10], [21.6, 1.6]], [1.8, 4.3, 0.4]), line([9, 14.6], [17.4, 6], 0.45)), BONE],
  ],
  ombrelle: [
    [stroke([[12, 12], [12, 19], [13.6, 21.8], [16.2, 21], [16.4, 18.8]], [0.9, 0.9, 0.9, 0.9, 0.8]), BONE],
    [(x, y) => Math.max(disc(12, 13, 10.6, 10)(x, y), y - 12.6 + Math.abs(Math.sin((x - 1.4) / 21.2 * Math.PI * 3)) * 2.2), VIOLET],
    [line([12, 0.6], [12, 2], 0.9), BONE],
  ],
  arc: [
    [join(stroke([[5, 2], [15.6, 5], [19.6, 12], [15.6, 19], [5, 22]], [1.1, 1.7, 2, 1.7, 1.1]), ring(5.4, 3.4, 2.4, 1.1)), GOLD],
    [line([4.4, 6.6], [4.4, 21], 0.6), CYAN], [line([9, 6.6], [9, 19], 0.55), BONE], [line([13, 7.4], [13, 17.6], 0.55), BONE],
  ],
  rivelaine: [
    [line([3, 21.6], [14.4, 9], 1.3), BONE],
    [stroke([[4.6, 3.4], [13, 5.6], [18.6, 10.6], [21, 19.4]], [0.3, 2.1, 2.1, 0.3]), CYAN],
  ],
  encensoir: [
    [join(disc(4.2, 3.6, 1.5), disc(7.2, 6.6, 1.2), disc(9.8, 9.2, 1.2)), BONE],
    [cut(disc(15.4, 15.4, 6.6), line([12.4, 12.8], [12.4, 18], 0.8), line([15.6, 11.8], [15.6, 19], 0.8), line([18.8, 12.8], [18.8, 18], 0.8)), GOLD],
    [disc(15.4, 15.4, 4.4), RED],
  ],
  cadran: [
    [(x, y) => { const a = Math.atan2(y - 12, x - 12), r = Math.hypot(x - 12, y - 12); return Math.max(r - 9.4 - 1.8 * Math.abs(Math.cos(a * 4)), 6.6 - r); }, BONE],
    [join(line([12, 12], [12, 7.4], 0.9), line([12, 12], [15.4, 13.8], 0.9)), RED],
  ],
  archet: [
    [stroke([[2.4, 19.4], [9.6, 9.6], [20.6, 1.8]], [1.4, 1.1, 0.5]), GOLD],
    [line([5.4, 21], [21.6, 4.8], 0.8), BONE],
  ],
  // --- pouvoirs
  onde: [[disc(4.4, 12, 2.5), BONE], [join(arc(7, 1.15), arc(11.6, 1.15), arc(16.2, 1.15)), CYAN]],
  gerbe: [
    [join(line([12, 22], [12, 7], 1.5, 0.9), both(stroke([[10, 21], [8.6, 14], [4, 8.6]], [1.4, 1, 0.7]))), CYAN],
    [join(disc(12, 4, 2.7), both(disc(3.6, 7, 2.3))), BONE],
  ],
  glas: [
    [bell(12, 1.4, 14, 8.2), GOLD],
    [join(line([3.4, 21.2], [20.6, 21.2], 1.1), disc(12, 17.6, 1.6)), CYAN],
  ],
  dash: spirit(VIOLET),
  saut: wings(GOLD),
  griffe: [[join(stroke([[10.6, 1.4], [8.4, 9], [1.8, 15.4]], [0.2, 1.7, 0.2]), stroke([[18, 2], [14.4, 12.4], [5.4, 21.6]], [0.2, 2.1, 0.2]), stroke([[22.4, 8], [19.6, 15.6], [13, 22.4]], [0.2, 1.7, 0.2])), VIOLET]],
  faille: [
    [turn(cut(almond(12, 12, 11.2, 5.2), almond(12, 12, 8, 2.4)), -90), VIOLET],
    [line([3.4, 17], [20.6, 7], 0.9), BONE], [ring(20.6, 6.8, 1.7, 0.8), BONE],
  ],
  ricochet: [
    [join(line([11, 13], [18.4, 5.6], 1.5), poly3([14.4, 3], [22, 2], [21, 9.6])), GOLD],
    [disc(7.6, 16.4, 5), CYAN],
  ],
  vision: [
    [cut(almond(12, 12, 11.4, 7.6), almond(12, 12, 8.6, 5)), GOLD],
    [disc(12, 12, 3.6), CYAN],
  ],
  essor: [
    [(x, y) => Math.max(disc(12, 11, 10.6, 9)(x, y), y - 10.4 + Math.abs(Math.sin((x - 1.4) / 21.2 * Math.PI * 2)) * 2), RED],
    [join(line([2.6, 11.4], [10.6, 21], 0.6), line([21.4, 11.4], [13.4, 21], 0.6), disc(12, 21.2, 2)), BONE],
  ],
  suspens: [
    [join(line([5, 2.6], [19, 2.6], 1.7), line([5, 21.4], [19, 21.4], 1.7)), GOLD],
    [(x, y) => Math.max(Math.abs(x - 12) - Math.abs(y - 12) * 0.78 - 0.9, Math.abs(y - 12) - 7.6), CYAN],
  ],
  braise: [
    [ring(12, 16, 6.2, 1.5), GOLD],
    [cut(both(join(disc(12, 12, 4.4), stroke([[9.4, 11], [13, 1.2]], [3.2, 0.2], 1))), disc(12, 13.4, 1.9)), RED],
  ],
  double: [
    [disc(8.6, 7.4, 4.4), CYAN], [line([8.6, 16], [8.6, 21], 5, 5.6), CYAN],
    [cut(disc(16.4, 7.4, 4.4), disc(8.6, 7.4, 5.6)), BONE], [cut(line([16.4, 16], [16.4, 21], 5, 5.6), line([8.6, 16], [8.6, 21], 6.2, 6.8)), BONE],
  ],
  filin: [
    [cut(join(arc3(16, 7.4), line([10.8, 7.4], [10.8, 12], 1.3)), box(8, 1, 1.4, 5)), BONE],
    [stroke([[16, 13.4], [15.4, 18], [9, 17], [5, 22]], [1.2, 1.1, 1.1, 1]), GOLD],
  ],
  plongee: [
    [cut(disc(12, 9.4, 8.4), disc(12, 9.4, 4.8)), GOLD], [disc(12, 9.4, 3.6), CYAN],
    [(x, y) => Math.abs(y - 21 - Math.sin(x * 0.75) * 1.1) - 1.2 + Math.max(0, Math.abs(x - 12) - 10.4), BONE],
  ],
  autrefois: [
    [(x, y) => Math.max(cut(disc(12, 13, 9), disc(12, 13, 6.2))(x, y), x - 11.2), VIOLET], [(x, y) => Math.max(cut(disc(12, 13, 9), disc(12, 13, 6.2))(x, y), 12.8 - x), GOLD],
    [stroke([[12, 8.6], [12, 13.4], [15.4, 15.4]], [0.8, 0.8, 0.8], 2), BONE],
  ],
  canari: [
    [join(disc(14.6, 7.6, 4.6), stroke([[13.4, 10], [10.6, 15], [2.6, 20.4]], [4.4, 5, 0.6])), GOLD],
    [line([19.8, 7.4], [22.6, 8.4], 1.5, 0.3), RED], [line([12, 20.4], [12, 23], 0.6), RED],
  ],
  envers: [
    [join(line([7, 21], [7, 8], 1.7), poly3([2.2, 9.4], [7, 1.8], [11.8, 9.4])), BONE],
    [join(line([17, 3], [17, 16], 1.7), poly3([12.2, 14.6], [17, 22.2], [21.8, 14.6])), VIOLET],
  ],
  // --- gestes
  bond: wings(BONE),
  esquive: spirit(BONE),
  poing: [
    [join(...[5.2, 9.7, 14.2, 18.6].map((x, i) => box(x, 8.4 + (i === 3 ? 0.7 : i ? 0 : 0.5), 1.75, 4.1)), box(12.6, 16.6, 7.6, 3.4)), BONE],
    [stroke([[3.4, 13.4], [8, 14.6], [14.6, 13.6]], [2, 2, 1.5]), GOLD],
    [join(line([12, 0.6], [12, 2.4], 0.7), line([4.4, 1.4], [5.4, 3], 0.7), line([19.6, 1.4], [18.6, 3], 0.7)), GOLD],
  ],
  agir: [[join(
    line([7.6, 12], [6.4, 5.4], 1.35), line([11, 11], [10.8, 3], 1.35), line([14.4, 11], [15.2, 3.8], 1.35), line([17.6, 13], [19.4, 7.4], 1.25),
    stroke([[9, 18], [5.6, 16.2], [3, 12.4]], [2, 1.6, 1.2]), line([12, 15], [12.4, 18], 5.4, 4),
  ), BONE]],
  carte: [
    [cut((x, y) => Math.max(Math.abs(x - 12) - 9.6, Math.abs(y - 12 - (Math.abs(((x + 4) % 12.8) - 6.4) - 3.2) * 0.5) - 7.4), line([8.8, 3], [8.8, 21], 0.6), line([15.2, 3], [15.2, 21], 0.6)), BONE],
    [disc(12, 11.4, 2.1), RED],
  ],
  // --- pages du carnet
  quetes: [
    [cut((x, y) => Math.max(Math.abs(x - 12) - 7.6, Math.abs(y - 12) - 9.4), line([8, 8], [16, 8], 0.75), line([8, 12], [16, 12], 0.75), line([8, 16], [13, 16], 0.75)), BONE],
    [join(line([3, 3.4], [21, 3.4], 1.8), line([3, 20.6], [21, 20.6], 1.8)), GOLD],
  ],
  sac: [
    [join(disc(12, 15, 8.8, 7.6), stroke([[8.6, 8.6], [12, 10], [15.4, 8.6]], [1.6, 2.4, 1.6])), GOLD],
    [join(line([7.4, 7], [16.6, 7], 1.2), stroke([[8, 5.4], [9.4, 2.4], [12, 3.8], [14.6, 2.4], [16, 5.4]], [1.4, 1.6, 1.8, 1.6, 1.4])), RED],
  ],
  recit: [
    [cut(join(box(7, 12.4, 5, 7.6), box(17, 12.4, 5, 7.6)), line([12, 5], [12, 20], 0.7), line([4.6, 9], [9.4, 9], 0.65), line([4.6, 12.4], [9.4, 12.4], 0.65), line([14.6, 9], [19.4, 9], 0.65), line([14.6, 12.4], [19.4, 12.4], 0.65), line([14.6, 15.8], [17.4, 15.8], 0.65)), BONE],
    [stroke([[12, 3], [12.4, 14], [10.6, 23]], [1.5, 1.5, 0.5]), RED],
  ],
  memoire: [
    [cut(both(join(disc(12, 15.6, 6.8), stroke([[9.6, 11], [12, 1.4]], [3.6, 0.2], 1), disc(12, 11, 4.4))), disc(12, 16.4, 3.4)), CYAN],
    [disc(12, 16.4, 2.2), BONE],
  ],
  soin: [[cut(heart, line([12, 1], [12, 5.6], 0.7, 0.4)), RED]],
  // --- la bourse et l'atelier de Dame Mitaine
  grelot: [
    [ring(12, 4.4, 1.9, 1.1), GOLD],
    [cut(disc(12, 14, 7.8), line([4, 15], [20, 15], 0.7), line([12, 15.4], [12, 19], 0.9, 1.4)), GOLD],
  ],
  fil: [
    [stroke([[18.6, 5.4], [10, 2.4], [3.6, 7.6], [9.6, 12.4], [18.6, 14.6], [17, 21.4]], [0.95, 0.95, 0.95, 0.95, 0.95, 0.6]), RED],
    [cut(line([20.6, 3.4], [4.4, 20.6], 1.9, 0.2), line([19.6, 4.5], [17.6, 6.6], 0.55)), BONE],
  ],
  pierre: [
    [turn(box(12, 18, 9.4, 2.9), -8), CYAN],
    [stroke([[2.4, 13.6], [12, 10.6], [21.6, 4]], [1.6, 2.2, 0.3]), BONE],
    [join(star(6, 5, 3.6), star(13.4, 3.4, 2.4)), GOLD],
  ],
  // --- les talismans de la treizième heure
  duvet: [
    [cut(stroke([[5, 20.6], [6.4, 11], [13, 5], [20.6, 3]], [0.6, 4.2, 4.4, 0.4]), stroke([[6.4, 18.4], [9, 12], [16, 6.6]], [0.5, 0.5, 0.2])), BONE],
    [line([2.6, 22.4], [5, 19.4], 0.8, 1), GOLD],
  ],
  cran: [
    [cut(join(disc(9.4, 14, 6.6), ...[0, 60, 120, 180, 240, 300].map((a) => turn(box(9.4, 6.4, 1.6, 2), a, 9.4, 14))), disc(9.4, 14, 2.6)), GOLD],
    [stroke([[21.6, 1.8], [20.4, 8], [15, 10.4]], [1.9, 1.7, 0.4]), BONE],
  ],
  meche: [
    [stroke([[4, 21.6], [12.6, 20.6], [6.8, 14.8], [14.4, 13]], [1.5, 1.5, 1.5, 1.3]), BONE],
    [join(disc(17, 9, 4), stroke([[15.4, 8.4], [18.6, 0.8]], [2.7, 0.2], 1)), RED],
    [disc(17, 10.4, 1.5), GOLD],
  ],
  souffleur: [
    [cut((x, y) => Math.max(Math.abs(x - 9.8) - 7.4, Math.abs(y - 12.6) - 9.2), line([5.6, 8], [14, 8], 0.65), line([5.6, 12], [11, 12], 0.65), line([5.6, 16], [13, 16], 0.65)), BONE],
    [line([21.8, 4.4], [13.6, 19.8], 1.7, 0.4), RED],
  ],
  choeur: [
    [join(disc(6.4, 18.2, 3.6, 3), disc(17, 16.2, 3.6, 3)), CYAN],
    [join(line([9, 18], [9, 5], 0.9), line([19.6, 16], [19.6, 3], 0.9), line([9, 5], [19.6, 3], 1.7)), GOLD],
  ],
  // --- ceux qui vont avec les gestes de la 4.8
  'grande-aiguille': [
    [ring(12, 12, 10, 1.4), GOLD],
    [join(poly3([10.6, 13], [13.4, 13], [12, 2.6]), disc(12, 13, 2.2)), BONE],
    [line([12, 13], [17, 16.4], 1), GOLD],
  ],
  battant: [
    [ring(12, 4.4, 2.8, 1.3), GOLD],
    [join(line([12, 7], [12, 16], 1.3), disc(12, 18, 4)), GOLD],
    [join(line([3, 12], [5.6, 14.6], 0.9), line([21, 12], [18.4, 14.6], 0.9), line([2, 18], [5.4, 18], 0.9), line([22, 18], [18.6, 18], 0.9)), BONE],
  ],
  'bocal-perce': [
    [cut(box(12, 14.2, 7, 7.8), box(12, 14.2, 5.2, 6)), BONE],
    [box(12, 4, 5.6, 1.4), GOLD],
    [join(disc(10, 16.4, 1.8), disc(14.4, 12, 1.5)), CYAN],
  ],
  // --- les talismans de Là-haut et de la chanson entière
  galibot: [
    [stroke([[6, 1.6], [7.4, 9], [16.6, 14.4], [18, 22]], [1.9, 1.9, 1.9, 1.9]), RED],
    [stroke([[18, 1.6], [16.6, 9], [7.4, 14.4], [6, 22]], [1.9, 1.9, 1.9, 1.9]), BONE],
    [disc(12, 11.8, 2.2), GOLD],
  ],
  crible: [
    [cut(disc(12, 12, 9), disc(9, 9, 1.5), disc(15, 9, 1.5), disc(9, 15, 1.5), disc(15, 15, 1.5)), BONE],
    [line([9, 9], [15, 15], 0.8), RED],
    [line([15, 9], [9, 15], 0.8), RED],
  ],
  laurier: [
    [join(...[-1, 1].map((s) => stroke([[12 + s * 2, 21], [12 + s * 8, 16], [12 + s * 8, 7]], [0.8, 0.7, 0.5]))), GOLD],
    [join(...[-1, 1].flatMap((s) => [[9, 18.6], [10.2, 13.6], [9.6, 8.6], [6.4, 4.4]].map(([x, y]) => disc(12 + s * x, y, 1.6, 2.4)))), GOLD],
    [disc(12, 11.4, 2.8), BONE],
  ],
  quatorze: [
    [cut(disc(12, 13, 9), disc(12, 6.8, 1.6)), GOLD],
    [join(line([8.2, 11.4], [8.2, 18], 0.9), line([15.6, 11.2], [12.2, 15.8], 0.8), line([12.2, 15.8], [17.4, 15.8], 0.8), line([15.8, 11.2], [15.8, 18.4], 0.9)), RED],
  ],
  ratelier: [
    [line([3, 4], [21, 4], 1.7), BONE],
    [stroke([[12, 4], [12, 13], [15.6, 18.6], [18.4, 14.6]], [1.5, 1.5, 1.4, 0.4]), CYAN],
    [stroke([[5.6, 4], [5.6, 8.6], [7, 10.8], [8.2, 9]], [0.9, 0.9, 0.8, 0.3]), GOLD],
  ],
  equipe: [
    [stroke([[2.4, 5], [8, 13], [16, 13], [21.6, 5]], [0.8, 0.8, 0.8, 0.8]), RED],
    [cut(join(disc(5.4, 12, 3.6), disc(18.6, 12, 3.6)), disc(5.4, 9.6, 0.9), disc(18.6, 9.6, 0.9)), BONE],
    [cut(disc(12, 16.6, 4.4), disc(12, 13.8, 1)), GOLD],
  ],
  cage: [
    [join(line([12, 1.6], [12, 4], 0.8), line([4.6, 21.4], [19.4, 21.4], 1.3), line([5.4, 10], [5.4, 21], 0.8), line([9.8, 5], [9.8, 21], 0.7), line([18.6, 10], [18.6, 21], 0.8), stroke([[5.4, 10.4], [7, 4.4], [17, 4.4], [18.6, 10.4]], [0.9, 0.9, 0.9, 0.9])), BONE],
    [join(disc(15, 13.2, 2.7), line([13, 12.6], [10.8, 11.8], 0.9, 0.2)), GOLD],
  ],
  paume: [
    [join(disc(12, 16, 5.4), line([7.6, 13.6], [5, 6.6], 1.4), line([10.6, 11.6], [9.8, 3.4], 1.4), line([13.8, 11.6], [14.6, 3.6], 1.4), line([16.6, 13.4], [19, 7], 1.3), line([7.4, 17.4], [3, 13.6], 1.4)), BONE],
    [disc(12, 16.2, 2), CYAN],
  ],
  jarre: [
    [cut(join(disc(12, 14.4, 7, 6.8), box(12, 6, 3, 2.4), box(12, 3.4, 4.8, 1)), stroke([[13.4, 2], [11.4, 8], [14.6, 12.4], [11.6, 17], [13.6, 22]], [0.7, 0.8, 0.8, 0.8, 0.6])), BONE],
    [join(disc(3.4, 21, 1.5), disc(20.8, 20.6, 1.7)), GOLD],
  ],
  // --- la garde-robe
  habit: [
    [cut((x, y) => Math.max(Math.abs(x - 12) - 4.4 - Math.max(0, y - 12) * 0.4, 11 - y, y - 22), line([12, 15], [12, 23], 0.6, 1.4)), VIOLET],
    [cut(join(disc(12, 7.2, 5.2, 6), stroke([[5.6, 13], [12, 11.4], [18.4, 13]], [1.4, 2.4, 1.4])), disc(12, 8.4, 2.6, 3.2)), BONE],
    [disc(12, 14.4, 1.2), GOLD],
  ],
  manteau: [
    [cut(join(disc(12, 7.4, 4.9, 5.8), (x, y) => Math.max(Math.abs(x - 12) - 4 - Math.max(0, y - 9) * 0.38, 9 - y, y - 21.8)), disc(12, 8.6, 2.5, 3), line([12, 14], [12, 22], 0.5, 1.2)), VIOLET],
    [disc(12, 13.2, 1.3), GOLD],
  ],
  echarpe: [
    [cut(disc(9.4, 7.4, 7.6, 5), disc(9.4, 5.4, 4.2, 2)), RED],
    [stroke([[13.6, 12.6], [14, 17], [19, 18.6], [22, 22.4]], [2, 2.6, 2.4, 0.5]), RED],
  ],
  aureole: [
    [cut(ring(12, 12, 8.4, 2), line([12, 12], [20.6, 3.4], 1.6), line([12, 12], [2, 16], 0.5), line([12, 12], [16, 23], 0.5), line([12, 12], [5, 2.6], 0.5)), GOLD],
    [disc(12, 12, 2), BONE],
  ],
  coiffe: [
    [join(box(12, 6.4, 5.2, 4.6), box(12, 18.8, 10.4, 1.6)), VIOLET],
    [box(12, 14.2, 5.2, 1.6), RED],
  ],
  reflet: [
    [turn(cut(disc(12, 12, 10.6), disc(8, 12, 10.2)), -28), CYAN],
    [star(7, 13.6, 5.4), BONE],
  ],
  sillage: [[star(16, 8, 7.4), GOLD], [star(7, 14.4, 5), GOLD], [star(12.4, 20, 3), BONE]],
  compagnon: [[cut(join(disc(12, 14, 7.6), stroke([[9, 10], [11, 5], [16, 1.4]], [4, 2.6, 0.2])), line([9, 12.6], [9, 15.4], 1), line([14.6, 12.6], [14.6, 15.4], 1)), CYAN]],
  // --- talismans
  'gant-long': [[join(line([11, 15], [11, 9], 4.4), disc(11, 7.6, 4.6, 6), line([14, 11.4], [19.4, 7.4], 2, 1.7)), RED], [box(11, 20.6, 5.2, 1.8), BONE]],
  metronome: [[(x, y) => Math.max(Math.abs(x - 11) - 3 - (y - 3) * 0.3, 3 - y, y - 21.4), GOLD], [join(line([11, 18.4], [18.6, 2.8], 0.8), disc(16.2, 7.8, 2)), BONE]],
  enclume: [[join(box(13.4, 7.8, 7, 2.9), line([8, 7.6], [1.4, 6.4], 2.4, 0.2), box(13, 13, 3.2, 3.4), box(13, 18.8, 7.4, 2.2)), BONE]],
  'dent-de-lait': [[cut(both(join(disc(9, 8.8, 5.6, 6.2), line([7.6, 12], [8.4, 21.4], 3.2, 0.7))), disc(12, 1.8, 2.2), disc(12, 20, 2.4, 5.6)), BONE]],
  'dernier-carre': [[(x, y) => Math.max(Math.abs(x - 14) - 6.8, 3.6 - y, y - 15.4 - 2.6 * Math.abs(((x * 0.62) % 2) - 1)), RED], [line([4.4, 1.6], [4.4, 22.4], 1.1), GOLD]],
  'front-haut': [[line([12, 13], [12, 23], 1.1, 0.2), BONE], [cut(join(disc(12, 7.6, 4.4), ...[0, 60, 120].map((a) => turn(line([12, 0.8], [12, 14.4], 1.5), a, 12, 7.6))), disc(12, 7.6, 3)), GOLD], [disc(12, 7.6, 2.1), RED]],
  chardon: [[join(...[-52, -26, 0, 26, 52].map((a) => turn(line([12, 13], [12, 2], 1.8, 0.4), a, 12, 14))), VIOLET], [disc(12, 14.4, 5, 3.8), CYAN], [line([12, 18.6], [12, 23], 1), CYAN]],
  sangsue: [[stroke([[3, 19.4], [3.6, 10], [11, 4.6], [18.4, 8.4], [15.6, 14.6]], [0.5, 2.6, 3.4, 3, 1.6]), CYAN], [join(disc(17.4, 19.6, 2.8), line([17.4, 19], [17.4, 14.6], 2.2, 0.2)), RED]],
  sablier: [[(x, y) => Math.max(Math.abs(y - 12) - 1.1 - Math.abs(x - 12) * 0.78, Math.abs(x - 12) - 7), CYAN], [join(box(2.8, 12, 1.5, 8.6), box(21.2, 12, 1.5, 8.6)), GOLD]],
  tisane: [[join(box(9.4, 16.6, 6, 5), (x, y) => Math.max(Math.abs(x - 9.4) - 2.4 - (y - 8) * 0.9, 8 - y, y - 13)), BONE], [stroke([[9.4, 6.6], [12, 2.6], [18, 5]], [0.7, 0.7, 0.7]), GOLD], [box(18.8, 9, 2.8, 3), RED]],
  diapason: [[join(stroke([[6.6, 1.6], [6.8, 8.6], [12, 13.4], [17.2, 8.6], [17.4, 1.6]], [1.6, 1.6, 1.7, 1.6, 1.6]), line([12, 13], [12, 22.4], 1.5)), CYAN]],
  'fil-economie': [[join(box(10.6, 3.6, 7, 1.8), box(10.6, 20.4, 7, 1.8)), GOLD], [cut(box(10.6, 12, 3.6, 5.6), line([6, 10.4], [16, 9], 0.45), line([6, 14.8], [16, 13.4], 0.45)), RED], [stroke([[15.6, 14.4], [20.4, 15], [19.6, 21.6]], [0.8, 0.8, 0.5]), RED]],
  coquillage: [[cut(join(disc(12, 9.8, 10, 8.4), stroke([[12, 12], [12, 20.6]], [7.6, 2.2], 1), box(12, 21, 3.6, 1.3)), line([12, 19], [12, 3], 0.45), line([11, 19], [5.4, 4.8], 0.45), line([13, 19], [18.6, 4.8], 0.45)), BONE]],
  ressort: [[stroke([[5, 21.4], [18.6, 19], [5.4, 14.8], [18.6, 11.4], [5.4, 7.4], [18, 3.6], [11, 1.8]], [1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1]), GOLD]],
  allumette: [[line([4.6, 22.4], [11.6, 12], 1.3), BONE], [stroke([[13, 11.4], [16.4, 7], [14.6, 1]], [3.4, 3.8, 0.2]), RED], [stroke([[13.6, 11], [15, 8.4], [15, 5.4]], [1.4, 1.7, 0.2]), GOLD]],
  'bourse-trouee': [[join(disc(12, 15.4, 8.8, 7.4), stroke([[8.4, 8.6], [12, 10], [15.6, 8.6]], [1.6, 2.4, 1.6]), stroke([[7.8, 3.6], [12, 4.8], [16.2, 3.6]], [1.6, 1.6, 1.6])), RED], [turn(box(14.4, 15.6, 2.9, 2.9), 14, 14.4, 15.6), GOLD]],
  pie: [[line([2.8, 21.4], [9, 14.6], 0.6, 3), BONE], [cut(stroke([[9.6, 13.8], [14, 8.6], [21.4, 1.8]], [3.4, 4.4, 0.5]), line([9, 15], [17, 6.4], 0.45)), VIOLET]],
  laisse: [[cut(ring(9, 13, 6, 1.8), box(9, 21, 1.4, 4)), RED], [stroke([[14.4, 9.4], [19.6, 9.6], [18, 4.6], [22, 1.8]], [1.1, 1.1, 1.1, 1.1]), BONE], [disc(9, 20.6, 2.5), GOLD]],
  'coeur-de-rechange': [[heart, RED], [join(line([8.6, 7.6], [15.4, 14.4], 0.95), line([15.4, 7.6], [8.6, 14.4], 0.95)), BONE]],
  ecaille: [[cut(join(disc(12, 9.4, 8.6, 7.6), stroke([[12, 11], [12, 22.6]], [7.4, 0.3], 1)), cut(ring(12, 9, 4.8, 0.55), box(12, 3, 9, 5))), CYAN]],
  'bougie-cire': [[join(box(11.6, 15.6, 3.8, 5), line([16, 12], [16, 15.4], 1.2)), BONE], [join(box(11.6, 21.9, 8, 1.1), line([19.6, 21.4], [21.6, 18.6], 1)), GOLD], [stroke([[11.6, 8], [12.6, 5], [11.8, 0.8]], [2.2, 2.5, 0.2]), RED]],
  frolement: [[cut(both(join(stroke([[10, 12.6], [6, 8], [2, 4.6]], [1.4, 4.2, 1.6]), stroke([[10, 13.6], [7, 17], [5.6, 20.6]], [1.2, 3, 0.8]))), disc(6, 8.2, 2.3), disc(18, 8.2, 2.3)), VIOLET], [both(disc(6, 8.2, 1.4)), GOLD], [line([12, 6.4], [12, 19], 0.9, 0.5), BONE]],
  berceuse: [[join(disc(6.4, 18.4, 4, 3.2), line([9.6, 18], [9.6, 3.6], 0.95), stroke([[9.6, 4], [15.4, 6], [16, 11]], [1.8, 2, 0.3])), CYAN], [cut(disc(17.8, 17.6, 4.4), disc(20, 15.8, 3.6)), GOLD]],
  'lame-d-air': [[stroke([[2, 9.4], [13, 9.4], [17.6, 6], [13.6, 2.6], [11, 5]], [0.5, 1.5, 1.5, 1.4, 0.4]), CYAN], [stroke([[4, 14], [16, 14], [21.4, 17], [17, 21], [14, 18.8]], [0.5, 1.6, 1.6, 1.5, 0.4]), CYAN], [line([2, 19], [9.4, 19], 0.3, 1.1), BONE]],
  lunette: [[join(ring(6.6, 11, 4.2, 1.6), ring(17.4, 11, 4.2, 1.6), box(12, 10.4, 1.6, 1.1), line([2.6, 14], [1.8, 22.4], 1)), GOLD], [join(disc(6.6, 11, 1.8), disc(17.4, 11, 1.8)), CYAN]],
};

const made = new Map();

/**
 * Canevas EMBLEM×EMBLEM de l'emblème `name` (partagé : le recopier avant de le poser).
 * `tint` : d'autres couleurs [claire, sombre], pièce par pièce ; sert aux vignettes de la garde-robe.
 */
export function emblem(name, tint = null) {
  const key = tint ? `${name}:${tint.join()}` : name;
  if (made.has(key)) return made.get(key);
  const layers = DRAWINGS[name].map(([shape, ink], i) => [shape, tint?.[i] ?? ink]);
  const image = paint(EMBLEM, EMBLEM, (px, py) => {
    const x = px + 0.5, y = py + 0.5;
    for (let i = layers.length - 1; i >= 0; i--) {
      const [shape, [color, shadow]] = layers[i], d = shape(x, y);
      if (d <= 0) return shape(x + 0.75, y + 0.9) > 0 ? shadow : color;
      if (d < 0.95) return -1;                       // le vide qui sépare deux pièces
    }
    return -1;
  });
  made.set(key, image);
  return image;
}
export const EMBLEMS = Object.keys(DRAWINGS);
