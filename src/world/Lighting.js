import { DEPTH } from '../data/constants.js';
import { view } from '../core/viewport.js';

/**
 * Voile d'obscurité percé par les sources de lumière.
 * Chaque lumière : { x, y, radius, power, flicker }. Modifiable à tout moment.
 */
export class Lighting {
  constructor(scene, { color = 0x04051a, alpha = 0.5 } = {}) {
    this.scene = scene;
    this.color = color;
    this.alpha = alpha;
    this.lights = new Set();
    this.enabled = true;
    this.resize();
  }

  add(light) {
    const full = { power: 1, flicker: 0, seed: Math.random() * 100, ...light };
    this.lights.add(full);
    return full;
  }

  setEnabled(on) {
    this.enabled = on;
    this.veil.setVisible(on);
  }

  resize() {
    this.veil?.destroy();
    // Un pixel de plus que l'écran : le voile glisse avec le décor, sur la même grille.
    this.veil = this.scene.add.renderTexture(0, 0, view.width + 1, view.height + 1)
      .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.darkness).setVisible(this.enabled);
  }

  update(time, scrollX, scrollY) {
    if (!this.enabled) return;
    const { width, height } = view, left = Math.floor(scrollX), top = Math.floor(scrollY);
    const rt = this.veil.setPosition(left - scrollX, top - scrollY);
    rt.clear();
    rt.fill(this.color, this.alpha);
    for (const l of this.lights) {
      const x = l.x - left;
      const y = l.y - top;
      const wobble = l.flicker ? 1 + l.flicker * (Math.sin(time * 0.009 + l.seed) + Math.sin(time * 0.023 + l.seed * 2)) * 0.5 : 1;
      const r = l.radius * wobble;
      if (l.power <= 0 || x < -r || y < -r || x > width + r || y > height + r) continue;
      rt.stamp('light', null, x, y, {
        scale: r / 128, alpha: Math.min(1, l.power), blendMode: Phaser.BlendModes.ERASE,
      });
    }
    rt.render();
  }
}
