import { DEPTH } from '../data/constants.js';
import { view } from '../core/viewport.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';

const PROUD = 0.55;           // part du temps suspendu que les gardiens n'attendent pas

/**
 * Le Suspens : tout s'arrête, sauf Eon. `flow` donne le temps du monde, qui ne coule
 * plus ; `clock` est son horloge, en millisecondes, pour ce qui se règle dessus.
 */
export class Stillness {
  constructor(scene) {
    this.scene = scene;
    this.left = 0;
    this.total = 1;
    this.clock = scene.time.now;
    this.tick = 0;
    this.veil = scene.add.rectangle(0, 0, 8, 8, 0x8fb8ff, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.foreground + 2).setAlpha(0).setBlendMode(Phaser.BlendModes.MULTIPLY);
  }

  get active() { return this.left > 0; }
  /** Les gardiens connaissent le tour : ils repartent avant les autres. */
  holds(foe) { return this.active && (!foe.stats.boss || this.left > this.total * PROUD); }

  start(seconds) {
    this.left = this.total = seconds;
    this.tick = 0;
    audio.play('suspens');
    audio.duck(seconds, 0.12);
    bus.emit('cast', { id: 'suspens', on: true, seconds });
  }

  stop() {
    if (!this.active) return;
    this.left = 0;
    audio.play('reprise');
    bus.emit('cast', { id: 'suspens', on: false });
  }

  /** Fait avancer le Suspens, et rend le temps que vit le monde. */
  flow(dt) {
    if (this.active) {
      this.left -= dt;
      if ((this.tick -= dt) <= 0) { this.tick = this.left < 1 ? 0.25 : 0.5; audio.play('tic', { near: 0.7, rate: this.left < 1 ? 1.3 : 1 }); }
      if (this.left <= 0) { this.left = 0.0001; this.stop(); }
    }
    const goal = this.active ? 0.5 : 0;
    this.veil.setSize(view.width, view.height).setAlpha(this.veil.alpha + (goal - this.veil.alpha) * Math.min(1, dt * 10));
    const world = this.active ? 0 : dt;
    this.clock += world * 1000;
    return world;
  }
}
