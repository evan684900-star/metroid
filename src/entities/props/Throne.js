import { TILE, DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';

/** Le trône vide. Son cadran brisé ressemble beaucoup trop à celui d'Eon. */
export class Throne {
  constructor(scene, { x, y }) {
    this.x = x * TILE;
    this.y = y * TILE;
    place(scene, 'trone', this.x, this.y + 1, DEPTH.propsBack);
    this.halo = { x: this.x, y: this.y - 116 };
    this.glow = scene.add.image(this.halo.x, this.halo.y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.35);
    this.light = scene.lighting.add({ ...this.halo, radius: 90, power: 0.7 });
  }

  /** `t` de 0 à 1 : le cadran se souvient. */
  wake(t) {
    this.glow.setAlpha(0.35 + 0.65 * t).setScale(1 + t * 0.7);
    this.light.radius = 90 + 130 * t;
    this.light.power = 0.7 + 0.3 * t;
  }
}
