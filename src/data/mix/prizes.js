// Ce qu'on peut gagner au Grand Mélange. Un lot s'écrit en un mot, pour tenir dans la sauvegarde :
// le nom d'un trésor du royaume ('onde', 'vie-3', 'o-peigne'), ou bien 'arme:marteau',
// 'charme:chardon', 'tenue:coiffe:sorcier', 'grelots:120' pour ce que le royaume ne cachait pas.
import { WEAPONS, FOUND } from '../weapons.js';
import { TALISMANS } from '../talismans.js';
import { WARDROBE, FINERY } from '../wardrobe.js';
import { HOLDS, PLACES } from './places.js';

const TREASURES = new Map(PLACES.filter((p) => !p.bonus).map(({ relic }) => [relic.id, Object.fromEntries([['id', relic.id], ...HOLDS.filter((k) => relic[k]).map((k) => [k, relic[k]])])]));

const OTHERS = {
  arme: (id) => (WEAPONS[id] ? { weapon: id } : null),
  charme: (id) => (TALISMANS[id] ? { talisman: id } : null),
  tenue: (slot, id) => (WARDROBE[slot]?.items[id] ? { wear: [slot, id] } : null),
  grelots: (n) => (Number(n) > 0 && Number(n) < 5000 ? { purse: Number(n) } : null),
};

/** Le contenu d'un lot : { id?, weapon | power | gain | talisman | object | wear | purse }, ou `null` s'il ne veut rien dire. */
export function prize(word) {
  if (TREASURES.has(word)) return TREASURES.get(word);
  const [kind, ...rest] = String(word).split(':');
  return Object.hasOwn(OTHERS, kind) ? OTHERS[kind](...rest) : null;
}

/** Les trésors du royaume, tous : aucun ne se perd dans le mélange. */
export const TREASURE_IDS = [...TREASURES.keys()];
/** Ce que vend Dame Mitaine, et qui traîne maintenant n'importe où. */
export const WARES = [...Object.keys(WEAPONS).filter((id) => !FOUND.includes(id)).map((id) => `arme:${id}`), ...Object.keys(TALISMANS).filter((id) => TALISMANS[id].price).map((id) => `charme:${id}`)];
/** Les pièces qui ne récompensent ni un gardien, ni un champion, ni un exploit. */
export const CLOTHES = FINERY.filter(([slot, id]) => WARDROBE[slot].items[id].price).map(([slot, id]) => `tenue:${slot}:${id}`);
