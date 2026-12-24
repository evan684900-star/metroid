import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'moins d’une minute';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

/** Toute l'interface HTML : écrans, navigation, HUD et commandes tactiles. */
export class UI {
  constructor(root) {
    this.root = root;
    this.actions = {};
    this.stack = [];          // écrans ouverts, le dernier est visible
    this.screens = new Map([...root.querySelectorAll('[data-screen]')].map((el) => [el.dataset.screen, el]));
    this.hud = root.querySelector('.hud');
    this.veil = root.querySelector('.veil');
    this.timers = {};
    this.touch = matchMedia('(pointer: coarse)').matches;
    document.documentElement.classList.toggle('touch', this.touch);
    if (this.touch) this.$('.press').textContent = 'Touche l’écran';

    this.#buttons();
    this.#keyboard();
    this.#gamepad();
    this.#options();
    this.#touchControls();
    this.#hudEvents();
    this.#cinema();
  }

  $(selector) { return this.root.querySelector(selector); }
  get current() { return this.stack.at(-1) ?? null; }

  // --- Écrans ---------------------------------------------------------------

  open(name) {
    // Les panneaux se superposent ; titre, menu, pause et fin remplacent tout.
    if (!['options', 'confirm'].includes(name)) this.stack = [];
    this.stack.push(name);
    this.#render();
  }

