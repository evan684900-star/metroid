import { Foe } from './Foe.js';

/** Bête des sols : elle patrouille, se tapit, puis bondit. Parfois deux fois. */
export class Rampant extends Foe {
  constructor(scene, x, y) { super(scene, 'rampant', x, y); this.body.setGravityY(1000); }

  sleep() { super.sleep(); this.body.setGravityY(1000); }
  notice() { this.sound('rampant', 0.8); }
  worsen() { this.sound('bete'); }

  think(dt, player, gap) {
    const { body, stats } = this, onGround = body.blocked.down;
    this.touchPower = 1;
    if (this.reeling(dt)) return;
    switch (this.state) {
      case 'patrol':
        if (this.noticed) { this.enter('chase', 'walk'); break; }
        if (this.clock % 5 < 1.6) { body.setVelocityX(0); this.show('idle'); break; }
        if (this.blockedAhead(this.facing)) this.face(-this.facing);
        body.setVelocityX(this.facing * stats.walk);
        this.show('walk');
        break;
      case 'chase': {
        if (!this.noticed) { this.enter('patrol', 'walk'); break; }
        if (gap.x > 6) this.face(gap.dir);
        const close = gap.x < stats.reach && gap.y < 60;
        if (close && onGround && this.rest <= 0 && this.combat.mayAttack()) { this.#coil(); break; }
        // Trop près sans pouvoir bondir : il recule pour reprendre son élan.
        const dir = close && this.rest > 0.15 && gap.x < 46 ? -gap.dir : gap.dir;
        const stuck = this.blockedAhead(dir);
        body.setVelocityX(stuck || (close && gap.x >= 46) ? 0 : dir * stats.chase);
        this.show(body.velocity.x ? 'walk' : 'idle');
        break;
      }
      case 'wind':
        body.setVelocityX(-this.facing * 14);
        if (this.clock > 0.36) this.#leap(gap);
        break;
      case 'strike':
        this.touchPower = stats.leap.damage / stats.touch;
        if (this.clock > 0.1 && onGround) {
          this.sound('land', 0.7);
          this.scene.effects.puffs.emitParticleAt(this.x, this.y - 2, 6);
          if (!this.second && Math.random() < stats.again) { this.second = true; this.face(gap.dir); this.#coil(0.14); } else { this.second = false; this.rest = stats.rest + Math.random() * 0.4; this.enter('chase', 'idle'); }
        }
        break;
      default: this.enter('patrol', 'idle');
    }
  }

  #coil(head = 0) {
    this.enter('wind', 'wind');
    this.clock = head;
    this.warn(14, -12);
    this.foresee(0.36 - head, 200, [14, -12]);
    this.sound('bete');
  }

  #leap(gap) {
    const { leap } = this.stats;
    this.enter('strike', 'leap');
    // Il vise où Eon se trouve, dans les limites de ses pattes.
    const vx = Phaser.Math.Clamp(gap.x * 2.6, 130, leap.x);
    this.body.setVelocity(this.facing * vx, -leap.y - Math.min(70, Math.max(0, -gap.dy)));
  }
}
