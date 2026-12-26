import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { CHOICES, RANGES, settings } from '../core/settings.js';
import { fullscreen, pc } from '../core/platform.js';
import { bus } from '../core/bus.js';
import { DIFFICULTY } from '../data/difficulty.js';
import { h } from './dom.js';
import { KeyTable } from './KeyTable.js';

const held = () => input.pads.length > 0;
// Chaque réglage : son nom, ses choix en toutes lettres, et ce qu'il change vraiment.
const CATEGORIES = [
  ['jeu', 'Jeu', [
    { key: 'difficulty', label: 'Difficulté', names: Object.fromEntries(Object.entries(DIFFICULTY).map(([k, d]) => [k, d.name])), about: { balade: 'Pour l’histoire : Eon encaisse mieux, les ennemis tombent plus vite, les gardiens prennent leur temps.', aventure: 'L’équilibre voulu. Ça pique, mais les gardiens laissent le temps de lire leurs coups.', abime: 'Des ennemis vifs, nombreux et rancuniers. Tu l’auras cherché.' } },
    { key: 'hints', label: 'Conseils à l’écran', names: { on: 'Affichés', off: 'Masqués' }, about: 'Les rappels de touches, au moment où ils servent.' },
    { key: 'sprint', label: 'Courir', names: { maj: 'En gardant Maj', toujours: 'Tout le temps' }, about: { maj: 'Maj gardé : courir. Maj bref : esquiver.', toujours: 'Eon court dès qu’il avance, et Maj ne sert plus qu’à esquiver.' }, when: (touch) => !touch },
    { key: 'chrono', label: 'Chrono', names: { on: 'Affiché', off: 'Masqué' }, about: 'Le temps de jeu en haut de l’écran, et l’écart avec ton meilleur passage à chaque gardien.' },
    { key: 'text', label: 'Taille du texte', names: { petit: 'Petite', normal: 'Normale', grand: 'Grande' }, about: 'Dialogues, menus et jauges.' },
    { key: 'pads', label: 'Taille des boutons', names: { petits: 'Petits', normaux: 'Normaux', grands: 'Grands' }, about: 'Les boutons du jeu sur l’écran tactile.', when: (touch) => touch },
    { key: 'buzz', label: 'Vibrations', names: { on: 'Activées', off: 'Coupées' }, about: 'Le téléphone ou la manette tremble quand un coup porte.', when: (touch) => (touch && !!navigator.vibrate) || held() },
    { key: 'stick', label: 'Sensibilité du stick', names: { petite: 'Vive', normale: 'Normale', grande: 'Douce' }, about: { petite: 'Eon part au moindre geste.', normale: 'Un peu pour marcher, à fond pour courir.', grande: 'Pour un stick fatigué, qui bouge tout seul.' }, when: held },
    { key: 'buttons', label: 'Dessin des boutons', names: { auto: 'Automatique', xbox: 'Xbox', sony: 'PlayStation', nintendo: 'Switch' }, about: 'Ce que montrent les conseils. Automatique suit la manette branchée.', when: held },
  ]],
  ['son', 'Son', [
    { key: 'volume', label: 'Volume général', about: 'Tout, d’un seul geste.' },
    { key: 'music', label: 'Musique et ambiance', about: 'L’orchestre, le vent, les gouttes et le feu.' },
    { key: 'sfx', label: 'Effets sonores', about: 'Les pas, les coups, les créatures et les menus.' },
  ]],
  ['image', 'Image', [
    { key: 'fullscreen', label: 'Plein écran' },
    { key: 'image', label: 'Finesse de l’image', names: { auto: 'Automatique', fine: 'Fine', moyenne: 'Moyenne', legere: 'Légère' }, about: { auto: 'Le jeu allège l’image tout seul si l’appareil peine.', fine: 'Les décors glissent au pixel d’écran près.', moyenne: 'Un bon compromis pour un appareil fatigué.', legere: 'Le plus rapide. Les défilements avancent par pixels entiers.' } },
    { key: 'effects', label: 'Lumières', names: { full: 'Complètes', reduced: 'Réduites' }, about: 'L’ombre autour des lanternes, les reflets et les rais de lumière.' },
    { key: 'particles', label: 'Particules', names: { toutes: 'Toutes', moins: 'Moins', aucune: 'Aucune' }, about: 'Poussière, spores, braises et étincelles.' },
    { key: 'shake', label: 'Secousses', names: { normales: 'Normales', douces: 'Douces', aucune: 'Aucune' }, about: 'L’écran qui tremble quand ça cogne.' },
    { key: 'flashes', label: 'Éclairs', names: { on: 'Normaux', off: 'Adoucis' }, about: 'Les flashs blancs et rouges des coups et des cinématiques.' },
    { key: 'bright', label: 'Luminosité', about: 'Monte-la si les recoins restent trop noirs.' },
    { key: 'light', label: 'Éclairage', names: { vive: 'Vivant', simple: 'Simple' }, about: { vive: 'Chaque flamme a sa couleur, les pierres du relief, et tout ce qui bouge fait de l’ombre. S’allège tout seul si le jeu ralentit.', simple: 'Le même que dans un navigateur, pour les petites cartes graphiques.' }, when: () => !!pc },
    { key: 'halo', label: 'Halos', names: { pleins: 'Pleins', legers: 'Légers', aucun: 'Aucun' }, about: 'Ce qui brille déborde sur ce qui l’entoure. Demande une vraie carte graphique.', when: () => !!pc },
    { key: 'fps', label: 'Images par seconde', names: { on: 'Affichées', off: 'Masquées' }, about: 'Un petit compteur en haut de l’écran.' },
  ]],
  ['commandes', 'Commandes', []],
  ...(pc ? [['pc', 'Ordinateur', [
    { key: 'updates', label: 'Mises à jour', names: { auto: 'Automatiques', main: 'À la main' }, about: { auto: 'Elles se téléchargent pendant que tu joues et s’installent quand tu quittes.', main: 'Le jeu te prévient dans le menu, et c’est toi qui décides.' } },
    { label: 'Nouveautés et versions', said: 'Ouvrir', run: (ui) => ui.open('updates'), about: 'Ce qui a changé, et le bouton pour chercher une mise à jour.' },
    { label: 'Prendre une photo', said: 'F12', run: () => pc.shoot(), about: 'À n’importe quel moment du jeu. Elle va dans tes images, dossier Netherion.' },
    { label: 'Photos du jeu', said: 'Ouvrir le dossier', run: () => pc.photos(), about: 'Tout ce que F12 a rangé.' },
  ]]] : []),
];

