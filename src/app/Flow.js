import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save, PIT } from '../core/save.js';
import { pc } from '../core/platform.js';
import { wait } from '../ui/dom.js';
import { deal, sprout } from '../data/mix/shuffle.js';
import { Nights } from '../systems/Nights.js';
import { Pit } from '../systems/Pit.js';

const AWAY = 10 * 60e3;       // une absence plus longue mérite un rappel de l'histoire

/** Enchaînement des écrans : titre → menu → ouverture → jeu → pause → fin du chapitre. */
export class Flow {
  constructor(game, ui) {
    this.scenes = game.scene;
    this.ui = ui;
    this.state = 'loading';
    this.moving = false;     // une transition est en cours

    ui.actions = {
      start: () => this.showMenu(),
      continueGame: () => { if (save.last) this.play(save.last); },
      newGame: () => (save.any ? this.#choose('new') : ui.fresh.ask(1)),
      loadGame: () => this.#choose('load'),
      begin: (slot) => ui.fresh.ask(slot),
      newStory: (slot, trials) => this.newGame(slot, { trials }),
      newMix: (slot, seed, trials) => this.newGame(slot, { trials, mix: deal(seed) }),
      newCycle: (slot, old, trials) => this.newGame(slot, { trials, old }),
      again: () => this.#again(),
      pit: () => ui.open('pit'),
      descend: () => this.play(PIT),
      dive: () => this.#askDive(),
      abandon: () => ui.ask({ title: 'Lâcher la corde ?', text: 'La descente s’arrête là. Le Puits garde tout, sauf ton record.', no: 'Tenir bon', yes: 'Lâcher' }, () => this.#world.pit.lost(true)),
      yard: () => { ui.tomb.list(); ui.open('yard'); },
      play: (slot) => this.play(slot),
      resume: () => this.resume(),
      voyage: (goal) => { this.resume(); bus.emit('voyage', goal); },
      night: (kind) => { this.resume(); bus.emit('night-begin', kind); },
      nightAgain: () => this.#fromNight((scene) => Nights.wake(scene, this.lastNight)),
      nightOver: () => this.#fromNight((scene) => Nights.wake(scene)),
      lantern: () => this.#askLantern(),
      quit: () => this.quitToMenu(),
      keepExploring: () => this.keepExploring(),
      leave: () => ui.ask({ title: 'Quitter le jeu ?', text: 'Ta partie est rangée. Eon gardera la lanterne allumée.', no: 'Rester', yes: 'Quitter' }, () => pc?.quit()),
    };
    this.roaming = false;    // la salle suivante se charge

    bus.on('travelling', () => { this.roaming = true; });
    bus.on('entered', () => { this.roaming = false; this.landed?.(); if (this.owed) { this.owed = false; this.pause(); } });
    bus.on('pause-request', (screen) => this.pause(screen));
    bus.on('chapter-end', (info) => this.ending(info));
    bus.on('night-end', (told) => this.#nightEnd(told));
    bus.on('perished', (told) => this.#perished(told));
    bus.on('drowned', (told) => this.#drowned(told));
    bus.on('boon', (told) => this.#boon(told));
    bus.on('intro-end', () => this.#afterIntro());
    bus.on('cinema', (on) => { if (this.state === 'playing') { input.clear(); input.enabled = !on; } });
    window.addEventListener('blur', () => this.pause());
    window.addEventListener('gamepaddisconnected', () => { if (input.device === 'manette') this.pause(); });       // piles vides, fil arraché
    document.addEventListener('visibilitychange', () => document.hidden && this.pause());
    // Onglet fermé en pleine partie : on range ce qu'on peut.
    window.addEventListener('pagehide', () => { if (['playing', 'paused', 'choosing'].includes(this.state)) save.commit(); });
  }

  get #world() { return this.scenes.getScene('Game'); }

  async #transition(change) {
    if (this.moving) return;
    this.moving = true;
    input.enabled = false;
    input.clear();
    await this.ui.cover();
    await change();
    await this.ui.uncover();
    this.moving = false;
  }

  showTitle() {
    this.state = 'title';
    this.scenes.start('Title');
    this.ui.open('title');
    this.ui.uncover();
  }

  showMenu() {
    audio.unlock();
    audio.play('select');
    this.state = 'menu';
    this.ui.open('menu');
    if (this.ui.updates?.fresh) this.ui.open('updates');      // il vient de se mettre à jour : voilà ce qui change
  }

  #choose(mode) { this.ui.slots.mode = mode; this.ui.open('slots'); }

  /** Nouvelle partie : la cinématique d'ouverture, puis le réveil d'Eon. `start` : ce que veut `save.reset`. */
  newGame(slot, start = {}) {
    return this.#transition(() => {
      pc?.keep();                              // sur PC, une copie de ce qu'il y avait là
      if (start.old) this.bag = start.old;
      save.reset(slot, start);
      this.ui.close();
      this.ui.showHud(false);
      this.scenes.stop('Title');
      this.scenes.stop('Game');
      this.scenes.start('Intro');
      this.state = 'intro';
    });
  }

  /** Reprend une partie là où on l'avait laissée. */
  play(slot) {
    if (this.moving || !save.load(slot)) return undefined;
    const { pit, playedAt, playTime } = save.data, away = !pit && (playedAt ? playTime > 120 && Date.now() - playedAt > AWAY : playTime > 600);
    return this.#transition(async () => { this.ui.close(); await this.#enterWorld({ resumed: true }); if (away) this.#remind(); });
  }

  /** On a eu le temps d'oublier : le monde attend derrière trois phrases. */
  #remind() {
    this.state = 'paused';
    this.scenes.pause('Game');
    input.enabled = false;
    this.ui.recap();
  }

  #afterIntro() {
    if (this.state !== 'intro') return undefined;
    return this.#transition(() => { this.scenes.stop('Intro'); return this.#enterWorld({ waking: true }); });
  }

  /** Résolue quand la salle est chargée et prête à être montrée. */
  #arrival() { this.roaming = true; return Promise.race([new Promise((done) => { this.landed = done; }), wait(25000)]); }

  async #enterWorld(data) {
    this.scenes.stop('Title');
    const there = this.#arrival();
    this.scenes.start('Game', data);
    await there;
    this.state = 'playing';
    this.ui.showHud(true);
    input.enabled = !this.ui.cinema;
  }

  /** `screen` : 'pause', 'map', 'shop' ou 'bag' (la dernière page ouverte du carnet). */
  pause(screen = 'pause') {
    if (this.state !== 'playing' || this.moving || this.ui.cinema) return;
    if (this.roaming) { this.owed = true; return; }      // on ne fige pas une salle qui se charge
    this.state = 'paused';
    this.scenes.pause('Game');
    this.#world.keeper.write();
    input.enabled = false;
    input.clear();
    audio.play({ pause: 'back', shop: 'boutique' }[screen] ?? 'page');
    this.ui.open(screen === 'bag' ? this.ui.notebook.last : screen);
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.ui.close();
    input.clear();
    input.enabled = !this.ui.cinema;
    this.scenes.resume('Game');
  }

  // --- Rentrer à la lanterne ----------------------------------------------------------

  #askLantern() {
    this.ui.ask({ title: 'Rentrer à la lanterne ?', text: 'Eon retourne au dernier endroit sûr. Tu gardes tout ce que tu as ramassé. Les ennemis, eux, se relèvent.', no: 'Rester ici', yes: 'Rentrer' }, () => this.#restart());
  }

  keepExploring() { return this.#restart(); }

  /** Recommence la salle depuis la dernière lanterne. */
  #restart() {
    return this.#transition(() => {
      this.ui.close();
      const there = this.#arrival();
      this.#world.story.resume();
      this.state = 'playing';
      return there;
    });
  }

  // --- Les nuits -------------------------------------------------------------------------

  /** Le dernier gardien est tombé, ou Eon : le bilan, sur fond de nuit. */
  #nightEnd(told) {
    if (this.state !== 'playing') return;
    this.state = 'ending';
    this.lastNight = told.kind;
    input.enabled = false;
    input.clear();
    audio.music('titre', { fade: 2 });
    this.ui.night(told);
  }

  #fromNight(leave) {
    if (this.state !== 'ending') return undefined;
    return this.#transition(() => {
      this.ui.close();
      const there = this.#arrival();
      leave(this.#world);
      this.state = 'playing';
      input.enabled = true;
      return there;
    });
  }

  // --- Une seule vie ------------------------------------------------------------------------

  #perished({ grave, rules }) {
    if (this.state !== 'playing') return;
    this.state = 'ending';
    this.last = { rules, slot: save.slot };
    input.enabled = false;
    input.clear();
    audio.music('titre', { fade: 3 });
    this.ui.perished(grave, { again: !rules.trials.cycle || !!this.bag });
  }

  /** La même partie, les mêmes règles ; au Grand Mélange, un autre tirage. */
  #again() {
    if (this.state !== 'ending' || !this.last) return undefined;
    const { rules: { trials, mix }, slot } = this.last;
    return this.newGame(slot, { trials, mix: mix ? deal(sprout()) : null, old: trials.cycle ? this.bag : null });
  }

  // --- Le Puits ------------------------------------------------------------------------------

  /** Repartir du bord efface la descente en cours : on demande avant. */
  #askDive() {
    if (this.state !== 'ending' && Pit.running) this.ui.ask({ title: 'Recommencer du bord ?', text: `Ta descente en est à l’étage ${Pit.running.pit.depth}. Elle sera perdue.`, no: 'La garder', yes: 'Recommencer' }, () => this.#dive());
    else this.#dive();
  }

  #dive() {
    return this.#transition(() => {
      Pit.start(this.ui.fresh.trials.now);
      this.ui.close();
      this.scenes.stop('Game');
      return this.#enterWorld({});
    });
  }

  /** L'étage est fini : trois cartes. S'il y a une autre main derrière, elle arrive avant qu'on reprenne. */
  #boon(told) {
    this.hand = told;
    if (this.state === 'playing') { this.scenes.pause('Game'); input.enabled = false; input.clear(); }
    this.state = 'choosing';
    this.ui.choose(told, async (card) => {
      await told.taken(card);
      if (this.hand !== told || this.state !== 'choosing') return;
      this.state = 'paused';
      this.resume();
    });
  }

  #drowned(told) {
    if (!['playing', 'paused'].includes(this.state)) return;
    this.scenes.pause('Game');
    this.state = 'ending';
    input.enabled = false;
    input.clear();
    audio.music('titre', { fade: 3 });
    this.ui.drowned(told);
  }

  quitToMenu() {
    return this.#transition(() => {
      save.commit();
      this.scenes.stop('Game');
      this.scenes.start('Title');
      this.ui.showHud(false);
      this.state = 'menu';
      this.ui.open('menu');
    });
  }

  ending(stats) {
    if (this.state !== 'playing') return;
    this.state = 'ending';
    input.enabled = false;
    input.clear();
    audio.music('titre', { fade: 4 });
    this.ui.ending(stats);
  }
}
