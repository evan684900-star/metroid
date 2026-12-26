// Quelles touches font quoi. Les touches sont repérées par leur POSITION
// (event.code) : KeyA est la touche Q d'un clavier AZERTY et A d'un QWERTY, donc
// les réglages de départ tombent sous les mêmes doigts partout. Tout se change
// dans les options ; seules les différences avec le départ sont gardées.
import { storage } from './storage.js';

const KEY = 'keys';
const START = {
  keys: {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    jump: ['Space'],
    run: ['ShiftLeft', 'ShiftRight'],        // maintenu : courir ; appui bref : esquiver (voir Player.readControls)
    dodge: ['KeyL'],
    attack: ['Mouse0', 'KeyJ'],
    parry: ['Mouse2', 'KeyF'],
    interact: ['KeyE'],
    // La main gauche ne quitte pas les directions : tout ce qui sert en combat est autour de D, le reste sous l'annulaire.
    onde: ['KeyR', 'KeyK'], griffe: ['KeyC'], vision: ['KeyQ'], suspens: ['KeyX'], double: ['KeyZ'], bascule: ['KeyV'], canari: ['KeyT'],
    swap: ['KeyG'],                          // et la molette
    map: ['Tab'],                            // et la lettre M, où qu'elle soit
    bag: ['KeyI'],
    weapon1: ['Digit1'], weapon2: ['Digit2'], weapon3: ['Digit3'], weapon4: ['Digit4'],
    pause: ['Escape', 'KeyP'],
  },
  // Manette : B = bouton, A = axe d'un stick et son sens.
  pad: {
    left: ['A0-', 'B14'], right: ['A0+', 'B15'], up: ['A1-', 'B12'], down: ['A1+', 'B13'],
    jump: ['B0'], dodge: ['B1'], attack: ['B2'], interact: ['B3'], parry: ['B4'], onde: ['B5'], griffe: ['B6'], vision: ['B7'],
    suspens: ['A3-'], double: ['A3+'], bascule: ['A2-'], canari: ['A2+'],       // stick droit, dans les quatre sens
    map: ['B8'], pause: ['B9'], run: ['B10'], swap: ['B11'], bag: [], weapon1: [], weapon2: [], weapon3: [], weapon4: [],
  },
};
export const ACTIONS = Object.keys(START.keys);

const FORBIDDEN = /^(Escape|Control|Alt|Meta|OS|F\d|PrintScreen|ContextMenu|Unidentified|$)/;   // au navigateur ou au système

const copy = (table) => Object.fromEntries(Object.entries(table).map(([k, v]) => [k, [...v]]));
export const bindings = { keys: copy(START.keys), pad: copy(START.pad) };

const stored = storage.read(KEY) ?? {};
for (const device of ['keys', 'pad']) for (const [action, codes] of Object.entries(stored[device] ?? {})) {
  if (START[device][action] && Array.isArray(codes) && codes.length && codes.every((c) => typeof c === 'string')) bindings[device][action] = codes.slice(0, 3);
}

// Une commande arrivée depuis (la parade, au clic droit) ne vole pas une touche que le joueur avait choisie pour autre chose.
const SPARE = { keys: ['KeyB', 'KeyY', 'KeyH', 'KeyU', 'KeyN'], pad: ['B11', 'B10', 'B8'] };
for (const device of ['keys', 'pad']) {
  const table = bindings[device], moved = (a) => table[a].join() !== START[device][a].join(), taken = new Set(ACTIONS.filter(moved).flatMap((a) => table[a]));
  for (const action of ACTIONS) if (!moved(action) && table[action].some((c) => taken.has(c))) {
    const left = table[action].filter((c) => !taken.has(c));
    table[action] = left.length ? left : [SPARE[device].find((c) => !Object.values(table).flat().includes(c))].filter(Boolean);
  }
}

/** Touche ou bouton → action. */
export const actionOf = new Map();
function index() {
  actionOf.clear();
  for (const table of Object.values(bindings)) for (const [action, codes] of Object.entries(table)) for (const code of codes) actionOf.set(code, action);
}
index();

function keep() {
  index();
  const changed = (device) => Object.fromEntries(Object.entries(bindings[device]).filter(([a, codes]) => codes.join() !== START[device][a].join()));
  storage.write(KEY, { keys: changed('keys'), pad: changed('pad') });
}

export const customised = () => ['keys', 'pad'].some((d) => Object.keys(START[d]).some((a) => bindings[d][a].join() !== START[d][a].join()));
export function restore() { for (const d of ['keys', 'pad']) bindings[d] = copy(START[d]); keep(); }

/**
 * Donne `code` à `action`, dans la case `slot`. Si la touche servait ailleurs, les deux
 * s'échangent. Renvoie { ok, swapped } ou { ok: false, why }.
 */
export function bind(device, action, slot, code) {
  if (FORBIDDEN.test(code)) return { ok: false, why: 'reserved' };
  const table = bindings[device], mine = table[action], before = mine[slot], other = Object.keys(table).find((a) => table[a].includes(code));
  if (before === code) return { ok: true };
  if (before === 'Escape') return { ok: false, why: 'reserved' };        // Échap ouvre toujours la pause
  if (other === action) { mine[mine.indexOf(code)] = before ?? code; if (before) mine[slot] = code; }
  else {
    if (other) {
      const theirs = table[other];
      if (before) theirs[theirs.indexOf(code)] = before;
      else if (theirs.length > 1) theirs.splice(theirs.indexOf(code), 1);
      else return { ok: false, why: 'only', other };
    }
    mine[Math.min(slot, mine.length)] = code;
  }
  keep();
  return { ok: true, swapped: other !== action ? other : undefined };
}
