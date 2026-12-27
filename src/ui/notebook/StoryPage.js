import { Folio, section } from './Folio.js';
import { ACTS, pages, faces, questions } from '../../data/chronicle.js';
import { h } from '../dom.js';

/** L'histoire, telle que le Scribe la recopie au propre : ce que l'on sait, qui est qui, ce qu'on se demande encore. */
export class StoryPage extends Folio {
  refresh() {
    this.entries.clear();
    const read = pages(), last = read.at(-1).act, asked = questions(), open = asked.filter((q) => !q.answer), known = asked.filter((q) => q.answer);
    const chapters = Object.entries(ACTS).filter(([n]) => n <= last).map(([n, title]) => this.choice({ title, parts: read.filter((c) => c.act === Number(n)) }, [h('span', {}, title)]));
    const doubts = this.choice({ title: 'Ce qu’on se demande', open, known }, [h('span', {}, open.length ? 'Les questions ouvertes' : 'Plus rien à demander'), open.length ? h('small', {}, String(open.length)) : null].filter(Boolean));
    this.fill([
      section('Ce que tu sais'), ...chapters,
      section('Ce que tu ignores'), doubts,
      section('Qui est qui'), ...faces().map((f) => this.choice(f, [h('span', {}, f.name)])),
    ], chapters.at(-1));
  }

  show({ title, name, text, parts, open, known }) {
    if (name) return [h('strong', {}, name), h('p', {}, text)];
    if (parts) return [h('strong', {}, title), ...parts.flatMap((c) => [h('h4', {}, c.title), ...c.text.map((t) => h('p', {}, t))])];
    return [h('strong', {}, title), ...open.map((q) => h('p', { class: 'ask' }, q.ask)), ...(known.length ? [h('h4', {}, 'On sait, maintenant'), ...known.flatMap((q) => [h('p', { class: 'ask known' }, q.ask), h('p', {}, q.answer)])] : [])];
  }
}
