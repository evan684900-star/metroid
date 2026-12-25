import { Folio, section } from './Folio.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { TALISMANS, TALISMAN_ORDER } from '../../data/talismans.js';
import { listed } from '../../data/acts.js';
import { sew, fits, stitches, stitched } from '../../systems/Perks.js';
import { h, badge } from '../dom.js';

/** Points de couture, pleins ou vides. */
export const points = (n, used = 0) => h('span', { class: 'points', role: 'img', 'aria-label': `${n} point${n > 1 ? 's' : ''}` }, ...Array.from({ length: n }, (_, i) => h('i', { class: i < used ? 'on' : '' })));

/** La doublure du manteau : les talismans qu'Eon possède, et ceux qu'il a cousus. */
export class CharmsPage extends Folio {
  /** `sealed` : on ne coud pas devant un gardien. */
  constructor(root, sealed) { super(root); this.sealed = sealed; }

  refresh(focus = null) {
    this.entries.clear();
    const { charms, sewn } = save.data, known = TALISMAN_ORDER.filter((id) => charms.includes(id));
    const tile = (id) => this.choice(id, [badge(id), points(TALISMANS[id].cost, sewn.includes(id) ? 9 : 0)], { 'data-charm': id, 'aria-label': TALISMANS[id].name, 'aria-pressed': String(sewn.includes(id)), then: () => this.#toggle(id) });
    const tiles = new Map(known.map((id) => [id, tile(id)]));
    this.fill([
      section('La doublure', [stitched(), stitches()]),
      h('div', { class: 'lining' }, points(stitches(), stitched())),
      h('p', { class: 'note' }, 'Chaque gardien vaincu te laisse un point de plus. Dame Mitaine vend du fil.'),
      section('Talismans', [known.length, listed(TALISMAN_ORDER, TALISMANS).length]),
      h('div', { class: 'slots charms' }, ...tiles.values()),
    ], tiles.get(focus), 'La doublure est vide. On dit que certains coffres, et une certaine couturière, ont de quoi la remplir.');
    if (focus) tiles.get(focus)?.focus();
  }

  #toggle(id) {
    if (this.sealed()) { audio.play('vide'); this.refusal = 'Pas en plein duel. Ce serait tricher, et tu te piquerais.'; this.retell(); return; }
    if (!sew(id)) { audio.play('vide'); this.refusal = 'Il ne reste pas assez de points. Découds autre chose d’abord.'; this.retell(); return; }
    save.commit();
    audio.play('couture');
    this.refresh(id);
  }

  show(id) {
    const t = TALISMANS[id], on = save.data.sewn.includes(id), { refusal } = this;
    this.refusal = null;
    return [
      badge(id), h('strong', {}, t.name), h('p', {}, t.text), h('p', { class: 'does' }, t.does),
      h('p', { class: 'cost' }, points(t.cost, 9), ` ${t.cost} point${t.cost > 1 ? 's' : ''} de couture`),
      refusal ? h('p', { class: 'refusal' }, refusal) : !on && !fits(id) ? h('small', {}, 'Ta doublure est trop pleine pour lui.') : null,
      h('div', { class: 'deal' }, h('button', { type: 'button', class: 'act', onclick: () => this.#toggle(id) }, on ? 'Découdre' : 'Coudre dans le manteau')),
    ];
  }
}
