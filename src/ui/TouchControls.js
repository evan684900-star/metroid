import { bus } from '../core/bus.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { Progress } from '../systems/Progress.js';
import { settings } from '../core/settings.js';
import { POWERS } from '../data/powers.js';
import { canMend } from '../entities/player/Mending.js';
import { badge } from './dom.js';

// Distances en pixels de l'écran, mesurées sur le pouce plutôt que sur l'image.
const STICK = { dead: 8, run: 25, walk: 17, reach: 36, vertical: 20 };
const NEAR = { right: 34, left: 6 };      // un appui à côté d'un bouton compte quand même
const DRAWN = { jump: 'bond', dodge: 'esquive', parry: 'poing', interact: 'agir', bascule: 'autrefois' };

/**
 * Commandes au doigt. Une seule couche écoute tout l'écran : à gauche, un stick
 * naît sous le pouce et le suit ; à droite, chaque appui va au bouton le plus
 * proche, et le pouce peut glisser de l'un à l'autre sans se lever.
 */
export class TouchControls {
  constructor(root) {
    this.root = root;
    this.layer = root.querySelector('div.touch');
    this.stick = root.querySelector('.stick');
    this.knob = this.stick.firstElementChild;
    this.swap = root.querySelector('.swap-button');
    this.pads = new Map([...root.querySelectorAll('.pad')].map((el) => [el.dataset.hold, el]));
    this.fingers = new Map();       // doigt → { pad } ou { x, y } (centre du stick)
    this.steering = new Set();      // directions tenues par le stick
    this.near = false;              // un objet attend « Agir »
    this.wounded = false;           // assez d'Echo, et de quoi se soigner
    this.known = null;              // boutons déjà vus, pour faire briller les nouveaux
    for (const [action, el] of this.pads) if (action !== 'attack') el.append(badge(DRAWN[action] ?? action));

    const { layer } = this;
    layer.addEventListener('pointerdown', (e) => { e.preventDefault(); this.#down(e); });
    layer.addEventListener('pointermove', (e) => this.#move(e));
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) layer.addEventListener(type, (e) => this.#up(e.pointerId));
    // Ni zoom au double appui, ni menu de l'appui long.
    layer.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    layer.addEventListener('contextmenu', (e) => e.preventDefault());

    this.swap.addEventListener('pointerdown', (e) => { e.preventDefault(); input.setTouch('swap', true); input.setTouch('swap', false); });
    root.querySelector('.pause-button').addEventListener('click', () => bus.emit('pause-request', 'pause'));
    window.addEventListener('blur', () => this.release());
    root.querySelector('.map-button').addEventListener('click', () => bus.emit('pause-request', 'map'));
    root.querySelector('.map-button').append(badge('carte'));
    bus.on('equipment', () => this.refresh());
    bus.on('prompt', (text) => { this.near = !!text; this.#offer(); });
    bus.on('hook', (on) => { this.hooked = on; this.#offer(); });
    bus.on('footing', (on) => { this.footing = on; this.#offer(); });
    bus.on('vitals', (v) => this.#vitals(v));
    bus.on('cinema', () => this.release());
    bus.on('settings', ({ key }) => { if (key === 'pads') this.#size(); });
    bus.on('hurt', () => this.#buzz(45, 1));
    bus.on('parried', () => this.#buzz(60, 1));
    bus.on('struck', ({ crit, died }) => this.#buzz(died ? 26 : crit ? 18 : 9, died || crit ? 0.6 : 0.25));
    this.#size();
  }

  // --- Doigts --------------------------------------------------------------------

  #down(e) {
    input.thumbs = true;
    input.hold('doigts');
    const x = e.clientX, y = e.clientY, left = x < innerWidth / 2;
    try { this.layer.setPointerCapture(e.pointerId); } catch { /* doigt déjà levé */ }
    const pad = this.#nearest(x, y, left ? NEAR.left : NEAR.right);
    if (pad) this.fingers.set(e.pointerId, { pad: null }), this.#hold(this.fingers.get(e.pointerId), pad);
    else if (left && ![...this.fingers.values()].some((f) => 'x' in f)) {
      this.fingers.set(e.pointerId, { x, y });
      this.#steer(this.fingers.get(e.pointerId), x, y);
    }
  }

  #move(e) {
    const finger = this.fingers.get(e.pointerId);
    if (!finger) return;
    if ('x' in finger) { this.#steer(finger, e.clientX, e.clientY); return; }
    // Il faut être franchement sur un autre bouton pour quitter le premier.
    const pad = this.#nearest(e.clientX, e.clientY, -4);
    if (pad && pad !== finger.pad) this.#hold(finger, pad);
  }

  #up(id) {
    const finger = this.fingers.get(id);
    if (!finger) return;
    this.fingers.delete(id);
    if ('x' in finger) this.#rest(); else this.#hold(finger, null);
  }

  /** Lâche tout : pause, cinématique, fenêtre quittée. */
  release() { for (const id of [...this.fingers.keys()]) this.#up(id); }

  /** Bouton le plus proche, à `margin` pixels de son bord au plus. */
  #nearest(x, y, margin) {
    let best = null, far = margin;
    for (const [action, el] of this.pads) {
      if (el.hidden) continue;
      const cx = el.offsetLeft + el.offsetWidth / 2, cy = el.offsetTop + el.offsetHeight / 2, d = Math.hypot(x - cx, y - cy) - el.offsetWidth / 2;
      if (d <= far) { far = d; best = action; }
    }
    return best;
  }

  #hold(finger, pad) {
    if (finger.pad) { input.setTouch(finger.pad, false); this.pads.get(finger.pad).classList.remove('held'); }
    finger.pad = pad;
    if (!pad) return;
    input.setTouch(pad, true);
    const el = this.pads.get(pad);
    el.classList.add('held');
    el.classList.remove('fresh');
  }

  // --- Stick -----------------------------------------------------------------------

  #steer(base, x, y) {
    let dx = x - base.x, dy = y - base.y;
    const far = Math.hypot(dx, dy);
    if (far > STICK.reach) {                       // le centre suit : se retourner reste immédiat
      const pull = 1 - STICK.reach / far;
      base.x += dx * pull; base.y += dy * pull;
      dx -= dx * pull; dy -= dy * pull;
    }
    const wide = Math.abs(dx), tall = Math.abs(dy), side = wide > STICK.dead && wide > tall * 0.45;
    const running = wide > (this.steering.has('run') ? STICK.walk : STICK.run);
    this.#point({
      left: side && dx < 0, right: side && dx > 0, run: side && running,
      up: dy < -STICK.vertical && tall > wide * 0.9, down: dy > STICK.vertical && tall > wide * 1.2,
    });
    const r = this.stick.offsetWidth / 2, { style } = this.stick;
    style.left = `${base.x - r}px`; style.top = `${base.y - r}px`; style.bottom = 'auto';
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.stick.classList.add('held');
    this.stick.classList.toggle('running', side && running);
  }

  #point(want) {
    for (const [action, on] of Object.entries(want)) {
      if (on === this.steering.has(action)) continue;
      if (on) this.steering.add(action); else this.steering.delete(action);
      input.setTouch(action, on, action === 'run');
    }
  }

  #rest() {
    this.#point({ left: false, right: false, up: false, down: false, run: false });
    this.stick.removeAttribute('style');
    this.stick.classList.remove('held', 'running');
    this.knob.removeAttribute('style');
  }

  // --- Ce qui est affiché --------------------------------------------------------------

  #size() { this.layer.classList.remove('petits', 'normaux', 'grands'); this.layer.classList.add(settings.get('pads')); }

  /** Le téléphone tremble, ou la manette. */
  #buzz(ms, strength) {
    if (!settings.is('buzz', 'on')) return;
    if (input.device === 'manette') input.rumble(ms * 3, strength, strength * 0.7);
    else if (input.thumbs) navigator.vibrate?.(ms);
  }

  #vitals({ hp, maxHp, echo }) {
    for (const [action, el] of this.pads) if (POWERS[action]?.cost) el.classList.toggle('poor', echo < POWERS[action].cost);
    const wounded = canMend({ hp, maxHp, echo });
    this.pads.get('interact').classList.toggle('urgent', wounded && hp <= maxHp * 0.4);
    if (wounded === this.wounded) return;
    this.wounded = wounded;
    this.#offer();
  }

  /** « Agir » n'existe que s'il sert : devant un objet, ou pour se soigner. */
  #offer() {
    const el = this.pads.get('interact'), use = this.hooked ? 'filin' : this.footing ? 'ricochet' : this.near ? 'agir' : this.wounded ? 'soin' : null;
    if (use === this.use) return;
    this.use = use;
    el.hidden = !use;
    if (!use) { for (const f of this.fingers.values()) if (f.pad === 'interact') this.#hold(f, null); return; }
    el.setAttribute('aria-label', { agir: 'Agir', filin: 'S’accrocher', ricochet: 'Rebondir', soin: 'Se soigner' }[use]);
    el.replaceChildren(badge(use));
  }

  /** Seuls les boutons utiles sont là : le reste arrive avec les pouvoirs, en brillant. */
  refresh() {
    const { weapons, abilities, trials: { fists } } = save.data, weapon = fists ? 'poing' : save.data.weapon, shown = [];
    this.pads.get('attack').replaceChildren(...(weapon ? [badge(weapon)] : []));
    this.swap.hidden = weapons.length < 2 || Progress.bound;
    for (const [action, el] of this.pads) {
      const need = el.dataset.needs;
      if (need) el.hidden = need === 'weapon' ? (fists ? action === 'parry' : !weapons.length) : !need.split(' ').some((n) => abilities.includes(n));
      if (!need || el.hidden) continue;
      shown.push(action);
      if (this.known && !this.known.includes(action)) el.classList.add('fresh');
    }
    this.known = shown;
  }
}
