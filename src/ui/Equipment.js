import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { WEAPONS, WEAPON_ORDER } from '../data/weapons.js';
import { POWERS, POWER_ORDER } from '../data/powers.js';
import { h, badge } from './dom.js';
import { keycaps } from './caps.js';

/** Armes et pouvoirs dans le menu pause. Une case vide promet quelque chose. */
export class Equipment {
  constructor(root) {
    this.weapons = root.querySelector('.weapons');
    this.powers = root.querySelector('.powers');
    this.note = root.querySelector('.about');
    root.addEventListener('focusin', (e) => this.#describe(e.target.closest('[data-weapon], [data-power]')));
  }

  refresh() {
    const { weapons, weapon, abilities } = save.data;
    this.weapons.replaceChildren(...WEAPON_ORDER.map((id) => {
      const owned = weapons.includes(id), { name } = WEAPONS[id];
      return h('button', { type: 'button', 'data-weapon': id, disabled: !owned, 'aria-label': owned ? name : 'Arme inconnue', 'aria-pressed': String(id === weapon), onclick: () => this.#wield(id) }, owned ? badge(id) : null);
    }));
    this.powers.replaceChildren(...POWER_ORDER.map((id) => {
      const owned = abilities.includes(id), { name } = POWERS[id];
      return h('button', { type: 'button', 'data-power': id, disabled: !owned, 'aria-label': owned ? name : 'Pouvoir inconnu' }, owned ? badge(id) : null);
    }));
    this.#describe(weapon ? this.weapons.querySelector(`[data-weapon="${weapon}"]`) : null);
  }

  #wield(id) {
    if (save.data.weapon === id) return;
    bus.emit('wield', id);
    for (const el of this.weapons.children) el.setAttribute('aria-pressed', String(el.dataset.weapon === save.data.weapon));
    audio.play('select');
    this.#describe(this.weapons.querySelector(`[data-weapon="${id}"]`));
  }

  #describe(slot) {
    if (!slot || slot.disabled) { if (!this.note.childElementCount) this.note.replaceChildren(h('p', {}, 'Tes mains sont vides. Pour l’instant.')); return; }
    const { weapon, power } = slot.dataset;
    if (weapon) {
      const w = WEAPONS[weapon];
      this.note.replaceChildren(h('strong', {}, w.name), h('p', {}, w.text), h('small', {}, `Dégâts ${w.damage}, critique ${Math.round(w.crit * 100)} %${weapon === save.data.weapon ? ', en main' : ''}`));
    } else {
      const p = POWERS[power];
      this.note.replaceChildren(h('strong', {}, p.name), h('p', {}, p.text), h('small', {}, ...keycaps(p.key), p.cost ? `, ${p.cost} d’Echo` : ''));
    }
  }
}
