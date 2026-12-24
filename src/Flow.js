import { bus } from './core/bus.js';
import { audio } from './core/audio.js';
import { input } from './core/input.js';
import { save } from './core/save.js';

/** Enchaînement des écrans : titre → menu → ouverture → jeu → pause → fin du prologue. */
export class Flow {
  constructor(game, ui) {
    this.scenes = game.scene;
    this.ui = ui;
    this.state = 'loading';
    this.moving = false;     // une transition est en cours

    ui.actions = {
      start: () => this.showMenu(),
      newGame: () => (save.exists() ? ui.open('confirm') : this.newGame()),
      confirmNewGame: () => this.newGame(),
      continueGame: () => { if (save.load()) this.play(); },
      resume: () => this.resume(),
      quit: () => this.quitToMenu(),
      keepExploring: () => this.keepExploring(),
    };
    bus.on('pause-request', () => this.pause());
    bus.on('prologue-end', (info) => this.ending(info));
    bus.on('intro-end', () => this.#afterIntro());
    bus.on('cinema', (on) => { if (this.state === 'playing') { input.clear(); input.enabled = !on; } });
    window.addEventListener('blur', () => this.pause());
    document.addEventListener('visibilitychange', () => document.hidden && this.pause());
  }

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
  }

  /** Nouvelle partie : la cinématique d'ouverture, puis le réveil d'Eon. */
  newGame() {
    return this.#transition(() => {
      save.reset();
      this.ui.close();
      this.scenes.stop('Title');
      this.scenes.start('Intro');
      this.state = 'intro';
    });
  }

  play() {
    return this.#transition(() => { this.ui.close(); this.#enterWorld(); });
  }

  #afterIntro() {
    if (this.state !== 'intro') return undefined;
    return this.#transition(() => { this.scenes.stop('Intro'); this.#enterWorld({ waking: true }); });
  }

  #enterWorld(data) {
    this.scenes.stop('Title');
    this.scenes.start('Game', data);
    this.state = 'playing';
    this.ui.showHud(true);
    input.enabled = true;
  }

  pause() {
    if (this.state !== 'playing' || this.moving || this.ui.cinema) return;
    this.state = 'paused';
    this.scenes.pause('Game');
    input.enabled = false;
    input.clear();
    audio.play('back');
    this.ui.open('pause');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.ui.close();
    input.clear();
    input.enabled = true;
    this.scenes.resume('Game');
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

  ending({ playTime }) {
    if (this.state !== 'playing') return;
    this.state = 'ending';
    input.enabled = false;
    input.clear();
    audio.music('titre', { fade: 4 });
    this.ui.ending(playTime);
  }

  keepExploring() {
    return this.#transition(() => {
      this.ui.close();
      this.scenes.getScene('Game').resumeAfterEnding();
      this.state = 'playing';
      input.enabled = true;
    });
  }
}
