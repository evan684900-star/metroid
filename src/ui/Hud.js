import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { h, icon, cap } from './dom.js';

const CAST = ['onde', 'griffe', 'vision'];     // pouvoirs qui coûtent de l'Echo

/**
 * Ce qui s'affiche pendant le jeu : l'écharpe de vie, le fil d'Echo, l'arme en
 * main, les pouvoirs, et les textes de passage. Tout arrive par le bus.
 */
export class Hud {
  constructor(root, touch) {
    this.root = root;
    this.touch = touch;
    this.timers = new Map();
    this.$ = (selector) => root.querySelector(selector);
    this.last = {};
    this.#vitals();
    this.#equipment();
    this.#texts();
  }

  show(on) {
    this.root.hidden = !on;
    if (on) { this.refresh(); return; }
    for (const el of this.root.querySelectorAll('.show')) el.classList.remove('show');
    this.$('.fallen').classList.remove('on');
  }

  /** Affiche un texte, le temps donné ou jusqu'à nouvel ordre. */
  #flash(el, seconds) {
    clearTimeout(this.timers.get(el));
    el.classList.add('show');
    if (seconds) this.timers.set(el, setTimeout(() => el.classList.remove('show'), seconds * 1000));
  }

  #pulse(el, name) { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); }

  // --- Vie et Echo ----------------------------------------------------------------

  #vitals() {
    const box = this.$('.vitals'), life = this.$('.life'), echo = this.$('.echo'), hurt = this.$('.hurt');
    bus.on('vitals', (v) => {
      life.style.setProperty('--max', v.maxHp);
      echo.style.setProperty('--max', v.maxEcho);
      life.style.setProperty('--now', Math.max(0, v.hp / v.maxHp));
      echo.style.setProperty('--now', v.echo / v.maxEcho);
      life.setAttribute('aria-valuenow', Math.round(v.hp));
      life.setAttribute('aria-valuemax', v.maxHp);
      echo.setAttribute('aria-valuenow', Math.floor(v.echo));
      echo.setAttribute('aria-valuemax', v.maxEcho);
      box.classList.toggle('low', v.hp > 0 && v.hp <= v.maxHp * 0.3);
      if (this.last.hp !== undefined && v.hp > this.last.hp) this.#pulse(life, 'healed');
      this.last = v;
      for (const el of this.$('.casts').children) el.classList.toggle('poor', v.echo < POWERS[el.dataset.power].cost);
    });
    bus.on('hurt', () => { this.#pulse(hurt, 'on'); this.#pulse(box, 'shaken'); });
    bus.on('perfect', () => this.#pulse(box, 'perfect'));
    bus.on('vision', ({ on, seconds }) => {
      const el = this.$('[data-power="vision"]');
      if (!el) return;
      el.classList.toggle('running', on);
      if (on) el.style.setProperty('--lasts', `${seconds}s`);
    });
    bus.on('fallen', (on) => this.$('.fallen').classList.toggle('on', on));
  }

  // --- Arme et pouvoirs ---------------------------------------------------------------

  #equipment() {
    bus.on('equipment', () => this.refresh());
  }

  refresh() {
    const { weapon, weapons, abilities } = save.data;
    const dial = this.$('.dial');
    dial.replaceChildren(...(weapon ? [icon(WEAPONS[weapon].icon)] : []));
    dial.classList.toggle('many', weapons.length > 1);
    this.$('.casts').replaceChildren(...CAST.filter((id) => abilities.includes(id)).map((id) => h('span', { 'data-power': id, class: 'cast' }, icon(POWERS[id].icon), this.touch ? null : cap(id))));
    this.$('.vitals').classList.toggle('bare', !weapon && !abilities.length);
    this.$('.echo').classList.toggle('off', !abilities.some((a) => CAST.includes(a)));
  }

  // --- Textes ----------------------------------------------------------------------------

  #texts() {
    const toast = this.$('.toast'), inscription = this.$('.inscription'), hint = this.$('.hint'), prompt = this.$('.prompt'), zone = this.$('.zone');
    bus.on('message', ({ text, seconds }) => { toast.textContent = text; this.#flash(toast, seconds); });
    bus.on('lantern', ({ count, total, persistent }) => {
      toast.textContent = `Lanterne rallumée, ${count} sur ${total}. ${persistent ? 'Partie sauvegardée.' : 'Sauvegarde bloquée par le navigateur.'}`;
      this.#flash(toast, 3.6);
    });
    bus.on('inscription', (text) => {
      if (!text) { inscription.classList.remove('show'); return; }
      inscription.textContent = text;
      this.#flash(inscription);
    });
    bus.on('hint', (id) => {
      const content = id && this.#hint(id);
      if (!content) { hint.classList.remove('show'); return; }
      hint.replaceChildren(...content);
      this.#flash(hint);
    });
    bus.on('prompt', (text) => {
      this.root.classList.toggle('can-act', !!text);
      if (!text) { prompt.classList.remove('show'); return; }
      prompt.replaceChildren(...(this.touch ? [text] : [cap('interact'), ` ${text}`]));
      this.#flash(prompt);
    });
    bus.on('zone', ({ title, subtitle }) => {
      zone.children[0].textContent = title;
      zone.children[1].textContent = subtitle;
      this.#flash(zone, 4.2);
    });
  }

  /** Conseils, tirés des touches réelles du joueur. */
  #hint(id) {
    const armed = !!save.data.weapon, k = cap;
    if (this.touch) {
      const text = {
        move: 'Avance avec les flèches', jump: 'Garde « Sauter » appuyé pour sauter plus haut', run: 'Active « Courir » pour sauter plus loin',
        sword: armed ? '« Frapper » : les ronces ne tiendront pas longtemps' : 'Ces ronces ne cèdent qu’à une lame. Il y en a une, plus à gauche',
        down: 'Bas : se laisser tomber à travers une plateforme', grab: 'Saute vers un rebord pour t’y accrocher. Contre un mur, saute encore',
        timed: 'La herse retombe vite. Réveille le cristal, puis file',
      }[id];
      return text ? [text] : null;
    }
    return {
      move: [k('left'), k('right'), ' pour avancer'],
      jump: [k('jump'), ' pour sauter, plus haut si tu gardes appuyé'],
      run: ['Garde ', k('run'), ' appuyé pour courir et sauter plus loin'],
      sword: armed ? [k('attack'), ' pour frapper : les ronces ne tiendront pas longtemps'] : ['Ces ronces ne cèdent qu’à une lame. Il y en a une, plus à gauche'],
      down: [k('down'), ' pour se laisser tomber à travers une plateforme'],
      grab: ['Saute vers un rebord pour t’y accrocher. Contre un mur, ', k('jump'), ' relance le saut'],
      timed: ['La herse retombe vite. Réveille le cristal avec ', k('onde'), ', puis file'],
    }[id] ?? null;
  }
}
