import { audio } from '../core/audio.js';
import { BOUNTY, CURSES, VOWS, burden, fair } from '../data/trials.js';
import { h, badge } from './dom.js';

/** Les signes des règles choisies, à poser n'importe où. */
export const signs = (trials) => [...Object.keys(VOWS).filter((id) => trials[id]).map((id) => VOWS[id]), ...trials.curses.map((id) => CURSES[id])]
  .map((rule) => Object.assign(badge(rule.sign), { title: rule.name }));
/** « Une seule vie, La Soif » */
export const listed = (trials) => [...Object.keys(VOWS).filter((id) => trials[id]).map((id) => VOWS[id].name), ...trials.curses.map((id) => CURSES[id].name)].join(', ');
export const extra = (trials) => Math.round(burden(trials) * BOUNTY * 100);

/** Corser la partie : deux vœux, sept malédictions, et ce que ça rapporte. */
export class TrialsScreen {
  constructor(root, changed) {
    Object.assign(this, { root, changed, now: fair(null) });
    const row = (id, rule) => h('button', { type: 'button', class: 'rule', role: 'switch', 'data-rule': id, onclick: () => this.#flip(id) }, badge(rule.sign), h('strong', {}, rule.name), h('span', {}, rule.text));
    this.rows = new Map([...Object.entries(VOWS), ...Object.entries(CURSES)].map(([id, rule]) => [id, row(id, rule)]));
    root.querySelector('.rules').replaceChildren(...this.rows.values());
    this.sum = root.querySelector('.sum');
    this.#show();
  }

  #flip(id) {
    const { now } = this, on = id in VOWS ? !now[id] : !now.curses.includes(id);
    this.now = fair(id in VOWS ? { ...now, [id]: on } : { ...now, curses: on ? [...now.curses, id] : now.curses.filter((c) => c !== id) });
    audio.play(on ? 'toc' : 'back');
    this.#show();
  }

  #show() {
    const { now } = this, more = extra(now);
    for (const [id, el] of this.rows) {
      el.setAttribute('aria-checked', String(id in VOWS ? now[id] : now.curses.includes(id)));
      el.disabled = id === 'fidele' && now.fists;
    }
    this.sum.textContent = more ? `${more} % de grelots en plus, partout, tout du long.` : 'Rien de coché : le royaume est déjà bien assez méchant.';
    this.changed(now);
  }
}
