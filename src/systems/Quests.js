import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { journal } from '../data/quests.js';
import { objective } from '../data/story.js';

const EVERY = 0.7;            // secondes entre deux relectures du journal
const LEAD = 3.5;             // on laisse d'abord s'afficher le nom de la région
const LOST = 300;             // secondes de jeu sur la même étape avant de proposer de l'aide
const since = { step: null, time: 0 };      // survit aux changements de salle

/** Relit le journal de temps en temps et annonce ce qui a changé. L'avancement est gardé dans la sauvegarde. */
export class Quests {
  constructor() {
    this.wait = LEAD;
    this.news = [];
    // Partie commencée avant le journal : tout ce qui est déjà fait se range sans bruit.
    if (!Object.keys(save.data.quests).length && save.data.playTime > 30) this.#review(true);
  }

  update(dt, busy) {
    this.#lost(dt, busy);
    if (busy || (this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.#review(false);
    const news = this.news.shift();
    if (!news) return;
    this.wait = 4.4;                                  // une nouvelle à la fois
    audio.play('page');
    bus.emit('quest', news);
  }

  /** Longtemps sans avancer ? On rappelle, une seule fois par étape, que la carte sait où aller. */
  #lost(dt, busy) {
    const step = objective();
    if (since.step !== step) Object.assign(since, { step, time: 0 });
    if (step.last || since.told === step || (since.time += dt) < LOST || busy) return;
    since.told = step;
    bus.emit('message', { text: ['Perdu ? Sur la carte ', { key: 'map' }, ', un fanion montre la prochaine étape.'], seconds: 6 });
  }

  #review(quiet) {
    const { quests } = save.data;
    for (const q of journal()) {
      const mark = q.finished ? -1 : q.made, before = quests[q.id];
      if (before === mark) continue;
      quests[q.id] = mark;
      if (quiet) continue;
      if (before === undefined) this.news.push({ kind: 'Nouvelle quête', title: q.title });
      else if (q.finished) this.news.push({ kind: 'Quête accomplie', title: q.title });
      else if (q.loud && mark > before) this.news.push(q.main ? { kind: q.title, title: q.next.text } : { kind: q.title, title: `${q.count[0]} sur ${q.count[1]}` });
    }
  }
}
