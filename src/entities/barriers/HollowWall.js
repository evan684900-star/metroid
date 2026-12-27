import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { has } from '../../data/story.js';
import { save } from '../../core/save.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

const BRICK = [0x7a4a34, 0x542e24, 0xa47650, 0x341c1a], KNOCKS = 3;

/**
 * Un mur qu'on a monté pour ne plus entendre. Il sonne plein tant que l'histoire n'est pas
 * allée jusque-là ; après, il suffit de frapper trois fois.
 */
export class HollowWall extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.life = KNOCKS;
    this.parts = [];
    if (this.opened) return;
    for (let y = this.bottom + 1, left = this.height; left > 0; y -= 86, left -= 86) {
      const part = place(scene, 'mur-ferme', this.x, y, DEPTH.props), tall = Math.min(86, left);
      this.parts.push(part.setCrop(part.width / 2 - this.width / 2 - 1, part.height - tall - 2, this.width + 2, tall + 2));
    }
  }

  get hollow() { return this.data.type === 'scelle' ? !!save.data.flags.mure : has('aube'); }

  struck(kind, effects) {
    if (this.opened || this.falling) return false;
    const y = effects.scene.player.y - 18;
    effects.burst(this.x, y, BRICK, 6);
    // Ceux qu'il enferme ne vivent pas la tête en bas : à l'Envers, il sonne plein.
    if (!this.hollow || this.over) { audio.play('hit-pierre', { near: 0.6 }); return true; }
    this.life--;
    audio.play('toc', { rate: 1 - (KNOCKS - this.life) * 0.05 });
    effects.shake(1.4, 0.12);
    for (const p of this.parts) this.scene.tweens.add({ targets: p, x: p.x + 1, duration: 40, yoyo: true });
    if (this.life > 0) return true;
    this.falling = true;
    this.scene.story.knocked(this);
    return true;
  }

  /** Les briques tombent, une rangée après l'autre. */
  crumble(effects) {
    this.open();
    audio.play('eboulement');
    effects.shake(4, 0.7);
    for (let y = this.bottom - 8, i = 0; y > this.top; y -= 14, i++) this.scene.time.delayedCall(i * 40, () => effects.burst(this.x, y, BRICK, 12));
    for (const p of this.parts) this.scene.tweens.add({ targets: p, alpha: 0, y: p.y + 26, duration: 620, ease: 'Quad.In', onComplete: () => p.destroy() });
  }
}
