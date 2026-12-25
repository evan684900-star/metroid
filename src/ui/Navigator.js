import { audio } from '../core/audio.js';
import { input } from '../core/input.js';

const MOVES = { ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1], ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0] };
const HOLD = 420, REPEAT = 110;          // millisecondes, à la manette

/** Déplace le choix dans les menus, au clavier ou à la manette : toujours vers ce qu'on voit dans cette direction. */
export class Navigator {
  constructor(ui) {
    this.ui = ui;
    this.#keyboard();
    this.#gamepad();
  }

  get items() {
    const screen = this.ui.screens.get(this.ui.current);
    return screen ? [...screen.querySelectorAll('button:not(:disabled), a[href], input, textarea')].filter((el) => el.offsetParent && el.tabIndex >= 0) : [];
  }

  /** `dx`, `dy` : un pas à droite, en bas… */
  move(dx, dy) {
    const active = document.activeElement, { items } = this;
    if (dx && active?.type === 'range') { this.#slide(active, dx); return; }
    if (dx && active?.dataset?.row && active.turn) { active.turn(dx); return; }
    if (!items.length) return;
    if (!items.includes(active)) { this.#go(items[0]); return; }
    const here = active.getBoundingClientRect();
    // Dans la direction voulue, le plus proche ; à égalité, le mieux aligné.
    const [a0, a1, b0, b1] = dy ? ['top', 'bottom', 'left', 'right'] : ['left', 'right', 'top', 'bottom'], way = dx || dy;
    const mid = (r) => (r[b0] + r[b1]) / 2, off = (r) => Math.max(0, r[b0] - here[b1], here[b0] - r[b1]);
    const others = items.filter((el) => el !== active).map((el) => ({ el, r: el.getBoundingClientRect() }));
    const ahead = others.map((o) => ({ ...o, gap: way > 0 ? o.r[a0] - here[a1] : here[a0] - o.r[a1] })).filter((o) => o.gap > -6);
    const score = (o) => Math.max(0, o.gap) + off(o.r) * (dy ? 1.2 : 4) + Math.abs(mid(o.r) - mid(here)) * 0.05;
    let goal = ahead.length && (dy || ahead.some((o) => off(o.r) === 0)) ? ahead.reduce((m, o) => (score(o) < score(m) ? o : m)) : null;
    if (!goal && dy && others.length) goal = others.reduce((m, o) => ((way > 0 ? o.r.top < m.r.top : o.r.bottom > m.r.bottom) ? o : m));       // on boucle
    if (goal) this.#go(goal.el);
  }

  #go(el) { el.focus(); el.scrollIntoView({ block: 'nearest' }); audio.play('move'); }

  #slide(range, way) {
    range.value = Number(range.value) + way * Number(range.step || 1);
    range.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // --- Clavier ----------------------------------------------------------------------

  #keyboard() {
    window.addEventListener('keydown', (e) => {
      const { ui } = this;
      if (!ui.current || ui.locked || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (ui.current === 'title') {
        if (!e.repeat && e.key !== 'Tab') { e.preventDefault(); ui.actions.start(); }
        return;
      }
      if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) ui.back(); return; }
      if (document.activeElement?.tagName === 'TEXTAREA') return;
      const flip = { KeyQ: -1, KeyE: 1 }[e.code];
      if (flip && ui.flip) { e.preventDefault(); if (!e.repeat) ui.flip(flip); return; }
      if (ui.notebook.name || ui.current === 'shop') {
        const action = input.actionFor(e);
        if (['map', 'bag', 'pause'].includes(action)) { e.preventDefault(); if (!e.repeat) ui.back(); return; }
        if (ui.current === 'map') return;                        // la carte a ses propres touches
      }
      if (MOVES[e.code]) { e.preventDefault(); this.move(...MOVES[e.code]); }
      else if (['Enter', 'Space'].includes(e.code) && e.repeat) e.preventDefault();
    });
  }

  // --- Manette -----------------------------------------------------------------------

  #gamepad() {
    let before = {}, since = 0, next = 0;
    const loop = () => {
      requestAnimationFrame(loop);
      const { pad } = input, { ui } = this;
      if (!pad) { before = {}; return; }
      const on = (n) => !!pad.buttons[n]?.pressed;
      const now = {        // sur une manette Switch aussi, le bouton du bas valide
        up: on(12) || pad.axes[1] < -0.5, down: on(13) || pad.axes[1] > 0.5, left: on(14) || pad.axes[0] < -0.5, right: on(15) || pad.axes[0] > 0.5,
        ok: on(0), back: on(1), chart: on(8), start: on(9), prev: on(4), next: on(5), out: on(6), in: on(7),
      };
      if (pad.buttons.some((b) => b.pressed) || pad.axes.slice(0, 2).some((a) => Math.abs(a) > 0.5)) input.hold('manette');
      const hit = (k) => now[k] && !before[k], clock = performance.now();
      const way = [(now.right ? 1 : 0) - (now.left ? 1 : 0), (now.down ? 1 : 0) - (now.up ? 1 : 0)];
      const fresh = ['up', 'down', 'left', 'right'].some(hit), step = fresh || (way.some(Boolean) && clock - since > HOLD && clock > next);
      if (fresh) since = clock;
      if (step) next = clock + REPEAT;
      const { map } = ui.notebook, look = [2, 3].map((i) => (Math.abs(pad.axes[i] ?? 0) > 0.3 ? pad.axes[i] : 0));
      map.push = ui.current !== 'map' ? [0, 0] : map.ports ? look : way;
      if (ui.current && !ui.locked && !ui.listening) {
        if (ui.current === 'title') { if (hit('ok') || hit('start')) ui.actions.start(); }
        else if (hit('back') || (ui.paused && (hit('start') || (hit('chart') && (ui.notebook.name || ui.current === 'shop'))))) ui.back();
        else if ((hit('prev') || hit('next')) && ui.flip) ui.flip(hit('next') ? 1 : -1);
        else if (ui.current === 'map') { if (hit('in') || hit('out')) map.zoom(hit('in') ? 1 : -1); else if (map.ports && step) map.hop(...way); else if (map.ports && hit('ok')) map.go(); }
        else if (step) this.move(way[1] ? 0 : way[0], way[1]);
        else if (hit('ok') && ['BUTTON', 'A'].includes(document.activeElement?.tagName)) document.activeElement.click();
      }
      if (ui.talk.on && !ui.current && !ui.locked) { if (hit('ok')) ui.talk.confirm(); else if (step && ui.talk.spin(way[1] ? 0 : way[0], way[1])) { /* la roue des lettres a tourné */ } else if (hit('down') || hit('up')) ui.talk.move(hit('down') ? 1 : -1); } else if (hit('ok')) ui.film.ask();
      before = now;
    };
    loop();
  }
}
