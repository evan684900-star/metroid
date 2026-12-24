import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { ROOMS } from '../data/rooms/index.js';
import { Hud } from './Hud.js';
import { Options } from './Options.js';
import { Equipment } from './Equipment.js';
import { TouchControls } from './TouchControls.js';
import { Cinema } from './Cinema.js';
import { Dialogue } from './Dialogue.js';
import { BossBar } from './BossBar.js';
import { Journal } from './Journal.js';
import { MapScreen } from './MapScreen.js';
import { explored } from '../world/atlas.js';
import { wait, formatTime, plural } from './dom.js';

const PANELS = ['options', 'confirm', 'map', 'journal'];      // s'ouvrent par-dessus un autre écran
const ENDINGS = {
  chanter: { title: 'Le royaume s’éveille', text: 'Nétherion chante de nouveau. Un peu faux, un peu trop fort. Personne ne s’en plaint.' },
  taire: { title: 'Le roi se tait', text: 'Tout est calme. Tout en bas, quelqu’un répète un prénom pour ne pas l’oublier.' },
};

/** L'interface HTML : ouvre et ferme les écrans, déplace le choix, compose les autres parties. */
export class UI {
  constructor(root) {
    this.root = root;
    this.actions = {};
    this.stack = [];          // écrans ouverts, le dernier est visible
    this.screens = new Map([...root.querySelectorAll('[data-screen]')].map((el) => [el.dataset.screen, el]));
    this.veil = root.querySelector('.veil');
    this.touch = matchMedia('(pointer: coarse)').matches;
    document.documentElement.classList.toggle('touch', this.touch);
    if (this.touch) this.$('.press').textContent = 'Touche l’écran';

    this.hud = new Hud(this.$('.hud'), this.touch);
    this.pads = new TouchControls(this.$('.hud'));
    this.options = new Options(this.screens.get('options'), this.touch);
    this.equipment = new Equipment(this.screens.get('pause'));
    this.film = new Cinema(root, () => this.locked || !!this.current || this.talk.on);
    this.talk = new Dialogue(root, () => this.locked || !!this.current);
    this.boss = new BossBar(this.$('.hud'));
    this.journal = new Journal(this.screens.get('journal'));
    this.map = new MapScreen(this.screens.get('map'));
    this.#buttons();
    this.#keyboard();
    this.#gamepad();
    bus.on('loading', (ratio) => this.$('.loading').style.setProperty('--done', ratio));
    bus.on('ready', () => this.$('.loading').classList.add('done'));
    // Entre deux régions, un cadran tourne si le chargement se fait attendre.
    const travel = this.$('.travel');
    let slow = 0;
    bus.on('travelling', () => { clearTimeout(slow); slow = setTimeout(() => travel.classList.add('show'), 450); });
    bus.on('entered', () => { clearTimeout(slow); travel.classList.remove('show'); });
  }

  $(selector) { return this.root.querySelector(selector); }
  get current() { return this.stack.at(-1) ?? null; }
  get cinema() { return this.film.on; }
  /** Où se trouve Eon ; branché par main.js. */
  eon() { return { x: 0, y: 0 }; }

  // --- Écrans ---------------------------------------------------------------

  open(name) {
    // Les panneaux se superposent ; titre, menu, pause et fin remplacent tout.
    if (!PANELS.includes(name)) this.stack = [];
    this.stack.push(name);
    this.#render();
  }

  close() { this.stack = []; this.#render(); }

  back() {
    if (this.stack.length > 1) { this.stack.pop(); audio.play('back'); this.#render(); }
    else if (['pause', 'map', 'journal'].includes(this.current)) this.actions.resume();
  }

  #render() {
    const { current } = this;
    for (const [name, el] of this.screens) el.hidden = name !== current;
    this.pads.release();
    if (current === 'map') this.map.show(this.eon()); else this.map.hide();
    if (!current) { document.activeElement?.blur?.(); return; }
    if (current === 'menu') this.#refreshContinue();
    if (current === 'options') this.options.refresh();
    if (current === 'pause') this.equipment.refresh();
    if (current === 'journal') this.journal.refresh();
    this.#focusables()[0]?.focus({ preventScroll: true });
  }

  #refreshContinue() {
    const button = this.$('[data-continue]'), data = save.peek();
    button.disabled = !data;
    button.querySelector('small').textContent = data
      ? `${(ROOMS[data.room] ?? ROOMS.seuil).title}, ${plural(data.lanterns.length, 'lanterne')}, ${formatTime(data.playTime)}`
      : 'Aucune partie sauvegardée';
  }

  showHud(on) {
    this.hud.show(on);
    if (on) this.pads.refresh(); else this.pads.release();
  }

