import { DEPTH } from '../data/constants.js';
import { COLD } from '../data/details.js';

/** Là où il fait froid, Eon souffle de petits nuages ; plus vite quand il court. */
export class Breath {
  constructor(scene, room) {
    this.wait = 1.5;
    this.left = 0;
    if (COLD.has(room.scenery)) this.fog = scene.add.particles(0, 0, 'dot2', { emitting: false, lifespan: { min: 500, max: 1000 }, speedY: { min: -14, max: -5 }, scale: { start: 1, end: 3 }, alpha: { start: 0.3, end: 0 }, tint: 0xdfeaf8 }).setDepth(DEPTH.fx);
  }

  update(dt, player) {
    if (!this.fog || !player.shown || player.dead) return;
    const speed = Math.abs(player.body.velocity.x);
    if ((this.wait -= dt) < 0) { this.wait = speed > 120 ? 1.1 : 2.8; this.left = 4; this.next = 0; }
    if (!this.left || (this.next -= dt) > 0) return;
    this.next = 0.05;
    this.left--;
    this.fog.setParticleSpeed(player.facing * 16 + player.body.velocity.x * 0.3, undefined);
    this.fog.emitParticleAt(player.x + player.facing * 9, player.y - 27, 1);
  }
}
