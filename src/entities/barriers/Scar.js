import { DEPTH } from '../../data/constants.js';
import { COVERS } from '../../art/kit.js';
import { scar } from '../../art/fx.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';
import { HUE } from '../../data/hues.js';

/** Mur blessé : la Griffe dimensionnelle finit ce que quelque chose a commencé. */
export class Scar extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    if (this.opened) return;
    const at = COVERS[this.id], key = `scar-${this.id}`, w = Math.max(30, this.width + 12);
    this.wall = scene.add.image(at.x, at.y, this.id).setOrigin(0).setDepth(DEPTH.terrain + 1);
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, scar(w, this.height - 6));
    this.mark = scene.add.image(this.x, this.top + this.height / 2, key).setDepth(DEPTH.terrain + 2);
    this.halo = scene.add.image(this.x, this.top + this.height / 2, 'glow-rift').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);
    this.light = scene.lighting.add({ hue: HUE.faille, x: this.x, y: this.top + this.height / 2, radius: 70, power: 0.8 });
  }

  update(dt, time) {
    if (this.opened) return;
    const beat = 0.6 + 0.4 * Math.sin(time * 0.003) ** 2;
    this.mark.setAlpha(beat);
    this.halo.setAlpha(beat * 0.8);
  }

  struck(kind, effects) {
    if (this.opened) return false;
    const y = this.top + this.height / 2;
    if (kind !== 'griffe') { effects.burst(this.x, y, [0xb07cf0, 0x5a2a9a], 6); audio.play('hit-fer', { near: 0.6 }); return true; }
    this.open();
    this.light.power = 0;
    effects.shake(5, 0.6);
    effects.hold(0.08);
    audio.play('ouverture');
    for (let i = 0; i < 5; i++) effects.burst(this.x + (Math.random() - 0.5) * this.width, this.top + this.height * (i + 0.5) / 5, [0x655074, 0x443255, 0xb07cf0, 0x2c1f3d], 14);
    for (const part of [this.wall, this.mark, this.halo]) this.scene.tweens.add({ targets: part, alpha: 0, duration: 260, onComplete: () => part.destroy() });
    return true;
  }
}
