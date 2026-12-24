import { Foe } from './Foe.js';
import { SHOTS } from './Projectile.js';

/** Fouisseur : une bosse de terre te suit. Quand elle s'arrête sous tes pieds, ne sois plus là. */
export class Fouisseur extends Foe {
  constructor(scene, x, y) { super(scene, 'fouisseur', x, y); this.body.setGravityY(1000); this.#bury(); }

  sleep() { super.sleep(); this.body.setGravityY(1000); }
  notice() { this.sound('terre'); }
  #bury() { this.buried = true; this.show('idle'); }

  think(dt, player, gap) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    if (!this.buried) { this.begin(this.#dive()); return; }        // il vient d'être sonné : il replonge
    const { stats, body } = this, { effects } = this.scene;
    if (!this.noticed) { body.setVelocityX(0); this.show('idle'); return; }
    const under = gap.x < 12 && gap.y < 74, speed = stats.dig * (1 + this.wear * 0.18);
    if (under && this.rest <= 0 && this.combat.mayAttack()) { this.begin(this.#bite()); return; }
    const stuck = this.blockedAhead(gap.dir);
    // Il ne peut pas suivre plus loin : il sort et crache.
    if (stuck && gap.x > 30 && this.rest <= 0 && this.combat.mayAttack()) { this.begin(this.#bite(true)); return; }
    body.setVelocityX(stuck || gap.x < 8 ? 0 : gap.dir * speed);
    this.show(body.velocity.x ? 'walk' : 'idle');
    if (body.velocity.x && Math.random() < dt * 20) effects.puffs.emitParticleAt(this.x, this.y - 3, 1);
    if (body.velocity.x && (this.dug = (this.dug ?? 0) - dt) < 0) { this.dug = 0.5; this.sound('terre', 0.5); }
  }

  *#bite(far = false) {
    const { stats, body, scene } = this;
    yield* this.ready('wind', stats.ready, { glow: [0, -8], sound: 'terre' });
    this.buried = false;
    scene.effects.shake(1.6, 0.18);
    scene.effects.burst(this.x, this.y - 6, [0xb08a68, 0x6a4a3c, 0x3a2830], 16);
    this.sound('morsure');
    yield* this.strike(stats.bite);
    // Le voilà dehors : à découvert, mais pas sans défense.
    const spits = far ? 2 : this.wear ? 1 : 0;
    this.enter('patrol', 'sway');
    for (let i = 0; i < spits; i++) {
      this.face(this.gap.dir);
      yield 0.2;
      this.enter('strike', 'spit');
      yield 0.34;
      this.#spit();
      yield 0.3;
      this.enter('patrol', 'sway');
    }
    yield* this.during(1.15 - this.wear * 0.2, () => { body.setVelocityX(0); this.face(this.gap.dir); });
    yield* this.#dive();
  }

  #spit() {
    const { speed, damage } = this.stats.spit, { gap } = this, x = this.x + this.facing * 16, y = this.y - 44;
    for (const k of this.wear ? [0.85, 1.15] : [1]) this.combat.shoot(x, y, this.facing * Math.min(260, 60 + gap.x * 0.9) * k, -speed * k, damage, SHOTS.caillou);
  }

  *#dive() {
    this.enter('patrol', 'dive');
    this.sound('terre', 0.8);
    yield* this.during(0.34, () => { this.body.setVelocityX(0); if (Math.random() < 0.4) this.scene.effects.puffs.emitParticleAt(this.x, this.y - 3, 1); });
    this.rest = this.stats.rest + Math.random() * 0.5;
    this.#bury();
  }
}
