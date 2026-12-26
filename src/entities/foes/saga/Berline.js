import { Walker } from '../Foe.js';

/** Berline folle : personne ne la pousse. Elle prend son élan, et ne sait pas freiner : devant un mur, il suffit d'esquiver. */
export class Berline extends Walker {
  constructor(scene, x, y) { super(scene, 'berline', x, y); }

  notice() { this.sound('hit-fer', 0.7); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    this.touchPower = 1;
    const { stats } = this;
    if (!this.noticed) { this.roam(90); return; }
    this.face(dir);
    if (this.rest <= 0 && y < 60 && this.combat.mayAttack()) {
      if (x < stats.reach) { this.begin(this.#bite()); return; }
      if (x < 240) { this.begin(this.#charge()); return; }
    }
    if (x > stats.reach - 8) this.tread(dir, stats.walk * (1 + this.wear * 0.25)); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#bite() {
    const { bite, rest } = this.stats;
    yield* this.ready('wind', bite.ready, { blow: bite, glow: [14, -26], sound: 'terre' });
    yield* this.strike(bite);
    this.#breathe(rest);
  }

  *#charge() {
    const { charge, rest } = this.stats, { body, scene } = this, dir = this.gap.dir;
    this.face(dir);
    yield* this.ready('wind', charge.ready, { rush: charge.speed * 0.8, glow: [16, -26], sound: 'rumble' });
    this.enter('strike', 'charge');
    this.touchPower = charge.damage / this.stats.touch;
    const speed = charge.speed * (1 + this.wear * 0.14);
    for (let t = 0, dust = 0; t < charge.time; t += this.dt) {
      const wall = body.blocked[dir > 0 ? 'right' : 'left'];
      if (wall) { this.#crash(dir); return; }
      if (this.blockedAhead(dir)) break;                 // un trou : elle a tout de même un frein
      body.setVelocityX(dir * speed * Math.min(1, 0.4 + t * 3));
      if ((dust -= this.dt) < 0) { dust = 0.06; scene.effects.sparks.emitParticleAt(this.x - dir * 18, this.y - 2, 2); }
      yield;
    }
    this.touchPower = 1;
    yield* this.during(0.3, () => body.setVelocityX(body.velocity.x * Math.exp(-9 * this.dt)));
    this.#breathe(rest);
  }

  /** Le mur gagne toujours : la voilà sur le flanc, les roues en l'air. */
  #crash(dir) {
    const { effects } = this.scene;
    this.touchPower = 1;
    effects.shake(3.4, 0.25);
    effects.burst(this.x + dir * 26, this.y - 18, [0xffe0a8, 0x8a98a8, 0x2a303c], 16, -dir);
    this.sound('fracas');
    this.enter('stunned', 'daze');
    this.stunFor = this.stats.steady + 0.3;
    this.body.setVelocity(-dir * 90, -120);
  }

  #breathe(rest) { this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.4; this.enter('patrol', 'idle'); }
}
