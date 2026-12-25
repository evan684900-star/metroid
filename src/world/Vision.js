import { TILE, DEPTH } from '../data/constants.js';
import { view } from '../core/viewport.js';
import { place, slab } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { HUE } from '../data/hues.js';

const MEMORY = 0xffd9a0;

/**
 * La Vision des souvenirs : pendant quelques secondes, ce qui a existé porte
 * de nouveau. Les dalles oubliées sont des plateformes qu'on traverse par dessous.
 */
export class Vision {
  constructor(scene, slabs = [], style) {
    this.scene = scene;
    this.left = 0;
    this.total = 1;
    this.veil = scene.add.rectangle(0, 0, 8, 8, 0xffb060, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.foreground + 2).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.slabs = slabs.map(([x, y, w]) => {
      const cx = (x + w / 2) * TILE, top = y * TILE;
      const image = place(scene, slab(style, w), cx, top, DEPTH.propsFront).setTint(MEMORY).setTintMode(Phaser.TintModes.FILL).setAlpha(0);
      const zone = scene.add.zone(cx, top + 4, w * TILE, 8);
      scene.physics.add.existing(zone, true);
      return { image, zone, top, light: scene.lighting.add({ x: cx, y: top, radius: 60, power: 0, hue: HUE.sorts }) };
    });
  }

  get active() { return this.left > 0; }

  collideWith(player) {
    if (!this.slabs.length) return;
    this.scene.physics.add.collider(player, this.slabs.map((s) => s.zone), (a, b) => { player.perch = (a === player ? b : a).body; }, (a, b) => {
      const zone = a === player ? b : a, { body } = player;
      return this.active && !player.dropping && body.velocity.y >= 0 && body.prev.y + body.height <= zone.body.y + 2;
    });
  }

  start(seconds) {
    this.left = this.total = seconds;
    audio.play('vision');
    bus.emit('vision', { on: true, seconds });
  }

  stop() {
    if (!this.active) return;
    this.left = 0;
    audio.play('oubli');
    bus.emit('vision', { on: false });
  }

  update(dt, time, effects) {
    if (this.active) { this.left -= dt; if (this.left <= 0) { this.left = 0.0001; this.stop(); } }
    const fading = this.active && this.left < 2 && Math.floor(this.left * 7) % 2;
    this.veil.setSize(view.width, view.height).setAlpha(this.active ? 0.1 + 0.02 * Math.sin(time * 0.004) : Math.max(0, this.veil.alpha - dt * 0.4));
    for (const s of this.slabs) {
      const goal = this.active ? (fading ? 0.35 : 0.9) : 0.05 + 0.03 * Math.sin(time * 0.002 + s.top);
      s.image.setAlpha(s.image.alpha + (goal - s.image.alpha) * Math.min(1, dt * 9));
      s.light.power = this.active ? 0.8 : 0;
      if (this.active && Math.random() < dt * 5) effects.sparks.emitParticleAt(s.image.x + (Math.random() - 0.5) * 40, s.top, 1);
    }
  }
}
