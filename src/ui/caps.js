// Montre comment faire une action : touche du clavier, bouton de souris, ou bouton
// de l'écran quand on joue au doigt. Les textes n'ont plus à s'en soucier.
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { h, badge } from './dom.js';

const onTouch = () => document.documentElement.classList.contains('touch');
const kbd = (label) => h('kbd', {}, label);

const MOUSE = [
  '  #########  ', ' #LLLL#RRRR# ', '#LLLLL#RRRRR#', '#LLLL#W#RRRR#', '#LLLL#W#RRRR#', '#LLLL#W#RRRR#', '#LLLLL#RRRRR#', '#LLLLL#RRRRR#',
  '#############', '#...........#', '#...........#', '#...........#', '#...........#', '#...........#', ' #.........# ', '  #.......#  ', '   #######   ',
];
/** Petite souris en pixels, le bouton utile allumé : 'gauche', 'droit' ou 'molette'. */
export function mouse(part) {
  const c = h('canvas', { class: 'mouse', width: MOUSE[0].length, height: MOUSE.length }), ctx = c.getContext('2d');
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', part === 'molette' ? 'Molette' : `Clic ${part}`);
  const lit = { gauche: 'L', droit: 'R', molette: 'W' }[part];
  MOUSE.forEach((row, y) => [...row].forEach((k, x) => {
    if (k === ' ') return;
    ctx.fillStyle = k === '#' ? '#c3cfe0' : k === lit ? '#ffc45a' : k === '.' ? '#12163a' : '#2c3a66';
    ctx.fillRect(x, y, 1, 1);
  }));
  return c;
}

const STICK = { left: [-1, 0, 'à gauche'], right: [1, 0, 'à droite'], up: [0, -1, 'en haut'], down: [0, 1, 'en bas'], run: [1.5, 0, 'à fond'] };
const DRAWN = { jump: ['bond', 'Sauter'], dodge: ['esquive', 'Esquiver'], interact: ['agir', 'Agir'], heal: ['soin', 'Se recueillir'] };

/** Le bouton de l'écran, en petit ; pour une direction, le stick penché du bon côté. */
function thumb(action) {
  const tilt = STICK[action], weapon = save.data?.weapon in WEAPONS ? save.data.weapon : 'epee';
  const mini = (label, inside, more = {}) => h('span', { class: 'mini', role: 'img', 'aria-label': label, ...more }, inside);
  if (tilt) return mini(`Stick ${tilt[2]}`, h('i'), { class: `mini tilt ${action}`, style: `--dx: ${tilt[0]}; --dy: ${tilt[1]}` });
  if (action === 'attack') return mini('Frapper', badge(weapon));
  if (action === 'swap') return h('span', {}, 'touche l’arme, en haut à gauche');
  if (action === 'pause') return mini('Pause', null, { class: 'mini rest' });
  if (action === 'map') return mini('Carte', badge('carte'));
  return action in POWERS ? mini(POWERS[action].name, badge(action)) : mini(DRAWN[action][1], badge(DRAWN[action][0]));
}

/** De quoi déclencher une action, prêt à glisser dans une phrase. */
export const cap = (action) => (onTouch() ? thumb(action) : input.mouse(action) ? mouse(input.mouse(action)) : kbd(input.label(action)));

/** Suite d'actions. 'up+attack' : ensemble ; 'attack…' : à maintenir ; 'run!' : appui bref. */
export function keycaps(combo) {
  // Au doigt, esquiver et se recueillir ont leur propre bouton.
  if (onTouch()) combo = { 'run!': 'dodge', 'run…': 'run', 'interact…': 'heal…' }[combo] ?? combo;
  const how = { '…': ' maintenu', '!': ' bref' }[combo.at(-1)] ?? '';
  const caps = combo.replace(/[…!]/, '').split('+').flatMap((a, i) => (i ? [' + ', cap(a)] : [cap(a)]));
  return how ? [...caps, how] : caps;
}
