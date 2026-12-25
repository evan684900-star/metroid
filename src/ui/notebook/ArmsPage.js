import { Folio, section } from './Folio.js';
import { Showcase } from './Showcase.js';
import { ART } from '../../art/manifest.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { WEAPONS, WEAPON_ORDER } from '../../data/weapons.js';
import { h, badge } from '../dom.js';
import { keycaps } from '../caps.js';

/** Coups par seconde d'un enchaînement complet. */
const tempo = (w) => w.chain.length / w.chain.reduce((t, m) => { const a = ART.arms.anims[m.anim]; return t + (a.count / a.fps) * m.next; }, 0);
const reach = (w) => Math.max(...w.chain.map((m) => m.box[1]));
const GAUGES = [['Dégâts', (w) => w.damage], ['Vitesse', tempo], ['Portée', reach], ['Critique', (w) => w.crit * w.critPower]];
const best = GAUGES.map(([, of]) => Math.max(...WEAPON_ORDER.map((id) => of(WEAPONS[id]))));

const MOVES = [['Enchaîner', 'attack'], ['Coup chargé', 'attack…'], ['Vers le haut', 'up+attack'], ['En plongeon, en l’air', 'down+attack']];

/** Les armes : ce qu'elles valent, comment elles bougent, et laquelle on prend en main. */
export class ArmsPage extends Folio {
  constructor(root) { super(root); this.stage = new Showcase(); }

  refresh() {
    this.entries.clear();
    const { weapons, weapon } = save.data;
    const rows = WEAPON_ORDER.map((id) => (weapons.includes(id)
      ? this.choice(id, [badge(id), h('span', {}, WEAPONS[id].name), h('small', {}, id === weapon ? 'en main' : '')], { 'data-weapon': id, 'aria-pressed': String(id === weapon), then: () => this.#wield(id) })
      : h('button', { type: 'button', disabled: true }, h('i', { class: 'void' }), h('span', {}, 'Une lame manque'))));
    this.fill([section('Armes', [weapons.length, WEAPON_ORDER.length]), h('div', { class: 'rack' }, ...rows)], rows.find((b) => b.dataset.weapon === weapon), 'Tes mains sont vides. Pour l’instant.');
  }

  leave() { this.stage.stop(); }

  #wield(id) {
    if (save.data.weapon === id) return;
    bus.emit('wield', id);
    for (const b of this.entries.keys()) {
      const mine = b.dataset.weapon === save.data.weapon;
      b.setAttribute('aria-pressed', String(mine));
      b.querySelector('small').textContent = mine ? 'en main' : '';
    }
    audio.play('select');
  }

  show(id) {
    const w = WEAPONS[id];
    this.stage.weapon(id);
    return [
      this.stage.canvas, h('strong', {}, w.name), h('p', {}, w.text),
      h('dl', { class: 'gauges' }, ...GAUGES.map(([name, of], i) => h('div', {}, h('dt', {}, name), h('dd', { style: `--now: ${of(w) / best[i]}` })))),
      h('dl', { class: 'moves pair' }, ...MOVES.map(([name, combo]) => h('div', {}, h('dt', {}, name), h('dd', {}, ...keycaps(combo))))),
    ];
  }
}
