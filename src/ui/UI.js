import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { pc } from '../core/platform.js';
import { ROOMS } from '../data/rooms/index.js';
import { SHARD_ORDER, SHARDS, beaten, objective } from '../data/story.js';
import { completion, explored } from '../data/completion.js';
import { recap } from '../data/chronicle.js';
import { Hud } from './Hud.js';
import { Options } from './Options.js';
import { TouchControls } from './TouchControls.js';
import { Cinema } from './Cinema.js';
import { Dialogue } from './Dialogue.js';
import { BossBar } from './BossBar.js';
import { Herald } from './Herald.js';
import { LessonCard } from './LessonCard.js';
import { Chrono } from './Chrono.js';
import { FeatToast } from './FeatToast.js';
import { NightResult } from './NightResult.js';
import { Slots } from './Slots.js';
import { NewGame } from './NewGame.js';
import { Tomb } from './Tomb.js';
import { PitMenu, PitResult, Boon, Floor, standing } from './Depths.js';
import { Pit } from '../systems/Pit.js';
import { Download, Updates } from './Edition.js';
import { Pocket } from './Pocket.js';
import { homely } from '../pocket/offline.js';
import { Navigator } from './Navigator.js';
import { Notebook, NOTEBOOK } from './notebook/Notebook.js';
import { ShopScreen } from './shop/ShopScreen.js';
import { capOf } from './caps.js';
import { h, icon, wait, formatTime, plural } from './dom.js';

const PANELS = ['options', 'confirm', 'slots', 'mode', 'seed', 'trials', 'yard', 'pit', 'transfer', 'copies', 'download', 'pocket', 'updates', ...NOTEBOOK];      // s'ouvrent par-dessus un autre écran
const ENDINGS = {
  chanter: { title: 'Le royaume s’éveille', text: 'Nétherion chante de nouveau. Un peu faux, un peu trop fort. Personne ne s’en plaint.' },
  taire: { title: 'Le roi se tait', text: 'Tout est calme. Tout en bas, quelqu’un répète un prénom pour ne pas l’oublier.' },
  aube: { title: 'Fin de la treizième heure', text: 'Le lit est vide, et tiède. Le dessin montre un escalier qui monte. Là-haut, on attend une réponse.' },
  cloche: { title: 'Là-haut', text: 'Elle a cent sept ans, il en a quarante. En dessous, quelqu’un frappe encore. Au fond de la Fosse 13, un mur de briques attend.' },
  portes: { title: 'La porte est ouverte', text: 'On remonte en se tenant par la manche. En haut, on compte. Il manque des lampes au râtelier : on cherche encore.', true: true },
  quatorze: { title: 'La chanson entière', text: 'Ceux d’en bas chantent la question. Ceux d’en haut chantent la réponse. Il ne manque plus personne.', true: true },
};

