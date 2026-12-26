import { Foe } from '../Foe.js';

const TILE = 16;

/**
 * Mouche : une montre à gousset avec des ailes. Elle ne vole pas, elle saute d'une seconde à
 * l'autre. Au quatrième tic, elle part tout droit : on l'entend compter.
 */
export class Mouche extends Foe {
  constructor(scene, x, y) {
    super(scene, 'mouche', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.home.y -= 20;
    this.y = this.home.y;
    this.beat = Math.random() * 0.5;
    this.count = 0;
  }

  notice() { this.count = 0; this.sound('tic', 0.8); }
  died() { this.body.setAllowGravity(true).setGravityY(420); }
  #inside(x, y) { return this.grid.solid(Math.floor(x / TILE), Math.floor(y / TILE)); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.touchPower = this.state === 'strike' ? stats.dart.damage / stats.touch : 1;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-5 * dt); return; }
    if (this.perform(dt)) return;
    body.velocity.x *= Math.exp(-16 * dt);
    body.velocity.y *= Math.exp(-16 * dt);
    if (this.noticed) this.face(gap.dir);
    if ((this.beat -= dt) > 0) return;
    this.beat = this.noticed ? stats.beat * (this.wear ? 0.7 : 1) : 1;
    // Un tic : un petit bond vers la place qu'elle s'est choisie.
    this.count++;
    this.sound('tic', this.noticed ? 0.8 : 0.35);
    if (this.noticed && this.count >= 4 && this.rest <= 0 && gap.x < 190 && this.combat.mayAttack()) { this.count = 0; this.begin(this.#dart()); return; }
    const a = this.count * 2.4 + home.x, gx = this.noticed ? player.x + Math.cos(a) * 84 : home.x + Math.cos(a) * 30, gy = this.noticed ? player.y - 58 + Math.sin(a) * 24 : home.y + Math.sin(a) * 12;
    let vx = Phaser.Math.Clamp((gx - this.x) * 9, -stats.hop, stats.hop), vy = Phaser.Math.Clamp((gy - this.y) * 9, -stats.hop, stats.hop);
    if (this.#inside(this.x + Math.sign(vx) * 28, this.y - 6)) vx = -vx * 0.5;
    if (this.#inside(this.x, this.y + Math.sign(vy) * 24)) vy = -vy * 0.5;
    if (Math.hypot(this.x - home.x, this.y - home.y) > stats.leash) { vx = Math.sign(home.x - this.x) * stats.hop; vy = Math.sign(home.y - this.y) * stats.hop * 0.5; }
    body.setVelocity(vx, vy);
  }

  *#dart() {
    const { dart, rest } = this.stats, { body, scene } = this;
    for (let i = 0; i <= (this.wear ? 1 : 0); i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'wind');
      this.warn(4, -10);
      this.foresee(dart.ready * (i ? 0.6 : 1), dart.speed, [4, -10]);
      yield* this.during(dart.ready * (i ? 0.6 : 1), () => body.setVelocity(-this.facing * 18, 0));
      const { player } = scene, a = Math.atan2(player.y - 14 - this.y, player.x - this.x);
      this.enter('strike', 'dart');
      this.sound('phalene');
      for (let t = 0; t < dart.time; t += this.dt) {
        body.setVelocity(Math.cos(a) * dart.speed, Math.sin(a) * dart.speed);
        if (this.#inside(this.x + Math.cos(a) * 14, this.y - 6 + Math.sin(a) * 14)) { scene.effects.sparks.emitParticleAt(this.x, this.y - 6, 6); break; }
        yield;
      }
    }
    body.setVelocity(0, -30);
    this.enter('patrol', 'idle');
    this.rest = rest + Math.random() * 0.6;
  }
}