  close() { this.stack = []; this.#render(); }

  back() {
    if (this.stack.length > 1) { this.stack.pop(); audio.play('back'); this.#render(); }
    else if (this.current === 'pause') this.actions.resume();
  }

  #render() {
    const { current } = this;
    for (const [name, el] of this.screens) el.hidden = name !== current;
    if (!current) { document.activeElement?.blur?.(); return; }
    if (current === 'menu') this.#refreshContinue();
    if (current === 'options') this.#refreshOptions();
    this.#focusables()[0]?.focus({ preventScroll: true });
  }

  #refreshContinue() {
    const button = this.$('[data-continue]');
    const data = save.peek();
    button.disabled = !data;
    button.querySelector('small').textContent = data
      ? `${data.lanterns.length} lanterne${data.lanterns.length > 1 ? 's' : ''} sur 3, ${formatTime(data.playTime)}`
      : 'Aucune partie sauvegardée';
  }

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
      const step = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code];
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
        ok: pad.buttons[0]?.pressed, back: pad.buttons[1]?.pressed,
      };
      const hit = (k) => now[k] && !before[k];
      if (this.current && !this.locked) {
        const active = document.activeElement;
        if (this.current === 'title') { if (hit('ok')) this.actions.start(); }
        else if (hit('down')) this.#moveFocus(1);
        else if (hit('up')) this.#moveFocus(-1);
        else if (hit('back')) this.back();
        else if (hit('ok') && active?.tagName === 'BUTTON') active.click();
        else if ((hit('left') || hit('right')) && active?.type === 'range') {
          active.value = Number(active.value) + (now.right ? 10 : -10);
          active.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      if (hit('ok')) this.askSkip();
      before = now;
    };
    loop();
  }

  // --- Options --------------------------------------------------------------

  #options() {
    for (const slider of this.root.querySelectorAll('[data-setting]')) {
      slider.addEventListener('input', () => {
        settings.set(slider.dataset.setting, Number(slider.value));
        slider.nextElementSibling.textContent = `${slider.value} %`;
        if (slider.dataset.setting === 'sfx') audio.play('move');
      });
    }
    this.$('[data-effects]').addEventListener('click', () => {
      settings.set('effects', settings.get('effects') === 'full' ? 'reduced' : 'full');
      audio.play('move');
      this.#refreshOptions();
    });
    const fullscreen = this.$('[data-fullscreen]');
    fullscreen.hidden = !document.fullscreenEnabled;
    fullscreen.addEventListener('click', () => {
      const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      Promise.resolve(change).catch(() => { fullscreen.querySelector('span').textContent = 'Refusé par le navigateur'; });
    });
    document.addEventListener('fullscreenchange', () => this.#refreshOptions());
  }

  #refreshOptions() {
    for (const slider of this.root.querySelectorAll('[data-setting]')) {
      slider.value = settings.get(slider.dataset.setting);
      slider.nextElementSibling.textContent = `${slider.value} %`;
    }
    this.$('[data-effects] span').textContent = settings.get('effects') === 'full' ? 'Complets' : 'Réduits';
    this.$('[data-fullscreen] span').textContent = document.fullscreenElement ? 'Activé' : 'Désactivé';
    const rows = [
      ['Se déplacer', [input.label('left'), input.label('right'), '←', '→']],
      ['Courir', [`${input.label('run')} maintenu`]],
      ['Sauter', [input.label('jump')]],
      ['Pause', [input.label('pause')]],
    ];
    this.$('.keys').replaceChildren(...rows.map(([name, keys]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = name;
      dd.append(...keys.map(kbd));
      row.append(dt, dd);
      return row;
    }));
  }

  // --- HUD ------------------------------------------------------------------

  showHud(on) {
    this.hud.hidden = !on;
    if (on) return;
    for (const el of this.hud.querySelectorAll('.show')) el.classList.remove('show');
    this.#setRun(false);
  }

  #flash(el, seconds) {
    clearTimeout(this.timers[el.className.split(' ')[0]]);
    const id = el.className.split(' ')[0];
    el.classList.add('show');
    if (seconds) this.timers[id] = setTimeout(() => el.classList.remove('show'), seconds * 1000);
  }

  zoneCard(title, subtitle) {
    const el = this.$('.zone');
    el.children[0].textContent = title;
    el.children[1].textContent = subtitle;
    this.#flash(el, 4.2);
  }

  #hudEvents() {
    const toast = this.$('.toast');
    const inscription = this.$('.inscription');
    const hint = this.$('.hint');
    bus.on('message', ({ text, seconds }) => { toast.textContent = text; this.#flash(toast, seconds); });
    bus.on('lantern', ({ count, total, persistent }) => {
      toast.textContent = `Lanterne rallumée, ${count} sur ${total}. ${persistent ? 'Partie sauvegardée.' : 'Sauvegarde bloquée par le navigateur.'}`;
      this.#flash(toast, 3.6);
    });
    bus.on('inscription', (text) => {
      if (text) { inscription.textContent = text; this.#flash(inscription); } else inscription.classList.remove('show');
    });
    bus.on('hint', (id) => {
      if (!id) { hint.classList.remove('show'); return; }
      hint.replaceChildren(...this.#hintContent(id));
      this.#flash(hint);
    });
    bus.on('zone', ({ title, subtitle }) => this.zoneCard(title, subtitle));
    bus.on('loading', (ratio) => this.$('.loading').style.setProperty('--done', ratio));
    bus.on('ready', () => this.$('.loading').classList.add('done'));
  }

  #hintContent(id) {
    if (this.touch) {
      return [{ move: 'Avance avec les flèches', jump: 'Garde « Sauter » appuyé pour sauter plus haut', run: 'Active « Courir » pour sauter plus loin' }[id]];
    }
    return {
      move: [kbd(input.label('left')), kbd(input.label('right')), ' pour avancer'],
      jump: [kbd(input.label('jump')), ' pour sauter, plus haut si tu gardes appuyé'],
      run: ['Garde ', kbd(input.label('run')), ' appuyé pour courir et sauter plus loin'],
    }[id];
  }

  // --- Tactile --------------------------------------------------------------

  #touchControls() {
    for (const button of this.root.querySelectorAll('[data-hold]')) {
      const action = button.dataset.hold;
      const set = (down) => { input.setTouch(action, down); button.classList.toggle('held', down); };
      button.addEventListener('pointerdown', (e) => { e.preventDefault(); button.setPointerCapture(e.pointerId); set(true); });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => set(false));
      button.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    this.$('[data-toggle="run"]').addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.#setRun(!e.currentTarget.classList.contains('held'));
    });
    this.$('.pause-button').addEventListener('click', () => bus.emit('pause-request'));
    window.addEventListener('blur', () => this.#setRun(false));
  }

  #setRun(on) {
    input.setTouch('run', on);
    this.$('[data-toggle="run"]').classList.toggle('held', on);
  }

  // --- Transitions ----------------------------------------------------------

  async cover() { this.locked = true; this.veil.classList.add('on'); await wait(520); }
  async uncover() { this.veil.classList.remove('on'); await wait(520); this.locked = false; }

  // --- Cinématiques ---------------------------------------------------------

  /** Bandes noires et sous-titres. Une touche propose de passer, une deuxième passe. */
  #cinema() {
    this.cinema = false;
    const subtitle = this.$('.subtitle'), prompt = this.$('.skip');
    let armed = 0;
    this.askSkip = () => {
      if (!this.cinema || this.locked || this.current) return;
      if (armed) { clearTimeout(armed); armed = 0; prompt.classList.remove('show'); bus.emit('cinema-skip'); return; }
      prompt.classList.add('show');
      armed = setTimeout(() => { armed = 0; prompt.classList.remove('show'); }, 2600);
    };
    bus.on('cinema', (on) => {
      this.cinema = on;
      this.root.classList.toggle('cinema', on);
      if (!on) { clearTimeout(armed); armed = 0; prompt.classList.remove('show'); }
    });
    bus.on('subtitle', (text) => {
      if (text) subtitle.textContent = text;
      subtitle.classList.toggle('show', !!text);
    });
    window.addEventListener('keydown', (e) => { if (this.cinema && !e.repeat && !['Tab', 'F11', 'F5'].includes(e.key) && !e.ctrlKey && !e.metaKey) this.askSkip(); });
    this.root.parentElement.addEventListener('pointerdown', () => this.askSkip());
  }

  ending(playTime) {
    this.$('.stats').textContent = `Trois lanternes rallumées, une porte ouverte. Temps de jeu : ${formatTime(playTime)}.`;
    this.open('ending');
  }
}

function kbd(label) {
  const el = document.createElement('kbd');
  el.textContent = label;
  return el;
}
