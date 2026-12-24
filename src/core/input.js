// Entrées unifiées : clavier, souris, manette et boutons tactiles produisent les
// mêmes « actions ». Le reste du jeu ne connaît que les actions, jamais les touches.
//
// Les touches sont repérées par leur POSITION (event.code) : KeyA est la touche
// Q d'un clavier AZERTY et A d'un QWERTY. Le jeu marche donc sur les deux.
const BINDINGS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  jump: ['Space'],
  run: ['ShiftLeft', 'ShiftRight'],        // maintenu : courir ; appui bref : esquiver
  dodge: ['KeyL'],
  attack: ['Mouse0', 'KeyJ'],
  interact: ['KeyE'],
  onde: ['Mouse2', 'KeyR', 'KeyK'],
  griffe: ['KeyF'],
  vision: ['KeyC'],
  swap: ['KeyQ', 'WheelDown', 'WheelUp'],
  map: ['Tab'],                            // et la lettre M, où qu'elle soit sur le clavier
  weapon1: ['Digit1'], weapon2: ['Digit2'], weapon3: ['Digit3'], weapon4: ['Digit4'],
  pause: ['Escape', 'KeyP'],
};

const PAD = {
  left: (p) => p.axes[0] < -0.35 || p.buttons[14]?.pressed,
  right: (p) => p.axes[0] > 0.35 || p.buttons[15]?.pressed,
  up: (p) => p.axes[1] < -0.55 || p.buttons[12]?.pressed,
  down: (p) => p.axes[1] > 0.55 || p.buttons[13]?.pressed,
  jump: (p) => p.buttons[0]?.pressed,
  dodge: (p) => p.buttons[1]?.pressed,
  attack: (p) => p.buttons[2]?.pressed,
  interact: (p) => p.buttons[3]?.pressed,
  griffe: (p) => p.buttons[4]?.pressed,
  onde: (p) => p.buttons[5]?.pressed,
  vision: (p) => p.buttons[6]?.pressed,
  run: (p) => p.buttons[7]?.pressed,
  swap: (p) => p.buttons[10]?.pressed || p.buttons[11]?.pressed,
  map: (p) => p.buttons[8]?.pressed,
  pause: (p) => p.buttons[9]?.pressed,
};

const AZERTY = { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W' };
const NAMES = {
  Space: 'Espace', Tab: 'Tab', ShiftLeft: 'Maj', ShiftRight: 'Maj', Escape: 'Échap',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
  Mouse0: 'Clic', Mouse2: 'Clic droit', WheelDown: 'Molette', WheelUp: 'Molette',
};
const MOUSE = { Mouse0: 'gauche', Mouse2: 'droit', WheelDown: 'molette' };
const TAP = 190;                 // millisecondes : en dessous, un appui est « bref »

const actionOf = new Map();
for (const [action, codes] of Object.entries(BINDINGS)) for (const code of codes) actionOf.set(code, action);

const keysDown = new Set();
const touchDown = new Set();
let padDown = new Set();
let queued = new Set();          // appuis reçus depuis la dernière image
let pressed = new Set();         // appuis de l'image en cours
let tapsQueued = new Set();      // appuis brefs relâchés depuis la dernière image
let taps = new Set();
const since = new Map();         // début de l'appui en cours, par action
const learned = new Map();       // libellés réels appris quand le joueur tape

function begin(action) { queued.add(action); since.set(action, performance.now()); }
function end(action) { if (performance.now() - (since.get(action) ?? -1e9) < TAP) tapsQueued.add(action); since.delete(action); }

export const input = {
  enabled: false,                // vrai seulement pendant le jeu
  thumbs: false,                 // on joue au doigt sur l'écran

  init() {
    window.addEventListener('keydown', (e) => {
      if (/^Key[A-Z]$/.test(e.code) && e.key.length === 1) learned.set(e.code, e.key.toUpperCase());
      const action = e.key?.toLowerCase() === 'm' ? 'map' : actionOf.get(e.code);
      // Une touche déjà utilisée par un menu ne doit pas aussi agir dans le jeu.
      if (!action || !this.enabled || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat && !keysDown.has(e.code)) { keysDown.add(e.code); begin(action); }
    });
    window.addEventListener('keyup', (e) => { if (keysDown.delete(e.code)) end(actionOf.get(e.code)); });

    // Souris : seulement quand elle ne vise pas un bouton de l'interface.
    window.addEventListener('pointerdown', (e) => {
      const code = `Mouse${e.button}`;
      if (!this.enabled || e.pointerType !== 'mouse' || !actionOf.has(code) || e.target.closest?.('button')) return;
      e.preventDefault();
      keysDown.add(code); begin(actionOf.get(code));
    });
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
    navigator.keyboard?.getLayoutMap?.().then(
      (map) => { for (const [code, key] of map) if (/^Key/.test(code)) learned.set(code, key.toUpperCase()); },
      () => {},
    );
  },

  clear() { for (const set of [keysDown, touchDown, queued, pressed, taps, tapsQueued, since]) set.clear(); },

  /** `quiet` : l'état change sans compter comme un appui (courir au stick n'est pas un dash). */
  setTouch(action, down, quiet = false) {
    if (down && !quiet && !touchDown.has(action)) begin(action);
    if (down) touchDown.add(action); else touchDown.delete(action);
  },

  /** À appeler une fois au début de chaque image de jeu. */
  poll() {
    const now = new Set();
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad?.connected) continue;
      for (const [action, test] of Object.entries(PAD)) if (test(pad)) now.add(action);
    }
    if (this.enabled) for (const action of now) if (!padDown.has(action)) begin(action);
    padDown = now;
    pressed = queued; queued = new Set();
    taps = tapsQueued; tapsQueued = new Set();
  },

  isDown(action) { return touchDown.has(action) || padDown.has(action) || BINDINGS[action].some((c) => keysDown.has(c)); },
  justPressed(action) { return pressed.has(action); },
  /** Vrai l'image où une touche a été relâchée après un appui bref. */
  tapped(action) { return taps.has(action); },

  /** Bouton de souris qui déclenche l'action, s'il y en a un : 'gauche', 'droit' ou 'molette'. */
  mouse(action) { return MOUSE[BINDINGS[action][0]] ?? null; },

  /** Libellé d'une touche ; `index` choisit une touche de secours. */
  label(action, index = 0) {
    const code = BINDINGS[action][index] ?? BINDINGS[action][0];
    return NAMES[code] ?? learned.get(code) ?? AZERTY[code] ?? code.replace(/Key|Digit/, '');
  },
};
