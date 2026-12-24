import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

const STEP = 58;            // les touffes se chevauchent pour remplir la hauteur

/** Ronces : elles cèdent sous n'importe quelle lame. */
export class Thorns extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.life = 3;
    this.parts = [];
    if (this.opened) return;
    for (let y = this.bottom + 3, i = 0; y > this.top + 20; y -= STEP, i++) this.parts.push(place(scene, 'ronces', this.x + (i % 2 ? 3 : -2), y, DEPTH.propsFront).setFlipX(i % 2 === 1));
  }

  struck(kind, effects) {
    if (this.opened) return false;
    this.life -= kind === 'griffe' ? 3 : 1;
    const y = effects.scene.player.y - 18;
    effects.burst(this.x, y, [0x5c2636, 0x2c1626, 0x8a4440], 14);
    effects.impact(this.x, y, 1);
    audio.play('ronces');
    for (const p of this.parts) this.scene.tweens.add({ targets: p, x: p.x + 3, duration: 40, yoyo: true, repeat: 2 });
    if (this.life > 0) return true;
    this.open();
    effects.shake(2.5, 0.3);
    for (const p of this.parts) {
      effects.burst(p.x, p.y - 40, [0x5c2636, 0x2c1626, 0x8a4440, 0xb7b0b4], 16);
      this.scene.tweens.add({ targets: p, alpha: 0, scaleY: 0.3, angle: (Math.random() - 0.5) * 30, duration: 420, ease: 'Quad.In', onComplete: () => p.destroy() });
    }
    return true;
  }
}
