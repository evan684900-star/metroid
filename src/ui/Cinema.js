import { fr } from './typo.js';
import { bus } from '../core/bus.js';
import { h, icon, badge } from './dom.js';
import { thumb } from './thumbs.js';
import { EMBLEMS } from '../art/emblems.js';
import { keycaps } from './caps.js';

/** Bandes noires, sous-titres et carte des trésors. Une touche propose de passer, une deuxième passe. */
export class Cinema {
  constructor(root, blocked) {
    this.root = root;
    this.blocked = blocked;      // vrai quand un écran ou une transition a la main
    this.on = false;
    this.armed = 0;
    this.skip = root.querySelector('.skip');
    const subtitle = root.querySelector('.subtitle'), card = root.querySelector('.card');
    bus.on('cinema', (on) => {
      this.on = on;
      root.classList.toggle('cinema', on);
      if (!on) this.#disarm();
    });
    bus.on('subtitle', (text) => {
      if (text) subtitle.textContent = fr(text);
      subtitle.classList.toggle('show', !!text);
    });
    bus.on('card', (data) => {
      if (data) card.replaceChildren(...this.#content(data));
      card.classList.toggle('show', !!data);
    });
    window.addEventListener('keydown', (e) => {
      if (!this.on || e.repeat || ['Tab', 'F11', 'F5'].includes(e.key) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();       // la touche qui passe ne doit pas aussi valider l'écran suivant
      this.ask();
    });
    root.parentElement.addEventListener('pointerdown', () => this.ask());
  }

  #content({ icon: name, wear, title, text, keys = [] }) {
    return [
      wear ? thumb(...wear) : EMBLEMS.includes(name) ? badge(name) : icon(name),
      h('div', {}, h('h2', {}, title), h('p', {}, text),
        keys.length ? h('dl', {}, ...keys.map(([combo, what]) => h('div', {}, h('dt', {}, ...keycaps(combo)), h('dd', {}, what)))) : null),
    ];
  }

  #disarm() { clearTimeout(this.armed); this.armed = 0; this.skip.classList.remove('show'); }

  ask() {
    if (!this.on || this.blocked()) return;
    if (this.armed) { this.#disarm(); bus.emit('cinema-skip'); return; }
    this.skip.classList.add('show');
    this.armed = setTimeout(() => this.#disarm(), 2600);
  }
}
