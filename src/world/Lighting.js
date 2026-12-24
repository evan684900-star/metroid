import { DEPTH } from '../config/constants.js';

/**
 * Voile d'obscurité percé par les sources de lumière.
 * Chaque lumière : { x, y, radius, power, flicker }. Modifiable à tout moment.
 */
export class Lighting {
  constructor(scene, { color = 0x03070f, alpha = 0.54 } = {}) {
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
    const { width, height } = this.scene.scale;
    this.veil = this.scene.add.renderTexture(0, 0, width, height)
      .setOrigin(0).setScrollFactor(0).setDepth(DEPTH.darkness).setVisible(this.enabled);
  }

  update(time, scrollX, scrollY) {
    if (!this.enabled) return;
    const { width, height } = this.scene.scale;
    const rt = this.veil;
    rt.clear();
    rt.fill(this.color, this.alpha);
    for (const l of this.lights) {
      const x = l.x - scrollX;
      const y = l.y - scrollY;
      const wobble = l.flicker ? 1 + l.flicker * (Math.sin(time * 0.009 + l.seed) + Math.sin(time * 0.023 + l.seed * 2)) * 0.5 : 1;
      const r = l.radius * wobble;
      if (l.power <= 0 || x < -r || y < -r || x > width + r || y > height + r) continue;
      rt.stamp('light', null, Math.round(x), Math.round(y), {
        scale: r / 128, alpha: Math.min(1, l.power), blendMode: Phaser.BlendModes.ERASE,
      });
    }
    rt.render();
  }
}
