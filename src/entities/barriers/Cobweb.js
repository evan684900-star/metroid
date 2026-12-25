import { DEPTH } from '../../data/constants.js';
import { web } from '../../art/fx.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

/** Toile d'ombre : aucune lame ne l'entame, la moindre flamme la mange. */
export class Cobweb extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    if (this.opened) return;
    const key = `web-${data.w}-${data.h}`;
    if (!scene.textures.exists(key)) scene.textures.addCanvas(key, web(this.width + 10, this.height, data.w * 7 + data.h));
    this.sheet = scene.add.image(this.x, this.top + this.height / 2, key).setDepth(DEPTH.propsFront);
    this.burn = 0;
  }

  struck(kind, effects) {
    if (this.opened) return false;
    if (this.scene.hearths.burning) { this.#catch(effects); return true; }
    effects.burst(this.x, effects.scene.player.y - 18, [0x3a2a5a, 0x1a1030], 6);
    audio.play('ronces', { near: 0.4, rate: 0.6 });
    return true;
  }

  #catch(effects) {
    this.open();
    audio.play('embrase');
    for (let y = this.top + 10; y < this.bottom; y += 14) { effects.sparks.emitParticleAt(this.x, y, 5); effects.burst(this.x, y, [0xffc45a, 0xf0703a, 0x3a2a5a], 5); }
    effects.ring(this.x, this.top + this.height / 2, 'glow-warm', 3);
    this.scene.tweens.add({ targets: this.sheet, alpha: 0, duration: 520, onComplete: () => this.sheet.destroy() });
  }

  update(dt, time, player, effects) {
    if (this.opened) return;
    this.sheet.setAlpha(0.86 + 0.1 * Math.sin(time * 0.002 + this.x));
    const b = player.body;
    if (this.scene.hearths.burning && b.right > this.left - 5 && b.x < this.left + this.width + 5 && b.bottom > this.top && b.y < this.bottom) this.#catch(effects);
  }
}
