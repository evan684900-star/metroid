import { DEPTH } from '../../data/constants.js';
import { view } from '../../core/viewport.js';

/** Voile d'obscurité, percé d'un trou rond par lumière : léger, il tourne partout. */
export class Veil {
  constructor(lighting) {
    this.lighting = lighting;
    // Un pixel de plus que l'écran : le voile glisse avec le décor, sur la même grille.
    this.veil = lighting.scene.add.renderTexture(0, 0, view.width + 1, view.height + 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.darkness);
  }

  setVisible(on) { this.veil.setVisible(on); }
  destroy() { this.veil.destroy(); }

  update(time, scrollX, scrollY) {
    const { lighting } = this, left = Math.floor(scrollX), top = Math.floor(scrollY);
    const rt = this.veil.setPosition(left - scrollX, top - scrollY);
    rt.clear();
    rt.fill(lighting.color, lighting.alpha);
    for (const { light, x, y, r } of lighting.seen(time, left, top, false)) {
      rt.stamp('light', null, x, y, { scale: r / 128, alpha: Math.min(1, light.power), blendMode: Phaser.BlendModes.ERASE });
    }
    rt.render();
  }
}
