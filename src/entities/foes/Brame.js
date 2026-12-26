import { Walker } from './Foe.js';

/** Brame : il gratte le sol, puis charge tout droit. Un mur l'arrête mieux qu'une épée. */
export class Brame extends Walker {
  constructor(scene, x, y) { super(scene, 'brame', x, y); }

  notice() { this.sound('brame'); }
  worsen() { this.sound('brame', 0.8); }

  think(dt, player, gap) {
    this.touchPower = this.state === 'strike' ? this.stats.power / this.stats.touch : 1;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(130); return; }
    // Blessé, il rue dès qu'on passe derrière lui.
    if (this.wear && gap.x < 60 && gap.y < 40 && gap.dir !== this.facing && this.rest <= 0.3) { this.begin(this.#kick()); return; }
    this.face(gap.dir);
    if (this.rest <= 0 && gap.y < 70 && this.combat.mayAttack()) { this.begin(this.#charge()); return; }
    if (gap.x < 70) this.tread(-gap.dir, this.stats.walk * 1.4); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#charge() {
    const { stats, body } = this, { effects } = this.scene;
    yield* this.ready('wind', stats.ready, { rush: stats.speed * 0.8, glow: [30, -34], sound: 'brame' });
    this.enter('strike', 'charge');
    this.sound('galop');
    for (let run = 0; ; run += this.dt) {
      const { facing } = this, passed = (this.scene.player.x - this.x) * facing < -stats.brake;
      if (run > 0.08 && (facing > 0 ? body.blocked.right : body.blocked.left)) { this.#crash(); return; }
      if (passed || run > 2.2 || this.blockedAhead(facing)) break;
      body.setVelocityX(facing * stats.speed * Math.min(1, 0.4 + run * 3));
      if (Math.random() < this.dt * 26) effects.puffs.emitParticleAt(this.x - facing * 18, this.y - 2, 2);
      yield;
    }
    // Il freine des quatre fers.
    yield* this.during(0.3, () => body.setVelocityX(this.blockedAhead(this.facing) ? 0 : body.velocity.x * Math.exp(-7 * this.dt)));
    this.rest = stats.rest + Math.random() * 0.4;
    this.enter('patrol', 'idle');
    if (this.wear && this.gap.dir !== this.facing && this.gap.x < 80) yield* this.#kick();
  }

  /** Il s'assomme contre la pierre : c'est le moment. */
  #crash() {
    const { effects } = this.scene;
    this.enter('stunned', 'hurt');
    this.stunFor = 1.5;
    effects.shake(4, 0.3);
    effects.puffs.emitParticleAt(this.x + this.facing * 24, this.y - 20, 18);
    this.body.setVelocityX(-this.facing * 70);
    this.sound('fracas');
  }

  *#kick() {
    this.warn(-24, -26);
    yield 0.16;
    yield* this.strike(this.stats.kick, { 0.4: () => this.sound('galop', 0.6) });
    this.rest = this.stats.rest;
    this.enter('patrol', 'idle');
  }
}
