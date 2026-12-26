import { audio } from '../core/audio.js';
import { bind, bindings, customised, restore } from '../core/bindings.js';
import { input, pushed } from '../core/input.js';
import { h } from './dom.js';
import { cap, capOf, keycaps } from './caps.js';

const LABELS = {
  left: 'Aller à gauche', right: 'Aller à droite', up: 'Viser en haut', down: 'Descendre, viser en bas', jump: 'Sauter', run: 'Courir (bref : esquiver)', dodge: 'Esquiver, dash',
  attack: 'Attaquer', parry: 'Parer', interact: 'Agir, se recueillir', onde: 'Onde spectrale', griffe: 'Griffe', vision: 'Vision', suspens: 'Suspens', double: 'Double', bascule: 'Autrefois, Envers', canari: 'Canari', swap: 'Changer d’arme',
  weapon1: 'Première arme', weapon2: 'Deuxième arme', weapon3: 'Troisième arme', weapon4: 'Quatrième arme', map: 'Carte', bag: 'Carnet', pause: 'Pause',
};
const FIXED = new Set(['left', 'right', 'up', 'down']);           // à la manette, on se déplace au stick et à la croix
const GUIDE = [
  ['Se déplacer', () => [cap('left'), cap('right')]], ['Courir', () => keycaps('run…')], ['Sauter', () => keycaps('jump')], ['Esquiver, dash', () => keycaps('run!')],
  ['Descendre', () => keycaps('down')], ['Attaquer', () => keycaps('attack')], ['Coup chargé', () => keycaps('attack…')], ['Parer', () => keycaps('parry')], ['Changer d’arme', () => [cap('swap')]],
  ['Agir', () => keycaps('interact')], ['Se recueillir', () => keycaps('interact…')], ['Onde spectrale', () => keycaps('onde')], ['Griffe', () => keycaps('griffe')],
  ['Vision', () => keycaps('vision')], ['Suspens', () => keycaps('suspens')], ['Double', () => keycaps('double')], ['Autrefois, Envers', () => keycaps('bascule')], ['Canari', () => keycaps('canari')], ['Carnet et carte', () => keycaps('map')], ['Pause', () => keycaps('pause')],
];

/** Les commandes, touche par touche. On choisit une case, on appuie, c'est changé. */
export class KeyTable {
  constructor(ui, say) { this.ui = ui; this.say = say; }

  build(touch) {
    if (touch && !input.pads.length) return [h('dl', { class: 'keys' }, ...GUIDE.map(([name, keys]) => h('div', {}, h('dt', {}, name), h('dd', {}, ...keys()))))];
    const pad = input.pads.length > 0;
    this.cells = [];
    this.table = h('div', { class: `binds ${pad ? 'with-pad' : ''}` },
      h('div', { class: 'head' }, h('span', {}, ''), h('span', {}, 'Touche'), h('span', {}, 'Autre'), pad ? h('span', {}, 'Manette') : null),
      ...Object.entries(LABELS).map(([action, label]) => h('div', { 'data-action-row': action }, h('span', {}, label), this.#cell('keys', action, 0), this.#cell('keys', action, 1), pad ? this.#cell('pad', action, 0) : null)));
    this.reset = h('button', { type: 'button', class: 'plain', onclick: () => { restore(); audio.play('back'); this.#paint(); this.say('Les touches d’origine sont revenues.'); } }, 'Rétablir les touches d’origine');
    this.#paint();
    return [this.table, this.reset];
  }

  #cell(device, action, slot) {
    const locked = (action === 'pause' && slot === 0 && device === 'keys') || (device === 'pad' && FIXED.has(action));
    const b = h('button', { type: 'button', 'data-bind': `${device}:${action}:${slot}`, disabled: locked, onclick: () => this.#listen(b, device, action, slot) });
    b.addEventListener('focus', () => this.say(device === 'pad' ? 'Entrée, puis le bouton de ton choix.' : 'Entrée, puis la touche de ton choix. La souris marche aussi.'));
    this.cells.push({ b, device, action, slot });
    return b;
  }

  #paint() {
    for (const { b, device, action, slot } of this.cells) {
      const code = bindings[device][action][slot];
      b.replaceChildren(code ? capOf(code) : h('i', { class: 'none' }));
      b.setAttribute('aria-label', `${LABELS[action]} : ${code ? input.name(code) : 'rien'}`);
    }
    this.reset.disabled = !customised();
  }

  /** Attend une touche, un bouton de souris ou un bouton de manette. Échap annule. */
  #listen(cell, device, action, slot) {
    if (this.ui.listening) return;
    this.ui.listening = true;
    cell.classList.add('listening');
    cell.replaceChildren('…');
    this.say(device === 'pad' ? 'Appuie sur un bouton de la manette. Échap pour annuler.' : 'Appuie sur une touche. Échap pour annuler.');
    const stop = new AbortController(), on = (type, act) => window.addEventListener(type, act, { capture: true, signal: stop.signal, passive: false });
    const swallow = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
    const finish = (code) => {
      stop.abort();
      cancelAnimationFrame(poll);
      cell.classList.remove('listening');
      const done = code ? bind(device, action, slot, code) : null;
      this.#paint();
      cell.focus({ preventScroll: true });
      this.say(!done ? 'Rien n’a changé.' : done.why === 'reserved' ? 'Cette touche est réservée. Essaie une autre.' : done.why === 'only' ? `C’est la seule touche de « ${LABELS[done.other]} ». Change-la d’abord.`
        : done.swapped ? `C’est noté. « ${LABELS[done.swapped]} » a récupéré l’ancienne touche.` : 'C’est noté.');
      audio.play(done?.ok ? 'select' : 'back');
      // Le clic ou le bouton qui vient d'être choisi ne doit pas aussi agir sur le menu.
      const late = new AbortController();
      for (const type of ['click', 'contextmenu', 'pointerup', 'keyup']) window.addEventListener(type, swallow, { capture: true, signal: late.signal });
      setTimeout(() => { late.abort(); this.ui.listening = false; }, 260);
    };
    on('keydown', (e) => { swallow(e); if (!e.repeat) { if (e.code === 'Escape') finish(null); else if (device === 'keys') finish(e.code); } });
    on('pointerdown', (e) => { swallow(e); if (e.pointerType === 'mouse' && device === 'keys') finish(`Mouse${e.button}`); else finish(null); });
    on('contextmenu', swallow);
    let ready = false, poll = 0;
    const watch = () => {
      const down = input.pads.flatMap((p) => p.buttons.map((_, n) => `B${n}`).filter((code) => pushed(p, code)));
      if (!down.length) ready = true;                 // on attend que le bouton qui a ouvert la case soit relâché
      else if (ready && device === 'pad') { finish(down[0]); return; }
      poll = requestAnimationFrame(watch);
    };
    watch();
  }
}
