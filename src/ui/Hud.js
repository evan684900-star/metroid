import { bus } from '../core/bus.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { POWERS, CAST } from '../data/powers.js';
import { h, badge } from './dom.js';
import { cap } from './caps.js';
import { fr } from './typo.js';
import { PLAYER } from '../data/player.js';
import { canMend, knowsMending } from '../entities/player/Mending.js';
import { Trials } from '../systems/Trials.js';

const CALM = 7;               // secondes sans rien lancer avant que les pouvoirs s'effacent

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
    this.#purse();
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

  /** Les pouvoirs se rappellent au joueur quand ça bouge ; au calme, ils laissent la place au décor. */
  #rouse() {
    const casts = this.$('.casts');
    casts.classList.remove('calm');
    clearTimeout(this.resting);
    this.resting = setTimeout(() => casts.classList.add('calm'), CALM * 1000);
  }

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
      if (v.hp < this.last.hp || Math.floor(v.echo) !== Math.floor(this.last.echo ?? -1)) this.#rouse();
      this.last = { ...v };
      this.#afford();
    });
    bus.on('hurt', () => { this.#pulse(hurt, 'on'); this.#pulse(box, 'shaken'); });
    bus.on('perfect', () => this.#pulse(box, 'perfect'));
    const streak = this.$('.streak');
    streak.prepend(badge('poing'));
    bus.on('parried', ({ chain }) => {
      this.#pulse(box, 'perfect');
      if (chain < 2) return;
      streak.lastElementChild.textContent = `×${chain}`;
      this.#flash(streak);
      this.#pulse(streak, 'up');
    });
    bus.on('parry-end', () => streak.classList.remove('show'));
    bus.on('vision', (v) => bus.emit('cast', { id: 'vision', ...v }));
    bus.on('cast', ({ id, on, seconds }) => {
      const el = this.$(`[data-power="${id}"]`);
      if (!el) return;
      el.classList.toggle('running', on);
      if (on) el.style.setProperty('--lasts', `${seconds}s`);
    });
    bus.on('fallen', (on) => this.$('.fallen').classList.toggle('on', on));
  }

  /** Ce qu'il peut s'offrir maintenant, soin compris. */
  #afford() {
    const { last: v } = this;
    if (v.hp === undefined) return;
    for (const el of this.$('.casts').children) el.classList.toggle('poor', v.echo < (POWERS[el.dataset.power] ?? PLAYER.focus).cost);
    this.$('.cast.mend')?.classList.toggle('ready', canMend(v));
  }

  // --- Arme et pouvoirs ---------------------------------------------------------------

  #equipment() {
    bus.on('equipment', () => this.refresh());
    // Le Treizième Coup : douze crans autour de l'arme, et tout s'allume à midi.
    this.hours = h('i', { class: 'hours', 'aria-hidden': 'true' });
    const dial = this.$('.dial');
    bus.on('hour', ({ hour, full }) => {
      this.hours.style.setProperty('--hour', hour);
      if (hour > (this.hour ?? 0)) this.#pulse(this.hours, 'tick');
      this.hour = hour;
      dial.classList.toggle('noon', full);
    });
    bus.on('relay', () => this.#pulse(dial, 'relay'));
  }

  refresh() {
    const { belt, abilities } = save.data, weapon = Trials.fists ? 'poing' : save.data.weapon;
    const dial = this.$('.dial');
    dial.replaceChildren(...(weapon ? [badge(weapon), this.hours] : []));
    dial.classList.toggle('many', belt.length > 1);
    const button = (id) => (this.touch && input.device !== 'manette' ? null : cap(id));
    this.$('.casts').replaceChildren(...(knowsMending() ? [h('span', { 'data-power': 'soin', class: 'cast mend' }, badge('soin'), button('heal'))] : []), ...CAST.filter((id) => abilities.includes(id)).map((id) => h('span', { 'data-power': id, class: 'cast' }, badge(id), button(id))));
    this.#afford();
    this.#rouse();
    this.$('.vitals').classList.toggle('bare', !weapon && !abilities.length);
    this.$('.echo').classList.toggle('off', !knowsMending() && !abilities.some((a) => CAST.includes(a)));
  }

  // --- La bourse ---------------------------------------------------------------------------

  /** Le compte n'apparaît que quand il change, et additionne ce qui tombe d'un coup. */
  #purse() {
    const box = this.$('.purse'), [total, change] = box.children;
    box.prepend(badge('grelot'));
    let sum = 0;
    bus.on('purse', (now) => {
      if (!box.classList.contains('show')) sum = 0;
      sum += now.change;
      total.textContent = now.total;
      change.textContent = `${sum < 0 ? '−' : '+'}${Math.abs(sum)}`;
      change.classList.toggle('lost', sum < 0);
      this.#flash(box, 2.6);
      if (now.change > 0) this.#pulse(box, 'rich');
    });
  }

  // --- Textes ----------------------------------------------------------------------------

  #texts() {
    const toast = this.$('.toast'), inscription = this.$('.inscription'), hint = this.$('.hint'), prompt = this.$('.prompt'), zone = this.$('.zone');
    bus.on('message', ({ text, seconds }) => { toast.replaceChildren(...[text].flat().map((t) => (t.key ? cap(t.key) : fr(t)))); this.#flash(toast, seconds); });
    bus.on('lantern', ({ count, total, persistent }) => {
      toast.textContent = `Lanterne rallumée, ${count} sur ${total}. ${persistent ? 'Partie sauvegardée.' : 'Sauvegarde bloquée par le navigateur.'}`;
      this.#flash(toast, 3.6);
    });
    bus.on('inscription', (text) => {
      if (!text) { inscription.classList.remove('show'); return; }
      inscription.textContent = fr(text);
      this.#flash(inscription);
    });
    const news = this.$('.news');
    bus.on('quest', ({ kind, title, minor = false }) => {
      news.classList.toggle('minor', minor);
      news.children[0].textContent = kind;
      news.children[1].textContent = fr(title);
      this.#flash(news, minor ? 2.4 : 3.8);
    });
    bus.on('hint', (id) => {
      const content = id && settings.is('hints', 'on') && this.#hint(id);
      if (!content) { hint.classList.remove('show'); return; }
      hint.replaceChildren(...content.map(fr));
      this.#flash(hint);
    });
    bus.on('prompt', (text) => {
      this.root.classList.toggle('can-act', !!text);
      if (!text) { prompt.classList.remove('show'); return; }
      prompt.replaceChildren(cap('interact'), ` ${text}`);
      this.#flash(prompt);
    });
    bus.on('travelling', () => zone.classList.remove('show'));       // on ne garde pas le nom de l'endroit quitté
    bus.on('zone', ({ title, subtitle }) => {
      zone.children[0].textContent = title;
      zone.children[1].textContent = fr(subtitle);
      this.#flash(zone, 4.2);
    });
  }

  /** Conseils, avec les vraies commandes du joueur. */
  #hint(id) {
    const armed = !!save.data.weapon, k = cap, { fists } = Trials;
    return {
      move: [k('left'), k('right'), ' pour avancer'],
      jump: [k('jump'), ' pour sauter. Garde appuyé : plus haut, et plus loin'],
      run: this.touch ? ['Pousse le stick à fond ', k('run'), ' pour courir'] : ['Garde ', k('run'), ' appuyé pour courir'],
      sword: fists ? ['Pas besoin de lame : ', k('attack'), ' contre les ronces, et insiste'] : armed ? [k('attack'), ' pour frapper : les ronces ne tiendront pas longtemps'] : ['Ces ronces ne cèdent qu’à une lame. Il y en a une, plus à gauche'],
      down: [k('down'), ' pour se laisser tomber à travers une plateforme'],
      grab: ['Saute vers un rebord pour t’y accrocher. Contre un mur, ', k('jump'), ' relance le saut'],
      spring: ['Tombe sur le champignon : il te renvoie plus haut que tes jambes'],
      lift: ['La nacelle t’attend. Monte, et laisse-la travailler'],
      map: ['Ouvre la carte avec ', k('map'), ' : elle retient les passages fermés'],
      filin: [k('interact'), ' en l’air, près d’un anneau, pour t’y pendre. ', k('jump'), ' pour lâcher : plus tu vas vite, plus tu vas loin'],
      ringrun: ['D’un anneau à l’autre, sans toucher terre : lâche quand la corde remonte'],
      plongee: [k('dodge'), ' contre le schiste pour y plonger. Nage avec les directions, ', k('jump'), ' pour jaillir'],
      autrefois: [k('bascule'), ' pour passer d’aujourd’hui à autrefois. Ce qui est tombé tenait encore debout'],
      cloche: ['Une marche sur deux existe à chaque coup de cloche. Saute pile sur le coup : tu iras plus haut'],
      canari: [k('canari'), ' pour lancer le canari vers les clochettes, ou ', k('up'), ' et ', k('down'), ' avec. S’il se tait, cours à l’abri'],
      envers: [k('bascule'), ' pour que le plafond devienne le sol'],
      parade: fists ? [k('attack'), ' au moment où il frappe : c’est toi qui lui fais mal'] : ['Frappe au moment où il frappe : les lames se bloquent, et c’est lui qui chancelle'],
      dalle: save.data.abilities.includes('glas') ? ['Une dalle fendue. Saute, puis ', k('down'), ' et ', k('onde'), ' : tombe dessus comme une cloche'] : ['Une dalle fendue. Elle sonne creux, mais tes pieds ne pèsent pas assez'],
      luciole: ['En l’air, près d’une luciole, garde ', k('interact'), ' : le temps se retient. Vise, puis lâche pour rebondir'],
      timed: ['La herse retombe vite. Réveille le cristal avec ', k('onde'), ', puis file'],
    }[id] ?? null;
  }
}
