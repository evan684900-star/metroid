// Le fil rouge du Grand Mélange : quand le chemin est fermé, dans quelle région chercher de quoi l'ouvrir.
import { save } from '../../core/save.js';
import { Mix } from '../../systems/Mix.js';
import { KEYS, PLACES } from './places.js';
import { prize } from './prizes.js';
import { needs, within } from './shuffle.js';

const roomOf = (id) => PLACES.find((p) => p.id === id).room;
const powers = () => new Set(save.data.abilities);
const holds = (place) => prize(save.data.mix.table[place] ?? '')?.power;

/** Les cachettes encore pleines où Eon peut aller. */
const open = (mine = powers()) => PLACES.filter((p) => !Mix.emptied(p.id) && within(p.id, mine));

/** On dit la région, pas l'endroit : le reste, c'est le jeu. */
function whisper(place) {
  const { title } = roomOf(place), left = open().filter((p) => p.room.title === title).length;
  return `Le chemin est fermé pour l’instant. De quoi l’ouvrir t’attend dans cette région : ${title}. Il y reste ${left} ${left > 1 ? 'cachettes pleines' : 'cachette pleine'} à ta portée.`;
}

/** Vers l'un de ces endroits (cachettes ou gardiens) : `null` si la voie est libre, sinon de quoi se débloquer. */
export function toward(...ids) {
  const mine = powers();
  if (!ids.length || ids.some((id) => within(id, mine))) return null;
  const keys = open(mine).filter((p) => KEYS.includes(holds(p.id)) && !mine.has(holds(p.id)));
  const useful = new Set(ids.flatMap((id) => needs(id).flat())), best = keys.find((p) => useful.has(holds(p.id))) ?? keys[0];
  return best ? whisper(best.id) : 'Le chemin est fermé pour l’instant. Il reste des coins que tu n’as pas fouillés.';
}

/** Un pouvoir précis, où qu'il soit tombé. */
export function hunt(power) {
  const place = PLACES.find((p) => holds(p.id) === power);
  return place && (toward(place.id) ?? whisper(place.id));
}

/** Celui qu'on peut aller voir tout de suite, sinon le premier. */
export const nearest = (ids, spot = (id) => id) => (save.data.mix && ids.find((id) => within(spot(id), powers()))) || ids[0];
