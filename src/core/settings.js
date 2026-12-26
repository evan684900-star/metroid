import { storage } from './storage.js';
import { bus } from './bus.js';
import { DIFFICULTY } from '../data/difficulty.js';

const KEY = 'settings';
/** Réglages à curseur : [plus petit, plus grand, au départ]. */
export const RANGES = { volume: [0, 100, 100], music: [0, 100, 70], sfx: [0, 100, 80], bright: [70, 140, 100] };
/** Réglages à choix : le premier est celui de départ. */
export const CHOICES = {
  difficulty: ['aventure', 'balade', 'abime'],
  hints: ['on', 'off'],
  sprint: ['maj', 'toujours'],                  // au clavier : courir en gardant Maj, ou tout le temps
  chrono: ['off', 'on'],
  text: ['normal', 'grand', 'petit'],
  image: ['auto', 'fine', 'moyenne', 'legere'],
  effects: ['full', 'reduced'],
  particles: ['toutes', 'moins', 'aucune'],
  shake: ['normales', 'douces', 'aucune'],
  flashes: ['on', 'off'],
  light: ['vive', 'simple'],                    // version PC
  halo: ['pleins', 'legers', 'aucun'],          // version PC
  updates: ['auto', 'main'],                    // version PC
  fps: ['off', 'on'],
  pads: ['normaux', 'grands', 'petits'],
  buzz: ['on', 'off'],
  buttons: ['auto', 'xbox', 'sony', 'nintendo'],
  stick: ['normale', 'petite', 'grande'],
};

const stored = storage.read(KEY) ?? {};
const values = {};
for (const [key, [min, max, start]] of Object.entries(RANGES)) values[key] = Number.isFinite(stored[key]) ? Math.min(max, Math.max(min, stored[key])) : start;
for (const [key, list] of Object.entries(CHOICES)) values[key] = list.includes(stored[key]) ? stored[key] : list[0];

export const settings = {
  get: (key) => values[key],
  is: (key, value) => values[key] === value,
  get difficulty() { return DIFFICULTY[values.difficulty]; },
  set(key, value) {
    if (values[key] === value) return;
    values[key] = value;
    storage.write(KEY, values);
    bus.emit('settings', { key, value });
  },
};
