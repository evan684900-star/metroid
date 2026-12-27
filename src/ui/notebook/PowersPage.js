import { Folio, section } from './Folio.js';
import { Showcase } from './Showcase.js';
import { save } from '../../core/save.js';
import { POWERS, POWER_ORDER } from '../../data/powers.js';
import { PLAYER } from '../../data/player.js';
import { listed } from '../../data/acts.js';
import { LOCK } from '../../world/atlas.js';
import { knowsMending } from '../../entities/player/Mending.js';
import { h, badge } from '../dom.js';
import { keycaps } from '../caps.js';

const OPENS = { gerbe: 'Les cristaux haut perchés', glas: 'Les dalles fendues', ricochet: 'Les chemins de lucioles', onde: 'Les herses à cristal', dash: 'Les voiles d’ombre', griffe: 'Les murs balafrés', vision: 'Les murs du passé', saut: 'Tout ce qui est trop haut', essor: 'Les courants d’air', suspens: 'Les hachoirs du Rouage', braise: 'Les toiles d’ombre', double: 'Les grilles à deux dalles', filin: 'Les gouffres à anneaux', plongee: 'Le schiste', autrefois: 'Ce qui s’est écroulé depuis', canari: 'Les portes à clochette', envers: 'Ce qui n’a pas de sol' };
const HEAL = { name: 'Recueillement', text: 'Garde la touche appuyée : tu t’arrêtes, et l’Echo redevient de la vie. Même en plein combat, entre deux coups. Si on te frappe avant la fin, rien n’est dépensé.', key: 'interact…', cost: PLAYER.focus.cost };

/** Les pouvoirs : ce qu'ils font, ce qu'ils coûtent et ce qu'ils ouvrent. */
export class PowersPage extends Folio {
  constructor(root) { super(root); this.stage = new Showcase(); }

  refresh() {
    this.entries.clear();
    const { abilities } = save.data, price = (cost) => h('small', {}, cost ? `${cost} d’Echo` : 'gratuit');
    const order = listed(POWER_ORDER, POWERS), rows = order.map((id) => (abilities.includes(id)
      ? this.choice(id, [badge(id), h('span', {}, POWERS[id].name), price(POWERS[id].cost)], { 'data-power': id })
      : h('button', { type: 'button', disabled: true }, h('i', { class: 'void' }), h('span', {}, 'Quelque chose te manque'))));
    if (knowsMending()) rows.push(this.choice('soin', [badge('soin'), h('span', {}, HEAL.name), price(HEAL.cost)]));
    this.fill([section('Pouvoirs', [abilities.length, order.length]), h('div', { class: 'rack' }, ...rows)], null, 'Ta gorge est vide. Quelque chose y habitait, avant.');
  }

  leave() { this.stage.stop(); }

  show(id) {
    const p = POWERS[id] ?? HEAL;
    this.stage.power(id);
    return [
      this.stage.canvas, h('strong', {}, p.name), h('p', {}, p.text),
      h('dl', { class: 'moves' },
        p.key ? h('div', {}, h('dt', {}, 'Commande'), h('dd', {}, ...keycaps(p.key))) : null,
        p.cost ? h('div', {}, h('dt', {}, 'Coût'), h('dd', {}, `${p.cost} d’Echo`)) : null,
        OPENS[id] ? h('div', {}, h('dt', {}, 'Ouvre'), h('dd', {}, h('i', { class: 'lock', style: `--ink: ${LOCK[id] ?? '#ffc45a'}` }), OPENS[id])) : null),
    ];
  }
}
