import { Foe } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

const TILE = 16;

/** Escarbille : un éclat de charbon qui n'a pas fini de brûler. Dans le grisou, sa mort allume tout. */
export class Escarbille extends Foe {
  constructor(scene, x, y) {
    super(scene, 'escarbille', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
  }

  #wall(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.phase += dt;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-4 * dt); return; }
    if (this.perform(dt)) return;
    this.touchPower = 1;
    this.show('idle');
    let gx = home.x + Math.sin(this.phase * 0.7) * 30, gy = home.y + Math.sin(this.phase * 1.7) * 8;
    if (this.noticed) {
      this.face(gap.dir);
      gx = Phaser.Math.Clamp(player.x - gap.dir * 74, home.x - stats.leash, home.x + stats.leash);
      gy = player.y - 52 + Math.sin(this.phase * 2.3) * 12;
      if (this.rest <= 0 && Math.hypot(gap.dx, gap.dy) < 170 && this.combat.mayAttack()) { this.begin(this.wear && gap.x > 90 ? this.#spit() : this.#dive()); return; }
    }
    const k = 1 - Math.exp(-3.4 * dt), cap = stats.drift * (this.noticed ? 1.3 : 0.6);
    let vx = Phaser.Math.Clamp((gx - this.x) * 2, -cap, cap), vy = Phaser.Math.Clamp((gy - this.y) * 2, -cap, cap);
    if (this.#wall(this.x + Math.sign(vx) * 16, this.y - 10)) vx = 0;
    if (this.#wall(this.x, this.y + (vy > 0 ? 6 : -26))) vy = 0;
    body.velocity.x += (vx - body.velocity.x) * k;
    body.velocity.y += (vy - body.velocity.y) * k;
  }

  *#dive() {
    const { dive, rest } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(0, -10);
    this.foresee(dive.ready, dive.speed, [0, -10]);
    this.sound('braise', 0.8);
    yield* this.during(dive.ready, () => body.setVelocity(-this.gap.dir * 26, -16));
    const { dx, dy } = this.gap, a = Math.atan2(dy - 12, dx);
    this.enter('strike', 'dive');
    this.touchPower = dive.damage / this.stats.touch;
    for (let t = 0; t < dive.time; t += this.dt) {
      const v = dive.speed * (1 + this.wear * 0.12) * (1 - (t / dive.time) ** 3);
      body.setVelocity(Math.cos(a) * v, Math.sin(a) * v);
      if (this.#wall(this.x + Math.cos(a) * 12, this.y - 10 + Math.sin(a) * 12)) break;
      if (Math.random() < 0.5) scene.effects.release(this.x, this.y - 8, [0xffd070, 0xf07030], 1, 5);
      yield;
    }
    this.touchPower = 1;
    this.#cool(rest);
  }

  *#spit() {
    const { spit, rest } = this.stats, { body } = this;
    this.enter('wind', 'wind');
    this.warn(0, -10);
    yield* this.during(0.4, () => body.setVelocity(0, -8));
    const a = Math.atan2(this.gap.dy - 14, this.gap.dx);
    for (const o of [-0.22, 0.22]) this.combat.shoot(this.x, this.y - 8, Math.cos(a + o) * spit.speed, Math.sin(a + o) * spit.speed, spit.damage, SHOTS.braise);
    yield 0.2;
    this.#cool(rest);
  }

  #cool(rest) { this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.5; this.enter('patrol', 'idle'); }

  died() {
    this.body.setAllowGravity(true).setGravityY(300);
    const { gas } = this.scene, pool = gas.pools.find((p) => p.state === 'grisou' && this.x > p.x && this.x < p.x + p.w && this.y > p.y && this.y < p.y + p.h);
    if (pool) gas.light(pool, this.scene.player.x > this.x ? 1 : -1);
  }
}
