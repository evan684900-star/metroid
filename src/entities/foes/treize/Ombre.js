import { Walker } from '../Foe.js';

/**
 * Ombre : quelqu'un de la ville, moins le quelqu'un. Dans le noir, les lames la traversent.
 * Près d'un feu elle a de nouveau un corps, et ce corps a peur.
 */
export class Ombre extends Walker {
  constructor(scene, x, y) {
    super(scene, 'ombre', x, y);
    this.lit = false;
    this.setAlpha(0.75);
  }

  notice() { this.sound('ombre', 0.7); }
  worsen() { this.sound('errant'); }

  /** Sans lumière, on frappe de la nuit. */
  guards() {
    if (this.lit) return false;
    this.scene.effects.wisps.emitParticleAt(this.x, this.y - 30, 6);
    return true;
  }

  think(dt, player, gap) {
    const { stats, body, scene } = this, lit = scene.hearths.shines(this.x, this.y - 24);
    if (lit !== this.lit) this.#kindled(lit);
    this.setAlpha(this.alpha + ((lit ? 1 : 0.62) - this.alpha) * Math.min(1, dt * 8));
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(90); return; }
    this.face(gap.dir);
    if (this.rest <= 0 && gap.x < stats.reach && gap.y < 46 && this.combat.mayAttack()) { this.begin(this.#swipe()); return; }
    if (!lit && gap.x > 120 && gap.x < 260 && gap.y < 40 && this.rest <= 0) { this.begin(this.#creep()); return; }
    // Éclairée, elle recule vers le noir ; dans le noir, elle vient.
    if (lit && this.rest > 0.3 && gap.x < 90 && this.tread(-gap.dir, stats.flee)) { this.face(gap.dir); return; }
    if (gap.x < 30) { body.setVelocityX(0); this.show('idle'); } else this.tread(gap.dir, stats.walk * (lit ? 0.8 : 1.15));
  }

  #kindled(lit) {
    this.lit = lit;
    if (!lit) { this.scene.effects.wisps.emitParticleAt(this.x, this.y - 26, 5); return; }
    this.scene.effects.ring(this.x, this.y - 28, 'glow-warm', 1);
    this.sound('ombre', 0.9);
    if (this.buried) { this.buried = false; this.act = null; this.enter('patrol', 'idle'); }
    else if (this.act && this.state === 'wind') { this.act = null; this.enter('patrol', 'idle'); }
    this.rest = Math.max(this.rest, 0.55);           // surprise
  }

  *#swipe() {
    const { swipe, rest } = this.stats;
    for (let i = 0; i <= (this.wear ? 1 : 0); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', swipe.ready * (i ? 0.6 : 1), { blow: swipe, glow: [8, -40], sound: i ? null : 'ombre' });
      yield* this.strike(swipe);
    }
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  /** Elle se couche par terre, comme une ombre, et vient de l'autre côté d'Eon. */
  *#creep() {
    const { body, stats, scene } = this;
    this.enter('sinking', 'sink');
    this.sound('ombre', 0.6);
    yield* this.during(0.42, () => body.setVelocityX(0));
    this.buried = true;
    this.enter('creeping', 'puddle');
    const goal = scene.player.x - this.gap.dir * -46;
    for (let t = 0; t < 2.2 && Math.abs(goal - this.x) > 8; t += this.dt) {
      const way = Math.sign(goal - this.x);
      if (this.blockedAhead(way)) break;
      body.setVelocityX(way * stats.creep);
      yield;
    }
    body.setVelocityX(0);
    this.warn(0, -6);
    this.face(this.gap.dir);
    this.enter('rising', 'sink');
    this.anims.reverse();
    yield 0.34;
    this.buried = false;
    this.rest = 0;
    yield* this.#swipe();
  }

  died() { this.setAlpha(1); }
}
