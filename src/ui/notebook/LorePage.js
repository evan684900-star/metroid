import { Folio, section } from './Folio.js';
import { save } from '../../core/save.js';
import { MEMORIES, OBJECTS, has } from '../../data/story.js';
import { RELICS, VERSES } from '../../data/quests.js';
import { PEOPLE, heard } from '../../data/dialogues.js';
import { ROOMS } from '../../data/rooms/index.js';
import { known } from '../../data/acts.js';
import { h } from '../dom.js';

/** La mémoire : souvenirs ramassés, voix entendues, murs lus. */
export class LorePage extends Folio {
  refresh() {
    this.entries.clear();
    const memories = known(RELICS).filter((r) => r.type === 'souvenir'), verses = known(VERSES), read = verses.filter((v) => save.data.inscriptions.includes(v.id)), voices = heard();
    const line = (entry) => this.choice(entry, [h('span', {}, entry.title)]);
    const none = (text) => h('p', { class: 'note' }, text);
    const mine = memories.filter((r) => has(r.id)).map((r) => line({ title: MEMORIES[r.id].title, lines: MEMORIES[r.id].lines, where: r.room.title }));
    this.fill([
      section('Souvenirs', [mine.length, memories.length]), ...(mine.length ? mine : [none('Certaines lueurs, par terre, se souviennent encore.')]),
      voices.length ? section('Voix') : null,
      ...voices.map((v) => line({ title: `${PEOPLE[v.who].name}, ${v.object ? OBJECTS[v.object].name.toLowerCase() : v.letter ? 'une lettre en retard' : ROOMS[v.place].title}`, lines: v.lines, reply: v.reply, spoken: true })),
      section('Inscriptions', [read.length, verses.length]), ...(read.length ? read.map((v) => line({ title: `« ${v.text.split(/[.:?!,]/)[0]}… »`, lines: [v.text], where: v.room.title })) : [none('Les murs parlent à ceux qui s’arrêtent devant.')]),
    ], null, 'Tu ne te souviens de rien. C’est reposant, ça ne durera pas.');
  }

  show({ title, lines, where, spoken, reply }) {
    return [h('strong', {}, title), ...lines.map((l) => h('p', {}, spoken ? `« ${l} »` : l)), ...(reply ? [h('p', { class: 'gesture' }, reply[0]), ...reply.slice(1).map((l) => h('p', {}, `« ${l} »`))] : []), where ? h('small', {}, where) : null];
  }
}
