// Petits outils pour fabriquer l'interface HTML.
import { ART } from '../art/manifest.js';
import { PROPS_FILE } from '../art/kit.js';
import { input } from '../core/input.js';

export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Crée un élément : h('p', { class: 'x', onclick }, enfants…). */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'class') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.filter((c) => c !== null && c !== undefined));
  return el;
}

export const kbd = (label) => h('kbd', {}, label);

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

/** La touche d'une action, ou la souris quand c'est un clic. */
export const cap = (action) => (input.mouse(action) ? mouse(input.mouse(action)) : kbd(input.label(action)));

/** Touches d'une action. 'up+attack' : deux touches ensemble ; 'attack…' : à maintenir ; 'run!' : appui bref. */
export function keycaps(combo) {
  const how = { '…': ' maintenu', '!': ' bref' }[combo.at(-1)] ?? '';
  const caps = combo.replace(/[…!]/, '').split('+').flatMap((a, i) => (i ? [' + ', cap(a)] : [cap(a)]));
  return how ? [...caps, how] : caps;
}

let sheet = null;
/** Image du jeu réutilisée dans l'interface, découpée dans la planche du décor. */
export function icon(name, className = '') {
  const f = ART.props[name], c = h('canvas', { class: `icon ${className}`, width: f.w, height: f.h });
  c.setAttribute('aria-hidden', 'true');
  if (!sheet) { sheet = new Image(); sheet.src = PROPS_FILE; }
  const draw = () => c.getContext('2d').drawImage(sheet, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
  if (sheet.complete && sheet.naturalWidth) draw(); else sheet.addEventListener('load', draw, { once: true });
  return c;
}

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'moins d’une minute';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

export const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
