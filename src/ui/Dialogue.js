import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { NAME, tidy } from '../core/save.js';
import { h } from './dom.js';
import { fr } from './typo.js';

const PACE = 46;                                       // lettres par seconde
const REST = { '.': 0.26, '?': 0.26, '!': 0.26, '…': 0.34, ',': 0.11, ':': 0.16, ';': 0.16 };
const GO = ['KeyE', 'KeyJ', 'Space', 'Enter', 'NumpadEnter'];
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÊËÀÂÎÏÔÛÇ-’ '];              // la roue des lettres, à la manette
const STEPS = { ArrowDown: 1, KeyS: 1, ArrowRight: 1, KeyD: 1, ArrowUp: -1, KeyW: -1, ArrowLeft: -1, KeyA: -1 };

/** Les conversations : le texte s'écrit, le joueur tourne la page, et parfois il choisit, ou écrit son prénom. */
export class Dialogue {
  constructor(root, blocked) {
    this.box = root.querySelector('.talk');
    [this.name, this.text, this.list] = this.box.children;
    this.blocked = blocked;
    this.on = false;
    bus.on('dialogue', (talk) => (talk ? this.#open(talk) : this.#close()));
    window.addEventListener('keydown', (e) => this.#key(e));
    window.addEventListener('pointerdown', (e) => { if (this.on && !this.blocked() && !e.target.closest?.('button')) this.advance(); });
  }

  #open({ who, speaker, lines, choices, entry = null }) {
    Object.assign(this, { on: true, who, lines: lines.map(fr), choices, entry, page: -1, choosing: false, field: null });
    this.name.textContent = speaker;
    this.box.hidden = false;
    this.#turn();
  }

  #close() { this.on = false; this.field = null; this.box.classList.remove('naming'); cancelAnimationFrame(this.frame); this.box.hidden = true; this.list.replaceChildren(); }

  // --- Texte -------------------------------------------------------------------------

  #turn() {
    const line = this.lines[++this.page];
    this.box.classList.remove('done');
    // Tout le texte est posé d'emblée, invisible : les lignes ne sautent pas pendant qu'il s'écrit.
    this.said = h('span'); this.unsaid = h('span', { class: 'unsaid' }, line);
    this.text.replaceChildren(this.said, this.unsaid);
    let shown = 0, budget = 0, last = performance.now(), voice = 0;
    const write = (now) => {
      budget += Math.min(0.1, (now - last) / 1000); last = now;
      const from = shown;
      while (shown < line.length && budget > 0) { budget -= 1 / PACE + (line[shown + 1] === ' ' ? REST[line[shown]] ?? 0 : 0); shown++; }
      if (shown !== from) { this.said.textContent = line.slice(0, shown); this.unsaid.textContent = line.slice(shown); }
      if (now - voice > 105 && /\p{L}/u.test(line[shown - 1] ?? '')) { voice = now; audio.play(`parle-${this.who}`, { near: 0.5 }); }
      if (shown < line.length) this.frame = requestAnimationFrame(write); else this.#written();
    };
    this.frame = requestAnimationFrame(write);
  }

  /** La page est écrite en entier : on attend le joueur, ou on lui demande son avis. */
  #written() {
    cancelAnimationFrame(this.frame);
    this.said.textContent = this.lines[this.page]; this.unsaid.textContent = '';
    this.box.classList.add('done');
    if (this.page < this.lines.length - 1 || !(this.choices || this.entry)) return;
    this.choosing = true;
    this.since = performance.now();
    if (this.entry) { this.#name(); return; }
    this.list.replaceChildren(...this.choices.map((c, i) => (typeof c === 'string'
      ? h('button', { type: 'button', onclick: () => this.#pick(i) }, c)
      : h('button', { type: 'button', disabled: true }, c.text, h('small', {}, c.locked)))));
    this.#options()[0]?.focus({ preventScroll: true });
  }

  advance() {
    if (this.choosing) return;
    if (!this.box.classList.contains('done')) { this.#written(); return; }
    audio.play('move');
    if (this.page < this.lines.length - 1) this.#turn(); else this.#finish(null);
  }

  // --- Prénom --------------------------------------------------------------------------

  /** Une ligne à remplir. Au clavier et au doigt, on tape ; à la manette, on fait tourner les lettres. */
  #name() {
    const { entry } = this;
    const field = this.field = h('input', { type: 'text', maxLength: NAME, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', ariaLabel: entry.label,
      onkeydown: (e) => {                                  // ici, les lettres sont des lettres : ni le jeu ni les menus ne les entendent
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.confirm(); } else if (e.key === 'Escape') { e.preventDefault(); this.secret.focus(); } else if (e.key === 'ArrowDown') { e.preventDefault(); this.move(1); }
      },
      oninput: () => { audio.play('move'); this.#ready(); } });
    this.sure = h('button', { type: 'button', onclick: () => this.#named(tidy(field.value)) }, entry.yes);
    this.secret = h('button', { type: 'button', onclick: () => this.#named('') }, entry.no);
    this.box.classList.add('naming');
    this.list.replaceChildren(field, this.sure, this.secret, h('small', { class: 'wheel' }, `↑ ↓ change la lettre. → en ajoute une. ← efface. ${input.name('B0')} valide.`));
    this.#ready();
    field.focus({ preventScroll: true });
  }

  #ready() { this.sure.disabled = !tidy(this.field.value); }

  #named(name) {
    if (!this.choosing || performance.now() - this.since < 260) return;
    audio.play('select');
    this.field.blur();                                     // le clavier du téléphone se referme
    this.#finish(name);
  }

  /** À la manette : la dernière lettre tourne, la suivante naît à droite. Renvoie faux si ce n'est pas le moment. */
  spin(dx, dy) {
    const { field } = this;
    if (!field || !this.choosing) return false;
    const text = field.value, last = text.at(-1);
    if (document.activeElement !== field) { if (dy < 0) field.focus({ preventScroll: true }); else this.move(dx || dy); return true; }
    if (dx > 0 && text.length < NAME) field.value = `${text}${text && !/[-’ ]$/.test(text) ? 'a' : 'A'}`;
    else if (dx < 0) field.value = text.slice(0, -1);
    else if (dy) {
      const at = last ? LETTERS.indexOf(last.toUpperCase()) : -1, next = at < 0 ? 'A' : LETTERS[(at - dy + LETTERS.length) % LETTERS.length];
      const small = text.length > 1 && !/[-’ ]$/.test(text.slice(0, -1));
      field.value = text.slice(0, -1) + (small ? next.toLowerCase() : next);
    }
    audio.play('move');
    this.#ready();
    return true;
  }

  // --- Choix ---------------------------------------------------------------------------

  #options() { return [...this.list.querySelectorAll('input, button:not(:disabled)')]; }

  move(step) {
    if (!this.choosing) return;
    const all = this.#options(), i = all.indexOf(document.activeElement);
    all[(i + step + all.length) % all.length].focus({ preventScroll: true });
    audio.play('move');
  }

  /** Valide le choix en surbrillance, ou tourne la page. */
  confirm() {
    if (!this.choosing) { this.advance(); return; }
    const { field } = this, on = document.activeElement;
    // Rien d'écrit : on montre qu'on peut aussi ne rien dire, au lieu de décider à sa place.
    if (field && !this.list.contains(on)) { field.focus({ preventScroll: true }); return; }
    if (field && on === field) { if (tidy(field.value)) this.sure.click(); else this.secret.focus({ preventScroll: true }); return; }
    this.#options().find((b) => b === on)?.click();
  }

  #pick(i) {
    if (!this.choosing || performance.now() - this.since < 260) return;      // pas de choix par accident
    audio.play('select');
    this.#finish(i);
  }

  #finish(choice) { this.#close(); bus.emit('dialogue-done', choice); }

  #key(e) {
    if (!this.on || this.blocked() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.field && !this.list.contains(document.activeElement) && e.key.length === 1) { this.field.focus({ preventScroll: true }); return; }      // on tape sans avoir visé la ligne
    if (STEPS[e.code]) { e.preventDefault(); this.move(STEPS[e.code]); return; }
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat && !this.choosing) this.advance(); return; }
    if (!GO.includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) this.confirm();
  }
}
