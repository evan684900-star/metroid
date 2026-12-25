// Les vignettes de la garde-robe : ce à quoi ressemble une pièce, avant de l'essayer.
import { ART } from '../art/manifest.js';
import { emblem } from '../art/emblems.js';
import { trinket } from '../art/trinkets.js';
import { WARDROBE } from '../data/wardrobe.js';
import { h } from './dom.js';

const SIDE = 24;
const hex = (list) => list.split(' ').map((c) => parseInt(c, 16));
const num = (list) => list.map((c) => (typeof c === 'string' ? parseInt(c, 16) : c));
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;

const sheets = new Map();
/** Appelle `draw(image)` dès que la planche est là. */
function withSheet(name, draw) {
  if (!sheets.has(name)) sheets.set(name, Object.assign(new Image(), { src: `assets/art/${name}.png` }));
  const image = sheets.get(name);
  if (image.complete && image.naturalWidth) draw(image); else image.addEventListener('load', () => draw(image), { once: true });
}

/** Un petit objet blanc, teint d'une couleur. */
const tints = new Map();
export function tinted(shape, color) {
  const key = `${shape}-${color}`;
  if (tints.has(key)) return tints.get(key);
  const white = trinket(shape), c = h('canvas', { width: white.width, height: white.height }), g = c.getContext('2d');
  g.drawImage(white, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = css(color); g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(white, 0, 0);
  tints.set(key, c);
  return c;
}

const PAINT = {
  manteau(g, { dyes }) {
    const cape = hex(dyes.manteau ?? '0a0920 15153a 232a5a 384a80 5d7dab a0c0d2'), hood = hex(dyes.pelerine ?? '0c0b1c 191a38 2b3156 46587f 7793b0 b9d2d6');
    g.drawImage(emblem('habit', [[cape[3], cape[1]], [hood[4], hood[2]], [0xffc45a, 0xb8702c]]), 0, 0);
  },
  echarpe(g, { colors, other }) {
    const [dark, mid, light] = num(colors), tail = other ? num(other) : [dark, mid, light];
    g.drawImage(emblem('echarpe', [[mid, dark], [other ? tail[1] : light, other ? tail[0] : mid]]), 0, 0);
  },
  aureole(g, { or }) {
    const gold = hex(or ?? '2a1521 663527 b0702e edb84c ffeda3');
    g.drawImage(emblem('aureole', [[gold[3], gold[2]], [gold[4], gold[3]]]), 0, 0);
  },
  reflet(g, { colors }) { g.drawImage(emblem('reflet', colors ? [[colors[2], colors[3]], [colors[1], colors[2]]] : null), 0, 0); },
  sillage(g, { shape, colors }) {
    [[12, 2, 0], [2, 9, 1], [13, 15, 2]].forEach(([x, y, i]) => { const image = tinted(shape, colors[i % colors.length]); g.drawImage(image, x, y, Math.round(image.width * 1.4), Math.round(image.height * 1.4)); });
  },
};

/** Vignette d'une pièce de la garde-robe. */
export function thumb(slot, id) {
  const { items, start } = WARDROBE[slot];
  if (id === start && ['coiffe', 'sillage', 'compagnon'].includes(slot)) return h('i', { class: 'void' });
  const image = slot === 'coiffe' || slot === 'compagnon', c = h('canvas', { class: `icon badge thumb ${slot}`, width: SIDE, height: SIDE }), g = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  g.imageSmoothingEnabled = false;
  if (!image) { PAINT[slot](g, items[id]); return c; }
  const [sheet, size, n] = slot === 'coiffe' ? ['coiffes', ART.hats.size, ART.hats.order.indexOf(id)] : ['familiers', ART.pets.width, ART.pets.anims[id].start];
  withSheet(sheet, (s) => {
    // Chaque dessin tient dans sa case, mais pas au même endroit : on recadre sur ce qui est peint.
    const cols = Math.floor(s.width / size);
    const probe = h('canvas', { width: size, height: size }), p = probe.getContext('2d', { willReadFrequently: true });
    p.drawImage(s, (n % cols) * size, Math.floor(n / cols) * size, size, size, 0, 0, size, size);
    const { data } = p.getImageData(0, 0, size, size);
    let [l, r, t, b] = [size, 0, size, 0];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[(y * size + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    const w = r - l + 1, tall = b - t + 1, box = Math.max(w, tall);
    c.width = c.height = box;
    c.getContext('2d').drawImage(probe, l, t, w, tall, Math.floor((box - w) / 2), Math.floor((box - tall) / 2), w, tall);
  });
  return c;
}
