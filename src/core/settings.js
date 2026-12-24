import { storage } from './storage.js';
import { bus } from './bus.js';

const KEY = 'settings';
const DEFAULTS = { music: 70, sfx: 80, effects: 'full' };

const stored = storage.read(KEY) ?? {};
const values = { ...DEFAULTS };
for (const key of ['music', 'sfx']) {
  if (Number.isFinite(stored[key])) values[key] = Math.min(100, Math.max(0, stored[key]));
}
if (stored.effects === 'reduced') values.effects = 'reduced';

export const settings = {
  get: (key) => values[key],
  set(key, value) {
    if (values[key] === value) return;
    values[key] = value;
    storage.write(KEY, values);
    bus.emit('settings', { key, value });
  },
};
