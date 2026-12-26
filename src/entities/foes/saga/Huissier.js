import { Walker } from '../Foe.js';
import { Tremor } from '../threats.js';
import { SHOTS } from '../Projectile.js';

/** Huissier : il a un papier pour chaque chose, et une canne pour ceux qui ne savent pas lire. */
export class Huissier extends Walker {
  constructor(scene, x, y) { super(scene, 'huissier', x, y); }

  notice() { this.sound('masque-rit', 0.5); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    const { stats } = this;
    if (!this.noticed) { this.roam(110); return; }
    this.face(dir);
    if (this.rest <= 0 && this.combat.mayAttack()) {
      if (x < stats.reach && y < 60) { this.begin(x < 54 && Math.random() < 0.6 ? this.#stamp() : this.#thrust()); return; }
      if (x < 260) { this.begin(this.#serve()); return; }
    }
    if (x < stats.tooClose) this.tread(-dir, stats.walk * 0.9); else if (x > stats.reach - 14) this.tread(dir, stats.walk); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#thrust() {
    const { thrust, rest } = this.stats;
    for (let i = 0; i <= Math.min(1, this.wear); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', thrust.ready * (i ? 0.6 : 1), { blow: thrust, glow: [-10, -46], sound: i ? null : 'armure' });
      yield* this.strike(thrust);
      if (this.gap.x > 170) break;
    }
    this.#breathe(rest);
  }

  /** Le cachet, au sol. Ça résonne jusque dans les caves. */
  *#stamp() {
    const { stamp, rest } = this.stats, { scene } = this;
    yield* this.ready('raise', stamp.ready, { glow: [4, -96], sound: 'armure' });
    this.enter('strike', 'stamp');
    yield 0.14;
    this.sound('gardien-coup');
    scene.effects.shake(3, 0.22);
    for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 14, this.y, dir, { speed: 250, reach: 200, damage: stamp.damage, tint: 0xf4b0a0 }));
    yield 0.5;
    this.#breathe(rest);
  }

  *#serve() {
    const { notice, rest } = this.stats;
    yield* this.ready('serve', notice.ready, { glow: [10, -58], sound: 'crache' });
    for (let i = 0; i < notice.count + this.wear; i++) {
      const a = Math.atan2(this.gap.dy - 14 + 56, this.gap.dx) + (i - 0.5) * 0.3;
      this.combat.shoot(this.x + this.facing * 22, this.y - 56, Math.cos(a) * notice.speed, Math.sin(a) * notice.speed, notice.damage, SHOTS.feuillet);
      yield 0.18;
    }
    this.#breathe(rest * 1.2);
  }

  #breathe(rest) { this.rest = rest * (this.wear ? 0.75 : 1) + Math.random() * 0.4; this.enter('patrol', 'idle'); }
}
