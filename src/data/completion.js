// Ce qu'une partie a accompli, sur cent. Sert aux emplacements de sauvegarde, à la
// pause et à l'écran de fin.
import { ROOMS } from './rooms/index.js';
import { RELICS, TOTAL } from './quests.js';
import { POWER_ORDER } from './powers.js';
import { WEAPON_ORDER } from './weapons.js';

const BOSSES = Object.values(ROOMS).flatMap((r) => r.bosses ?? []).length;
const PIECES = Object.values(ROOMS).reduce((n, r) => n + r.walls.length, 0);
const LANTERNS = Object.values(ROOMS).reduce((n, r) => n + r.lanterns.length, 0);
const among = (data, test) => { const list = RELICS.filter(test); return list.filter((r) => data.items.includes(r.id)).length / list.length; };

/** Part du monde déjà vue, de 0 à 1. */
export const explored = (data) => Object.values(ROOMS).reduce((n, r) => n + Math.min(r.walls.length, (data.explored[r.id] ?? []).length), 0) / PIECES;

export function completion(data) {
  const share = (have, all) => Math.min(1, have / all);
  return Math.floor(
    20 * share(data.bosses.length, BOSSES) + 20 * share(data.abilities.length, POWER_ORDER.length) + 8 * share(data.weapons.length, WEAPON_ORDER.length)
    + 19 * share(data.vessels.vie + data.vessels.echo, TOTAL.vie + TOTAL.echo) + 6 * among(data, (r) => r.object) + 9 * among(data, (r) => r.type === 'souvenir')
    + 13 * share(data.lanterns.length, LANTERNS) + 5 * explored(data) + 1e-6,
  );
}