/** L'interface HTML : ouvre et ferme les écrans, et compose les autres parties. */
export class UI {
  constructor(root) {
    this.root = root;
    this.actions = {};
    this.stack = [];          // écrans ouverts, le dernier est visible
    this.listening = false;   // on attend une touche à assigner
    this.screens = new Map([...root.querySelectorAll('[data-screen]')].map((el) => [el.dataset.screen, el]));
    this.veil = root.querySelector('.veil');
    this.touch = matchMedia('(pointer: coarse)').matches;
    document.documentElement.classList.toggle('touch', this.touch);
    if (this.touch) this.$('.press').textContent = 'Touche l’écran';

    this.hud = new Hud(this.$('.hud'), this.touch);
    this.pads = new TouchControls(this.$('.hud'));
    this.options = new Options(this.screens.get('options'), this.touch, this);
    this.slots = new Slots(this.screens.get('slots'), this.screens.get('transfer'), this.screens.get('copies'), this);
    this.fresh = new NewGame(this.screens.get('mode'), this.screens.get('seed'), this.screens.get('trials'), this);
    this.tomb = new Tomb(this.screens.get('tomb'), this.screens.get('yard'), this);
    this.pit = new PitMenu(this.screens.get('pit'));
    this.boon = new Boon(this.screens.get('boon'));
    this.sunk = new PitResult(this.screens.get('drowned'));
    this.floor = new Floor(this.$('.hud'));
    this.notebook = new Notebook(this.screens, this.$('.tabs.notebook'), (name) => this.open(name), () => this.eon(), (goal) => this.actions.voyage(goal), (kind) => this.actions.night(kind));
    this.shop = new ShopScreen(this.screens.get('shop'), this.$('.tabs.shop'));
    this.film = new Cinema(root, () => this.locked || !!this.current || this.talk.on);
    this.talk = new Dialogue(root, () => this.locked || !!this.current);
    this.boss = new BossBar(this.$('.hud'));
    this.herald = new Herald(root);
    this.lesson = new LessonCard(this.$('.hud'));
    this.chrono = new Chrono(this.$('.hud'));
    this.feats = new FeatToast(root, () => this.current || this.cinema);
    this.nightResult = new NightResult(this.screens.get('night'));
    this.navigator = new Navigator(this);
    this.#buttons();
    this.#comfort();
    if (pc) {
      document.documentElement.classList.add('pc');
      this.$('[data-leave]').hidden = false;
      this.$('[data-web]').hidden = true;
      this.updates = new Updates(this.screens.get('updates'), this.$('[data-updates]'), this);
      pc.onPhoto((name) => { audio.play('page'); bus.emit('message', { text: name ? 'Photo rangée dans tes images.' : 'La photo n’a pas pu être rangée.', seconds: 2.5 }); });
    } else {
      this.download = new Download(this.screens.get('download'));
      this.pocket = new Pocket(this.screens.get('pocket'), this.$('[data-pocket]'), this.$('[data-web]'));
    }
    bus.on('loading', (ratio) => this.$('.loading').style.setProperty('--done', ratio));
    bus.on('ready', () => this.$('.loading').classList.add('done'));
    // Entre deux régions, un cadran tourne si le chargement se fait attendre.
    const travel = this.$('.travel');
    let slow = 0;
    bus.on('travelling', () => { clearTimeout(slow); slow = setTimeout(() => travel.classList.add('show'), 450); });
    bus.on('entered', () => { clearTimeout(slow); travel.classList.remove('show'); });
  }

  $(selector) { return this.root.querySelector(selector); }
  get current() { return this.stack.at(-1) ?? null; }
  get cinema() { return this.film.on; }
  /** L'écran ouvert l'a été depuis le jeu. */
  get paused() { return this.stack[0] === 'pause' || this.stack[0] === 'recap' || this.stack[0] === 'shop' || NOTEBOOK.includes(this.stack[0]); }
  /** Tourne les onglets de l'écran ouvert, s'il en a. */
  get flip() { return this.notebook.name ? this.notebook.flip : this.current === 'shop' ? this.shop.flip : this.current === 'options' ? (step) => this.options.flip(step) : null; }
  /** Où se trouve Eon, et s'il reprendrait la partie à cet endroit ; branchés par main.js. */
  eon() { return { x: 0, y: 0 }; }
  restarts() { return false; }

  // --- Écrans ---------------------------------------------------------------

  open(name) {
    // Les panneaux se superposent ; titre, menu, pause et fin remplacent tout.
    if (!PANELS.includes(name)) this.stack = [];
    // Une page du carnet prend la place de la précédente.
    if (NOTEBOOK.includes(name) && NOTEBOOK.includes(this.current)) this.stack.pop();
    this.stack.push(name);
    this.#render();
  }

