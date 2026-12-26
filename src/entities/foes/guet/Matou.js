import { Walker } from '../Foe.js';

/** Matou de suie : il se lave la patte tant que tu le regardes. Tourne le dos, pour voir. */
export class Matou extends Walker {
  constructor(scene, x, y) { super(scene, 'matou', x, y); this.bored = 0; }

  notice() { this.sound('matou', 0.7); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    this.touchPower = 1;
    const { stats, body } = this;
    if (!body.blocked.down) return;
    if (!this.noticed) { body.setVelocityX(0); this.show(this.clock % 7 < 4 ? 'idle' : 'lick'); return; }
    const seen = player.facing === -dir && y < 90;             // Eon le regarde
    this.face(dir);
    this.bored = seen ? this.bored + dt : 0;
    const ready = this.rest <= 0 && y < 60 && this.combat.mayAttack();
    if (!seen) {
      if (ready && x < stats.reach) { this.begin(this.#pounce(stats.leap.ready)); return; }
      if (x > stats.reach * 0.8) this.tread(dir, x > 130 ? stats.run : stats.walk, x > 130 ? 'run' : 'walk'); else { body.setVelocityX(0); this.show('walk'); }
      return;
    }
    if (x < stats.shy && this.rest < 0.8) { this.begin(this.#hiss()); return; }
    if (ready && this.bored > stats.patience && x < stats.reach) { this.begin(this.#pounce(stats.leap.ready * 1.5)); return; }
    body.setVelocityX(0);
    this.show(this.clock % 5 < 3 ? 'lick' : 'idle');
  }

  *#pounce(ready) {
    const { leap, rest } = this.stats, { body } = this;
    yield* this.ready('wind', ready, { blow: leap.claw, glow: [16, -18], sound: 'matou' });
    this.face(this.gap.dir);
    body.setVelocity(this.facing * leap.speed, -leap.rise);
    this.touchPower = leap.damage / this.stats.touch;
    yield* this.strike({ ...leap.claw, lunge: leap.speed, drag: 0.4 });
    for (let t = 0; t < 0.9 && !body.blocked.down; t += this.dt) yield;
    this.touchPower = 1;
    this.scene.effects.puffs.emitParticleAt(this.x, this.y - 2, 4);
    if (this.wear && Math.random() < 0.6) {              // blessé, il refait demi-tour aussitôt
      yield 0.12;
      yield* this.ready('wind', leap.ready * 0.8, { blow: leap.claw, glow: [16, -18] });
      this.face(this.gap.dir);
      body.setVelocity(this.facing * leap.speed, -leap.rise);
      yield* this.strike({ ...leap.claw, lunge: leap.speed, drag: 0.4 });
    }
    yield* this.during(0.4, () => body.setVelocityX(body.velocity.x * 0.86));
    this.bored = 0;
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  /** On l'approche de face : il fait le gros dos, puis il est ailleurs. */
  *#hiss() {
    const { body } = this;
    this.enter('hiss', 'hiss');
    this.sound('matou-feule');
    yield* this.during(0.34, () => body.setVelocityX(0));
    if (!this.blockedAhead(-this.facing)) {
      this.show('leap', true);
      body.setVelocity(-this.facing * 210, -150);
      yield 0.1;
      for (let t = 0; t < 0.7 && !body.blocked.down; t += this.dt) yield;
    }
    this.rest = Math.max(this.rest, 0.9);
    this.enter('patrol', 'idle');
  }
}
