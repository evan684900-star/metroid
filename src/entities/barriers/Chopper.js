import { DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { snap } from '../../core/viewport.js';
import { Barrier } from './Barrier.js';

const BEAT = 0.34, BITE = 12;

/** Hachoir : deux mâchoires qui claquent trois fois par seconde. Personne ne passe entre deux secondes, sauf quand il n'y en a plus. */
export class Chopper extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.jaws = [place(scene, 'machoire', this.x, this.bottom, DEPTH.propsFront), place(scene, 'machoire', this.x, this.top, DEPTH.propsFront).setFlipY(true)];
    this.jaws[1].setOrigin(0.5, 0);
    this.clock = Math.random();
    this.seen = false;
  }

  get frozen() { return this.scene.still.active; }
  blocks() { return !this.frozen; }

  update(dt, time, player, effects) {
    const half = this.height / 2;
    if (this.frozen) this.gap = (this.gap ?? 1) + (1 - (this.gap ?? 1)) * Math.min(1, dt * 14);
    else {
      const was = this.clock % 1;
      this.clock += dt / BEAT;
      const now = this.clock % 1;
      this.gap = Math.abs(now * 2 - 1) ** 0.6;
      const far = Math.hypot(player.x - this.x, player.y - this.top - half);
      if (was < 0.5 && now >= 0.5 && far < 260) { audio.play('cisaille', { near: 0.75 * (1 - far / 280) }); effects.sparks.emitParticleAt(this.x + (Math.random() - 0.5) * this.width, this.top + half, 2); }
      const b = player.body;
      if (b.right > this.left - 2 && b.x < this.left + this.width + 2 && b.bottom > this.top + 4 && b.y < this.bottom - 2) this.scene.combat.harm(BITE, this.x, { by: 'hachoir' });
    }
    const open = snap(this.gap * (half - 9));
    this.jaws[0].y = this.bottom + open;
    this.jaws[1].y = this.top - open;
    for (const [i, j] of this.jaws.entries()) { const tall = Math.min(j.height, half + 2); if (i) j.setCrop(0, 0, j.width, j.height); else j.setCrop(0, 0, j.width, Math.min(j.height, tall + 2)); }
  }
}
