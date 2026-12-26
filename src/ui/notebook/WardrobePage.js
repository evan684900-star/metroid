import { Folio, section } from './Folio.js';
import { Showcase } from './Showcase.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { Progress } from '../../systems/Progress.js';
import { WARDROBE, SLOTS, piece } from '../../data/wardrobe.js';
import { thumb } from '../thumbs.js';
import { h, badge } from '../dom.js';

/** La garde-robe : ce qu'Eon possède, rayon par rayon, essayé en direct. */
export class WardrobePage extends Folio {
  constructor(root) { super(root); this.stage = new Showcase(); this.slot = SLOTS[0]; }

  refresh(focus = null) {
    this.entries.clear();
    const { slot } = this, { items, name } = WARDROBE[slot], ids = Object.keys(items), mine = ids.filter((id) => Progress.owns(slot, id)), on = piece(save.data.worn, slot).id;
    const rail = SLOTS.map((s) => h('button', { type: 'button', 'data-slot': s, 'aria-label': WARDROBE[s].name, 'aria-pressed': String(s === slot), onclick: () => { this.slot = s; audio.play('page'); this.refresh('rail'); } }, badge(s)));
    const tiles = new Map(mine.map((id) => [id, this.choice(id, [thumb(slot, id)], { 'data-piece': id, 'aria-label': items[id].name, 'aria-pressed': String(id === on), then: () => this.#wear(id) })]));
    const left = ids.filter((id) => !mine.includes(id)), won = left.filter((id) => items[id].boss || items[id].champion).length, feats = left.filter((id) => items[id].feat).length, sold = left.length - won - feats;
    const rest = [sold ? `${sold} chez Dame Mitaine` : '', won ? `${won} chez ceux qui gardent` : '', feats ? `${feats} pour un exploit` : ''].filter(Boolean).join(', ');
    this.fill([h('div', { class: 'rail' }, ...rail), section(name, [mine.length, ids.length]), h('div', { class: 'slots' }, ...tiles.values()), rest ? h('p', { class: 'note' }, `Encore ${rest}.`) : null], tiles.get(focus) ?? tiles.get(on));
    if (focus === 'rail') { this.first = rail[SLOTS.indexOf(slot)]; this.first.focus(); } else if (focus) tiles.get(focus)?.focus();
  }

  leave() { this.stage.stop(); }

  #wear(id) {
    if (piece(save.data.worn, this.slot).id === id || !Progress.wear(this.slot, id)) return;
    save.commit();
    audio.play('couture');
    this.refresh(id);
  }

  show(id) {
    const { slot } = this, item = WARDROBE[slot].items[id], on = piece(save.data.worn, slot).id === id;
    this.stage.outfit({ ...save.data.worn, [slot]: id }, slot);
    return [
      this.stage.canvas, h('strong', {}, item.name), h('p', {}, item.text),
      on ? h('small', {}, 'C’est ton choix du moment.') : h('div', { class: 'deal' }, h('button', { type: 'button', class: 'act', onclick: () => this.#wear(id) }, 'Porter')),
    ];
  }
}
