import { Foe } from '../Foe.js';

const TILE = 16;

/** Celui qui tombe : il passe, disparaît en bas, revient par en haut. Quand il est au-dessus de quelqu'un, il tend les bras. */
export class Chute extends Foe {
  constructor(scene, x, y) {
    super(scene, 'chute', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.lane = this.x;
    this.top = this.home.y - this.stats.span / 2;
    this.low = this.home.y + this.stats.span / 2;
    this.y = this.top + Math.random() * this.stats.span;
  }

  think(dt, player, gap) {
    const { stats, body } = this;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-5 * dt); return; }
    // La pierre ne le retient pas ; dedans, on ne le voit presque plus, et on ne le touche pas.
    const inside = this.grid.solid(Math.floor(this.x / TILE), Math.floor((this.y - 18) / TILE)), edge = Math.min(1, (this.y - this.top) / 40, (this.low - this.y) / 40);
    this.setAlpha(Math.max(0, inside ? 0.12 : 0.92) * Phaser.Math.Clamp(edge, 0, 1));
    this.buried = inside || edge < 0.4;
    if (this.y > this.low) { this.y = this.top; this.x = this.lane; body.reset(this.x, this.y); this.act = null; this.touchPower = 1; this.enter('patrol', 'idle'); }
    if (this.perform(dt)) return;
    this.show('idle');
    body.setVelocity((this.lane - this.x) * 0.8, stats.fall * (1 + this.wear * 0.3));
    if (!this.buried && this.rest <= 0 && gap.x < stats.leash && gap.dy > 40 && gap.dy < 210 && !player.dead && this.combat.mayAttack()) this.begin(this.#plunge());
  }

  *#plunge() {
    const { stats, body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(0, 0);
    this.foresee(stats.ready + 0.1, stats.plunge * 0.7, [0, 0]);
    this.sound('errant', 0.7);
    yield* this.during(stats.ready, () => { this.face(this.gap.dir); body.setVelocity(Phaser.Math.Clamp(this.gap.dx * 3, -150, 150), 12); });
    this.enter('strike', 'fall');
    this.touchPower = stats.damage / stats.touch;
    for (let t = 0; t < 1.3; t += this.dt) { body.setVelocity(0, Math.min(stats.plunge, 120 + t * 900)); if (Math.random() < 0.5) scene.effects.release(this.x, this.y - 40, stats.ichor, 1, 6); yield; }
    this.touchPower = 1;
    this.rest = stats.rest;
    this.enter('patrol', 'idle');
  }

  died() { this.setAlpha(1); }
}
