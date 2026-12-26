import { save } from '../core/save.js';
import { records } from '../core/records.js';
import { bus } from '../core/bus.js';
import { FEATS, FEAT_IDS, reachedBy } from '../data/feats.js';
import { Progress } from './Progress.js';

const EVERY = 1.2;           // secondes entre deux vérifications
const won = (id) => !!records.data.feats[id];

/** Guette les exploits pendant qu'on joue. Ce qui se compte se compte ici ; le reste se lit dans la partie. */
export const Feats = {
  won,
  /** Ce que lit un exploit : la partie, les comptes, et l'évènement s'il y en a un. */
  world: (told = null) => ({ data: save.data, tally: records.data.tally, told }),

  start() {
    const count = (what) => () => { records.add(what); this.stale = true; };
    bus.on('perfect', count('esquives'));
    bus.on('sent-back', ({ perfect }) => { if (perfect) count('renvois')(); });
    bus.on('parried', ({ chain }) => { count('parades')(); if (chain >= 5) this.review('parried', { chain }); });
    bus.on('smashed', count('casses'));
    bus.on('fallen', (on) => { if (on) count('chutes')(); });
    for (const event of ['guardian', 'night']) bus.on(event, (told) => this.review(event, told));
    this.wait = 0;
  },

  /** Une fois par seconde environ, pendant le jeu. */
  update(dt) {
    if ((this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.review();
  },

  review(event = null, told = null) {
    const world = this.world(told), fresh = FEAT_IDS.filter((id) => !won(id) && (FEATS[id].on ?? null) === event && reachedBy(id, world));
    for (const id of fresh) records.data.feats[id] = Date.now();
    if (fresh.length || this.stale || event) { this.stale = false; records.write(); }
    if (fresh.length) bus.emit('feats', fresh);
    this.reward();
  },

  /** Les pièces gagnées suivent le joueur dans toutes ses parties. */
  reward() {
    let some = false;
    for (const id of FEAT_IDS) { const { gift } = FEATS[id]; if (gift && won(id) && !Progress.owns(...gift)) { Progress.grant(...gift); some = true; } }
    if (some) save.commit();
  },
};
