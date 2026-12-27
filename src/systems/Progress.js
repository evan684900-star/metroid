import { save } from '../core/save.js';
import { bus } from '../core/bus.js';
import { BELT } from '../data/weapons.js';
import { WARDROBE } from '../data/wardrobe.js';
import { Trials } from './Trials.js';

/** Ce qu'Eon possède. Chaque gain est sauvegardé aussitôt et annoncé à l'interface. */
export const Progress = {
  has: (id) => save.data.items.includes(id),

  /** Range un trésor : { id, weapon }, { id, power }, { id, gain: 'vie' | 'echo' }, { id, talisman }… Au Grand Mélange, aussi { wear: [rayon, pièce] } et { purse }, sans nom. */
  collect({ id, weapon, power, gain, talisman, wear, purse }) {
    const { data } = save;
    if (id && data.items.includes(id)) return;
    if (id) data.items.push(id);
    if (weapon) this.arm(weapon);
    if (power && !data.abilities.includes(power)) data.abilities.push(power);
    if (talisman && !data.charms.includes(talisman)) data.charms.push(talisman);
    if (gain) data.vessels[gain]++;
    if (wear) this.grant(...wear);
    if (purse) { purse = Math.round(purse * Trials.bounty); data.grelots += purse; bus.emit('purse', { total: data.grelots, change: purse }); }
    save.commit();
    bus.emit('equipment');
  },

  // --- Les armes : toutes au râtelier, quatre à la ceinture, une en main -----------------

  /** Une nouvelle arme : elle va tout de suite en main. Sauf à poings nus, ou si la première ne veut pas lâcher (data/trials.js). */
  arm(weapon) {
    const { data } = save;
    if (!data.weapons.includes(weapon)) data.weapons.push(weapon);
    if (this.bound) return;
    this.hang(weapon);
    data.weapon = weapon;
  },

  /** Ses mains ne changeront plus d'avis. */
  get bound() { return Trials.fists || (Trials.has('fidele') && !!save.data.weapon); },

  /** Passe une arme à la ceinture. Pleine, elle rend celle qu'Eon tenait. */
  hang(weapon) {
    const { data } = save, { belt } = data;
    if (belt.includes(weapon)) return;
    if (belt.length < BELT) belt.push(weapon); else belt[Math.max(0, belt.indexOf(data.weapon))] = weapon;
    if (!belt.includes(data.weapon)) data.weapon = weapon;
  },

  /** Prend une arme en main ; renvoie faux si Eon ne l'a pas. */
  wield(weapon) {
    if (this.bound || !save.data.weapons.includes(weapon) || save.data.weapon === weapon) return false;
    this.hang(weapon);
    save.data.weapon = weapon;
    bus.emit('equipment');
    return true;
  },

  /** Arme suivante à la ceinture. */
  nextWeapon() {
    const { belt, weapon } = save.data;
    if (!belt.length) return null;
    return belt[(belt.indexOf(weapon) + 1) % belt.length];
  },

  // --- La bourse et l'atelier ------------------------------------------------------------

  /** Paie `price` grelots ; renvoie faux si la bourse est trop légère. */
  pay(price) {
    if (save.data.grelots < price) return false;
    save.data.grelots -= price;
    bus.emit('purse', { total: save.data.grelots, change: -price });
    return true;
  },
  /** Aiguise une arme d'un cran. */
  hone(weapon) { save.data.edge = { ...save.data.edge, [weapon]: (save.data.edge[weapon] ?? 0) + 1 }; },

  // --- La garde-robe ---------------------------------------------------------------------

  owns: (slot, id) => id === WARDROBE[slot].start || save.data.owned.includes(`${slot}:${id}`),
  grant(slot, id) { if (!this.owns(slot, id)) save.data.owned.push(`${slot}:${id}`); },
  /** Enfile une pièce ; la scène de jeu rhabille Eon. */
  wear(slot, id) {
    if (!this.owns(slot, id)) return false;
    save.data.worn = { ...save.data.worn, [slot]: id };
    bus.emit('dress');
    return true;
  },
};
