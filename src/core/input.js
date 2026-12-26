// Entrées unifiées : clavier, souris, manette et boutons tactiles produisent les
// mêmes « actions ». Le reste du jeu ne connaît que les actions, jamais les touches
// (voir bindings.js pour savoir laquelle fait quoi).
import { actionOf, bindings } from './bindings.js';
import { bus } from './bus.js';
import { settings } from './settings.js';

const AZERTY = { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W' };
const NAMES = {
  Space: 'Espace', Tab: 'Tab', ShiftLeft: 'Maj', ShiftRight: 'Maj', Escape: 'Échap', Enter: 'Entrée', Backspace: 'Retour', CapsLock: 'Verr. maj',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Insert: 'Inser', Delete: 'Suppr', Home: 'Début', End: 'Fin', PageUp: 'Page préc.', PageDown: 'Page suiv.',
  Mouse0: 'Clic', Mouse1: 'Clic molette', Mouse2: 'Clic droit', Mouse3: 'Souris 4', Mouse4: 'Souris 5',
  'A2-': 'Stick D ←', 'A2+': 'Stick D →', 'A3-': 'Stick D ↑', 'A3+': 'Stick D ↓',
  NumpadEnter: 'Pavé ⏎', NumpadAdd: 'Pavé +', NumpadSubtract: 'Pavé -', NumpadMultiply: 'Pavé *', NumpadDivide: 'Pavé /', NumpadDecimal: 'Pavé .',
};
const MOUSE = { Mouse0: 'gauche', Mouse1: 'molette', Mouse2: 'droit' };
const TILTS = { 'A0-': 'left', 'A0+': 'right', 'A1-': 'up', 'A1+': 'down' };
const BUTTONS = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Vue', 'Menu', 'Stick G', 'Stick D', '↑', '↓', '←', '→', 'Xbox'],
  sony: ['Croix', 'Rond', 'Carré', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', '↑', '↓', '←', '→', 'PS'],
  nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'Stick G', 'Stick D', '↑', '↓', '←', '→', 'Home'],
};
const MAKERS = { sony: /sony|dualsense|dualshock|playstation|054c/i, nintendo: /nintendo|switch|joy-?con|057e/i };
const DEAD = { petite: 0.2, normale: 0.35, grande: 0.5 };        // jeu du stick avant qu'Eon bouge
const SPRINT = 0.86;             // stick penché à fond : courir
const TAP = 190;                 // millisecondes : en dessous, un appui est « bref »

const keysDown = new Set();
const touchDown = new Set();
let padDown = new Set();
let queued = new Set();          // appuis reçus depuis la dernière image
let pressed = new Set();         // appuis de l'image en cours
let tapsQueued = new Set();      // appuis brefs relâchés depuis la dernière image
let taps = new Set();
const since = new Map();         // début de l'appui en cours, par action
const learned = new Map();       // libellés réels, appris quand le joueur tape

function begin(action) { queued.add(action); since.set(action, performance.now()); }
function end(action) { if (performance.now() - (since.get(action) ?? -1e9) < TAP) tapsQueued.add(action); since.delete(action); }

const learnable = (code) => !/^(Digit|Numpad|Space)/.test(code);
const depth = (pad, axis) => pad.axes[axis] ?? 0;
/** Le bouton ou l'axe `code` d'une manette est-il enfoncé ? */
export function pushed(pad, code) {
  const n = Number(code[1] + (code[0] === 'B' ? code.slice(2) : ''));
  if (code[0] === 'B') return !!pad.buttons[n]?.pressed;
  return (code[2] === '-' ? -1 : 1) * depth(pad, n) > (n % 2 ? 0.55 : DEAD[settings.get('stick')]);
}

