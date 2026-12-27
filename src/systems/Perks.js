import { TALISMANS, STITCHES } from '../data/talismans.js';
import { EDGE } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { save } from '../core/save.js';
import { bus } from '../core/bus.js';

/** Somme d'un effet sur les talismans cousus : `perk('reach')` vaut 0.18 avec le Gant trop long. */
export function perk(effect) {
  let sum = 0;
  for (const id of save.data.sewn) sum += TALISMANS[id]?.gives[effect] ?? 0;
  return sum;
}

/** Points de couture : ceux qu'on a, ceux qui servent. */
export const stitched = () => save.data.sewn.reduce((n, id) => n + (TALISMANS[id]?.cost ?? 0), 0);
export const stitches = () => (save.data.pit ? stitched() : STITCHES + save.data.bosses.length + save.data.thread + save.data.trials.kept);
/** Au fond du Puits, tout se coud : on ne compte plus. */
export const fits = (id) => !!save.data.pit || stitched() + TALISMANS[id].cost <= stitches();

/** Coud ou découd un talisman. Renvoie faux si la doublure est pleine. */
export function sew(id) {
  const { sewn } = save.data, i = sewn.indexOf(id);
  if (i >= 0) sewn.splice(i, 1);
  else { if (!fits(id)) return false; sewn.push(id); }
  bus.emit('sewn');
  return true;
}

/** Ce que coûte un pouvoir, économies comprises. */
export const costOf = (power) => Math.round(POWERS[power].cost * (1 - perk('thrift')));
/** Ce que l'affûtage ajoute à une arme. */
export const edgeOf = (weapon) => EDGE[save.data.edge[weapon] ?? 0].power;
