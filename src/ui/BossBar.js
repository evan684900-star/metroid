import { bus } from '../core/bus.js';
import { h } from './dom.js';

/** La vie d'un boss : une aiguille de cadran, sans chiffre, avec un cran par phase. */
export class BossBar {
  constructor(root) {
    this.box = root.querySelector('.boss');
    bus.on('boss', (boss) => {
      this.box.classList.toggle('show', !!boss);
      if (!boss) return;
      this.box.classList.remove('dead', 'struck');
      this.box.querySelector('strong').textContent = boss.name;
      this.gauge = this.box.querySelector('.needle');
      this.gauge.replaceChildren(h('i'), h('b'), ...boss.marks.flatMap((at) => [1, -1].map((side) => h('s', { style: `--at: ${at}; --side: ${side}` }))));
      this.#set(boss.hp ?? 1);
    });
    bus.on('boss-hp', (hp) => {
      this.#set(hp);
      this.box.classList.toggle('dead', hp <= 0);
      this.box.classList.remove('struck'); void this.box.offsetWidth; this.box.classList.add('struck');
    });
  }

  #set(hp) {
    this.gauge.style.setProperty('--now', hp);
    for (const mark of this.gauge.querySelectorAll('s')) mark.classList.toggle('past', hp <= Number(mark.style.getPropertyValue('--at')) + 0.001);
  }
}
