import { NIGHTS } from '../data/nights.js';
import { BOSSES } from '../data/bosses.js';
import { h, badge, clock } from './dom.js';

/** Le bilan d'une nuit : qui est tombé, en combien de temps, et si c'est un record. */
export class NightResult {
  constructor(root) { this.box = root.querySelector('.box > div'); this.title = root.querySelector('h2'); }

  show({ kind, list, splits, time, hits, won, best, before, purse }) {
    this.title.textContent = won ? NIGHTS[kind].name : 'Réveil en sursaut';
    const news = won && best ? (before ? (before.count === list.length ? `Nouveau record. L’ancien : ${clock(before.time)}.` : 'Nouveau record, et une nuit plus longue.') : 'Premier record.') : before ? `Ton record : ${before.count} gardiens en ${clock(before.time)}.` : '';
    this.box.replaceChildren(
      h('p', { class: 'total' }, h('b', {}, clock(time)), h('small', {}, `${splits.length} sur ${list.length}, ${hits ? `${hits} ${hits > 1 ? 'coups reçus' : 'coup reçu'}` : 'sans être touché'}`)),
      h('ol', { class: 'fights' }, ...list.map(({ id }, i) => h('li', { class: splits[i] ? 'won' : i === splits.length ? 'lost' : null }, h('span', {}, BOSSES[id].name), h('small', {}, splits[i] ? clock(splits[i].time) : i === splits.length ? 'Il t’a eu' : '')))),
      ...(news ? [h('p', { class: best ? 'record' : 'note' }, news)] : []),
      ...(purse ? [h('p', { class: 'record' }, badge('grelot'), ` ${purse} grelots`)] : []),
    );
  }
}
