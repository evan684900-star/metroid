import { Foe } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

const TILE = 16;

/** Gargouille : de la pierre, tant qu'on ne passe pas dessous. Pierre, elle ne sent rien ; en vol, si. */
export class Gargouille extends Foe {
  constructor(scene, x, y) {
    super(scene, 'gargouille', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = 0;
    this.#set();
  }

  get stony() { return this.state === 'pierre'; }
  guards() { return this.stony; }
  #wall(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }
  #set() { this.enter('pierre', 'stone'); this.touch = 0; this.moves = 0; this.setPosition(this.home.x, this.home.y); this.body.setVelocity(0, 0); }

  think(dt, player, gap) {
    const { stats, body, home } = this;
    this.phase += dt;
    if (this.reeling(dt)) { body.velocity.y += 420 * dt; if (this.#wall(this.x, this.y + 4)) body.velocity.y = 0; return; }
    if (this.perform(dt)) return;
    this.touchPower = 1;
    if (this.stony) {
      body.setVelocity(0, 0);
      if (gap.x < stats.wakes && gap.y < 230 && !player.dead && this.clock > 1.2) this.begin(this.#wake());
      return;
    }
    this.show('fly');
    this.face(gap.dir);
    const tired = this.moves >= stats.perch + this.wear * 2 || Math.abs(player.x - home.x) > stats.leash;
    if (tired) {
      if (Math.hypot(home.x - this.x, home.y - this.y) < 14) { this.sound('gardien-coup', 0.5); this.scene.effects.puffs.emitParticleAt(home.x, home.y - 2, 8); this.#set(); return; }
      this.#fly(dt, home.x, home.y, stats.drift * 1.6);
      return;
    }
    if (this.rest <= 0 && this.combat.mayAttack()) { this.moves++; this.begin(gap.x > 100 || Math.random() < 0.4 ? this.#spit() : this.#dive()); return; }
    this.#fly(dt, player.x - gap.dir * 84, player.y - stats.above + Math.sin(this.phase * 2.2) * 12, stats.drift);
  }

  #fly(dt, gx, gy, pace) {
    const { body } = this, k = 1 - Math.exp(-3.4 * dt), dx = gx - this.x, dy = gy - this.y, far = Math.hypot(dx, dy) || 1, v = Math.min(pace, far * 3);
    let vx = dx / far * v, vy = dy / far * v;
    if (this.#wall(this.x + Math.sign(vx) * 22, this.y - 20)) vx = 0;
    if (this.#wall(this.x, this.y + (vy > 0 ? 4 : -46))) vy = 0;
    body.velocity.x += (vx - body.velocity.x) * k;
    body.velocity.y += (vy - body.velocity.y) * k;
  }

  *#wake() {
    const { effects } = this.scene;
    this.enter('wind', 'wake');
    this.sound('gargouille', 0.8);
    effects.burst(this.x, this.y - 24, [0xa0a8b4, 0x4a5262, 0xe8f0f4], 12);
    yield* this.during(0.5, () => this.body.setVelocity((Math.random() - 0.5) * 20, 0));
    this.touch = this.stats.touch;
    this.enter('patrol', 'fly');
    this.sound('wings');
    this.rest = 0.3;
  }

  *#dive() {
    const { dive, rest } = this.stats, { body, scene } = this;
    this.enter('wind', 'fly');
    this.warn(0, -20);
    this.foresee(dive.ready, dive.speed, [0, -20]);
    this.sound('gargouille', 0.6);
    yield* this.during(dive.ready, () => body.setVelocity(-this.gap.dir * 30, -36));
    this.face(this.gap.dir);
    const a = Math.atan2(this.gap.dy - 6, this.gap.dx);
    this.enter('strike', 'dive');
    this.touchPower = dive.damage / this.stats.touch;
    for (let t = 0; t < dive.time; t += this.dt) {
      const v = dive.speed * (1 + this.wear * 0.1);
      body.setVelocity(Math.cos(a) * v, Math.sin(a) * v);
      if (this.#wall(this.x + Math.cos(a) * 20, this.y - 14 + Math.sin(a) * 22)) { scene.effects.shake(2, 0.14); scene.effects.puffs.emitParticleAt(this.x, this.y, 8); this.sound('hit-pierre'); break; }
      yield;
    }
    this.touchPower = 1;
    body.setVelocity(0, -60);
    this.enter('patrol', 'fly');
    yield 0.4;                                       // le nez dans les pavés : c'est le moment
    this.rest = rest + Math.random() * 0.4;
  }

  *#spit() {
    const { spit, rest } = this.stats;
    this.enter('wind', 'spit');
    this.warn(16, -30);
    this.sound('splash', 0.7);
    yield* this.during(spit.ready, () => this.body.setVelocity(0, 0));
    this.enter('strike', 'spit');
    const a = Math.atan2(this.gap.dy - 14 + 30, this.gap.dx);
    for (let i = 0; i < spit.count + this.wear; i++) { const b = a + (i - (spit.count + this.wear - 1) / 2) * 0.2; this.combat.shoot(this.x + this.facing * 20, this.y - 30, Math.cos(b) * spit.speed, Math.sin(b) * spit.speed - 40, spit.damage, SHOTS.larme); }
    yield 0.3;
    this.enter('patrol', 'fly');
    this.rest = rest + Math.random() * 0.4;
  }

  died() { this.body.setAllowGravity(true).setGravityY(700); }
}
