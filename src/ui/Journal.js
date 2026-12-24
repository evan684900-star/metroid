import { save } from '../core/save.js';
import { ROOMS } from '../data/rooms/index.js';
import { MEMORIES, OBJECTS, SHARDS, SHARD_ORDER, TRAILS, TRAIL_NAMES, objective, beaten, can } from '../data/story.js';
import { DOCKS } from '../data/dialogues.js';
import { h, icon } from './dom.js';

const RELICS = Object.values(ROOMS).flatMap((r) => (r.relics ?? []).map((x) => ({ ...x, room: r })));
const VERSES = Object.values(ROOMS).flatMap((r) => (r.inscriptions ?? []).map((x) => ({ ...x, room: r })));

/** Le journal : ce qu'Eon cherche, ceux qu'il a rencontrés, et tout ce qu'il a ramassé d'histoire. */
export class Journal {
  constructor(root) {
    this.goal = root.querySelector('.goal');
    this.list = root.querySelector('.entries');
    this.page = root.querySelector('.page');
    this.list.addEventListener('focusin', (e) => this.#read(this.texts.get(e.target)));
  }

  refresh() {
    const { data } = save, step = objective(), count = step.count?.();
    this.goal.textContent = step.text + (count ? ` (${count[0]} sur ${count[1]})` : '');
    this.texts = new Map();
    const memories = RELICS.filter((r) => r.type === 'souvenir'), objects = RELICS.filter((r) => r.object);
    const found = (r) => data.items.includes(r.id);
    this.list.replaceChildren(...[
      this.#section('Les quatre éclats', can('dash') || SHARD_ORDER.some(beaten) ? SHARD_ORDER.map((id) => (beaten(id)
        ? { title: SHARDS[id].name, picture: `cadran-${id}`, lines: [SHARDS[id].text] }
        : { title: TRAIL_NAMES[id], lines: [TRAILS[id]], open: true })) : [], 'Rien, pour l’instant. On dirait que ton auréole a une encoche.'),
      this.#section(`Souvenirs, ${memories.filter(found).length} sur ${memories.length}`, memories.filter(found).map((r) => ({ title: MEMORIES[r.id].title, lines: MEMORIES[r.id].lines, where: r.room.title })), 'Certaines lueurs, par terre, se souviennent encore.'),
      this.#section(`Objets, ${objects.filter(found).length} sur ${objects.length}`, objects.filter(found).map((r) => ({ title: OBJECTS[r.object].name, picture: `objet-${r.object}`, lines: [OBJECTS[r.object].text], where: r.room.title })), 'Le Scribe donnerait cher pour un objet qui a une histoire.'),
      this.#section(`Inscriptions, ${VERSES.filter((v) => data.inscriptions.includes(v.id)).length} sur ${VERSES.length}`, VERSES.filter((v) => data.inscriptions.includes(v.id)).map((v) => ({ title: `« ${v.text.split(/[.:?!,]/)[0]}… »`, lines: [v.text], where: v.room.title })), 'Les murs parlent à ceux qui s’arrêtent devant.'),
      ...(data.docks.length ? [this.#section('Quais de la barque', data.docks.map((d) => ({ title: DOCKS[d].name, lines: ['La barque sait revenir ici. Vous paierez au retour.'] })))] : []),
    ].flat());
    this.#read(null);
  }

  #section(title, entries, empty) {
    return [h('h3', {}, title), entries.length
      ? h('div', {}, ...entries.map((entry) => { const b = h('button', { type: 'button', class: entry.open ? 'open' : null, onclick: () => this.#read(entry) }, entry.title); this.texts.set(b, entry); return b; }))
      : h('p', { class: 'note' }, empty)];
  }

  #read(entry) {
    if (!entry) { this.page.replaceChildren(h('p', { class: 'note' }, 'Choisis une ligne pour la relire.')); return; }
    this.page.replaceChildren(...[entry.picture ? icon(entry.picture) : null, h('strong', {}, entry.title), ...entry.lines.map((l) => h('p', {}, l)), entry.where ? h('small', {}, entry.where) : null].filter(Boolean));
  }
}
