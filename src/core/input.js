// Entrées unifiées : clavier, manette et boutons tactiles produisent les mêmes
// « actions ». Le reste du jeu ne connaît que les actions, jamais les touches.
//
// Les touches sont repérées par leur POSITION (event.code) : KeyA est la touche
// Q d'un clavier AZERTY et A d'un QWERTY. Le jeu marche donc sur les deux.
const BINDINGS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  jump: ['Space'],
  run: ['ShiftLeft', 'ShiftRight'],
  pause: ['Escape', 'KeyP'],
};

const PAD = {
  left: (p) => p.axes[0] < -0.35 || p.buttons[14]?.pressed,
  right: (p) => p.axes[0] > 0.35 || p.buttons[15]?.pressed,
  jump: (p) => p.buttons[0]?.pressed,
  run: (p) => p.buttons[7]?.pressed || p.buttons[2]?.pressed,
  pause: (p) => p.buttons[9]?.pressed,
};

const AZERTY = { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W' };
const NAMES = {
  Space: 'Espace', ShiftLeft: 'Maj', ShiftRight: 'Maj', Escape: 'Échap',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
};

const actionOf = new Map();
for (const [action, codes] of Object.entries(BINDINGS)) {
  for (const code of codes) actionOf.set(code, action);
}

const keysDown = new Set();
const touchDown = new Set();
let padDown = new Set();
let queued = new Set();   // appuis reçus depuis la dernière image
let pressed = new Set();  // appuis de l'image en cours
const learned = new Map(); // libellés réels appris quand le joueur tape

export const input = {
  enabled: false,          // vrai seulement pendant le jeu

  init() {
    window.addEventListener('keydown', (e) => {
      if (/^Key[A-Z]$/.test(e.code) && e.key.length === 1) learned.set(e.code, e.key.toUpperCase());
      const action = actionOf.get(e.code);
      // Une touche déjà utilisée par un menu ne doit pas aussi agir dans le jeu.
      if (!action || !this.enabled || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat) { keysDown.add(e.code); queued.add(action); }
    });
    window.addEventListener('keyup', (e) => keysDown.delete(e.code));
    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => document.hidden && this.clear());
    // Quand le navigateur sait décrire le clavier, on affiche les bonnes lettres.
    navigator.keyboard?.getLayoutMap?.().then(
      (map) => { for (const [code, key] of map) if (/^Key/.test(code)) learned.set(code, key.toUpperCase()); },
      () => {},
    );
  },

  clear() { keysDown.clear(); touchDown.clear(); queued.clear(); pressed.clear(); },

  setTouch(action, down) {
    if (down && !touchDown.has(action)) queued.add(action);
    if (down) touchDown.add(action); else touchDown.delete(action);
  },

  /** À appeler une fois au début de chaque image de jeu. */
  poll() {
    const now = new Set();
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad?.connected) continue;
      for (const [action, test] of Object.entries(PAD)) if (test(pad)) now.add(action);
    }
    for (const action of now) if (!padDown.has(action)) queued.add(action);
    padDown = now;
    pressed = queued;
    queued = new Set();
  },

  isDown(action) {
    return touchDown.has(action) || padDown.has(action) || BINDINGS[action].some((c) => keysDown.has(c));
  },
  justPressed(action) { return pressed.has(action); },

  label(action) {
    const code = BINDINGS[action][0];
    return NAMES[code] ?? learned.get(code) ?? AZERTY[code] ?? code.replace('Key', '');
  },
};
