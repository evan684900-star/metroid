import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { records } from '../core/records.js';
import { settings } from '../core/settings.js';
import { BOSSES } from '../data/bosses.js';
import { h, clock } from './dom.js';

/** Le chrono, pour qui aime courir : le temps de jeu en route, celui de la nuit pendant une nuit. */
export class Chrono {
  constructor(root) {
    this.box = root.querySelector('.chrono');
    [this.time, this.note] = this.box.children;
    this.night = null;
    bus.on('tick', ({ night }) => this.#show(night));
    // Un gardien tombe : le temps de passage, et l'écart avec le meilleur.
    bus.on('mark', ({ id, time, before }) => {
      if (!settings.is('chrono', 'on')) return;
      const gap = before === undefined ? null : time - before;
      this.note.replaceChildren(`${BOSSES[id].name} `, h('b', { class: gap === null || gap < 0 ? 'ahead' : 'behind' }, gap === null ? clock(time) : `${gap < 0 ? '−' : '+'}${clock(Math.abs(gap))}`));
      this.note.classList.add('on');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.note.classList.remove('on'), 6000);
    });
  }

  #show(night) {
    const on = !!night || settings.is('chrono', 'on');
    if (this.box.hidden === on) this.box.hidden = !on;
    if (!on) return;
    if (night !== this.night) { this.night = night; this.note.classList.toggle('on', !!night); }
    if (night) { const best = records.data.nights[night.kind]; this.note.textContent = `${Math.min(night.at + 1, night.list.length)} sur ${night.list.length}${best && best.count === night.list.length ? `, record ${clock(best.time)}` : ''}`; }
    this.time.textContent = clock(night ? night.time : save.data.playTime);
  }
}
