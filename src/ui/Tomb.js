import { culprit } from '../data/blame.js';
import { ROOMS } from '../data/rooms/index.js';
import { Graves, nameOf } from '../systems/Graves.js';
import { h, badge, formatTime, plural } from './dom.js';
import { signs } from './Trials.js';

const DATE = new Intl.DateTimeFormat('fr', { day: 'numeric', month: 'long', year: 'numeric' });
const place = (g) => (ROOMS[g.room] ?? ROOMS.seuil).title;

/** L'écran d'une vie finie, et le cimetière de toutes les autres. */
export class Tomb {
  constructor(root, yard, ui) {
    Object.assign(this, { root, yard, ui });
    this.stone = root.querySelector('.stone');
  }

  show(g, { again }) {
    this.stone.replaceChildren(
      badge('tombe'), h('h2', {}, nameOf(g)),
      h('p', { class: 'by' }, culprit(g.by)),
      h('p', {}, `${place(g)}, après ${formatTime(g.time)}`),
      h('p', { class: 'note' }, `${plural(g.kills, 'créature')}, ${plural(g.bosses, 'gardien')}, ${g.percent} % du royaume.`),
      h('div', { class: 'tokens' }, ...signs(g.trials)),
    );
    const rank = Graves.all.filter((o) => o.time > g.time).length;
    this.root.querySelector('.record').textContent = Graves.all.length < 2 ? 'La première tombe du cimetière. Elle a de la place.' : rank ? `Ta ${rank + 1}e plus longue vie.` : 'Ta plus longue vie.';
    this.root.querySelector('[data-action=again]').hidden = !again;
  }

  /** Toutes les tombes, la plus fraîche devant. */
  list() {
    const all = Graves.all;
    this.yard.querySelector('.note').textContent = `${plural(all.length, 'vie')}. Tu croiseras leurs tombes là où elles se sont arrêtées.`;
    this.yard.querySelector('.graves').replaceChildren(...all.map((g) => h('li', { tabindex: '0' },
      badge('tombe'), h('strong', {}, nameOf(g)), h('span', {}, `${culprit(g.by)}. ${place(g)}, ${formatTime(g.time)}, ${g.percent} %.`), h('small', {}, DATE.format(g.at)), h('div', { class: 'tokens' }, ...signs(g.trials)))));
  }
}
