// Les sorts. Les formes viennent d'effets d'Effekseer, refaits en pixels par tools/magie (crédits :
// assets/art/CREDITS.md). La planche ne contient que des numéros de ton : chaque sort lui donne ses
// couleurs, et la bande teintée n'est fabriquée qu'une fois, la première fois qu'on en a besoin.
import { canvas } from './pixels.js';

const SIDE = 96, FPS = 26;
export const MAGIC_FILES = { magie: 'assets/art/magie.png', 'magie-grand': 'assets/art/magie-grand.png' };
/** Les effets qui existent aussi en 192 pixels : agrandis, leurs points resteraient fins. */
const GRAND = { sceau: 0, colonne: 1, etoile: 2 };
export const hasGrand = (name) => name in GRAND;

/** `row` : la bande ; `oy` : où se pose l'effet, en pixels du haut. */
export const SPELLS = {
  sceau: { row: 0, from: 0, count: 14, oy: 48 },            // un cercle gravé, qui s'ouvre et se défait
  colonne: { row: 1, from: 0, count: 16, oy: 76, fps: 20 },  // la lumière monte du sol
  gerbe: { row: 2, from: 0, count: 4, oy: 76, fps: 14 },     // ce que l'eau fait quand on tombe dedans
  geyser: { row: 2, from: 4, count: 14, oy: 76, fps: 18 },
  etoile: { row: 3, from: 0, count: 17, oy: 48 },            // tout se rassemble, puis éclate
  eclat: { row: 3, from: 8, count: 9, oy: 48 },              // seulement la fin de l'étoile
  anneau: { row: 4, from: 0, count: 12, oy: 48, fps: 30 },
};

/** Du bord au cœur. */
export const TINTS = {
  echo: [0x1f5a6e, 0x4fd0c8, 0xaef5e6, 0xffffff], or: [0x7a3f1c, 0xef9a3a, 0xffd88a, 0xfffbe6], faille: [0x3d1c74, 0x9a62e0, 0xe6ccff, 0xffffff],
  sang: [0x5a0f2a, 0xe0404e, 0xffb09a, 0xfff4e6], lune: [0x2c3a78, 0x7fa0e8, 0xcfe0ff, 0xffffff], seve: [0x1f5a3c, 0x6fc878, 0xd5ffb0, 0xffffff], os: [0x4a4660, 0x9a96b0, 0xe6e2ee, 0xffffff],
};

const mix = (a, b, t) => [16, 8, 0].reduce((n, s) => n | Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s, 0);
/** Quatre tons tirés d'une seule couleur, pour les gardiens. */
const rampOf = (hue) => [mix(hue, 0x0c0820, 0.62), hue, mix(hue, 0xffffff, 0.55), 0xffffff];

/** Prépare un effet dans une couleur (un nom de TINTS, ou une couleur) et rend le nom de son animation. */
export function spellOf(scene, name, tint, grand = false) {
  const key = `sort-${name}-${tint}${grand ? '-grand' : ''}`;
  if (scene.textures.exists(key)) return key;
  const { from, count, fps = FPS } = SPELLS[name], row = grand ? GRAND[name] : SPELLS[name].row, side = grand ? SIDE * 2 : SIDE;
  const ramp = TINTS[tint] ?? rampOf(tint), c = canvas(side * count, side), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(scene.textures.get(grand ? 'magie-grand' : 'magie').getSourceImage(), from * side, row * side, side * count, side, 0, 0, side * count, side);
  const image = ctx.getImageData(0, 0, c.width, side), d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const tone = Math.round(d[i] / 60);
    if (!tone) { d[i + 3] = 0; continue; }
    const color = ramp[tone - 1];
    d[i] = color >> 16; d[i + 1] = (color >> 8) & 255; d[i + 2] = color & 255; d[i + 3] = [120, 205, 245, 255][tone - 1];
  }
  ctx.putImageData(image, 0, 0);
  scene.textures.addSpriteSheet(key, c, { frameWidth: side, frameHeight: side });
  scene.anims.create({ key, frameRate: fps, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: count - 1 }) });
  return key;
}

/** Ceux d'Eon servent tout le temps : prêts dès le départ, pour ne rien fabriquer en plein combat. */
export const HANDY = [['anneau', 'echo'], ['sceau', 'echo'], ['anneau', 'or'], ['sceau', 'or'], ['eclat', 'faille'], ['anneau', 'faille'], ['colonne', 'echo'], ['colonne', 'or']];
