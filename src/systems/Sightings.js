// Ce que le bestiaire retient : qui l'on a croisé, et combien sont tombés.
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { BEASTS, TITANS } from '../data/bestiary.js';

export function spotted(kind, felled = 0) {
  if (!BEASTS[kind] && !TITANS[kind]) return;
  const { beasts, flags } = save.data;
  if (kind in beasts) { beasts[kind] += felled; return; }
  beasts[kind] = felled;
  if (flags.bestiaire) return;
  flags.bestiaire = true;
  bus.emit('message', { text: 'Le carnet a une page de plus : le bestiaire.', seconds: 4 });
}
