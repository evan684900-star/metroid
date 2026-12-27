// Ce qu'une partie a accompli, sur cent. Sert aux emplacements de sauvegarde, à la
// pause et à l'écran de fin.
import { ROOMS } from './rooms/index.js';
import { RELICS, total } from './quests.js';
import { POWERS, POWER_ORDER } from './powers.js';
import { reached, known, listed, isLate, pieces } from './acts.js';
import { WEAPONS, FOUND } from './weapons.js';

const rooms = (data) => Object.values(ROOMS).filter((r) => reached(isLate(r), data));
const sum = (list, value) => list.reduce((n, x) => n + value(x), 0);

/** Part du monde déjà vue, de 0 à 1. */
export const explored = (data) => { const list = rooms(data).filter((r) => !r.past); return sum(list, (r) => Math.min(pieces(r, data), (data.explored[r.id] ?? []).length)) / sum(list, (r) => pieces(r, data)); };

/** Sur cent. À la treizième heure, le royaume s'agrandit d'un coup, et ce nombre redescend. */
export function completion(data) {
  const share = (have, all) => Math.min(1, have / all), relics = known(RELICS, data);
  const among = (test) => { const list = relics.filter(test); return share(list.filter((r) => data.items.includes(r.id)).length, list.length); };
  return Math.floor(
    20 * share(data.bosses.length, sum(rooms(data), (r) => r.bosses?.length ?? 0)) + 18 * share(data.abilities.length, listed(POWER_ORDER, POWERS, data).length) + 8 * share(data.weapons.filter((id) => FOUND.includes(id)).length, listed(FOUND, WEAPONS, data).length)
    + 17 * share(data.vessels.vie + data.vessels.echo, total('vie', data) + total('echo', data)) + 6 * among((r) => r.object || ['bocal', 'jeton', 'lampe'].includes(r.type)) + 8 * among((r) => r.type === 'souvenir') + 5 * among((r) => r.talisman)
    + 13 * share(data.lanterns.length, sum(rooms(data), (r) => r.lanterns.length)) + 5 * explored(data) + 1e-6,
  );
}