  close() { this.stack = []; this.#render(); }

  back() {
    if (this.stack.length > 1) { this.stack.pop(); audio.play('back'); this.#render(); }
    else if (this.paused) this.actions.resume();
  }

  /** Pose une question à deux réponses ; `then` si c'est oui. */
  ask({ title, text, no, yes }, then) {
    const screen = this.screens.get('confirm');
    screen.setAttribute('aria-label', title);
    screen.querySelector('h2').textContent = title;
    screen.querySelector('p').textContent = text;
    screen.querySelector('[data-back]').textContent = no;
    const go = screen.querySelector('[data-yes]');
    go.textContent = yes;
    go.onclick = then;
    this.open('confirm');
  }

  #render() {
    const { current } = this;
    for (const [name, el] of this.screens) el.hidden = name !== current;
    this.pads.release();
    this.notebook.turn(current);
    this.shop.turn(current === 'shop');
    if (!current) { document.activeElement?.blur?.(); return; }
    if (current === 'menu') this.#refreshMenu();
    if (current === 'options') this.options.refresh();
    if (current === 'pause') this.#refreshPause();
    if (current === 'slots') this.slots.refresh();
    if (current === 'mode') this.fresh.refresh();
    if (current === 'pit') this.pit.refresh();
    if (current === 'pocket') this.pocket.refresh();
    if (current === 'options') this.options.focus();
    else ((current === 'shop' ? this.shop.first : this.notebook.first) ?? this.screens.get(current).querySelector('[data-first]:not([hidden])') ?? this.navigator.items[0])?.focus({ preventScroll: true });
  }

  #refreshMenu() {
    const button = this.$('[data-continue]'), slot = save.last, data = slot && save.peek(slot);
    button.disabled = !data;
    button.querySelector('small').textContent = data
      ? `${(ROOMS[data.room] ?? ROOMS.seuil).title}, ${completion(data)} %, ${formatTime(data.playTime)}`
      : 'Aucune partie sauvegardée';
    // Une app toute neuve n'a pas encore de partie, mais on peut y ramener la sienne.
    const load = this.$('[data-load]'), empty = !save.any;
    load.hidden = empty && !homely && !pc;
    load.replaceChildren(empty ? 'Ramener une partie' : 'Charger une partie', ...(empty ? [h('small', {}, 'Depuis un autre appareil')] : []));
    const { running, best } = Pit;
    this.$('[data-pit] small').textContent = running ? `Descente en cours, étage ${running.pit.depth}` : best ? `Record : étage ${best}` : 'Tomber, choisir, recommencer';
  }

