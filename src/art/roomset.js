// Les images d'une salle : chargées à l'entrée, oubliées une fois partis. Une salle
// pèse des dizaines de mégaoctets une fois affichée ; les huit ensemble feraient
// tousser un téléphone.
import { SPRITES, FOE_SHEETS, COVERS, SCENERY, HOME_BACKDROPS, sceneryFiles, pin } from './kit.js';
import { SPRITE_OVERRIDES } from './overrides.js';
import { gear } from './outfit.js';
import { soften } from '../core/viewport.js';
import { ROOMS } from '../data/rooms/index.js';
import { PIT_ROOMS } from '../data/pit/rooms.js';
import { save } from '../core/save.js';
import { mirror } from '../world/mirror.js';

const scenery = (room) => SCENERY[room.scenery ?? 'ruines'];
const pictures = (room) => [`terrain-${room.id}`, `wall-${room.id}`, ...(room.barriers ?? []).map((b) => b.id).filter((id) => COVERS[id])];

const SMALL = matchMedia('(pointer: coarse)').matches;

/** Planches des ennemis, du boss et des personnages de la salle. `cast` : ceux qui n'y passent que dans une scène. */
function casting(room) {
  const names = new Set([...room.foes.map(([kind]) => kind), ...(room.bosses ?? []).map((b) => b.id), ...(room.people ?? []).map((p) => p.who), ...(room.cast ?? [])]);
  if (room.relics?.some((r) => r.type === 'lampe')) names.add('marcheurs');
  if (names.has('coeur')) names.add('voix');
  // Ceux qui reviendront se tenir près d'Eon au dernier palier : pas tous sur un téléphone, et plus personne une fois la porte ouverte.
  if (!save.data.bosses.includes('grand-silence')) for (const name of (room.chorus ?? []).slice(0, SMALL ? 3 : 6)) names.add(name);
  return [...names].filter((name) => FOE_SHEETS[name]);
}

/** Les salles qui doivent être prêtes en même temps : celle-ci, et sa jumelle. */
function pair(room) {
  if (room.twin) return [room, ROOMS[room.twin]];
  if (room.upside) return [room, ROOMS[room.id]];
  return save.data.abilities.includes('envers') ? [room, mirror(room)] : [room];
}

const file = (key) => `assets/art/${key}.png`;

/** Met en file ce qui manque encore ; à appeler dans `preload`. */
export function loadRoom(scene, room) {
  for (const key of new Set(pair(room).flatMap((r) => [...pictures(r), ...sceneryFiles(scenery(r))]))) if (!scene.textures.exists(key) && !SPRITE_OVERRIDES[key]) scene.load.image(key, file(key));
  for (const key of new Set([...pair(room).flatMap(casting), ...gear()])) {
    const { sheet } = SPRITES[key];
    if (!scene.textures.exists(key)) scene.load.spritesheet(key, SPRITE_OVERRIDES[key]?.file ?? file(key), { frameWidth: sheet.width, frameHeight: sheet.height });
  }
}

/** Une fois tout chargé : animations, bords doux, et ménage des autres salles. */
export function settleRoom(scene, room) {
  const here = pair(room);
  soften(scene, here.flatMap((r) => sceneryFiles(scenery(r))));
  for (const key of gear()) pin(scene.textures, key, SPRITES[key].sheet);
  for (const key of here.flatMap(casting)) animate(scene, key);
  const keep = new Set([...here.flatMap((r) => [...pictures(r), ...sceneryFiles(scenery(r))]), ...HOME_BACKDROPS]);
  for (const other of [...Object.values(ROOMS), ...Object.values(PIT_ROOMS)]) {
    if (here.includes(other)) continue;
    for (const key of [...pictures(other), ...sceneryFiles(scenery(other))]) if (!keep.has(key) && scene.textures.exists(key)) scene.textures.remove(key);
  }
}

/** Crée les animations d'une planche, une seule fois. */
export function animate(scene, key) {
  pin(scene.textures, key, SPRITES[key].sheet);
  for (const [name, a] of Object.entries(SPRITES[key].sheet.anims)) {
    const id = `${key}-${name}`;
    if (scene.anims.exists(id)) continue;
    scene.anims.create({ key: id, frameRate: a.fps, repeat: a.loop ? -1 : 0, frames: scene.anims.generateFrameNumbers(key, { start: a.start, end: a.start + a.count - 1 }) });
  }
}

/** Demande au navigateur de garder sous la main les images des salles voisines. */
export function foresee(room) {
  const next = new Set([...(room.exits ?? []).map((e) => e.to[0]), room.door?.to].filter((id) => ROOMS[id]));
  for (const id of next) for (const key of [...pictures(ROOMS[id]), ...sceneryFiles(scenery(ROOMS[id])), ...casting(ROOMS[id])]) { const image = new Image(); image.src = file(key); }
}
