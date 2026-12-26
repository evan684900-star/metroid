import { Foe } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

const TILE = 16;

/** Effraie : elle dort. Elle n'entend que ceux qui courent. Elle fauche en arc, d'un bord à l'autre, sans un bruit. */
export class Effraie extends Foe {
  constructor(scene, x, y) {
    super(scene, 'effraie', x, y);
    this.floats = true;
    this.phase = Math.random() * 6;
    this.body.setAllowGravity(false);
    this.enter('perche', 'perch');
    this.touch = 0;
  }

  #wall(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }
  wound(amount, blow) { if (this.state === 'perche') { this.touch = this.stats.touch; this.enter('patrol', 'idle'); } return super.wound(amount, blow); }

  think(dt, player, gap) {
    const { stats, body, home } = this;
    this.phase += dt;
    if (this.reeling(dt)) { body.velocity.y = this.#wall(this.x, this.y + 4) ? 0 : Math.min(300, body.velocity.y + 500 * dt); return; }
    if (this.perform(dt)) return;
    this.touchPower = 1;
    if (this.state === 'perche') {
      body.setVelocity(0, 0);
      const loud = Math.abs(player.body.velocity.x) > 130 || player.arsenal.move;
      if (Math.hypot(gap.x, gap.y) < (loud ? stats.hears : stats.wakes) && !player.dead && this.clock > 0.8) this.begin(this.#wake());
      return;
    }
    this.show('idle');
    this.face(gap.dir);
    if (gap.x > stats.leash || player.dead) {
      if (Math.hypot(home.x - this.x, home.y - this.y) < 12) { this.setPosition(home.x, home.y); body.setVelocity(0, 0); this.touch = 0; this.enter('perche', 'perch'); return; }
      this.#fly(dt, home.x, home.y, stats.drift * 1.4);
      return;
    }
    if (this.rest <= 0 && gap.y > 24 && gap.dy > 0 && this.combat.mayAttack()) { this.begin(this.wear && Math.random() < 0.4 ? this.#screech() : this.#swoop(this.wear > 1 ? 2 : 1)); return; }
    this.#fly(dt, player.x - gap.dir * 96, player.y - stats.above + Math.sin(this.phase * 1.7) * 8, stats.drift);
  }

  #fly(dt, gx, gy, pace) {
    const { body } = this, k = 1 - Math.exp(-3.2 * dt), dx = gx - this.x, dy = gy - this.y, far = Math.hypot(dx, dy) || 1, v = Math.min(pace, far * 3);
    let vx = dx / far * v, vy = dy / far * v;
    if (this.#wall(this.x + Math.sign(vx) * 22, this.y - 16)) vx = 0;
    if (this.#wall(this.x, this.y + (vy > 0 ? 4 : -42))) vy = 0;
    body.velocity.x += (vx - body.velocity.x) * k;
    body.velocity.y += (vy - body.velocity.y) * k;
  }

  *#wake() {
    this.face(this.gap.dir);
    this.enter('wind', 'wake');
    this.sound('effraie', 0.6);
    yield* this.during(0.62, () => this.body.setVelocity(0, 0));
    this.touch = this.stats.touch;
    this.scene.effects.release(this.x, this.y - 18, [0xffffff, 0xe0b878], 8, 14);
    this.rest = 0.4;
    this.enter('patrol', 'idle');
  }

  /** Des plumes tombent là où elle passera au plus bas. Puis elle passe. */
  *#swoop(times) {
    const { swoop, rest } = this.stats, { body, scene } = this;
    for (let n = 0; n < times; n++) {
      this.enter('wind', 'wind');
      this.warn(8, -24);
      this.foresee(swoop.ready * (n ? 0.8 : 1) + 0.28, 600, [8, -24]);
      yield* this.during(swoop.ready * (n ? 0.8 : 1), () => {
        body.setVelocity(-this.gap.dir * 26, -14);
        if (Math.random() < 0.35) scene.effects.release(scene.player.x, scene.player.y - 40, [0xffffff, 0xe0b878], 1, 14);
      });
      this.face(this.gap.dir);
      const half = Phaser.Math.Clamp(this.gap.x, 60, 170), depth = Math.max(20, this.gap.dy - 6), { time } = swoop;
      this.enter('strike', 'dive');
      this.touchPower = swoop.damage / this.stats.touch;
      let glided = false;
      for (let t = 0; t < 1; t += this.dt / time) {
        const vx = this.facing * half * 2 / time;
        let vy = depth * Math.PI * Math.cos(Math.PI * t) / time;
        if (vy > 0 && this.#wall(this.x, this.y + 6)) vy = 0;
        if (vy < 0 && this.#wall(this.x, this.y - 44)) vy = 0;
        if (this.#wall(this.x + this.facing * 24, this.y - 14)) break;
        if (t > 0.55 && !glided) { glided = true; this.show('glide'); }
        body.setVelocity(vx, vy);
        yield;
      }
      this.touchPower = 1;
    }
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  /** Un cri, et ses plumes partent en éventail. */
  *#screech() {
    const { screech, rest } = this.stats, { body } = this;
    this.enter('wind', 'screech');
    this.warn(10, -28);
    this.sound('effraie');
    yield* this.during(screech.ready, () => body.setVelocity(0, 0));
    this.enter('strike', 'screech');
    const a = Math.atan2(this.gap.dy - 14 + 20, this.gap.dx);
    for (let i = -1; i <= 1; i++) this.combat.shoot(this.x + this.facing * 12, this.y - 20, Math.cos(a + i * 0.24) * screech.speed, Math.sin(a + i * 0.24) * screech.speed, screech.damage, SHOTS.duvet);
    yield 0.35;
    this.rest = rest;
    this.enter('patrol', 'idle');
  }

  died() { this.body.setAllowGravity(true).setGravityY(520); }
  rot(dt) {
    super.rot(dt);
    if (this.#wall(this.x, this.y + 2) && this.body.velocity.y > 0) { this.body.setAllowGravity(false).setGravityY(0); this.body.velocity.y = 0; }
  }
}
