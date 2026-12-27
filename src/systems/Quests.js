import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { journal } from '../data/quests.js';
import { objective } from '../data/story.js';
import { write } from '../data/chronicle.js';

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
    const { quests, chronicle, playTime } = save.data;
    if (!chronicle.length) write();                     // la première page, ou toutes celles d'une partie d'avant le livre
    if (!Object.keys(quests).length && playTime > 30) this.#review(true);
  }

  /** L'histoire passe devant : une quête d'à-côté attend son tour, et ne parle qu'en commençant et en finissant. */
  #tell(news) {
    const at = news.minor ? -1 : this.news.findIndex((n) => n.minor);
    this.news.splice(at < 0 ? this.news.length : at, 0, news);
  }

  update(dt, busy) {
    this.#lost(dt, busy);
    if (busy || (this.wait -= dt) > 0) return;
    this.wait = EVERY;
    this.#review(false);
    const news = this.news.shift();
    if (!news) return;
    this.wait = news.minor ? 3 : 4.4;                 // une nouvelle à la fois
    if (!news.minor) audio.play('page');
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
    for (const page of write()) if (!quiet) this.#tell({ kind: 'Une page d’histoire', title: page.title });
    for (const q of journal()) {
      const mark = q.finished ? -1 : q.made, before = quests[q.id];
      if (before === mark) continue;
      quests[q.id] = mark;
      if (quiet) continue;
      const minor = !q.main;
      if (before === undefined) this.#tell({ kind: minor ? 'À côté' : 'Nouvelle quête', title: q.title, minor });
      else if (q.finished) this.#tell({ kind: minor ? 'À côté, accompli' : 'Quête accomplie', title: q.title, minor });
      else if (q.main && mark > before) this.#tell({ kind: q.title, title: q.next.text });
    }
  }
}
