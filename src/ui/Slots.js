import { audio } from '../core/audio.js';
import { save, SLOTS } from '../core/save.js';
import { decode, encode } from '../core/transfer.js';
import { ROOMS } from '../data/rooms/index.js';
import { completion } from '../data/completion.js';
import { SHARD_ORDER } from '../data/story.js';
import { h, badge, icon, formatTime, plural } from './dom.js';

const NAMES = ['Première partie', 'Deuxième partie', 'Troisième partie'];

/** Les trois parties : en reprendre une, en commencer une, l'effacer, ou l'emporter sur un autre appareil. */
export class Slots {
  constructor(root, transfer, ui) {
    Object.assign(this, { root, transfer, ui, mode: 'load' });
    this.list = root.querySelector('.parties');
    this.title = root.querySelector('h2');
    this.code = transfer.querySelector('textarea');
    this.say = transfer.querySelector('.note');
    this.go = transfer.querySelector('[data-go]');
    this.go.addEventListener('click', () => (this.sending ? this.#copy() : this.#paste()));
  }

  refresh() {
    this.title.textContent = this.mode === 'new' ? 'Où commencer ?' : 'Tes parties';
    this.list.replaceChildren(...SLOTS.map((slot) => this.#card(slot, save.peek(slot))));
  }

  #card(slot, data) {
    const { ui, mode } = this, act = (run) => () => { audio.unlock(); audio.play('select'); run(); };
    if (!data) {
      return h('article', { class: 'empty' },
        h('button', { type: 'button', class: 'party', 'data-slot': slot, onclick: act(() => ui.actions.begin(slot)) }, h('small', {}, NAMES[slot - 1]), h('strong', {}, 'Libre'), h('span', {}, 'Commencer ici')),
        h('div', {}, h('button', { type: 'button', onclick: act(() => this.#open(slot, null)) }, 'Coller une partie')));
    }
    const room = ROOMS[data.room] ?? ROOMS.seuil;
    return h('article', {},
      h('button', { type: 'button', class: 'party', 'data-slot': slot, onclick: act(() => (mode === 'new' ? this.#replace(slot) : ui.actions.play(slot))) },
        h('small', {}, NAMES[slot - 1]), h('strong', {}, room.title),
        h('span', {}, `${completion(data)} %, ${formatTime(data.playTime)}, ${plural(data.lanterns.length, 'lanterne')}`),
        h('div', { class: 'tokens' }, ...data.weapons.map(badge), ...data.abilities.map(badge)),
        h('div', { class: 'tokens shards' }, ...SHARD_ORDER.filter((id) => data.bosses.includes(id)).map((id) => icon(`cadran-${id}`)))),
      h('div', {},
        h('button', { type: 'button', onclick: act(() => this.#open(slot, data)) }, 'Emporter'),
        h('button', { type: 'button', onclick: act(() => this.#erase(slot)) }, 'Effacer')));
  }

  #replace(slot) {
    this.ui.ask({ title: 'Tout recommencer ?', text: 'Cet emplacement contient déjà une partie. En commencer une nouvelle éteindra ses lanternes pour de bon.', no: 'Garder ma partie', yes: 'Effacer et recommencer' }, () => this.ui.actions.begin(slot));
  }

  #erase(slot) {
    this.ui.ask({ title: 'Effacer cette partie ?', text: 'Ses lanternes, ses armes et ses souvenirs disparaîtront. Il n’y a pas de retour possible.', no: 'La garder', yes: 'L’effacer' }, () => { save.erase(slot); this.ui.back(); });
  }

  // --- Emporter une partie -----------------------------------------------------------

  /** `data` : la partie à emporter ; sans elle, on attend un texte à coller dans `slot`. */
  async #open(slot, data) {
    this.sending = !!data;
    this.target = slot;
    this.transfer.querySelector('h2').textContent = data ? 'Emporter cette partie' : 'Coller une partie';
    this.say.textContent = data ? 'Copie ce texte, puis colle-le dans « Coller une partie » sur l’autre appareil.' : 'Colle ici le texte copié depuis l’autre appareil.';
    this.go.textContent = data ? 'Copier' : 'Ajouter';
    this.code.readOnly = !!data;
    this.code.value = data ? await encode(data) : '';
    this.ui.open('transfer');
    this.code.focus();
    if (data) this.code.select();
  }

  async #copy() {
    this.code.select();
    let done = false;
    try { await navigator.clipboard.writeText(this.code.value); done = true; } catch { try { done = document.execCommand('copy'); } catch { /* reste la copie à la main */ } }
    this.say.textContent = done ? 'Copié. Garde-le précieusement : il contient tout.' : 'Le navigateur refuse la copie automatique. Sélectionne le texte et copie-le à la main.';
  }

  async #paste() {
    // Bouton pressé sans rien coller, à la manette surtout : on regarde le presse-papiers.
    if (!this.code.value.trim()) try { this.code.value = await navigator.clipboard.readText(); } catch { /* le navigateur refuse : reste le collage à la main */ }
    const data = await decode(this.code.value);
    if (!data) { this.say.textContent = 'Ce texte n’est pas une partie de Nétherion, ou il en manque un morceau.'; audio.play('vide'); this.code.focus(); return; }
    save.adopt(this.target, data);
    audio.play('ignite');
    this.ui.back();
  }
}
