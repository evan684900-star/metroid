// Les images d'une salle : chargées à l'entrée, oubliées une fois partis. Une salle
// pèse des dizaines de mégaoctets une fois affichée ; les huit ensemble feraient
// tousser un téléphone.
import { SPRITES, FOE_SHEETS, COVERS, SCENERY, HOME_BACKDROPS, sceneryFiles } from './kit.js';
import { SPRITE_OVERRIDES } from './overrides.js';
import { gear } from './outfit.js';
import { soften } from '../core/viewport.js';
import { ROOMS } from '../data/rooms/index.js';

const scenery = (room) => SCENERY[room.scenery ?? 'ruines'];
const pictures = (room) => [`terrain-${room.id}`, `wall-${room.id}`, ...(room.barriers ?? []).map((b) => b.id).filter((id) => COVERS[id])];

/** Planches des ennemis, du boss et des personnages de la salle. */
function casting(room) {
  const names = new Set([...room.foes.map(([kind]) => kind), ...(room.bosses ?? []).map((b) => b.id), ...(room.people ?? []).map((p) => p.who)]);
  if (names.has('coeur')) names.add('voix');
  return [...names].filter((name) => FOE_SHEETS[name]);
}

const file = (key) => `assets/art/${key}.png`;

/** Met en file ce qui manque encore ; à appeler dans `preload`. */
export function loadRoom(scene, room) {
  for (const key of [...pictures(room), ...sceneryFiles(scenery(room))]) if (!scene.textures.exists(key) && !SPRITE_OVERRIDES[key]) scene.load.image(key, file(key));
  for (const key of [...casting(room), ...gear()]) {
    const { sheet } = SPRITES[key];
    if (!scene.textures.exists(key)) scene.load.spritesheet(key, SPRITE_OVERRIDES[key]?.file ?? file(key), { frameWidth: sheet.width, frameHeight: sheet.height });
  }
}

/** Une fois tout chargé : animations, bords doux, et ménage des autres salles. */
export function settleRoom(scene, room) {
  soften(scene, sceneryFiles(scenery(room)));
  for (const key of casting(room)) animate(scene, key);
  const keep = new Set([...pictures(room), ...sceneryFiles(scenery(room)), ...HOME_BACKDROPS]);
  for (const other of Object.values(ROOMS)) {
    if (other === room) continue;
    for (const key of [...pictures(other), ...sceneryFiles(scenery(other))]) if (!keep.has(key) && scene.textures.exists(key)) scene.textures.remove(key);
  }
}

/** Crée les animations d'une planche, une seule fois. */
export function animate(scene, key) {
  for (const [name, a] of Object.entries(SPRITES[key].sheet.anims)) {
    const id = `${key}-${name}`;
    if (scene.anims.exists(id)) continue;
    scene.anims.create({ key: id, frameRate: a.fps, repeat: a.loop ? -1 : 0, frames: scene.anims.generateFrameNumbers(key, { start: a.start, end: a.start + a.count - 1 }) });
  }
}

/** Demande au navigateur de garder sous la main les images des salles voisines. */
export function foresee(room) {
  const next = new Set([...(room.exits ?? []).map((e) => e.to[0]), room.door?.to].filter(Boolean));
  for (const id of next) for (const key of [...pictures(ROOMS[id]), ...sceneryFiles(scenery(ROOMS[id])), ...casting(ROOMS[id])]) { const image = new Image(); image.src = file(key); }
}