  ending({ ending, playTime, kills, deaths, items }) {
    const { title, text } = ENDINGS[ending], screen = this.screens.get('ending');
    screen.querySelector('h2').textContent = title;
    screen.querySelector('.tale').textContent = text;
    this.$('.stats').textContent = `Temps de jeu : ${formatTime(playTime)}. ${plural(kills, 'créature')} vaincue${kills > 1 ? 's' : ''}, ${deaths ? plural(deaths, 'chute') : 'aucune chute'}. ${plural(items, 'trésor')}, ${Math.round(explored() * 100)} % du royaume exploré.`;
    this.open('ending');
    this.locked = true;                              // le temps de lire, même en martelant une touche
    setTimeout(() => { this.locked = false; }, 1500);
  }

  // --- Navigation -------------------------------------------------------------

  #focusables() {
    const screen = this.screens.get(this.current);
    return screen ? [...screen.querySelectorAll('button:not(:disabled), input')].filter((el) => el.offsetParent) : [];
  }

  #moveFocus(step) {
    const items = this.#focusables();
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    items[(i + step + items.length) % items.length].focus();
    audio.play('move');
  }

  #buttons() {
    this.root.addEventListener('click', (e) => {
      if (this.locked) return;
      const button = e.target.closest('button');
      if (!button) { if (this.current === 'title') this.actions.start(); return; }
      const { action, open } = button.dataset;
      audio.unlock();
      if (action) { if (action !== 'start') audio.play('select'); this.actions[action]?.(); }
      else if (open) { audio.play('select'); this.open(open); }
      else if ('back' in button.dataset) this.back();
    });
    this.root.addEventListener('pointerover', (e) => {
      const button = e.target.closest('.screen button:not(:disabled)');
      if (button && e.pointerType === 'mouse' && document.activeElement !== button) button.focus({ preventScroll: true });
    });
  }

  #keyboard() {
    window.addEventListener('keydown', (e) => {
      if (!this.current || this.locked || e.ctrlKey || e.metaKey || e.altKey) return;
      if (this.current === 'title') {
        if (!e.repeat && e.key !== 'Tab') { e.preventDefault(); this.actions.start(); }
        return;
      }
      if (this.current === 'map') {                  // la carte a ses propres touches
        if (['Escape', 'Tab'].includes(e.code) || ['m', 'M'].includes(e.key)) { e.preventDefault(); if (!e.repeat) this.back(); }
        return;
      }
      const slider = document.activeElement?.type === 'range';
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1, ...(slider ? {} : { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }) }[e.code];
      if (step) { e.preventDefault(); this.#moveFocus(step); }
      else if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); this.back(); }
      else if (['Enter', 'Space'].includes(e.code) && e.repeat) e.preventDefault();
    });
  }

  #gamepad() {
    let before = {};
    const loop = () => {
      requestAnimationFrame(loop);
      const pad = [...(navigator.getGamepads?.() ?? [])].find((p) => p?.connected);
      if (!pad) return;
      const now = {
        up: pad.buttons[12]?.pressed || pad.axes[1] < -0.5, down: pad.buttons[13]?.pressed || pad.axes[1] > 0.5,
        left: pad.buttons[14]?.pressed || pad.axes[0] < -0.5, right: pad.buttons[15]?.pressed || pad.axes[0] > 0.5,
        ok: pad.buttons[0]?.pressed, back: pad.buttons[1]?.pressed, chart: pad.buttons[8]?.pressed, less: pad.buttons[4]?.pressed, more: pad.buttons[5]?.pressed,
      };
      const hit = (k) => now[k] && !before[k];
      this.map.push = this.current === 'map' ? [(now.right ? 1 : 0) - (now.left ? 1 : 0), (now.down ? 1 : 0) - (now.up ? 1 : 0)] : [0, 0];
      if (this.current && !this.locked) {
        const active = document.activeElement, slider = active?.type === 'range';
        if (this.current === 'title') { if (hit('ok')) this.actions.start(); }
        else if (this.current === 'map') { if (hit('back') || hit('chart')) this.back(); else if (hit('more') || hit('less')) this.map.zoom(hit('more') ? 1 : -1); }
        else if (slider && (hit('left') || hit('right'))) {
          active.value = Number(active.value) + (now.right ? 10 : -10);
          active.dispatchEvent(new Event('input', { bubbles: true }));
        } else if (hit('down') || hit('right')) this.#moveFocus(1);
        else if (hit('up') || hit('left')) this.#moveFocus(-1);
        else if (hit('back')) this.back();
        else if (hit('ok') && active?.tagName === 'BUTTON') active.click();
      }
      if (this.talk.on && !this.current && !this.locked) { if (hit('ok')) this.talk.confirm(); else if (hit('down') || hit('up')) this.talk.move(hit('down') ? 1 : -1); } else if (hit('ok')) this.film.ask();
      before = now;
    };
    loop();
  }

  // --- Transitions ----------------------------------------------------------

  async cover() { this.locked = true; this.veil.classList.add('on'); await wait(520); }
  async uncover() { this.veil.classList.remove('on'); await wait(520); this.locked = false; }
}
