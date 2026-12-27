import { Folio, section } from '../notebook/Folio.js';
import { Showcase } from '../notebook/Showcase.js';
import { gauges, notches } from '../notebook/ArmsPage.js';
import { points } from '../notebook/CharmsPage.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { Progress } from '../../systems/Progress.js';
import { BARKS } from '../../data/dialogues.js';
import { piece } from '../../data/wardrobe.js';
import { thumb } from '../thumbs.js';
import { h, badge } from '../dom.js';
import { STALLS, stalls, stall, buy } from './goods.js';

const any = (list) => list[Math.floor(Math.random() * list.length)];
const VERBS = { fil: 'Acheter', talisman: 'Acheter', arme: 'Acheter', pierre: 'Aiguiser', parure: 'Acheter et porter' };
const DONE = { talisman: 'Déjà à toi.', arme: 'Déjà à toi.', pierre: 'Au bout de la pierre.', parure: 'Déjà à toi.' };

/** La boutique de Dame Mitaine : dix étals, et Eon qui essaie tout avant de payer. */
export class ShopScreen extends Folio {
  constructor(root, bar) {
    super(root);
    this.bar = bar;
    this.stage = new Showcase();
    this.name = STALLS[0][0];
    this.purse = bar.querySelector('.wealth span');
    this.purse.before(badge('grelot'));
    this.tabs = new Map(STALLS.map(([id, label, sign]) => [id, h('button', { type: 'button', 'data-stall': id, onclick: () => { if (this.name !== id) { audio.play('page'); this.visit(id); } } }, badge(sign), h('span', {}, label))]));
    bar.querySelector('[role=tablist]').append(...this.tabs.values());
    this.flip = (step) => { const open = stalls(), i = open.findIndex(([id]) => id === this.name); audio.play('page'); this.visit(open[(i + step + open.length) % open.length][0]); };
    for (const b of bar.querySelectorAll('[data-flip]')) b.addEventListener('click', () => this.flip(Number(b.dataset.flip)));
    bus.on('purse', ({ total }) => { this.purse.textContent = total; });
  }

  /** Entre dans la boutique, ou en sort. */
  turn(on) {
    this.bar.hidden = !on;
    if (!on) { this.stage.stop(); return; }
    this.bark = any(BARKS.hello);
    this.purse.textContent = save.data.grelots;
    const open = stalls().map(([id]) => id);
    for (const [id, tab] of this.tabs) tab.hidden = !open.includes(id);
    this.visit(open.includes(this.name) ? this.name : open[0]);
  }

  visit(name, focus = null) {
    this.name = name;
    for (const [id, tab] of this.tabs) { tab.setAttribute('aria-selected', String(id === name)); if (id === name) tab.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    this.entries.clear();
    const { goods, crates } = stall(name), { grelots } = save.data;
    const picture = (g) => (g.kind === 'parure' ? thumb(g.slot, g.key) : badge(g.sign));
    const tile = (g) => this.choice(g, [picture(g), g.sold ? h('small', { class: 'sold', 'aria-label': 'Acheté' }) : h('small', {}, g.blocked ? '…' : String(g.price))], {
      'data-good': g.key, class: g.sold ? 'owned' : g.blocked || g.price > grelots ? 'dear' : '', 'aria-label': g.name, then: (_, keys) => { if (keys) this.#deal(g); else this.page.querySelector('.act')?.focus(); },
    });
    const tiles = new Map(goods.map((g) => [g.key, tile(g)]));
    this.fill([
      h('p', { class: 'bark', role: 'status' }, h('strong', {}, 'Dame Mitaine'), this.bark),
      section(STALLS.find(([id]) => id === name)[1], name === 'affutage' ? null : [goods.filter((g) => g.sold).length, goods.length + crates]),
      h('div', { class: 'slots wares' }, ...tiles.values()),
      crates ? h('p', { class: 'note' }, `${crates > 1 ? `${crates} articles attendent dans les caisses du fond. Elle les ouvrira` : 'Un article attend dans les caisses du fond. Elle l’ouvrira'} quand les routes seront plus calmes.`) : null,
    ], tiles.get(focus), 'Rien pour l’instant. Même pas un ourlet.');
    this.first?.focus({ preventScroll: !focus });
  }

  #deal(good) {
    if (good.sold) {
      // Déjà acheté : on peut toujours le remettre.
      if (good.kind === 'parure' && piece(save.data.worn, good.slot).id !== good.key && Progress.wear(good.slot, good.key)) { save.commit(); audio.play('couture'); this.visit(this.name, good.key); }
      return;
    }
    if (!buy(good)) {
      audio.play('vide');
      this.#say(good.blocked ? good.text : any(BARKS.poor));
      const box = this.bar.querySelector('.wealth');
      box.classList.remove('shaken'); void box.offsetWidth; box.classList.add('shaken');
      return;
    }
    audio.play(good.kind === 'pierre' ? 'aiguise' : 'achat');
    this.bark = good.news?.() ?? any(BARKS[good.kind] ?? BARKS.sold);
    this.visit(this.name, good.key);
  }

  #say(text) { this.bark = text; const line = this.shelf.querySelector('.bark'); line?.replaceChildren(h('strong', {}, 'Dame Mitaine'), text); }

  show(g) {
    const { worn } = save.data;
    if (g.kind === 'parure') this.stage.outfit({ ...worn, [g.slot]: g.key }, g.slot);
    else if (g.kind === 'arme' || g.kind === 'pierre') this.stage.weapon(g.key);
    else this.stage.stop();
    const staged = ['parure', 'arme', 'pierre'].includes(g.kind), short = g.price - save.data.grelots, on = g.kind === 'parure' && piece(worn, g.slot).id === g.key;
    const wear = g.kind === 'parure' && !on, act = (label, off) => h('button', { type: 'button', class: 'act', disabled: off, onclick: () => this.#deal(g) }, label);
    const deal = g.sold
      ? [h('small', {}, on ? 'C’est ton choix du moment.' : DONE[g.kind]), wear ? act('Porter') : null]
      : g.blocked ? [] : [act(VERBS[g.kind]), h('p', { class: `price ${short > 0 ? 'dear' : ''}` }, badge('grelot'), String(g.price), short > 0 ? h('small', {}, `il t’en manque ${short}`) : null)];
    return [
      staged ? this.stage.canvas : badge(g.sign), h('strong', {}, g.name), h('p', {}, g.text),
      g.does ? h('p', { class: 'does' }, g.does) : null,
      g.cost ? h('p', { class: 'cost' }, points(g.cost, 9), ` ${g.cost} point${g.cost > 1 ? 's' : ''} de couture`) : null,
      g.kind === 'pierre' ? h('p', { class: 'cost' }, notches(g.key)) : null,
      deal.length ? h('div', { class: 'deal' }, ...deal) : null,
      g.kind === 'arme' ? gauges(g.key) : null,
    ];
  }
}
