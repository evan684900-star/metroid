import { storage } from './storage.js';
import { bus } from './bus.js';
import { DIFFICULTY } from '../data/difficulty.js';

const KEY = 'settings';
const DEFAULTS = { music: 70, sfx: 80, effects: 'full', difficulty: 'aventure', pads: 'normaux', buzz: 'on' };
const CHOICES = { effects: ['full', 'reduced'], pads: ['petits', 'normaux', 'grands'], buzz: ['on', 'off'] };

const stored = storage.read(KEY) ?? {};
const values = { ...DEFAULTS };
for (const key of ['music', 'sfx']) {
  if (Number.isFinite(stored[key])) values[key] = Math.min(100, Math.max(0, stored[key]));
}
for (const [key, list] of Object.entries(CHOICES)) if (list.includes(stored[key])) values[key] = stored[key];
if (stored.difficulty in DIFFICULTY) values.difficulty = stored.difficulty;

export const settings = {
  get: (key) => values[key],
  get difficulty() { return DIFFICULTY[values.difficulty]; },
  /** Passe au choix suivant d'un réglage à choix. */
  next(key) { const list = CHOICES[key]; this.set(key, list[(list.indexOf(values[key]) + 1) % list.length]); },
  set(key, value) {
    if (values[key] === value) return;
    values[key] = value;
    storage.write(KEY, values);
    bus.emit('settings', { key, value });
  },
};
