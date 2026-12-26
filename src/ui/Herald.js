import { bus } from '../core/bus.js';
import { h } from './dom.js';

/** Les grands mots : le nom d'un gardien quand il se lève, et ce qu'il crie quand il change. */
export class Herald {
  constructor(root) {
    this.card = root.querySelector('.herald');
    this.cry = root.querySelector('.outcry');
    bus.on('boss', (boss) => { if (!boss) this.#clear(); else if (boss.epithet) this.#announce(boss); });
    bus.on('champion', (it) => { if (it) this.#announce(it); });
    bus.on('outcry', (line) => { if (!line) { this.cry.classList.remove('on'); return; } const { text, last } = line; this.card.classList.remove('on'); this.cry.textContent = text; this.cry.classList.toggle('last', last); this.#play(this.cry, 3.4); });
    bus.on('cinema', (on) => { if (on) this.#clear(); });
  }

  /** Les lettres arrivent l'une après l'autre, puis l'entaille passe dessous. */
  #announce({ name, epithet, brief }) {
    const [title, , words] = this.card.children;
    let i = 0;
    title.setAttribute('aria-label', name);
    title.replaceChildren(...name.split(' ').map((word) => h('span', { 'aria-hidden': 'true' }, ...[...word].map((c) => h('b', { style: `--i: ${i++}` }, c)))));
    words.textContent = epithet;
    this.card.classList.toggle('brief', !!brief);
    this.#play(this.card, brief ? 2 : 3.6);
  }

  #play(el, seconds) {
    clearTimeout(el.timer);
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    el.timer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
  }

  #clear() { for (const el of [this.card, this.cry]) { clearTimeout(el.timer); el.classList.remove('on'); } }
}
