// Montre comment faire une action : touche du clavier, bouton de souris, bouton de
// manette, ou bouton de l'écran quand on joue au doigt. Les textes n'ont pas à s'en soucier.
import { bindings } from '../core/bindings.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { WEAPONS } from '../data/weapons.js';
import { POWERS } from '../data/powers.js';
import { h, badge } from './dom.js';

const onTouch = () => document.documentElement.classList.contains('touch') && input.device !== 'manette';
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
const DRAWN = { jump: ['bond', 'Sauter'], dodge: ['esquive', 'Esquiver'], parry: ['poing', 'Parer'], interact: ['agir', 'Agir'], heal: ['soin', 'Se soigner'], bascule: ['autrefois', 'Basculer'] };
const mini = (label, inside, more = {}) => h('span', { class: 'mini', role: 'img', 'aria-label': label, ...more }, inside);
const tilted = (way) => { const [dx, dy, where] = STICK[way]; return mini(`Stick ${where}`, h('i'), { class: `mini tilt ${way}`, style: `--dx: ${dx}; --dy: ${dy}` }); };

/** Le bouton de l'écran, en petit ; pour une direction, le stick penché du bon côté. */
function thumb(action) {
  const weapon = save.data?.trials.fists ? 'poing' : save.data?.weapon in WEAPONS ? save.data.weapon : 'epee';
  if (STICK[action]) return tilted(action);
  if (action === 'attack') return mini('Frapper', badge(weapon));
  if (action === 'swap') return h('span', {}, 'touche l’arme, en haut à gauche');
  if (action === 'pause') return mini('Pause', null, { class: 'mini rest' });
  if (action === 'map' || action === 'bag') return mini('Carnet', badge('carte'));
  return action in POWERS ? mini(POWERS[action].name, badge(action)) : mini(DRAWN[action][1], badge(DRAWN[action][0]));
}

const SIGNS = {
  Croix: ['M6 6L18 18M18 6L6 18', '#9db8ff'], Rond: ['M12 5.5a6.5 6.5 0 1 0 .01 0Z', '#ff9a8f'], 'Carré': ['M6 6H18V18H6Z', '#f0a8dc'], Triangle: ['M12 5L19 18H5Z', '#8fe0b8'],
};
/** Les quatre signes d'une manette PlayStation, dessinés plutôt qu'écrits. */
function sign(name) {
  const [d, color] = SIGNS[name], svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', d);
  svg.append(path);
  return h('kbd', { class: 'button sign', role: 'img', 'aria-label': name, style: `color: ${color}` }, svg);
}

/** Une touche ou un bouton précis. */
export function capOf(code) {
  if (input.mouse(code)) return mouse(input.mouse(code));
  if (input.tilt(code)) return tilted(input.tilt(code));
  const name = input.name(code);
  if (/^B\d/.test(code) && name in SIGNS) return sign(name);
  if (/^B\d/.test(code) && input.maker === 'nintendo') return h('kbd', { class: 'button' }, name);
  return /^B\d/.test(code) ? h('kbd', { class: `button ${{ A: 'a', B: 'b', X: 'x', Y: 'y' }[name] ?? ''}` }, name) : kbd(name);
}

/** De quoi déclencher une action, prêt à glisser dans une phrase. */
export function cap(action) {
  if (onTouch()) return thumb(action);
  const pad = input.device === 'manette' && bindings.pad[action === 'heal' ? 'interact' : action]?.[0];
  return capOf(pad || bindings.keys[action === 'heal' ? 'interact' : action][0]);
}

/** Suite d'actions. 'up+attack' : ensemble ; 'attack…' : à maintenir ; 'run!' : appui bref. */
export function keycaps(combo) {
  // Au doigt et à la manette, esquiver a son propre bouton ; se recueillir aussi, au doigt.
  if (onTouch()) combo = { 'run!': 'dodge', 'run…': 'run', 'interact…': 'heal…' }[combo] ?? combo;
  else if (input.device === 'manette' && combo === 'run!') combo = 'dodge';
  else if (combo === 'run!' && settings.is('sprint', 'toujours')) combo = 'run';
  const how = { '…': ' maintenu', '!': ' bref' }[combo.at(-1)] ?? '';
  const caps = combo.replace(/[…!]/, '').split('+').flatMap((a, i) => (i ? [' + ', cap(a)] : [cap(a)]));
  return how ? [...caps, how] : caps;
}
