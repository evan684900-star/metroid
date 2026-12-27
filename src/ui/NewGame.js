import { audio } from '../core/audio.js';
import { sprout, plant } from '../data/mix/shuffle.js';
import { h, badge } from './dom.js';

const MODES = [
  { id: 'histoire', sign: 'epee', name: 'L’histoire', text: 'Nétherion comme il a été caché : chaque pouvoir t’attend à sa place. Pour une première fois, c’est par là.' },
  { id: 'melange', sign: 'melange', name: 'Le Grand Mélange', text: 'Même royaume, tout a changé de place. Un pouvoir dans un bocal, une robe sur un autel. Pour qui connaît déjà le chemin.' },
];

/** Avant une nouvelle partie : l'histoire telle quelle, ou le Grand Mélange et sa graine. */
export class NewGame {
  constructor(modes, seed, ui) {
    Object.assign(this, { ui, seed, field: seed.querySelector('input'), slot: 1 });
    modes.querySelector('.modes').replaceChildren(...MODES.map(({ id, sign, name, text }) => h('article', {},
      h('button', { type: 'button', class: 'party', 'data-mode': id, onclick: () => this.#choose(id) }, badge(sign), h('strong', {}, name), h('span', {}, text)))));
    seed.querySelector('[data-again]').addEventListener('click', () => { audio.play('page'); this.field.value = sprout(); });
    seed.querySelector('[data-sow]').addEventListener('click', () => this.#sow());
    this.field.addEventListener('keydown', (e) => {                    // ici, les lettres sont des lettres
      if (['ArrowDown', 'ArrowUp', 'Escape', 'Tab'].includes(e.key)) return;
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.#sow(); }
    });
  }

  /** Demande quelle partie commencer dans cet emplacement. */
  ask(slot) { this.slot = slot; this.ui.open('mode'); }

  #choose(id) {
    if (id === 'histoire') { this.ui.actions.newStory(this.slot); return; }
    audio.play('select');
    this.field.value = sprout();
    this.ui.open('seed');
    this.seed.querySelector('[data-sow]').focus({ preventScroll: true });
  }

  /** Une graine vide n'en est pas une : on en tire une au hasard. */
  #sow() { audio.play('select'); this.field.blur(); this.ui.actions.newMix(this.slot, plant(this.field.value) || sprout()); }
}
