import { Foe } from './Foe.js';
import { SHOTS } from './Projectile.js';
import { HUE } from '../../data/hues.js';

/** Phalène : elle volette au-dessus d'Eon, hésite, puis plonge. Seule, ce n'est rien. Elles sont rarement seules. */
export class Phalene extends Foe {
  constructor(scene, x, y) {
    super(scene, 'phalene', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.home.y -= 26;
    this.y = this.home.y;
    this.light = scene.lighting.add({ hue: HUE.spores, x: this.x, y: this.y, radius: 44, power: 0.6 });
  }

  notice() { this.sound('phalene', 0.6); }
  died() { this.light.power = 0; this.body.setAllowGravity(true).setGravityY(300); }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }
  #inside(x, y) { return this.grid.solid(Math.floor(x / 16), Math.floor(y / 16)); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.phase += dt;
    this.light.x = this.x; this.light.y = this.y - 8;
    this.touchPower = this.state === 'strike' ? stats.dive.damage / stats.touch : 1;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-5 * dt); return; }
    if (this.perform(dt)) return;
    let gx = home.x + Math.sin(this.phase * 0.7) * 46, gy = home.y + Math.sin(this.phase * 1.9) * 16;
    if (this.noticed) {
      this.face(gap.dir);
      gx = Phaser.Math.Clamp(player.x + Math.sin(this.phase * 1.1) * 62, home.x - stats.leash, home.x + stats.leash);
      gy = player.y - stats.above + Math.sin(this.phase * 2.3) * 12;
      if (this.rest <= 0 && gap.dy > 20 && gap.x < 110 && this.combat.mayAttack()) { this.begin(this.#dive()); return; }
    }
    const ease = 1 - Math.exp(-3.4 * dt), cap = stats.drift * (this.noticed ? 1.4 : 0.6), flit = Math.sin(this.phase * 9) * 14;
    let vx = Phaser.Math.Clamp((gx - this.x) * 1.8, -cap, cap), vy = Phaser.Math.Clamp((gy - this.y) * 2, -cap, cap) + flit;
    if (this.#inside(this.x + Math.sign(vx) * 14, this.y - 8)) vx = 0;
    if (this.#inside(this.x, this.y + (vy > 0 ? 6 : -22))) vy = -Math.sign(vy) * 20;
    body.velocity.x += (vx - body.velocity.x) * ease;
    body.velocity.y += (vy - body.velocity.y) * ease;
  }

  *#dive() {
    const { dive, ready, rest } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(6, -10);
    this.foresee(ready, dive.speed, [6, -10]);
    this.sound('phalene');
    yield* this.during(ready, () => body.setVelocity(-this.facing * 20, -34));
    const { player } = scene, a = Math.atan2(player.y - 12 - this.y, player.x - this.x);
    this.enter('strike', 'dive');
    for (let t = 0; t < dive.time; t += this.dt) {
      body.setVelocity(Math.cos(a) * dive.speed, Math.sin(a) * dive.speed);
      if (this.#inside(this.x + Math.cos(a) * 12, this.y - 6 + Math.sin(a) * 14)) { scene.effects.puffs.emitParticleAt(this.x, this.y, 4); break; }
      yield;
    }
    // Blessée, elle perd ses écailles.
    if (this.wear) for (const k of [-1, 0, 1]) this.combat.shoot(this.x, this.y - 10, k * 60, -70 - Math.abs(k) * -20, 8, SHOTS.souffle);
    this.enter('patrol', 'idle');
    yield* this.during(0.5, (t) => body.setVelocity(body.velocity.x * 0.94, -120 * t));
    this.rest = rest + Math.random() * 0.8;
  }
}
