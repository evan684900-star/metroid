import { Folio, section } from './Folio.js';
import { Portrait } from './Portrait.js';
import { save } from '../../core/save.js';
import { BEASTS, BEAST_ORDER, FAMILIES, TITANS, haunts, seen } from '../../data/bestiary.js';
import { BOSSES } from '../../data/bosses.js';
import { CHAMPIONS, CHAMPION_IDS, fallen } from '../../data/champions.js';
import { isLate, known, listed } from '../../data/acts.js';
import { FOES } from '../../data/foes.js';
import { ROOMS } from '../../data/rooms/index.js';
import { h } from '../dom.js';

/** Les régions où elle vit, moins celles dont on ne sait encore rien. */
const homes = (id) => known(haunts(id).map((room) => ({ title: room.title, late: isLate(room) })));
const times = (n) => (n > 1 ? `${n} vaincus` : `${n} vaincu`);

/** Le bestiaire : tous ceux qu'Eon a croisés, ce qu'il en a compris, et combien il en a vaincu. */
export class BestiaryPage extends Folio {
  portrait = new Portrait();

  refresh() {
    this.entries.clear();
    const { data } = save, { beasts, champions, titans } = seen(data);
    const line = (entry, name, done, small) => this.choice(entry, [h('span', {}, name), small ? h('small', {}, small) : null].filter(Boolean), done ? { class: 'done' } : {});
    const families = Object.entries(FAMILIES).flatMap(([id, title]) => {
      const all = BEAST_ORDER.filter((k) => BEASTS[k].family === id && homes(k).length), mine = all.filter((k) => beasts.includes(k));
      return all.length ? [section(title, [mine.length, all.length]), ...mine.map((k) => line({ beast: k }, FOES[k].name, false, data.beasts[k] ? String(data.beasts[k]) : ''))] : [];
    });
    this.fill([
      ...families,
      champions.length ? section('Les champions', [champions.length, Math.max(champions.length, listed(CHAMPION_IDS, CHAMPIONS).length)]) : null,
      ...champions.map((id) => line({ champion: id }, CHAMPIONS[id].name, data.flags[fallen(id)])),
      titans.length ? section('Les gardiens') : null,
      ...titans.map((id) => line({ titan: id }, BOSSES[id].name, data.bosses.includes(id))),
    ], null, 'Tu n’as encore croisé personne. Ils arrivent.');
  }

  leave() { this.portrait.stop(); }

  show({ beast, champion, titan }) {
    if (beast) return this.#beast(beast);
    return champion ? this.#champion(champion) : this.#titan(titan);
  }

  #sheet(name, kind, dye, ...rest) { return [h('strong', {}, name), this.portrait.draw(kind, dye), ...rest]; }

  #beast(id) {
    const { text, weak } = BEASTS[id], n = save.data.beasts[id];
    return this.#sheet(FOES[id].name, id, null, h('p', {}, text),
      n ? h('p', { class: 'weak' }, weak) : h('p', { class: 'note' }, 'Bats-en un pour comprendre comment il s’y prend.'),
      h('p', { class: 'note' }, `${n ? `${times(n)}. ` : ''}Vu ici : ${homes(id).map((r) => r.title).join(', ')}.`));
  }

  #champion(id) {
    const { name, epithet, post, dye, trail, farewell, room } = CHAMPIONS[id];
    return this.#sheet(name, post[0], dye, h('p', { class: 'gesture' }, epithet), h('p', {}, trail), h('p', { class: 'weak' }, BEASTS[post[0]].weak),
      save.data.flags[fallen(id)] ? h('p', {}, farewell) : null, h('p', { class: 'note' }, `${save.data.flags[fallen(id)] ? 'Vaincu. ' : ''}${ROOMS[room].title}.`));
  }

  #titan(id) {
    const { name, epithet, farewell } = BOSSES[id], beaten = save.data.bosses.includes(id), { text, weak } = TITANS[id];
    return this.#sheet(name, id, null, h('p', { class: 'gesture' }, epithet), h('p', {}, text), h('p', { class: 'weak' }, weak),
      beaten && farewell ? h('p', {}, farewell) : null, h('p', { class: 'note' }, beaten ? 'Vaincu.' : 'Toujours debout.'));
  }
}
