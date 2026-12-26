import { Folio, section } from './Folio.js';
import { save } from '../../core/save.js';
import { records } from '../../core/records.js';
import { FEATS, FEAT_IDS, CHAPTERS, progress } from '../../data/feats.js';
import { NIGHTS, NIGHT_IDS, roster } from '../../data/nights.js';
import { BOSSES, BOSS_ORDER } from '../../data/bosses.js';
import { WARDROBE } from '../../data/wardrobe.js';
import { Feats } from '../../systems/Feats.js';
import { Nights } from '../../systems/Nights.js';
import { h, badge, clock } from '../dom.js';

const plain = (time) => (Number.isFinite(time) ? clock(time) : null);

/** Les exploits, les records, et la porte des longues nuits. Ce qui est ici appartient au joueur, pas à une partie. */
export class FeatsPage extends Folio {
  /** `night` : lance une nuit ; `where` : dit si Eon peut s'endormir. */
  constructor(root, night) { super(root); this.night = night; }

  refresh() {
    this.entries.clear();
    const world = Feats.world(), mine = FEAT_IDS.filter(Feats.won), { fights, marks } = records.data;
    const nights = NIGHT_IDS.map((id) => this.choice({ night: id }, [badge(NIGHTS[id].sign), h('span', {}, NIGHTS[id].name), h('small', {}, plain(records.data.nights[id]?.time) ?? '')], { 'data-night': id, class: Nights.locked(id) ? 'done' : null }));
    const feat = (id) => {
      const won = Feats.won(id), count = won ? null : progress(id, world);
      return this.choice({ feat: id }, [badge(FEATS[id].sign), h('span', {}, FEATS[id].name), count && count[0] ? h('small', {}, `${count[0]} sur ${count[1]}`) : null], { 'data-feat': id, class: won ? 'won' : 'done' });
    };
    const known = BOSS_ORDER.filter((id) => fights[id] || marks[id]);
    this.fill([
      section('D’une traite'), ...nights,
      ...Object.entries(CHAPTERS).flatMap(([key, name], i) => [section(name, i ? null : [mine.length, FEAT_IDS.length]), ...FEAT_IDS.filter((id) => FEATS[id].chapter === key).map(feat)]),
      known.length ? section('Meilleurs temps') : null,
      ...known.map((id) => this.choice({ boss: id }, [h('span', {}, BOSSES[id].name), h('small', {}, plain(fights[id]) ?? '')])),
    ]);
  }

  show({ feat, night, boss }) { return feat ? this.#feat(feat) : night ? this.#night(night) : this.#boss(boss); }

  #feat(id) {
    const { name, text, secret, gift, sign } = FEATS[id], won = records.data.feats[id], count = won ? null : progress(id, Feats.world()), item = gift && WARDROBE[gift[0]].items[gift[1]];
    return [
      h('div', { class: `medal ${won ? 'won' : ''}` }, badge(sign)), h('strong', {}, name), h('p', {}, won || !secret ? text : 'On ne te le dira pas. Continue, tu brûles peut-être.'),
      count ? h('p', { class: 'gauge', style: `--now: ${count[0] / count[1]}` }, h('i'), h('small', {}, `${count[0]} sur ${count[1]}`)) : null,
      item ? h('p', { class: 'gesture' }, won ? `${WARDROBE[gift[0]].one} dans ta garde-robe : ${item.name}.` : `À la clé : ${item.name}, pour ta garde-robe.`) : null,
      won ? h('small', {}, `Accompli le ${new Intl.DateTimeFormat('fr', { dateStyle: 'long' }).format(won)}`) : null,
    ];
  }

  #night(id) {
    const { name, text } = NIGHTS[id], shut = Nights.locked(id), best = records.data.nights[id], n = roster(save.data).length;
    return [
      h('strong', {}, name), h('p', {}, text),
      best ? h('p', { class: 'tally' }, `Ton record : ${best.count} gardiens en ${clock(best.time)}, ${best.hits ? `${best.hits} ${best.hits > 1 ? 'coups reçus' : 'coup reçu'}` : 'sans être touché'}.`) : null,
      shut ? h('small', {}, shut) : h('div', { class: 'deal' }, h('button', { type: 'button', class: 'act', 'data-begin': id, onclick: () => this.night(id) }, 'S’endormir'), h('small', {}, `${n} gardiens t’attendent. Ta partie, elle, ne bougera pas.`)),
    ];
  }

  #boss(id) {
    const { fights, marks } = records.data, line = (label, time) => (Number.isFinite(time) ? h('p', {}, `${label} : `, h('b', {}, clock(time))) : null);
    return [h('strong', {}, BOSSES[id].name), h('p', {}, BOSSES[id].epithet), line('Combat le plus rapide', fights[id]), line('Vaincu au plus tôt, depuis le début d’une partie', marks[id])];
  }
}
