import { Walker } from './Foe.js';

/**
 * Duelliste : il salue, garde ses distances, se fend. Sa garde arrête toutes
 * les lames ; elle n'arrête ni l'Onde, ni la Griffe, ni un coup dans le dos.
 */
export class Duelliste extends Walker {
  constructor(scene, x, y) { super(scene, 'duelliste', x, y); }

  notice() { if (!this.met) { this.met = true; this.begin(this.#salute()); } }
  worsen() { this.sound('armure'); }

  guards({ kind }, dir) {
    if (this.state !== 'guard' || kind !== 'arme' || dir === this.facing) return false;
    this.begin(this.#riposte());
    return true;
  }

  think(dt, player, gap) {
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(110); return; }
    const { stats } = this;
    this.face(gap.dir);
    const level = gap.y < 46;
    // Un coup vient : il lève sa garde, s'il en a encore la force.
    if (level && gap.x < 74 && player.arsenal.active && this.state !== 'guard' && Math.random() < dt * (this.wear ? 9 : 6)) { this.begin(this.#guard()); return; }
    if (level && gap.x < stats.tooClose && !this.blockedAhead(-this.facing)) { this.begin(this.#hop()); return; }
    if (level && gap.x < stats.measure + 14 && this.rest <= 0 && this.combat.mayAttack()) { this.begin(this.#lunge()); return; }
    const want = Math.abs(gap.x - stats.measure) < 8 ? 0 : gap.x > stats.measure ? gap.dir : -gap.dir;
    if (want) this.tread(want, stats.walk); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#salute() {
    this.face(this.gap?.dir ?? this.facing);
    this.enter('patrol', 'salute');
    this.sound('lame', 0.6);
    yield* this.during(0.9, () => this.body.setVelocityX(0));
    this.rest = 0.2;
    this.enter('patrol', 'idle');
  }

  *#lunge() {
    const { lunge, rest } = this.stats;
    for (let i = 0; i <= (this.wear ? 1 : 0); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', lunge.ready * (i ? 0.65 : 1), { blow: lunge, glow: [-10, -28], sound: i ? null : 'armure' });
      yield* this.strike(lunge);
    }
    this.enter('patrol', 'idle');
    yield 0.28;                      // fendu à fond, il met un instant à se remettre
    this.rest = rest + Math.random() * 0.5;
  }

  *#guard() {
    this.enter('guard', 'parry');
    yield* this.during(this.stats.guard, () => { this.body.setVelocityX(0); });
    this.rest = Math.min(this.rest, 0.1);
    this.enter('patrol', 'idle');
  }

  *#riposte() {
    this.enter('wind', 'parry');
    this.warn(10, -34);
    yield 0.13;
    this.face(this.gap.dir);
    yield* this.strike(this.stats.riposte);
    this.rest = this.stats.rest;
    this.enter('patrol', 'idle');
  }

  *#hop() {
    this.enter('patrol', 'hop');
    this.body.setVelocity(-this.facing * 190, -130);
    yield 0.2;
    while (!this.body.blocked.down) yield;
    this.body.setVelocityX(0);
    this.rest = Math.min(this.rest, 0.12);
    this.enter('patrol', 'idle');
  }
}
