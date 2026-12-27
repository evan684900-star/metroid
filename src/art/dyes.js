// Les teintures. Chaque matière d'Eon est peinte avec sa propre rampe de couleurs, et
// aucune couleur n'appartient à deux rampes : pour changer un manteau ou le métal d'une
// lame, il suffit donc d'échanger les couleurs une à une. Les rampes d'origine sont
// celles de tools/art/ramps.js.
import { canvas } from './pixels.js';
import { piece } from '../data/wardrobe.js';

const hex = (list) => list.split(' ').map((c) => parseInt(c, 16));
const BASE = {
  manteau: hex('0a0920 15153a 232a5a 384a80 5d7dab a0c0d2'),
  pelerine: hex('0c0b1c 191a38 2b3156 46587f 7793b0 b9d2d6'),
  cuir: hex('0b0813 1b1422 32242f 54403f 86695a'),
  laine: hex('200818 470f27 851d35 c13a3f ec7150 ffb67c'),
  or: hex('2a1521 663527 b0702e edb84c ffeda3'),
};
/** Le métal de chaque arme, du plus sombre au plus clair. */
const BLADES = {
  epee: ['08080e 151623 262a3c 414b5f 6f7f8f aebfc1'],
  ciseaux: ['08080e 151623 262a3c 414b5f 6f7f8f aebfc1'],
  spectrale: ['2f8f94 7fe3d7 d5ffef'],
  lance: ['241d32 4f4558 8f8287 cfc2ad fdf3d5', '1a1237 3a2467 6b469f b07fcf f4c8eb'],
  faux: ['241d32 4f4558 8f8287 cfc2ad fdf3d5', '200817 470f26 851d34 c13a3e ec714f ffb67b'],
  marteau: ['110b18 27182b 4c2d32 7d4d37 b9834a e9c17b fff0b9'],
  plume: ['16122e 3b3560 7f7aa0 c4c0d0 f0ece8 fffdf4'],
  ombrelle: ['1c0c24 3e173c 74295a a8456c dc7f86 ffcdb8'],
  arc: ['1e0f16 4c2824 8c5030 cc8a48 f2c67c fff0c6'],
  rivelaine: ['08080e 151623 262a3c 414b5f 6f7f8f aebfc1'],
  encensoir: ['110b18 27182b 4c2d32 7d4d37 b9834a e9c17b fff0b9'],
  cadran: ['08080e 151623 262a3c 414b5f 6f7f8f aebfc1'],
  archet: ['241d32 4f4558 8f8287 cfc2ad fdf3d5', '08080e 151623 262a3c 414b5f 6f7f8f aebfc1'],
};

const mix = (a, b, t) => [16, 8, 0].reduce((n, k) => n | (Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k), 0);
/** Lit une rampe à la hauteur `t` (0 : ombre, 1 : lumière). */
function at(ramp, t) { const x = t * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(x)); return mix(ramp[i], ramp[i + 1], x - i); }
const swap = (map, from, to) => { const goal = hex(to); from.forEach((c, i) => map.set(c, at(goal, i / (from.length - 1)))); };

/** Couleurs à échanger pour habiller Eon : couleur d'origine → teinture. `weapon` : l'arme dessinée avec lui. */
export function recipe(worn, weapon = null) {
  const map = new Map(), { dyes = {} } = piece(worn, 'manteau'), { colors, id } = piece(worn, 'echarpe'), { or } = piece(worn, 'aureole'), { blade } = piece(worn, 'reflet');
  for (const [part, to] of Object.entries(dyes)) swap(map, BASE[part], to);
  // Le col suit l'écharpe.
  if (id !== 'rouge') { const [dark, mid, light] = colors.map((c) => parseInt(c, 16)); [mix(dark, 0, 0.75), mix(dark, 0, 0.4), dark, mid, light, mix(light, 0xffffff, 0.4)].forEach((c, i) => map.set(BASE.laine[i], c)); }
  if (or) swap(map, BASE.or, or);
  if (blade && weapon) for (const ramp of BLADES[weapon] ?? []) swap(map, hex(ramp), blade);
  return map;
}
/** Résume une recette : deux tenues identiques ont la même signature. */
export const signature = (map) => [...map].map(([a, b]) => `${a.toString(36)}${b.toString(36)}`).join('.');

const little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
const pack = (rgb) => (little ? ((rgb & 255) << 16) | (rgb & 0xff00) | (rgb >> 16) : ((rgb & 0xffffff) << 8) >>> 0);

/** Copie de `image` dont les couleurs ont été échangées. */
export function dye(image, map, [sx, sy, w, h] = [0, 0, image.naturalWidth || image.width, image.naturalHeight || image.height]) {
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, sx, sy, w, h, 0, 0, w, h);
  if (!map.size) return c;
  const data = g.getImageData(0, 0, w, h), px = new Uint32Array(data.data.buffer), mask = pack(0xffffff);
  const table = new Map([...map].map(([a, b]) => [pack(a), pack(b)]));
  // Les images sont faites d'aplats : on ne cherche une couleur que lorsqu'elle change.
  let last = 0, now = 0;
  for (let i = 0; i < px.length; i++) {
    const v = px[i];
    if (!v) continue;
    if (v !== last) { last = v; const to = table.get(v & mask); now = to === undefined ? v : ((v & ~mask) | to) >>> 0; }
    if (now !== v) px[i] = now;
  }
  g.putImageData(data, 0, 0);
  return c;
}
