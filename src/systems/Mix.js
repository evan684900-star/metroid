import { save } from '../core/save.js';
import { HOLDS, loose } from '../data/mix/places.js';
import { prize } from '../data/mix/prizes.js';
import { TALISMANS } from '../data/talismans.js';
import { WARDROBE } from '../data/wardrobe.js';
import { WEAPONS } from '../data/weapons.js';
import { Progress } from './Progress.js';

const mark = (id) => `@${id}`;
const RESALE = 0.4;            // ce que vaut encore une chose qu'on a déjà

/** Acheté chez Dame Mitaine avant de le trouver : le double devient des grelots. */
function fresh(found) {
  const { weapon, talisman, wear } = found, { data } = save;
  const twice = weapon ? data.weapons.includes(weapon) && WEAPONS[weapon] : talisman ? data.charms.includes(talisman) && TALISMANS[talisman] : wear ? Progress.owns(...wear) && WARDROBE[wear[0]].items[wear[1]] : null;
  return twice ? { purse: Math.max(40, Math.round((twice.price ?? 300) * RESALE)), double: twice.name } : found;
}


/**
 * Le Grand Mélange, vu du jeu. Une cachette vidée se retient sous '@' suivi de son nom : le nom
 * tout seul veut toujours dire qu'Eon a la chose, où qu'il l'ait trouvée.
 */
export const Mix = {
  get on() { return !!save.data.mix; },

  /** Un trésor du monde, avec ce qu'il contient dans cette partie-ci. `extra` : la surprise d'un souvenir ou d'un bocal. */
  dress(relic) {
    const found = save.data.mix && prize(save.data.mix.table[relic.id]);
    if (!found) return relic;
    if (!loose(relic)) return { ...relic, place: mark(relic.id), extra: found };
    const { id, ...bare } = relic;
    for (const k of HOLDS) delete bare[k];
    return { ...bare, place: mark(id), ...found };
  },

  /** Vide une cachette dans les poches d'Eon ; renvoie le trésor, tel qu'il a vraiment été gagné. */
  open(data) {
    const { place, extra, id, weapon, power, gain, talisman, object, wear, purse, ...bare } = data;
    if (!place) {
      const spare = data.type === 'coffre' && fresh(data);         // Nouvelle partie +, ou acheté avant
      if (spare && spare !== data) { const { weapon: _, talisman: __, ...rest } = data; data = { ...rest, ...spare }; }
      Progress.collect(data);
      return data;
    }
    const won = fresh(extra ?? { id, weapon, power, gain, talisman, object, wear, purse });
    save.data.items.push(place);
    if (extra) Progress.collect(data);
    Progress.collect(won);
    // Une première coiffe, une première écharpe : autant la mettre. Ensuite, c'est lui qui choisit.
    if (won.wear && !save.data.worn[won.wear[0]]) Progress.wear(...won.wear);
    return extra ? { ...data, extra: won } : { ...bare, place, ...won };
  },

  /** Cette cachette a-t-elle déjà été ouverte ? */
  emptied(id, data = save.data) { return data.items.includes(data.mix?.table[id] ? mark(id) : id); },

  /** Trésors ramassés, sans compter les cachettes elles-mêmes. */
  count: ({ items }) => items.filter((id) => !id.startsWith('@')).length,
};