/** L'écran des options : ses onglets, et une phrase qui explique le réglage choisi. */
export class Options {
  constructor(root, touch, ui) {
    this.root = root;
    this.touch = touch;
    this.ui = ui;
    this.box = root.querySelector('.rows');
    this.note = root.querySelector('.about');
    this.keys = new KeyTable(ui, (text) => { this.note.textContent = text; });
    this.tabs = new Map(CATEGORIES.map(([id, label]) => [id, h('button', { type: 'button', 'data-category': id, tabIndex: -1, onclick: () => { audio.play('page'); this.show(id); this.focus(); } }, label)]));
    root.querySelector('.tabs div').append(...this.tabs.values());
    for (const b of root.querySelectorAll('[data-flip]')) b.addEventListener('click', () => this.flip(Number(b.dataset.flip)));
    this.category = 'jeu';
    root.addEventListener('focusin', (e) => this.#explain(e.target));
    bus.on('fullscreen', () => { if (this.category === 'image') this.#again(); });
    for (const change of ['gamepadconnected', 'gamepaddisconnected']) window.addEventListener(change, () => { if (['commandes', 'jeu'].includes(this.category) && !root.hidden) this.#again(); });
  }

  refresh() { this.show(this.category); }
  /** Redessine sans perdre la ligne où l'on était. */
  #again() {
    const at = [...this.box.querySelectorAll('button, input')].indexOf(document.activeElement);
    this.show(this.category);
    if (at >= 0) (this.box.querySelectorAll('button, input')[at] ?? this.box.querySelector('button, input'))?.focus({ preventScroll: true });
  }
  focus() { this.box.querySelector('button, input')?.focus({ preventScroll: true }); }

  flip(step) {
    const ids = CATEGORIES.map(([id]) => id);
    audio.play('page');
    this.show(ids[(ids.indexOf(this.category) + step + ids.length) % ids.length]);
    this.focus();
  }

  show(category) {
    this.category = category;
    this.rows = new Map();
    for (const [id, tab] of this.tabs) tab.setAttribute('aria-selected', String(id === category));
    this.root.dataset.category = category;
    this.note.textContent = '';
    if (category === 'commandes') { this.box.replaceChildren(...this.keys.build(this.touch)); return; }
    const [, , list] = CATEGORIES.find(([id]) => id === category);
    this.box.replaceChildren(...list.filter((r) => !r.when || r.when(this.touch)).map((r) => (r.key in RANGES ? this.#slider(r) : r.key === 'fullscreen' ? this.#fullscreen(r) : r.run ? this.#action(r) : this.#choice(r))).filter(Boolean));
  }

  #explain(target) {
    const row = this.rows.get(target);
    if (row) this.note.textContent = typeof row.about === 'object' ? row.about[settings.get(row.key)] : row.about ?? '';
    else if (target.dataset.bind === undefined) this.note.textContent = '';
  }

  #slider(row) {
    const [min, max] = RANGES[row.key], out = h('output', {}, `${settings.get(row.key)} %`);
    const slider = h('input', { type: 'range', id: `opt-${row.key}`, min, max, step: 5, 'data-row': row.key, oninput: () => {
      settings.set(row.key, Number(slider.value));
      out.textContent = `${slider.value} %`;
      if (row.key !== 'music' && row.key !== 'bright') audio.play('move');
    } });
    slider.value = settings.get(row.key);
    this.rows.set(slider, row);
    return h('label', {}, row.label, h('span', {}, slider, out));
  }

  #choice(row) {
    const said = h('span', {}, row.names[settings.get(row.key)]), order = Object.keys(row.names);
    const button = h('button', { type: 'button', class: 'choice', 'data-row': row.key, onclick: () => button.turn(1) }, row.label, said);
    /** Choix suivant ou précédent : flèches, manette ou clic. */
    button.turn = (way) => {
      const list = order.filter((k) => CHOICES[row.key].includes(k));
      settings.set(row.key, list[(list.indexOf(settings.get(row.key)) + way + list.length) % list.length]);
      said.textContent = row.names[settings.get(row.key)];
      audio.play('move');
      this.#explain(button);
    };
    this.rows.set(button, row);
    return button;
  }

  #action(row) {
    const button = h('button', { type: 'button', onclick: () => { audio.play('select'); row.run(this.ui); } }, row.label, h('span', {}, row.said));
    this.rows.set(button, row);
    return button;
  }

  #fullscreen(row) {
    if (!fullscreen.possible) return null;
    const said = h('span', {}, fullscreen.on ? 'Activé' : 'Désactivé');
    return h('button', { type: 'button', 'data-row': 'fullscreen', onclick: async () => { if (!await fullscreen.toggle()) said.textContent = 'Refusé : essaie au clavier'; } }, row.label, said);
  }
}
