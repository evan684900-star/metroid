import { Folio, section } from './Folio.js';
import { journal } from '../../data/quests.js';
import { route } from '../../data/route.js';
import { h } from '../dom.js';

const count = ([a, b]) => `${a} sur ${b}`;

/** Le journal de quêtes : ce qui presse, ce qui traîne, ce qui est fini. */
export class QuestPage extends Folio {
  refresh() {
    this.entries.clear();
    const all = journal(), line = (q) => this.choice(q, [h('span', {}, q.title), q.count ? h('small', {}, count(q.count)) : null], { class: q.finished ? 'done' : null });
    const main = all.filter((q) => q.main), open = all.filter((q) => !q.main && !q.finished), over = all.filter((q) => !q.main && q.finished);
    this.fill([
      section('Ce qui t’appelle'), ...main.map(line),
      open.length ? section('À côté, quand tu veux') : null, ...open.map(line),
      over.length ? section('Accompli') : null, ...over.map(line),
    ]);
  }

  show(q) {
    // Dans la quête principale, l'étape du moment vient en premier ; le chemin parcouru dessous.
    const path = q.main && !q.finished ? route() : null;
    const steps = q.main ? [...q.steps].reverse() : q.steps;
    return [
      h('strong', {}, q.title), h('p', { class: 'hook' }, q.hook),
      h('ul', { class: 'steps' }, ...steps.map((s) => h('li', { class: s.done ? 'done' : s === q.next ? 'now' : null }, s.text, s.count ? h('small', {}, count(s.count)) : null, s === q.next && path?.step.text === s.text ? h('p', { class: 'way' }, path.way) : null))),
    ];
  }
}
