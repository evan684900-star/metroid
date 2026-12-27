import { RoomGrid, PLATFORM, SOLID } from './RoomGrid.js';

/**
 * Une salle la tête en bas. Il y reste la pierre et ce qui barre la route : à l'Envers, il n'y a
 * personne et aucune sortie, mais un voile y est encore un voile. Ce qu'on y pose quand même est décrit dans `room.envers`, déjà en coordonnées
 * retournées (la hauteur 0 est l'ancien sol le plus bas).
 */
const cache = new Map();
export function mirror(room) {
  if (cache.has(room.id)) return cache.get(room.id);
  const { rows, platforms, width, height } = new RoomGrid(room), turn = (y, h = 0) => height - y - h;
  const flipped = {
    ...room, upside: true, width, height,
    rows: rows.map((r) => [...r]).reverse(), slabs: platforms.map((p) => ({ ...p, y: turn(p.y, 1) })),
    walls: room.walls.map((w) => ({ ...w, y: turn(w.y, w.h), windows: w.windows?.map(([x, y, ww, wh]) => [x, turn(y, wh), ww, wh]) })),
    spawn: { x: room.spawn.x, y: turn(room.spawn.y) },
    lanterns: [], inscriptions: [], exits: [], door: null, throne: null, return: null, relics: [],
    barriers: (room.barriers ?? []).map((b) => ({ ...b, over: true, y: turn(b.y - b.h), ...(b.crystal && { crystal: { x: b.crystal.x, y: turn(b.crystal.y) } }), ...(b.bell && { bell: { x: b.bell.x, y: turn(b.bell.y) } }) })),
    people: [], foes: [], bosses: [], props: [], hints: [], memories: [], crows: [],
    water: [], thorns: [], crumbles: [], movers: [], springs: [], pendulums: [], winds: [], presses: [], jets: [], hearths: [], showers: [], plates: [], rings: [], fireflies: [], gas: [], notes: [], scatter: null, beams: [], motes: room.motes,
    ...room.envers,
  };
  // Le cristal d'une herse se pose par terre des deux côtés : sinon l'Onde passerait dessous.
  for (const { crystal } of flipped.barriers) if (crystal) while (crystal.y < height && flipped.rows[crystal.y][Math.floor(crystal.x)] !== SOLID) crystal.y++;
  // Une plateforme se tient sur son dessus : retournée, elle garde sa tuile.
  for (const p of flipped.slabs) for (let i = p.x; i < p.x + p.w; i++) flipped.rows[p.y][i] = PLATFORM;
  cache.set(room.id, flipped);
  return flipped;
}