  /** La pause dit où on en est avant de proposer quoi que ce soit. */
  #refreshPause() {
    const deep = !!save.data.pit, pause = this.screens.get('pause');
    for (const [action, off] of [['[data-world]', deep], ['[data-action=lantern]', deep], ['[data-action=abandon]', !deep]]) pause.querySelector(action).hidden = off;
    if (deep) { this.$('.standing').replaceChildren(...standing(save.data)); return; }
    const { data } = save, room = ROOMS[data.room] ?? ROOMS.seuil, step = objective(), count = step.count?.();
    this.$('.standing').replaceChildren(
      h('strong', {}, room.title),
      h('p', { class: 'goal' }, step.text, count ? h('small', {}, `${count[0]} sur ${count[1]}`) : null),
      h('div', { class: 'cadran' }, ...SHARD_ORDER.map((id) => (beaten(id) ? icon(`cadran-${id}`) : h('i', { 'aria-label': 'Éclat manquant' }))).map((el, i) => { if (beaten(SHARD_ORDER[i])) el.title = SHARDS[SHARD_ORDER[i]].name; return el; })),
      h('p', { class: 'note' }, `${completion(data)} % accompli, ${Math.round(explored(data) * 100)} % exploré, ${formatTime(data.playTime)}.`),
      h('p', { class: 'note' }, !save.persistent ? 'Ton navigateur bloque la sauvegarde. Emporte ta partie avant de fermer.' : this.restarts() ? 'Partie sauvegardée. Tu reprendras exactement ici.' : 'Partie sauvegardée. Tu reprendras au dernier endroit sûr.'),
    );
  }

  showHud(on) {
    this.hud.show(on);
    if (on) this.pads.refresh(); else this.pads.release();
  }

  /** « Jusqu'ici… » : trois phrases, pour qui a laissé passer du temps. */
  recap() {
    const { who, learnt, next } = recap(), told = this.screens.get('recap').querySelector('.told');
    told.replaceChildren(h('p', {}, who), h('p', {}, h('small', {}, 'La dernière chose apprise'), learnt), h('p', { class: 'next' }, h('small', {}, 'Et maintenant'), next));
    this.open('recap');
  }

  ending({ ending, playTime, kills, deaths, items }) {
    const { name } = save.data;
    const { title, text, true: real } = ENDINGS[ending], screen = this.screens.get('ending');
    screen.querySelector('.real').hidden = !real;
    screen.querySelector('h2').textContent = title;
    screen.querySelector('.tale').textContent = name && real ? `${text} Merci, ${name}.` : text;
    this.$('.stats').textContent = `Temps de jeu : ${formatTime(playTime)}. ${plural(kills, 'créature')} vaincue${kills > 1 ? 's' : ''}, ${deaths ? plural(deaths, 'chute') : 'aucune chute'}. ${plural(items, 'trésor')}, ${completion(save.data)} % accompli.`;
    this.open('ending');
    screen.scrollTop = 0;                            // on commence par le début, pas par les boutons
    this.locked = true;                              // le temps de lire, même en martelant une touche
    setTimeout(() => { this.locked = false; }, 1500);
  }

  /** Le bilan d'une nuit. */
  night(told) {
    this.nightResult.show(told);
    this.open('night');
    this.locked = true;
    setTimeout(() => { this.locked = false; }, 700);
  }

  /** La partie est finie pour de bon. */
  perished(grave, options) {
    this.showHud(false);
    this.tomb.show(grave, options);
    this.open('tomb');
    this.locked = true;
    setTimeout(() => { this.locked = false; }, 1200);
  }

  /** Trois cartes à choisir ; un court verrou, pour ne pas en prendre une en finissant de se battre. */
  choose(told, pick) {
    this.boon.show(told, pick);
    this.open('boon');
    this.locked = true;
    setTimeout(() => { this.locked = false; }, 550);
  }

  /** Une descente est finie. */
  drowned(told) {
    this.showHud(false);
    this.sunk.show(told);
    this.open('drowned');
    this.locked = true;
    setTimeout(() => { this.locked = false; }, 900);
  }

  #buttons() {
    this.root.addEventListener('click', (e) => {
      if (this.locked) return;
      const button = e.target.closest('button');
      if (!button) { if (this.current === 'title') this.actions.start(); return; }
      const { action, open } = button.dataset;
      audio.unlock();
      if (action) { if (action !== 'start') audio.play('select'); this.actions[action]?.(); }
      else if (open) { audio.play('select'); this.open(open === 'notebook' ? this.notebook.last : open); }
      else if ('back' in button.dataset) this.back();
    });
    // Une souris posée là n'a rien choisi : quand une page s'ouvre sous elle, le choix reste au clavier ou à la manette.
    let spot = '';
    const moved = (e) => { const now = `${e.screenX} ${e.screenY}`, fresh = now !== spot; spot = now; return fresh; };
    window.addEventListener('pointermove', moved, true);
    window.addEventListener('pointerdown', moved, true);
    this.root.addEventListener('pointerover', (e) => {
      if (!moved(e)) return;
      const button = e.target.closest('.screen :is(button:not(:disabled), a[href])');
      // Sur une étagère, on choisit d'un clic : sinon, en allant vers « Acheter », la souris change d'article en route.
      if (button && !button.closest('.shelf') && !this.listening && button.tabIndex >= 0 && e.pointerType === 'mouse' && document.activeElement !== button && document.activeElement?.tagName !== 'TEXTAREA') button.focus({ preventScroll: true });
    });
  }

  /** Réglages qui touchent toute l'interface. */
  #comfort() {
    const page = document.documentElement;
    const apply = () => {
      page.dataset.text = settings.get('text');
      page.classList.toggle('calm', settings.is('flashes', 'off'));
      page.classList.toggle('lit', settings.get('bright') !== 100);
      page.style.setProperty('--bright', settings.get('bright') / 100);
      this.$('.fps').hidden = !settings.is('fps', 'on');
    };
    apply();
    bus.on('settings', apply);
    // Les touches qui tournent les onglets, telles qu'on les a sous la main.
    const flips = () => { for (const b of this.root.querySelectorAll('[data-flip]')) { const back = b.dataset.flip === '-1'; b.replaceChildren(capOf(input.device === 'manette' ? (back ? 'B4' : 'B5') : back ? 'KeyQ' : 'KeyE')); } };
    flips();
    bus.on('device', () => { page.classList.toggle('gamepad', input.device === 'manette'); this.hud.refresh(); flips(); });
    bus.on('settings', ({ key }) => { if (key === 'buttons') { flips(); this.hud.refresh(); } });
    bus.on('fps', (n) => { this.$('.fps').textContent = `${n} i/s`; });
  }

  // --- Transitions ----------------------------------------------------------

  async cover() { this.locked = true; this.veil.classList.add('on'); await wait(520); }
  async uncover() { this.veil.classList.remove('on'); await wait(520); this.locked = false; }
}
