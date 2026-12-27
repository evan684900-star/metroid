// Les sorts. Les formes viennent d'effets d'Effekseer, refaits en pixels par tools/magie (crédits :
// assets/art/CREDITS.md). Chaque effet est une bande qui ne contient que des numéros de ton : le sort lui
// donne ses couleurs, et la bande teintée n'est fabriquée qu'une fois, la première fois qu'on en a besoin.
import { canvas } from './pixels.js';

const SIDE = 96, FPS = 26, ROOT = 'assets/art/magie/';

/** `count` : images ; `oy` : où se pose l'effet, en pixels du haut ; `strip`, `from` : un morceau d'une autre bande ; `frays` : hauteur sur laquelle le haut s'effiloche. */
export const SPELLS = {
  sceau: { count: 14 },                                      // un cercle gravé, qui s'ouvre et se défait
  colonne: { count: 16, oy: 76, fps: 20 },                   // la lumière monte du sol
  gerbe: { count: 4, oy: 76, fps: 14 },                      // ce que l'eau fait quand on tombe dedans
  geyser: { strip: 'gerbe', from: 4, count: 14, oy: 76, fps: 18, frays: 44 },
  etoile: { count: 17 },                                     // tout se rassemble, puis éclate
  eclat: { strip: 'etoile', from: 8, count: 9 },             // seulement la fin de l'étoile
  anneau: { count: 12, fps: 30 },
  // Un par pouvoir.
  souffle: { count: 13, fps: 30 }, trait: { count: 11, fps: 34 }, poussiere: { count: 13, fps: 30 }, entaille: { count: 10, fps: 32 }, oeil: { count: 14, fps: 20 },
  elan: { count: 13, oy: 93, fps: 34 }, rosace: { count: 13, fps: 18 }, brasier: { count: 13, oy: 78 }, tresse: { count: 12, oy: 72, fps: 22 }, vrille: { count: 12, fps: 30 },
  eau: { count: 14, fps: 24 }, cercles: { count: 13, fps: 24 }, plumes: { count: 13, fps: 24 }, aurore: { count: 14, fps: 20 }, etincelles: { count: 13, fps: 22 },
  // Les autres, à des gardiens.
  lames: { count: 14, fps: 24 }, tentacules: { count: 14, fps: 18 }, sang: { count: 14, fps: 24 }, tornade: { count: 14, oy: 93, fps: 20 }, flambeau: { count: 14, oy: 93, fps: 22 },
  rideau: { count: 14, oy: 71, fps: 18 }, nuee: { count: 14, fps: 20 }, monnaies: { count: 14, fps: 20 }, cri: { count: 12, fps: 28 }, deflagration: { count: 14, fps: 24 }, foudre: { count: 14, fps: 24 }, eclipse: { count: 14, fps: 16 },
};
for (const [name, spell] of Object.entries(SPELLS)) Object.assign(spell, { strip: name, from: 0, oy: 48, fps: FPS, ...spell });

const only = (names) => new Set(names.split(' '));
/** Les effets qui existent en 192 pixels : agrandis, leurs points resteraient fins. */
const GRAND = only('sceau colonne etoile poussiere plumes lames tentacules sang tornade rosace flambeau rideau cercles nuee eau monnaies cri deflagration foudre eclipse');
/** Ceux qui n'existent qu'en grand : personne ne les voit petits. */
const HUGE = only('lames tentacules sang tornade flambeau rideau nuee monnaies cri deflagration foudre eclipse');
export const hasGrand = (name) => GRAND.has(name);
export const onlyGrand = (name) => HUGE.has(name);

/** Les images des bandes, hors de Phaser : seules les bandes teintées occupent la carte graphique. */
const strips = new Map();
export const loadMagic = () => Promise.all([...new Set(Object.values(SPELLS).map((s) => s.strip))].flatMap((name) => [...(HUGE.has(name) ? [] : [name]), ...(GRAND.has(name) ? [`${name}-grand`] : [])]).map((file) => new Promise((done) => {
  const image = new Image();
  image.onload = () => { strips.set(file, image); done(); };
  image.onerror = done;                                    // un sort sans image ne se voit pas, c'est tout
  image.src = `${ROOT}${file}.png`;
})));

/** Du bord au cœur. */
export const TINTS = {
  echo: [0x1f5a6e, 0x4fd0c8, 0xaef5e6, 0xffffff], or: [0x7a3f1c, 0xef9a3a, 0xffd88a, 0xfffbe6], faille: [0x3d1c74, 0x9a62e0, 0xe6ccff, 0xffffff],
  sang: [0x5a0f2a, 0xe0404e, 0xffb09a, 0xfff4e6], lune: [0x2c3a78, 0x7fa0e8, 0xcfe0ff, 0xffffff], seve: [0x1f5a3c, 0x6fc878, 0xd5ffb0, 0xffffff], os: [0x4a4660, 0x9a96b0, 0xe6e2ee, 0xffffff],
};

const mix = (a, b, t) => [16, 8, 0].reduce((n, s) => n | Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s, 0);
/** Quatre tons tirés d'une seule couleur, pour les gardiens. */
const rampOf = (hue) => [mix(hue, 0x0c0820, 0.62), hue, mix(hue, 0xffffff, 0.55), 0xffffff];

/** Des mèches verticales, au hasard mais toujours les mêmes. */
const torn = (x, y) => { const n = Math.sin((x >> 1) * 12.9898 + (y >> 3) * 78.233) * 43758.5453; return n - Math.floor(n); };

/** Prépare un effet dans une couleur (un nom de TINTS, ou une couleur) et rend le nom de son animation, ou rien si ses images ne sont pas arrivées. */
export function spellOf(scene, name, tint, grand = false) {
  const key = `sort-${name}-${tint}${grand ? '-grand' : ''}`;
  if (scene.textures.exists(key)) return key;
  const { strip, from, count, fps, frays = 0 } = SPELLS[name], side = grand ? SIDE * 2 : SIDE, image = strips.get(grand ? `${strip}-grand` : strip);
  if (!image) return null;
  const ramp = TINTS[tint] ?? rampOf(tint), c = canvas(side * count, side), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, from * side, 0, side * count, side, 0, 0, side * count, side);
  const inked = ctx.getImageData(0, 0, c.width, side), d = inked.data;
  for (let i = 0; i < d.length; i += 4) {
    const tone = Math.round(d[i] / 60);
    const x = (i >> 2) % c.width, y = Math.floor((i >> 2) / c.width);
    if (!tone || (y < frays && torn(x % side, y + Math.floor(x / side) * 9) > y / frays)) { d[i + 3] = 0; continue; }
    const color = ramp[tone - 1];
    d[i] = color >> 16; d[i + 1] = (color >> 8) & 255; d[i + 2] = color & 255; d[i + 3] = [120, 205, 245, 255][tone - 1];
  }
  ctx.putImageData(inked, 0, 0);
  scene.textures.addSpriteSheet(key, c, { frameWidth: side, frameHeight: side });
  scene.anims.create({ key, frameRate: fps, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: count - 1 }) });
  return key;
}

/** Ceux d'Eon servent tout le temps : prêts dès le départ, pour ne rien fabriquer en plein combat. */
export const HANDY = [['anneau', 'echo'], ['sceau', 'echo'], ['anneau', 'or'], ['sceau', 'or'], ['anneau', 'faille'], ['souffle', 'echo'], ['trait', 'faille'], ['poussiere', 'echo'], ['poussiere', 'os'], ['entaille', 'faille'], ['elan', 'echo'], ['colonne', 'or'], ['etincelles', 'seve']];
