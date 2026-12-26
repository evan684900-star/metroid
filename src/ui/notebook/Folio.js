import { h } from '../dom.js';

/** Une page du carnet : des choix à gauche, ce que raconte le choix à droite. */
export class Folio {
  constructor(root) {
    this.root = root;
    this.shelf = root.querySelector('.shelf');
    this.page = root.querySelector('.page');
    this.entries = new Map();
    // Au doigt comme à la souris, le premier appui montre et le second agit. Survoler ne choisit rien.
    root.addEventListener('pointerdown', () => { this.before = this.chosen; }, true);
    root.addEventListener('focusin', (e) => { const button = e.target.closest('.shelf button'); if (this.entries.has(button)) this.#pick(button); });
  }

  /** Remplit la page ; à redéfinir. */
  refresh() {}
  /** Quitte la page. */
  leave() {}

  /** Bouton qui ouvre `entry` ; `then` : ce qu'un appui fait en plus (`keys` : au clavier ou à la manette). */
  choice(entry, content, { then, ...props } = {}) {
    const button = h('button', { type: 'button', onclick: (e) => { const keys = e.detail === 0, ready = keys || this.before === button; this.#pick(button); if (ready) then?.(button, keys); }, ...props }, ...content);
    this.entries.set(button, entry);
    return button;
  }

  #pick(button) {
    this.chosen = button;
    for (const b of this.entries.keys()) b.classList.toggle('chosen', b === button);
    this.page.replaceChildren(...this.show(this.entries.get(button)).filter(Boolean));
    this.page.scrollTop = 0;
  }

  /** Redessine ce que raconte la ligne choisie. */
  retell() { if (this.entries.has(this.chosen)) this.#pick(this.chosen); }

  /** Pose le contenu et choisit d'emblée la bonne ligne. */
  fill(children, first = null, empty = '') {
    this.shelf.replaceChildren(...children.filter(Boolean));
    const button = first ?? [...this.entries.keys()].find((b) => !b.disabled);
    if (button) this.#pick(button); else this.page.replaceChildren(h('p', { class: 'note' }, empty));
    this.first = button ?? null;
  }
}

export const section = (title, count) => h('h3', {}, title, count ? h('span', {}, `${count[0]} sur ${count[1]}`) : null);
