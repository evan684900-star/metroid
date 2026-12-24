import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { h } from './dom.js';

const PACE = 46;                                       // lettres par seconde
const REST = { '.': 0.26, '?': 0.26, '!': 0.26, '…': 0.34, ',': 0.11, ':': 0.16, ';': 0.16 };
const GO = ['KeyE', 'KeyJ', 'Space', 'Enter', 'NumpadEnter'];
const STEPS = { ArrowDown: 1, KeyS: 1, ArrowRight: 1, KeyD: 1, ArrowUp: -1, KeyW: -1, ArrowLeft: -1, KeyA: -1 };

/** Les conversations : le texte s'écrit, le joueur tourne la page, et parfois il choisit. */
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

  #open({ who, speaker, lines, choices }) {
    Object.assign(this, { on: true, who, lines, choices, page: -1, choosing: false });
    this.name.textContent = speaker;
    this.box.hidden = false;
    this.#turn();
  }

  #close() { this.on = false; cancelAnimationFrame(this.frame); this.box.hidden = true; this.list.replaceChildren(); }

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
    if (this.page < this.lines.length - 1 || !this.choices) return;
    this.choosing = true;
    this.since = performance.now();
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

  // --- Choix ---------------------------------------------------------------------------

  #options() { return [...this.list.querySelectorAll('button:not(:disabled)')]; }

  move(step) {
    if (!this.choosing) return;
    const all = this.#options(), i = all.indexOf(document.activeElement);
    all[(i + step + all.length) % all.length].focus({ preventScroll: true });
    audio.play('move');
  }

  /** Valide le choix en surbrillance, ou tourne la page. */
  confirm() { if (this.choosing) this.#options().find((b) => b === document.activeElement)?.click(); else this.advance(); }

  #pick(i) {
    if (!this.choosing || performance.now() - this.since < 260) return;      // pas de choix par accident
    audio.play('select');
    this.#finish(i);
  }

  #finish(choice) { this.#close(); bus.emit('dialogue-done', choice); }

  #key(e) {
    if (!this.on || this.blocked() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (STEPS[e.code]) { e.preventDefault(); this.move(STEPS[e.code]); return; }
    if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat && !this.choosing) this.advance(); return; }
    if (!GO.includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) this.confirm();
  }
}
