import { TILE, DEPTH } from '../config/constants.js';

const REACH = 24;

/** Lanterne d'écho : s'allume au passage d'Eon et sert de point de reprise. */
export class Lantern {
  constructor(scene, lighting, { id, x, y }, lit) {
    this.scene = scene;
    this.id = id;
    this.x = x * TILE;
    this.y = y * TILE;
    this.lit = false;
    scene.add.image(this.x, this.y + 1, 'lantern').setOrigin(0.5, 1).setDepth(DEPTH.props);
    this.light = lighting.add({ x: this.x, y: this.y - 30, radius: 46, power: 0.5, flicker: 0.05 });
    this.halo = scene.add.image(this.x, this.y - 30, 'glow-cyan').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0);
    this.flame = scene.add.sprite(this.x, this.y - 21, 'flame').setOrigin(0.5, 1).setDepth(DEPTH.props + 1).setVisible(false);
    if (lit) this.#light(true);
  }

  touches(player) {
    return !this.lit && Math.abs(player.x - this.x) < REACH && Math.abs(player.y - this.y) < 30;
  }

  ignite() { this.#light(false); }

  #light(instant) {
    this.lit = true;
    this.flame.setVisible(true).play('flame-burn');
    const goal = { radius: 150, power: 1 };
    if (instant) {
      Object.assign(this.light, goal);
      this.halo.setAlpha(0.5);
      return;
    }
    this.flame.setScale(0.2);
    this.scene.tweens.add({ targets: this.flame, scale: 1, duration: 500, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: this.light, ...goal, duration: 1400, ease: 'Cubic.Out' });
    this.scene.tweens.add({ targets: this.halo, alpha: { from: 1, to: 0.5 }, scale: { from: 2.2, to: 1 }, duration: 1300, ease: 'Cubic.Out' });
  }
}