export const input = {
  enabled: false,                // vrai seulement pendant le jeu
  thumbs: false,                 // on joue au doigt sur l'écran
  device: 'clavier',             // 'clavier', 'manette' ou 'doigts' : ce que le joueur a touché en dernier

  init() {
    window.addEventListener('keydown', (e) => {
      if (learnable(e.code) && e.key.length === 1) learned.set(e.code, e.key.toUpperCase());
      this.hold('clavier');
      const action = this.actionFor(e);
      // Une touche déjà utilisée par un menu ne doit pas aussi agir dans le jeu.
      if (!action || !this.enabled || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat && !keysDown.has(e.code)) { keysDown.add(e.code); begin(action); }
    });
    window.addEventListener('keyup', (e) => { if (keysDown.delete(e.code)) end(actionOf.get(e.code)); });

    // Souris : seulement quand elle ne vise pas un bouton de l'interface.
    window.addEventListener('pointerdown', (e) => {
      const code = `Mouse${e.button}`;
      if (e.pointerType === 'mouse') this.hold('clavier');
      if (!this.enabled || e.pointerType !== 'mouse' || !actionOf.has(code) || e.target.closest?.('button')) return;
      e.preventDefault();
      keysDown.add(code); begin(actionOf.get(code));
    });
    // La souris bouge pour de bon : c'est elle qu'on a en main, plus la manette.
    window.addEventListener('pointermove', (e) => { if (this.device === 'manette' && e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) this.hold('clavier'); });
    window.addEventListener('pointerup', (e) => { const code = `Mouse${e.button}`; if (keysDown.delete(code)) end(actionOf.get(code)); });
    window.addEventListener('contextmenu', (e) => { if (this.enabled) e.preventDefault(); });
    let wheelAt = 0;
    window.addEventListener('wheel', (e) => {
      if (!this.enabled || Math.abs(e.deltaY) < 4 || performance.now() - wheelAt < 180) return;
      wheelAt = performance.now();
      queued.add('swap');
    }, { passive: true });

    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => document.hidden && this.clear());
    // Quand le navigateur sait décrire le clavier, on affiche les bonnes lettres.
    navigator.keyboard?.getLayoutMap?.().then((map) => { for (const [code, key] of map) if (learnable(code)) learned.set(code, key.toUpperCase()); }, () => {});
  },

  /** Action d'une touche du clavier. La lettre M ouvre la carte où qu'elle soit, sauf si elle sert à autre chose. */
  actionFor(e) { return actionOf.get(e.code) ?? (e.key?.toLowerCase() === 'm' ? 'map' : null); },

  /** Retient l'appareil en main : les conseils montrent ses boutons à lui. */
  hold(device) {
    if (this.device === device) return;
    this.device = device;
    document.documentElement.dataset.device = device;
    bus.emit('device', device);
  },

  /** Manettes branchées ; certains systèmes en montrent de fausses, sans boutons. */
  get pads() { return [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected && p.buttons.length > 3); },
  /** Celle qu'on tient : la dernière dont un bouton a bougé. */
  get pad() {
    const { pads } = this, awake = pads.find((p) => p.buttons.some((b) => b.pressed) || p.axes.some((a, i) => i < 4 && Math.abs(a) > 0.6));
    if (awake) this.gripped = awake.index;
    return pads.find((p) => p.index === this.gripped) ?? pads[0] ?? null;
  },
  /** 'xbox', 'sony' ou 'nintendo' : d'après la manette, ou le choix du joueur. */
  get maker() {
    const chosen = settings.get('buttons'), id = this.pad?.id ?? '';
    return chosen !== 'auto' ? chosen : MAKERS.sony.test(id) ? 'sony' : MAKERS.nintendo.test(id) ? 'nintendo' : 'xbox';
  },

  clear() { for (const set of [keysDown, touchDown, queued, pressed, taps, tapsQueued, since]) set.clear(); },

  /** `quiet` : l'état change sans compter comme un appui (courir au stick n'est pas un dash). */
  setTouch(action, down, quiet = false) {
    if (down && !quiet && !touchDown.has(action)) begin(action);
    if (down) touchDown.add(action); else touchDown.delete(action);
  },

  /** Écoute les manettes. À appeler à chaque image, même quand le jeu est figé : un bouton pressé pendant un arrêt sur image compte. */
  listen() {
    const now = new Set();
    for (const pad of this.pads) {
      for (const [action, codes] of Object.entries(bindings.pad)) if (codes.some((c) => pushed(pad, c))) now.add(action);
      if (Math.abs(depth(pad, 0)) > SPRINT && (now.has('left') || now.has('right'))) now.add('run');
    }
    if (now.size) this.hold('manette');
    if (this.enabled) for (const action of now) if (!padDown.has(action) && action !== 'run') begin(action);
    padDown = now;
  },

  /** Ce qui a été pressé depuis la dernière image vivante. À appeler une fois au début de chacune. */
  poll() {
    pressed = queued; queued = new Set();
    taps = tapsQueued; tapsQueued = new Set();
  },

  isDown(action) { return touchDown.has(action) || padDown.has(action) || bindings.keys[action].some((c) => keysDown.has(c)); },
  justPressed(action) { return pressed.has(action); },
  /** Vrai l'image où une touche a été relâchée après un appui bref. */
  tapped(action) { return taps.has(action); },

  /** Fait vibrer la manette, si elle sait le faire. */
  rumble(ms, strong = 0.5, weak = 0.5) {
    if (this.device !== 'manette' || settings.is('buzz', 'off')) return;
    const { pad } = this;
    pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {});
  },

  // --- Comment montrer une touche ------------------------------------------------------

  /** Bouton de souris d'un code : 'gauche', 'droit' ou 'molette', sinon `null`. */
  mouse: (code) => MOUSE[code] ?? null,
  /** Direction d'un axe de stick, sinon `null`. */
  tilt: (code) => TILTS[code] ?? null,

  name(code) {
    if (/^B\d/.test(code)) return BUTTONS[this.maker][code.slice(1)] ?? `Bouton ${code.slice(1)}`;
    return NAMES[code] ?? learned.get(code) ?? AZERTY[code] ?? code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Pavé ');
  },
};
