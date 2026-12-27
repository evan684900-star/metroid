// Ce que vend Dame Mitaine, étal par étal. Rien n'est stocké ici : tout se lit dans les
// données (talismans, armes, garde-robe) et dans la sauvegarde.
import { save } from '../../core/save.js';
import { bus } from '../../core/bus.js';
import { TALISMANS, THREAD } from '../../data/talismans.js';
import { WEAPONS, WEAPON_ORDER, EDGE } from '../../data/weapons.js';
import { WARDROBE, SLOTS } from '../../data/wardrobe.js';
import { reached } from '../../data/acts.js';
import { Progress } from '../../systems/Progress.js';
import { Trials } from '../../systems/Trials.js';
import { sew, fits, stitches } from '../../systems/Perks.js';

export const STALLS = [
  ['talismans', 'Talismans', 'fil'], ['armes', 'Armes', 'ciseaux'], ['affutage', 'Affûtage', 'pierre'],
  ...SLOTS.map((slot) => [slot, WARDROBE[slot].name, slot]),
];

/** Ceux qui sont ouverts : à poings nus, elle range les lames et la meule. */
export const stalls = () => STALLS.filter(([id]) => (!save.data.pit || !SLOTS.includes(id)) && (!Trials.fists || (id !== 'armes' && id !== 'affutage')));

const open = (after = 0) => save.data.bosses.length >= after;
const byPrice = (a, b) => a.sold - b.sold || a.price - b.price;

const charms = () => {
  const { thread, charms: mine } = save.data, next = THREAD[thread];
  const spool = !save.data.pit && next && open(next.after) ? [{ key: 'fil', kind: 'fil', sign: 'fil', name: 'Fil solide', price: next.price, sold: false, text: 'Une bobine neuve. De quoi tenir un sort de plus contre toi.', does: `Points de couture : ${stitches()}, puis ${stitches() + 1}`, take: () => { save.data.thread++; } }] : [];
  const all = Object.entries(TALISMANS).filter(([, t]) => t.price && reached(t.late)).map(([id, t]) => ({
    key: id, kind: 'talisman', sign: id, name: t.name, price: t.price, after: t.after, sold: mine.includes(id), text: t.text, does: t.does, cost: t.cost,
    take: () => { mine.push(id); if (fits(id)) sew(id); },
    news: () => (save.data.sewn.includes(id) ? 'Voilà, cousu. Ne tirez pas sur le fil.' : 'Votre doublure est pleine. Faites de la place, on le coudra.'),
  }));
  return [...spool, ...all];
};

const arms = () => WEAPON_ORDER.filter((id) => WEAPONS[id].price).map((id) => ({
  key: id, kind: 'arme', sign: id, name: WEAPONS[id].name, price: WEAPONS[id].price, after: WEAPONS[id].after, sold: save.data.weapons.includes(id), text: WEAPONS[id].text,
  take: () => { Progress.arm(id); bus.emit('armed', id); },
}));

const stone = () => save.data.weapons.map((id) => {
  const level = save.data.edge[id] ?? 0, next = EDGE[level + 1];
  return {
    key: id, kind: 'pierre', sign: id, name: WEAPONS[id].name, level, next, price: next?.price ?? 0, sold: !next, blocked: !!next && !open(next.after),
    text: !next ? 'Elle ne sera jamais plus tranchante. Elle le sait.' : open(next.after) ? `Lame ${next.name.toLowerCase()} : dégâts +${Math.round((next.power / EDGE[level].power - 1) * 100)} %.` : `Il me faut une pierre plus dure. Revenez quand vous aurez fait tomber ${next.after > 1 ? `${next.after} gardiens` : 'un gardien'}.`,
    take: () => { Progress.hone(id); },
  };
});

const finery = (slot) => Object.entries(WARDROBE[slot].items).filter(([, p]) => p.price && reached(p.late)).map(([id, p]) => ({
  key: id, kind: 'parure', slot, name: p.name, price: p.price, after: p.after, text: p.text, sold: Progress.owns(slot, id),
  take: () => { Progress.grant(slot, id); Progress.wear(slot, id); },
}));

/** Les articles d'un étal : { goods, crates } ; `crates` : ce qui attend encore dans les caisses du fond. */
export function stall(id) {
  const all = id === 'talismans' ? charms() : id === 'armes' ? arms() : id === 'affutage' ? stone() : finery(id);
  const goods = all.filter((g) => g.sold || open(g.after)).map((g) => ({ ...g, price: Trials.priced(g.price) }));
  if (id !== 'affutage') goods.sort(byPrice);
  return { goods, crates: all.length - goods.length };
}

/** Achète ; renvoie faux si la bourse est trop légère. */
export function buy(good) {
  if (good.sold || good.blocked || !Progress.pay(good.price)) return false;
  good.take();
  save.commit();
  bus.emit('equipment');
  return true;
}
