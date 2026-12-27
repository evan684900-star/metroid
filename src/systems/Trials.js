import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { BENDS, BOUNTY, again, burden } from '../data/trials.js';
import { deeper } from '../data/pit/depth.js';

const FIST = 26;                 // ce que vaut un poing, quand il n'y a que lui
const HARDER = 0.09;             // et ce que chaque gardien vaincu lui apprend

/** Les règles de la partie en cours (data/trials.js), pour tout ce qui doit en tenir compte. */
export const Trials = {
  get now() { return save.data.trials; },
  has: (curse) => save.data.trials.curses.includes(curse),
  get fists() { return save.data.trials.fists; },
  get once() { return save.data.trials.once; },
  get cycle() { return save.data.trials.cycle; },

  /** Les gardiens montrent-ils ce qu'ils ont appris ? */
  get schooled() { return save.data.trials.cycle > 0 || (save.data.pit?.depth ?? 0) > 10; },

  /** Ce que vaut un coup de poing. */
  get might() { return FIST * (1 + HARDER * (save.data.bosses.length + save.data.trials.kept)); },
  /** Ce qu'il y a en plus dans les bourses, et ce que coûtent les choses. */
  get bounty() { return 1 + BOUNTY * burden(save.data.trials) + 0.25 * Math.min(4, save.data.trials.cycle); },
  priced: (price) => (Trials.has('avare') ? Math.round(price * 1.5) : price),
  /** À quelle allure vivent les ennemis ordinaires. */
  get haste() { return Trials.has('hate') ? 1.3 : 1; },

  /** Plie la difficulté choisie aux règles de cette partie. À refaire à chaque salle. */
  settle() {
    const { trials, pit } = save.data, all = {};
    for (const bend of [...trials.curses.map((id) => BENDS[id]), again(trials.cycle), pit && deeper(pit.depth)]) {
      for (const [k, v] of Object.entries(bend ?? {})) all[k] = k === 'pack' ? (all[k] ?? 0) + v : (all[k] ?? 1) * v;
    }
    settings.bend(Object.keys(all).length ? all : null);
  },
};
