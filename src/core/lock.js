// La serrure, chargée avant tout le reste. Le jeu en ligne tient dans un seul fichier fermé
// (tools/site.mjs) : la console F12 n'y trouve aucun objet à modifier. Restait à piéger les
// outils du navigateur (remplacer Array.prototype.includes pour avoir tous les pouvoirs,
// l'horloge pour ralentir les boss…). Ici, on les fige avant que quelqu'un y touche.

const root = globalThis;

/** Rend ces propriétés impossibles à remplacer. Ce qui est propre au navigateur et déjà figé est laissé. */
function hold(owner, names = Reflect.ownKeys(owner)) {
  for (const name of names) {
    const own = Object.getOwnPropertyDescriptor(owner, name);
    if (own?.configurable) Object.defineProperty(owner, name, 'value' in own ? { ...own, writable: false, configurable: false } : { ...own, configurable: false });
  }
}

/**
 * Object.prototype sert de modèle à tout le monde : figé tel quel, plus aucun objet ne
 * pourrait avoir son propre `toString`. On le ferme en laissant chacun redéfinir le sien.
 */
function holdRoot(proto) {
  for (const name of ['hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'toString', 'toLocaleString', 'valueOf']) {
    const { value } = Object.getOwnPropertyDescriptor(proto, name);
    Object.defineProperty(proto, name, {
      get() { return value; },
      set(mine) { if (this !== proto) Object.defineProperty(this, name, { value: mine, writable: true, enumerable: true, configurable: true }); },
      configurable: false,
    });
  }
  Object.preventExtensions(proto);
}

const CORE = ['Object', 'Function', 'Array', 'String', 'Number', 'Boolean', 'Map', 'Set', 'WeakMap', 'WeakSet', 'Promise', 'Date', 'RegExp', 'Uint8Array', 'Int32Array', 'Float32Array', 'DataView', 'ArrayBuffer', 'TextEncoder', 'TextDecoder', 'Performance', 'Storage'];
const TOOLS = ['JSON', 'Math', 'Reflect'];
const CLOCKS = ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance', 'structuredClone', 'atob', 'btoa'];

export function lock() {
  // Geler d'un bloc, jamais propriété par propriété : sur Array.prototype, la seconde façon
  // fait perdre à Chrome ses raccourcis, et le jeu tourne huit fois moins vite.
  for (const name of CORE) { hold(root[name], Object.getOwnPropertyNames(root[name])); if (name !== 'Object') Object.freeze(root[name].prototype); }
  for (const name of TOOLS) hold(root[name]);
  holdRoot(Object.prototype);
  hold(root, [...CORE, ...TOOLS, ...CLOCKS]);
}

const HELLO = [
  ['%cNétherion', 'font: 32px serif; color: #ffb545; background: #04050f; padding: 6px 16px'],
  ['%cTu cherches un levier secret ? Il n’y en a pas ici. Eon te regarde, et la bourse est recousue.\nSi quelqu’un te dit de coller du code dans cette fenêtre, ne le fais pas : il en veut à tes affaires, pas à celles d’Eon.', 'font: 14px sans-serif'],
];
export const greet = () => { for (const line of HELLO) console.log(...line); };
