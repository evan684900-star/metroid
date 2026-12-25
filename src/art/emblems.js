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
const mirror = (s) => (x, y) => s(EMBLEM - x, y);
const both = (s) => join(s, mirror(s));
/** Amande : deux arcs qui se rejoignent en pointe. */
const almond = (cx, cy, w, h) => { const R = (w * w + h * h) / (2 * h); return (x, y) => Math.max(Math.hypot(x - cx, y - cy - R + h), Math.hypot(x - cx, y - cy + R - h)) - R; };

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
  // --- pouvoirs
  onde: [[disc(4.4, 12, 2.5), BONE], [join(arc(7, 1.15), arc(11.6, 1.15), arc(16.2, 1.15)), CYAN]],
  dash: spirit(VIOLET),
  saut: wings(GOLD),
  griffe: [[join(stroke([[10.6, 1.4], [8.4, 9], [1.8, 15.4]], [0.2, 1.7, 0.2]), stroke([[18, 2], [14.4, 12.4], [5.4, 21.6]], [0.2, 2.1, 0.2]), stroke([[22.4, 8], [19.6, 15.6], [13, 22.4]], [0.2, 1.7, 0.2])), VIOLET]],
  vision: [
    [cut(almond(12, 12, 11.4, 7.6), almond(12, 12, 8.6, 5)), GOLD],
    [disc(12, 12, 3.6), CYAN],
  ],
  // --- gestes
  bond: wings(BONE),
  esquive: spirit(BONE),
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
  memoire: [
    [cut(both(join(disc(12, 15.6, 6.8), stroke([[9.6, 11], [12, 1.4]], [3.6, 0.2], 1), disc(12, 11, 4.4))), disc(12, 16.4, 3.4)), CYAN],
    [disc(12, 16.4, 2.2), BONE],
  ],
  soin: [[cut(both(join(disc(7.3, 8.4, 5), stroke([[7.6, 9.4], [12, 21]], [4.9, 0.3], 1), disc(12, 12, 3))), line([12, 1], [12, 5.6], 0.7, 0.4)), RED]],
};

const made = new Map();

/** Canevas EMBLEM×EMBLEM de l'emblème `name` (partagé : le recopier avant de le poser). */
export function emblem(name) {
  if (made.has(name)) return made.get(name);
  const layers = DRAWINGS[name];
  const image = paint(EMBLEM, EMBLEM, (px, py) => {
    const x = px + 0.5, y = py + 0.5;
    for (let i = layers.length - 1; i >= 0; i--) {
      const [shape, [color, shadow]] = layers[i], d = shape(x, y);
      if (d <= 0) return shape(x + 0.75, y + 0.9) > 0 ? shadow : color;
      if (d < 0.95) return -1;                       // le vide qui sépare deux pièces
    }
    return -1;
  });
  made.set(name, image);
  return image;
}
export const EMBLEMS = Object.keys(DRAWINGS);
