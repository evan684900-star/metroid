// Ce qui dépasse une seule partie : les exploits, les meilleurs temps, ce qu'on a compté en
// route. Rangé à part, sous le même sceau que les sauvegardes. Effacer une partie ne l'efface pas.
import { storage } from './storage.js';
import { seal, unseal } from './seal.js';

const KEY = 'exploits';
const blank = () => ({ feats: {}, fights: {}, marks: {}, nights: {}, tally: {}, graves: {}, pit: {} });

const read = () => {
  const kept = storage.read(KEY), found = typeof kept === 'string' ? unseal(kept) : null, clean = blank();
  if (found) for (const k of Object.keys(clean)) if (found[k] && typeof found[k] === 'object' && !Array.isArray(found[k])) clean[k] = found[k];
  return clean;
};

export const records = {
  data: read(),
  write() { return storage.write(KEY, seal(this.data)); },
  /** Compte une chose de plus ; s'écrit avec le reste. */
  add(what, n = 1) { const { tally } = this.data; return (tally[what] = (tally[what] ?? 0) + n); },
  count(what) { return this.data.tally[what] ?? 0; },
  /** Garde le plus petit temps : `{ best, before }`, où `before` est l'ancien record, s'il y en avait un. */
  time(shelf, id, seconds) {
    const list = this.data[shelf], before = list[id];
    const best = !Number.isFinite(before) || seconds < before;
    if (best) list[id] = Math.round(seconds * 100) / 100;
    return { best, before };
  },
};
