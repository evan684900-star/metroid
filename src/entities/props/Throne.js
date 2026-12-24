import { TILE, DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';

/** Le trône vide. Son cadran brisé ressemble beaucoup trop à celui d'Eon. */
export class Throne {
  /** `drawn` : c'est à lui de se dessiner ; en bas, le trône fait déjà partie du décor. */
  constructor(scene, { x, y, to, at }, { drawn = true } = {}) {
    Object.assign(this, { x: x * TILE, y: y * TILE, to, at });
    this.image = drawn ? place(scene, 'trone', this.x, this.y + 1, DEPTH.propsBack) : null;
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

  /** Décale le trône et sa lumière : il s'enfonce ou remonte. */
  shift(dy) {
    if (this.image) this.image.y = this.y + 1 + dy;
    this.glow.y = this.halo.y + dy;
    this.light.y = this.halo.y + dy;
  }
}
