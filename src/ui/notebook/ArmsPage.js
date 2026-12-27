import { Folio, section } from './Folio.js';
import { Showcase } from './Showcase.js';
import { ART } from '../../art/manifest.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { bus } from '../../core/bus.js';
import { edgeOf } from '../../systems/Perks.js';
import { Progress } from '../../systems/Progress.js';
import { Trials } from '../../systems/Trials.js';
import { WEAPONS, WEAPON_ORDER, FOUND, BELT, EDGE } from '../../data/weapons.js';
import { listed } from '../../data/acts.js';
import { h, badge } from '../dom.js';
import { keycaps } from '../caps.js';

/** Coups par seconde d'un enchaînement complet. */
const tempo = (w, id) => w.chain.length / w.chain.reduce((t, m) => { const a = ART.arms[id].anims[m.anim]; return t + (a.count / a.fps) * m.next; }, 0);
const reach = (w) => w.reach ?? Math.max(...w.chain.map((m) => m.box[1]));
const GAUGES = [['Dégâts', (w, id) => w.damage * edgeOf(id)], ['Vitesse', tempo], ['Portée', reach], ['Critique', (w) => w.crit * w.critPower]];
const top = GAUGES.map(([name, of]) => Math.max(...WEAPON_ORDER.map((id) => (name === 'Dégâts' ? WEAPONS[id].damage * EDGE.at(-1).power : of(WEAPONS[id], id)))));

const MOVES = [['Enchaîner', 'attack'], ['Coup chargé', 'attack…'], ['Vers le haut', 'up+attack'], ['Envolée', 'up+attack…'], ['En plongeon, en l’air', 'down+attack']];

/** Ce que toutes les armes savent faire, et que personne n'explique. */
const CRAFT = [
  { id: 'parade', icon: 'poing', name: 'Parade', text: 'L’étoile d’or annonce le coup. Pare à cet instant : il lui revient, et il explose.', keys: ['parry'] },
  { id: 'envolee', icon: 'saut', name: 'Envolée', text: 'Charge vers le haut : ceux qui ne pèsent pas trop s’envolent. Saute, et continue. Tant que tu frappes, vous restez en l’air tous les deux.', keys: ['up+attack…', 'jump'] },
  { id: 'releve', icon: 'agir', name: 'Relève', text: 'Change d’arme au milieu d’un enchaînement : la nouvelle arrive déjà lancée, frappe plus fort et garde le rythme.', keys: ['swap'], when: (d) => d.weapons.length > 1 },
  { id: 'treizieme', icon: 'suspens', name: 'Treizième Coup', text: 'Tes coups font avancer une aiguille autour de ton arme. Varie les gestes et pare : elle court. Fais-toi toucher : elle recule. À midi, ton prochain coup chargé est le treizième.', keys: ['attack…'] },
];

/** Les jauges d'une arme, affûtage compris. */
export const gauges = (id) => h('dl', { class: 'gauges' }, ...GAUGES.map(([name, of], i) => h('div', {}, h('dt', {}, name), h('dd', { style: `--now: ${of(WEAPONS[id], id) / top[i]}` }))));
/** Quatre crans : ce que la pierre a déjà fait. */
export const notches = (id) => h('span', { class: 'notches', role: 'img', 'aria-label': EDGE[save.data.edge[id] ?? 0].name }, ...EDGE.slice(1).map((_, i) => h('i', { class: i < (save.data.edge[id] ?? 0) ? 'on' : '' })));

/** Les armes : quatre à la ceinture, les autres au râtelier. Ce qu'elles valent, comment elles bougent. */
export class ArmsPage extends Folio {
  constructor(root) { super(root); this.stage = new Showcase(); }

  refresh(focus = null) {
    this.entries.clear();
    const { weapons, weapon, belt } = save.data, rack = weapons.filter((id) => !belt.includes(id));
    const row = (id) => this.choice(id, [badge(id), h('span', {}, WEAPONS[id].name), notches(id), h('small', {}, id === weapon ? 'en main' : '')], { 'data-weapon': id, 'aria-pressed': String(id === weapon), then: () => this.#take(id) });
    const rows = new Map(weapons.map((id) => [id, row(id)])), hidden = listed(FOUND, WEAPONS).filter((id) => !weapons.includes(id)).length, sold = WEAPON_ORDER.length - FOUND.length - weapons.filter((id) => !FOUND.includes(id)).length;
    const missing = [hidden ? `${hidden} ${hidden > 1 ? 'dorment' : 'dort'} quelque part dans le royaume` : '', sold ? `${sold} ${sold > 1 ? 'attendent' : 'attend'} chez une couturière` : ''].filter(Boolean).join(', ');
    this.fill([
      ...(Trials.fists ? [] : [section('À la ceinture', [belt.length, BELT]), h('div', { class: 'rack' }, ...belt.map((id) => rows.get(id)))]),
      rack.length ? section('Au râtelier') : null, rack.length ? h('div', { class: 'rack' }, ...rack.map((id) => rows.get(id))) : null,
      weapons.length || Trials.fists ? section('Le métier') : null, weapons.length || Trials.fists ? h('div', { class: 'rack' }, ...CRAFT.filter((c) => (Trials.fists ? c.id === 'parade' : !c.when || c.when(save.data))).map((c) => this.choice(c.id, [badge(c.icon), h('span', {}, c.name)], { 'data-craft': c.id }))) : null,
      missing ? h('p', { class: 'note' }, `${missing[0].toUpperCase()}${missing.slice(1)}.`) : null,
    ], rows.get(focus ?? weapon), 'Tes mains sont vides. Pour l’instant.');
    if (focus) rows.get(focus)?.focus();
  }

  leave() { this.stage.stop(); }

  /** Prend une arme. Du râtelier, elle prend la place de celle qu'Eon tenait. */
  #take(id) {
    if (Progress.bound || save.data.weapon === id) return;
    bus.emit('wield', id);
    audio.play('select');
    this.refresh(id);
  }

  show(id) {
    const craft = CRAFT.find((c) => c.id === id), w = WEAPONS[id], { belt, weapon } = save.data;
    if (craft) {
      this.stage.craft(id);
      return [this.stage.canvas, h('strong', {}, craft.name), h('p', {}, craft.text), h('dl', { class: 'moves' }, h('div', {}, h('dt', {}, 'Commande'), h('dd', {}, ...craft.keys.flatMap((k, i) => (i ? [', puis ', ...keycaps(k)] : keycaps(k))))))];
    }
    this.stage.weapon(id);
    return [
      this.stage.canvas, h('strong', {}, w.name), h('p', {}, w.text),
      Progress.bound && id !== weapon ? h('small', {}, Trials.fists ? 'Au râtelier, et elle y reste. Tu as promis.' : `Au râtelier. ${WEAPONS[weapon].name} ne veut pas lâcher ta main.`) : id !== weapon && !belt.includes(id) ? h('small', {}, belt.length < BELT ? 'Au râtelier. La prendre l’accroche à ta ceinture.' : `Au râtelier. La prendre y range : ${WEAPONS[weapon].name}.`) : null,
      gauges(id),
      h('dl', { class: 'moves pair' }, ...MOVES.map(([name, combo]) => h('div', {}, h('dt', {}, name), h('dd', {}, ...keycaps(combo))))),
      id !== weapon && !Progress.bound ? h('div', { class: 'deal' }, h('button', { type: 'button', class: 'act', onclick: () => this.#take(id) }, 'Prendre en main')) : null,
    ];
  }
}
