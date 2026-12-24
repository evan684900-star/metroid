import { DEPTH } from '../../data/constants.js';
import { COVERS } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

/** Un mur qui n'a jamais été bâti : il cède dès qu'on se souvient du passage. */
export class MemoryWall extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    const at = COVERS[this.id];
    this.wall = scene.add.image(at.x, at.y, this.id).setOrigin(0).setDepth(DEPTH.terrain + 1).setAlpha(this.opened ? 0.16 : 1);
    this.wait = 0;
  }

  blocks() { return !this.opened && !this.scene.vision.active; }

  update(dt, time, player, effects) {
    const goal = this.opened ? 0.16 : this.scene.vision.active ? 0.3 : 1;
    this.wall.setAlpha(this.wall.alpha + (goal - this.wall.alpha) * Math.min(1, dt * 6));
    if (!this.opened && this.scene.vision.active && this.holds(player)) { this.open(); audio.play('whisper'); }
    // Il respire : un indice pour qui regarde bien.
    if (this.opened || (this.wait -= dt) > 0 || Math.abs(player.x - this.x) > 300) return;
    this.wait = 0.5;
    effects.wisps.emitParticleAt(this.left + Math.random() * this.width, this.top + Math.random() * this.height, 1);
  }
}
