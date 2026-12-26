// Petits outils pour fabriquer l'interface HTML.
import { EMBLEM, emblem } from '../art/emblems.js';
import { ART } from '../art/manifest.js';
import { PROPS_FILE } from '../art/kit.js';
import { fr } from './typo.js';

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
  el.append(...children.filter((c) => c !== null && c !== undefined).map(fr));
  return el;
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

/** Emblème de l'interface : arme, pouvoir ou geste (voir art/emblems.js). */
export function badge(name) {
  const c = h('canvas', { class: 'icon badge', width: EMBLEM, height: EMBLEM });
  c.setAttribute('aria-hidden', 'true');
  c.getContext('2d').drawImage(emblem(name), 0, 0);
  return c;
}

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'moins d’une minute';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

/** 1:02:03.4 : pour les chronos. */
export function clock(seconds) {
  const tenths = Math.floor(seconds * 10 + 1e-6), s = Math.floor(tenths / 10), m = Math.floor(s / 60), two = (n) => String(n).padStart(2, '0');
  return `${m >= 60 ? `${Math.floor(m / 60)}:${two(m % 60)}` : m}:${two(s % 60)}.${tenths % 10}`;
}

export const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
