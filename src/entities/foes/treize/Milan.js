import { Foe } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

const TILE = 16;

/**
 * Milan : un cerf-volant sans enfant au bout du fil. Il plane haut, puis traverse
 * l'air en creux de vague, de l'autre côté d'Eon. Les courants le portent aussi.
 */
export class Milan extends Foe {
  constructor(scene, x, y) {
    super(scene, 'milan', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.side = this.facing;
  }

  notice() { this.sound('wings', 0.7); }
  /** Son fil casse : plus rien ne le retient. */
  worsen() { this.sound('ronces'); }
  died() { this.body.setAllowGravity(true).setGravityY(160); }
  #inside(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }

  think(dt, player, gap) {
    const { stats, home, body } = this, wind = this.scene.winds.at(this.x, this.y - 14);
    this.phase += dt;
    this.touchPower = this.state === 'strike' ? stats.swoop.damage / stats.touch : 1;
    if (this.reeling(dt)) { body.velocity.y = 40; return; }
    if (this.perform(dt)) return;
    let gx = home.x + Math.sin(this.phase * 0.55) * 70, gy = home.y + Math.sin(this.phase * 1.1) * 14;
    if (this.noticed) {
      gx = Phaser.Math.Clamp(player.x + this.side * 104, home.x - stats.leash, home.x + stats.leash);
      gy = player.y - stats.above + Math.sin(this.phase * 1.6) * 10;
      if (this.rest <= 0 && gap.x > 50 && gap.x < 170 && gap.dy > 24 && this.combat.mayAttack()) { this.begin(this.#swoop()); return; }
    }
    const ease = 1 - Math.exp(-2.6 * dt), cap = stats.drift * (this.noticed ? 1.5 : 0.8);
    let vx = Phaser.Math.Clamp((gx - this.x) * 1.5, -cap, cap) + wind.side * 0.7, vy = Phaser.Math.Clamp((gy - this.y) * 1.5, -cap, cap) - wind.lift * 0.25;
    if (this.#inside(this.x + Math.sign(vx) * 26, this.y - 14)) { vx = 0; this.side = -this.side; }
    if (this.#inside(this.x, this.y + (vy > 0 ? 8 : -34))) vy = -Math.sign(vy) * 24;
    body.velocity.x += (vx - body.velocity.x) * ease;
    body.velocity.y += (vy - body.velocity.y) * ease;
    if (Math.abs(body.velocity.x) > 12) this.face(this.noticed ? gap.dir : Math.sign(body.velocity.x));
  }

  *#swoop() {
    const { swoop, ready, rest } = this.stats, { body, scene } = this;
    for (let i = 0; i <= (this.wear ? 1 : 0); i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'wind');
      this.warn(10, -14);
      this.foresee(ready * (i ? 0.6 : 1), 300, [10, -14]);
      this.sound('wings');
      yield* this.during(ready * (i ? 0.6 : 1), () => body.setVelocity(-this.facing * 26, -30));
      // Une vague : elle passe par Eon et remonte de l'autre côté.
      const { player } = scene, x0 = this.x, y0 = this.y, half = Math.max(70, Math.abs(player.x - x0)), low = Math.max(30, player.y - 8 - y0), way = this.facing, long = (half * 2) / swoop.speed;
      this.enter('strike', 'dive');
      for (let t = 0; t < 1; t += this.dt / long) {
        const x = x0 + way * half * 2 * t, y = y0 + low * Math.sin(t * Math.PI);
        body.setVelocity(Phaser.Math.Clamp((x - this.x) * 14, -420, 420), Phaser.Math.Clamp((y - this.y) * 14, -420, 420));
        if (t > 0.55 && this.anims.currentAnim.key.endsWith('dive')) this.show('idle');
        if (this.#inside(this.x + way * 20, this.y - 12) || this.#inside(this.x, this.y + 3)) { scene.effects.puffs.emitParticleAt(this.x, this.y - 4, 6); break; }
        yield;
      }
      this.side = way;
    }
    // Blessé, il perd des bouts de sa queue.
    if (this.wear) for (const k of [-1, 1]) this.combat.shoot(this.x, this.y - 10, k * 70, -60, this.stats.scrap, SHOTS.ruban);
    this.enter('patrol', 'idle');
    this.rest = rest + Math.random() * 0.8;
  }
}
