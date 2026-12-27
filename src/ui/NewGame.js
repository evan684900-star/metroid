import { audio } from '../core/audio.js';
import { sprout, plant } from '../data/mix/shuffle.js';
import { save, SLOTS } from '../core/save.js';
import { h, badge, formatTime } from './dom.js';
import { TrialsScreen, signs, listed } from './Trials.js';

const MODES = [
  { id: 'histoire', sign: 'epee', name: 'L’histoire', text: 'Nétherion comme il a été caché : chaque pouvoir t’attend à sa place. Pour une première fois, c’est par là.' },
  { id: 'melange', sign: 'melange', name: 'Le Grand Mélange', text: 'Même royaume, tout a changé de place. Un pouvoir dans un bocal, une robe sur un autel. Pour qui connaît déjà le chemin.' },
];

/** Avant une nouvelle partie : l'histoire, le Grand Mélange et sa graine, ou un royaume fini qu'on recommence. Et ses règles. */
export class NewGame {
  constructor(modes, seed, trials, ui) {
    Object.assign(this, { ui, seed, field: seed.querySelector('input'), slot: 1 });
    this.modes = modes.querySelector('.modes');
    this.spices = ui.root.querySelectorAll('.spice');           // ici, et au bord du Puits
    this.trials = new TrialsScreen(trials, (now) => this.#season(now));
    this.refresh();
    seed.querySelector('[data-again]').addEventListener('click', () => { audio.play('page'); this.field.value = sprout(); });
    seed.querySelector('[data-sow]').addEventListener('click', () => this.#sow());
    this.field.addEventListener('keydown', (e) => {                    // ici, les lettres sont des lettres
      if (['ArrowDown', 'ArrowUp', 'Escape', 'Tab'].includes(e.key)) return;
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.#sow(); }
    });
  }

  /** Une carte par façon de commencer ; une de plus par royaume déjà fini. */
  refresh() {
    const card = ({ id, sign, name, text, go }) => h('article', {}, h('button', { type: 'button', class: 'party', 'data-mode': id, onclick: go }, badge(sign), h('strong', {}, name), h('span', {}, text)));
    const done = SLOTS.map((slot) => save.peek(slot)).filter((data) => data?.ending);
    this.modes.replaceChildren(
      ...MODES.map((mode) => card({ ...mode, go: () => this.#choose(mode.id) })),
      ...done.map((old, i) => card({
        id: `encore-${i + 1}`, sign: 'encore', name: old.trials.cycle ? `Nouvelle partie + ${old.trials.cycle + 1}` : 'Nouvelle partie +',
        text: `Avec les armes, les talismans et la garde-robe de ${old.name || 'Eon'} (${formatTime(old.playTime)}). En face, ils se sont entraînés aussi.`,
        go: () => this.ui.actions.newCycle(this.slot, old, this.trials.now),
      })),
    );
    this.modes.classList.toggle('more', done.length > 0);
  }

  /** Ce qu'on s'est imposé, rappelé sous les cartes. */
  #season(now) {
    const names = listed(now);
    for (const spice of this.spices) {
      spice.replaceChildren(badge('fiole-noire'), h('strong', {}, 'Corser la partie'), h('span', {}, names || 'Une seule vie, poings nus, malédictions : à tes risques'), h('i', { class: 'tokens' }, ...signs(now)));
      spice.classList.toggle('on', !!names);
    }
  }

  /** Demande quelle partie commencer dans cet emplacement. */
  ask(slot) { this.slot = slot; this.ui.open('mode'); }

  #choose(id) {
    if (id === 'histoire') { this.ui.actions.newStory(this.slot, this.trials.now); return; }
    audio.play('select');
    this.field.value = sprout();
    this.ui.open('seed');
    this.seed.querySelector('[data-sow]').focus({ preventScroll: true });
  }

  /** Une graine vide n'en est pas une : on en tire une au hasard. */
  #sow() { audio.play('select'); this.field.blur(); this.ui.actions.newMix(this.slot, plant(this.field.value) || sprout(), this.trials.now); }
}
