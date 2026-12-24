import { save } from '../core/save.js';
import { bus } from '../core/bus.js';

/** Ce qu'Eon possède. Chaque gain est sauvegardé aussitôt et annoncé à l'interface. */
export const Progress = {
  has: (id) => save.data.items.includes(id),

  /** Range un trésor : { id, weapon } ou { id, power } ou { id, gain: 'vie' | 'echo' }. */
  collect({ id, weapon, power, gain }) {
    const { data } = save;
    if (data.items.includes(id)) return;
    data.items.push(id);
    if (weapon && !data.weapons.includes(weapon)) data.weapons.push(weapon);
    if (weapon) data.weapon = weapon;
    if (power && !data.abilities.includes(power)) data.abilities.push(power);
    if (gain) data.vessels[gain]++;
    save.commit();
    bus.emit('equipment');
  },

  /** Prend une arme en main ; renvoie faux si Eon ne l'a pas. */
  wield(weapon) {
    if (!save.data.weapons.includes(weapon) || save.data.weapon === weapon) return false;
    save.data.weapon = weapon;
    bus.emit('equipment');
    return true;
  },

  /** Arme suivante dans l'ordre où elles ont été trouvées. */
  nextWeapon() {
    const { weapons, weapon } = save.data;
    return weapons[(weapons.indexOf(weapon) + 1) % weapons.length];
  },
};
