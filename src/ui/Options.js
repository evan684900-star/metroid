import { audio } from '../core/audio.js';
import { settings } from '../core/settings.js';
import { DIFFICULTY, DIFFICULTY_ORDER } from '../data/difficulty.js';
import { h } from './dom.js';
import { cap, keycaps, mouse } from './caps.js';

const KEYS = [
  ['Se déplacer', () => [cap('left'), cap('right')]],
  ['Courir', () => keycaps('run…')],
  ['Sauter', () => keycaps('jump')],
  ['Esquiver, dash', () => keycaps('run!')],
  ['Descendre', () => keycaps('down')],
  ['Attaquer', () => keycaps('attack')],
  ['Coup chargé', () => keycaps('attack…')],
  ['Changer d’arme', (touch) => (touch ? [cap('swap')] : [cap('swap'), mouse('molette')])],
  ['Interagir', () => keycaps('interact')],
  ['Se recueillir', () => keycaps('interact…')],
  ['Onde spectrale', () => keycaps('onde')],
  ['Griffe', () => keycaps('griffe')],
  ['Vision', () => keycaps('vision')],
  ['Carte', () => keycaps('map')],
  ['Pause', () => keycaps('pause')],
];
const PADS = { petits: 'Petits', normaux: 'Normaux', grands: 'Grands' };

/** L'écran des options : volumes, difficulté, effets, plein écran, commandes. */
export class Options {
  constructor(root, touch) {
    this.root = root;
    this.touch = touch;
    this.$ = (selector) => root.querySelector(selector);
    for (const slider of this.#sliders()) {
      slider.addEventListener('input', () => {
        settings.set(slider.dataset.setting, Number(slider.value));
        slider.nextElementSibling.textContent = `${slider.value} %`;
        if (slider.dataset.setting === 'sfx') audio.play('move');
      });
    }
    this.$('[data-difficulty]').addEventListener('click', () => {
      const i = DIFFICULTY_ORDER.indexOf(settings.get('difficulty'));
      settings.set('difficulty', DIFFICULTY_ORDER[(i + 1) % DIFFICULTY_ORDER.length]);
      audio.play('move');
      this.refresh();
    });
    for (const key of ['effects', 'pads', 'buzz']) {
      this.$(`[data-${key}]`).addEventListener('click', () => { settings.next(key); audio.play('move'); this.refresh(); });
    }
    this.$('[data-buzz]').hidden = !navigator.vibrate;
    const fullscreen = this.$('[data-fullscreen]');
    fullscreen.hidden = !document.fullscreenEnabled;
    fullscreen.addEventListener('click', () => {
      const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      Promise.resolve(change).catch(() => { fullscreen.querySelector('span').textContent = 'Refusé par le navigateur'; });
    });
    document.addEventListener('fullscreenchange', () => this.refresh());
  }

  #sliders() { return this.root.querySelectorAll('[data-setting]'); }

  refresh() {
    for (const slider of this.#sliders()) {
      slider.value = settings.get(slider.dataset.setting);
      slider.nextElementSibling.textContent = `${slider.value} %`;
    }
    this.$('[data-difficulty] span').textContent = DIFFICULTY[settings.get('difficulty')].name;
    this.$('[data-effects] span').textContent = settings.get('effects') === 'full' ? 'Complets' : 'Réduits';
    this.$('[data-pads] span').textContent = PADS[settings.get('pads')];
    this.$('[data-buzz] span').textContent = settings.get('buzz') === 'on' ? 'Activées' : 'Coupées';
    this.$('[data-fullscreen] span').textContent = document.fullscreenElement ? 'Activé' : 'Désactivé';
    this.$('.keys').replaceChildren(...KEYS.map(([name, keys]) => h('div', {}, h('dt', {}, name), h('dd', {}, ...keys(this.touch)))));
  }
}
