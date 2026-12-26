// La tenue d'Eon, côté images : ce qu'il faut charger pour ce qu'il porte, et les
// planches repeintes à ses couleurs. Les images d'origine restent intactes à côté.
import { SPRITES, pin } from './kit.js';
import { SPRITE_OVERRIDES } from './overrides.js';
import { slashSheet, SLASH_FRAMES } from './slash.js';
import { dye, recipe, signature } from './dyes.js';
import { WEAPONS } from '../data/weapons.js';
import { piece } from '../data/wardrobe.js';
import { save } from '../core/save.js';

const originals = new Map(), painted = new Map();
const armKeys = (id) => [`eon-${id}`, `coups-${id}`];

/** Planches à charger pour les armes de la ceinture et la coiffe portée. */
export function gear() {
  const { belt, weapon, worn } = save.data, hat = piece(worn, 'coiffe').id;
  return [...new Set([...belt, weapon].filter(Boolean))].flatMap(armKeys).concat(hat === 'aucune' ? [] : `coiffe-${hat}`);
}

const waiting = new Map();
/** Charge une planche en pleine partie, même quand la salle est en pause. */
export function fetchSheet(textures, key) {
  if (textures.exists(key)) return Promise.resolve();
  if (waiting.has(key)) return waiting.get(key);
  const { file, sheet } = SPRITES[key], other = SPRITE_OVERRIDES[key], image = new Image();
  const job = new Promise((done, fail) => { image.onload = done; image.onerror = () => fail(new Error(`Image introuvable : ${file}`)); image.src = other?.file ?? file; })
    .then(() => { if (!textures.exists(key)) textures.addSpriteSheet(key, image, { frameWidth: other?.frame?.[0] ?? sheet.width, frameHeight: other?.frame?.[1] ?? sheet.height }); pin(textures, key, sheet); })
    .catch((e) => console.warn(e.message)).finally(() => waiting.delete(key));
  waiting.set(key, job);
  return job;
}
export const fetchArm = (textures, id) => Promise.all(armKeys(id).map((key) => fetchSheet(textures, key)));
export const armed = (textures, id) => armKeys(id).every((key) => textures.exists(key));

/** Repeint les planches d'Eon déjà chargées ; ne refait rien si la tenue n'a pas changé. */
export function repaint(textures) {
  const { worn } = save.data;
  const jobs = [['eon', null], ...Object.keys(WEAPONS).flatMap((id) => armKeys(id).map((key) => [key, id]))];
  for (const [key, weapon] of jobs) {
    if (!textures.exists(key)) { originals.delete(key); painted.delete(key); continue; }
    const texture = textures.get(key), map = recipe(worn, weapon), sign = signature(map);
    if (!originals.has(key)) originals.set(key, texture.getSourceImage());
    if ((painted.get(key) ?? '') === sign) continue;
    painted.set(key, sign);
    texture.source[0].updateSource(map.size ? dye(originals.get(key), map) : originals.get(key));
  }
}

/** Nom du tracé d'un coup, peint à la première demande : la forme, la taille, et le reflet porté. */
export function slashOf(scene, weapon, move) {
  const { id, colors } = piece(save.data.worn, 'reflet'), [shape, , , size] = move.slash;
  const key = `slash-${colors ? id : weapon}-${shape}-${size}`;
  if (!scene.textures.exists(key)) scene.textures.addSpriteSheet(key, slashSheet(shape, size, colors ?? WEAPONS[weapon].colors), { frameWidth: size * 2 + 4, frameHeight: size * 2 + 4 });
  if (!scene.anims.exists(key)) scene.anims.create({ key, frameRate: 24, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: SLASH_FRAMES - 1 }) });
  return key;
}
/** Prépare d'avance tous les tracés d'une arme : aucun à-coup au premier coup. */
export function sharpen(scene, weapon) {
  const w = WEAPONS[weapon];
  if (w) for (const move of [...w.chain, w.up, w.air, w.down, w.heavy]) slashOf(scene, weapon, move);
}
/** Couleurs des éclats de l'arme en main. */
export const sparksOf = (weapon) => piece(save.data.worn, 'reflet').colors ?? WEAPONS[weapon].colors;
