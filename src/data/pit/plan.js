// Le plan d'une descente, tiré d'une graine : quelle salle, qui l'attend, quel gardien. Le même
// étage de la même descente est toujours le même, quitte à fermer le jeu et revenir.
import { dice } from '../mix/shuffle.js';
import { ENCORES } from '../treize/encores.js';
import { FLOORS, HALT } from './rooms.js';
import { FOLK, MIXED } from './folk.js';
import { PACE, guarded } from './depth.js';
import { TWISTS, TWIST_IDS } from './twists.js';

const FIRST = ['gardien', 'reine', 'devoreur', 'silence', 'coeur'];

/** Le gardien de cet étage. Ceux du premier acte passent d'abord ; ensuite, tout le monde y est. */
export function guardianAt(seed, depth) {
  const n = depth / PACE - 1, { shuffle } = dice(`${seed}/gardiens`), all = [...shuffle(FIRST), ...shuffle(ENCORES.map((e) => e.id).filter((id) => !FIRST.includes(id)))], id = all[n % all.length];
  return ENCORES.find((e) => e.id === id);
}

/** La salle de cet étage : jamais deux fois la même d'affilée, et toutes avant de recommencer. */
export function floorAt(seed, depth) {
  const ways = [];
  for (let d = 1, bag = []; d <= depth; d++) {
    if (guarded(d)) { ways.push(null); continue; }
    const last = ways.findLast((r) => r), open = FLOORS.filter((r) => r.from <= d);
    bag = bag.filter((r) => r !== last);
    if (!bag.length) bag = dice(`${seed}/salles/${d}`).shuffle(open).filter((r) => r !== last);
    // Une salle qu'on n'avait pas encore le droit de voir passe devant.
    const fresh = open.find((r) => r.from === d && !ways.includes(r)), room = fresh ?? bag[0];
    bag = bag.filter((r) => r !== room);
    ways.push(room);
  }
  return ways[depth - 1];
}

/** Ce que l'étage a de particulier, ou `null`. */
export function twistAt(seed, depth) {
  if (depth < 2 || guarded(depth)) return null;
  const { roll, pick } = dice(`${seed}/tour/${depth}`);
  return roll() < 0.5 ? pick(TWIST_IDS.filter((id) => TWISTS[id].from <= depth)) : null;
}

/** Les vagues : des listes d'espèces. Le budget grandit, et chaque vague a un peu plus que la précédente. */
export function wavesAt(seed, depth, room, twist) {
  const { roll, pick } = dice(`${seed}/vagues/${depth}`), local = room.folk.filter((k) => FOLK[k][1] <= depth);
  const pool = depth >= MIXED ? Object.keys(FOLK).filter((k) => local.includes(k) || roll() < 0.22) : local.length ? local : ['rampant'];
  const cheapest = Math.min(...pool.map((k) => FOLK[k][0]));
  if (twist === 'duel') { const strong = pool.reduce((a, b) => (FOLK[b][0] > FOLK[a][0] ? b : a)); return [[strong]]; }
  const count = twist === 'nuee' ? 3 : depth < 3 ? 2 : depth < 12 ? 3 : 4, small = pool.filter((k) => FOLK[k][0] <= Math.max(1.5, cheapest));
  return Array.from({ length: count }, (_, i) => {
    const list = [];
    let left = (2.2 + depth * 0.62) * (0.8 + i * 0.22) * (twist === 'nuee' ? 1.15 : 1);
    while (left >= cheapest * 0.7 && list.length < 14) {
      const fits = (twist === 'nuee' ? small : pool).filter((k) => FOLK[k][0] <= left + 0.6), kind = fits.length ? pick(fits) : pool.find((k) => FOLK[k][0] === cheapest);
      list.push(kind);
      left -= FOLK[kind][0];
    }
    return list;
  });
}
/** Combien se battent en même temps ; les autres attendent leur tour dans le noir. */
export const crowd = (depth, twist) => Math.min(8, 3 + Math.floor(depth / 4)) + (twist === 'nuee' ? 2 : 0);

/** Tout ce que la scène doit savoir de l'endroit où l'on se trouve. */
export function stage({ seed, depth, halt }) {
  if (halt) return { pit: true, halt: true, room: HALT.id };
  if (guarded(depth)) { const { id, room } = guardianAt(seed, depth); return { pit: true, id, room }; }
  const room = floorAt(seed, depth), twist = twistAt(seed, depth), waves = wavesAt(seed, depth, room, twist);
  return { pit: true, room: room.id, twist, waves, cast: [...new Set(waves.flat())] };
}
