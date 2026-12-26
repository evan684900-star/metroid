import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { FEATS } from '../data/feats.js';
import { WARDROBE } from '../data/wardrobe.js';
import { h, badge } from './dom.js';

const LET = 450;

/** Un exploit s'annonce dans un coin, chacun son tour, sans interrompre personne. */
export class FeatToast {
  /** `quiet` : vrai quand un menu ou un film occupe l'écran ; l'annonce attend son tour. */
  constructor(root, quiet) {
    this.box = root.querySelector('.feat');
    this.quiet = quiet;
    this.queue = [];
    bus.on('feats', (ids) => {
      // Une vieille partie en rapporte vingt d'un coup : on ne les récite pas.
      if (ids.length > 3) this.queue.push({ sign: 'memoire', kind: `${ids.length} exploits d’un coup`, name: 'Le carnet les a tous notés' });
      else for (const id of ids) { const f = FEATS[id]; this.queue.push({ sign: f.sign, kind: 'Exploit', name: f.name, gift: f.gift && `${WARDROBE[f.gift[0]].one} : ${WARDROBE[f.gift[0]].items[f.gift[1]].name}` }); }
      setTimeout(() => this.#next(), LET);          // ce qui le vaut ouvre souvent un film : on lui laisse le temps de commencer
    });
  }

  #next() {
    if (this.busy || !this.queue.length) return;
    if (this.quiet()) { this.busy = true; setTimeout(() => { this.busy = false; this.#next(); }, 500); return; }
    const feat = this.queue.shift(), { sign, kind, name, gift } = feat;
    this.busy = true;
    this.box.replaceChildren(badge(sign), h('span', {}, h('small', {}, kind), h('b', {}, name), gift ? h('small', {}, gift) : null));
    this.box.classList.add('show');
    audio.play('cristal', { near: 0.7, rate: 1.2 });
    const born = performance.now();
    const watch = setInterval(() => {
      const age = performance.now() - born, cut = age < 2500 && this.quiet();
      if (!cut && age < 4200) return;
      clearInterval(watch);
      this.box.classList.remove('show');
      if (cut) this.queue.unshift(feat);            // un film commence : elle se retire, et reviendra
      setTimeout(() => { this.busy = false; this.#next(); }, 600);
    }, 100);
  }
}
