import { Foe } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

const TILE = 16;

/**
 * Masque : il rit et il pleure, jamais au bon moment. Côté rire, il jette des confettis qui
 * retombent ; côté larmes, il passe au-dessus d'Eon et pleure tout du long. On le frappe quand il change.
 */
export class Masque extends Foe {
  constructor(scene, x, y) {
    super(scene, 'masque', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.sad = false;
  }

  get calm() { return this.sad ? 'sad' : 'idle'; }
  notice() { this.sound('masque-rit', 0.8); }
  worsen() { this.sound(this.sad ? 'masque-pleure' : 'masque-rit'); }
  died() { this.body.setAllowGravity(true).setGravityY(380); }
  #inside(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.phase += dt;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-5 * dt); return; }
    if (this.perform(dt)) return;
    this.show(this.calm);
    let gx = home.x + Math.sin(this.phase * 0.5) * 36, gy = home.y + Math.sin(this.phase * 1.3) * 10;
    if (this.noticed) {
      this.face(gap.dir);
      gx = Phaser.Math.Clamp(player.x - gap.dir * (this.sad ? 60 : 110), home.x - stats.leash, home.x + stats.leash);
      gy = player.y - (this.sad ? 96 : 58) + Math.sin(this.phase * 1.7) * 9;
      if (this.rest <= 0 && gap.x < 180 && this.combat.mayAttack()) { this.begin(this.sad ? this.#weep() : this.#laugh()); return; }
    }
    this.#glide(dt, gx, gy, stats.drift * (this.noticed ? 1.4 : 0.6));
  }

  #glide(dt, gx, gy, cap) {
    const { body } = this, ease = 1 - Math.exp(-3 * dt);
    let vx = Phaser.Math.Clamp((gx - this.x) * 1.8, -cap, cap), vy = Phaser.Math.Clamp((gy - this.y) * 2, -cap, cap);
    if (this.#inside(this.x + Math.sign(vx) * 22, this.y - 20)) vx = 0;
    if (this.#inside(this.x, this.y + (vy > 0 ? 6 : -46))) vy = -Math.sign(vy) * 20;
    body.velocity.x += (vx - body.velocity.x) * ease;
    body.velocity.y += (vy - body.velocity.y) * ease;
  }

  *#laugh() {
    const { confetti, rest } = this.stats, { body } = this;
    this.enter('wind', 'laugh');
    this.warn(0, -26);
    this.sound('masque-rit');
    yield* this.during(confetti.ready, () => body.setVelocity(0, -10));
    const n = confetti.count + (this.wear ? 2 : 0), reach = this.gap.dx;
    for (let i = 0; i < n; i++) {
      const vy = -190 - Math.random() * 50, air = (2 * -vy) / SHOTS.confetti.fall + 0.2;
      this.combat.shoot(this.x, this.y - 30, (reach + (i - (n - 1) / 2) * 46) / air, vy, confetti.damage, SHOTS.confetti);
      yield 0.09;
    }
    yield* this.#turn(rest);
  }

  *#weep() {
    const { tears, rest } = this.stats, { body } = this;
    this.enter('wind', 'weep');
    this.warn(0, -26);
    this.sound('masque-pleure');
    const way = this.gap.dir, far = this.scene.player.x + way * 96;
    yield* this.during(tears.ready, (t) => body.setVelocity(-way * 20, -30 * t));
    let drip = 0;
    for (let t = 0; t < 1.7 && (far - this.x) * way > 0; t += this.dt) {
      body.setVelocity(this.#inside(this.x + way * 24, this.y - 20) ? 0 : way * tears.speed, 0);
      if ((drip -= this.dt) <= 0) { drip = tears.every * (this.wear ? 0.7 : 1); this.combat.shoot(this.x, this.y - 6, 0, 30, tears.damage, SHOTS.larme); }
      yield;
    }
    yield* this.#turn(rest);
  }

  /** Il change de visage. Entre les deux, il n'en a pas, et il n'y a rien pour l'aider. */
  *#turn(rest) {
    this.enter('turning', this.sad ? 'back' : 'turn');
    this.poise = 0.5;
    yield* this.during(0.5, () => this.body.setVelocity(0, 0));
    this.sad = !this.sad;
    this.poise = this.stats.poise;
    this.rest = rest * (this.wear ? 0.5 : 1) + Math.random() * 0.4;
    this.enter('patrol', this.calm);
  }
}
