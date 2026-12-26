import { Walker } from '../Foe.js';
import { Tremor } from '../threats.js';

/** Martelet : il n'a jamais quitté la mesure. Il saute sur un temps, il frappe sur l'autre. */
export class Martelet extends Walker {
  constructor(scene, x, y) { super(scene, 'martelet', x, y); this.own = Math.random(); this.heard = 0; }

  notice() { this.sound('tinte', 0.6); }

  /** Vrai sur le coup : celui de la cloche s'il y en a une, sinon le sien. */
  #beat(dt) {
    const { tolls } = this.scene;
    if (tolls) { const n = tolls.count; if (n === this.heard) return false; this.heard = n; return true; }
    this.own += dt;
    if (this.own < this.stats.beat) return false;
    this.own = 0; this.heard++;
    return true;
  }

  think(dt, player, { x, y, dir }) {
    const beat = this.#beat(dt), { stats, body } = this;
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    if (body.blocked.down) body.setVelocityX(body.velocity.x * Math.exp(-9 * dt));
    if (body.blocked.down && this.state === 'patrol') this.show('idle');
    if (!beat || !body.blocked.down) return;
    if (this.noticed) this.face(dir); else if (this.blockedAhead(this.facing) || Math.abs(this.x - this.home.x) > 70 && (this.x - this.home.x) * this.facing > 0) this.face(-this.facing);
    if (this.noticed && x < stats.reach && y < 50 && this.combat.mayAttack()) { this.begin(this.#hit()); return; }
    this.begin(this.#hop());
  }

  *#hop() {
    const { stats, body } = this;
    this.enter('patrol', 'hop');
    this.sound('tinte', 0.35);
    const free = !this.blockedAhead(this.facing);
    body.setVelocity(free ? this.facing * stats.hop * (this.noticed ? 1.4 + this.wear * 0.2 : 0.7) : 0, -stats.spring);
    yield 0.1;
    for (let t = 0; t < 0.8 && !body.blocked.down; t += this.dt) yield;
    this.scene.effects.puffs.emitParticleAt(this.x, this.y - 2, 3);
    this.enter('patrol', 'idle');
  }

  *#hit() {
    const { hit, wave } = this.stats;
    yield* this.ready('wind', hit.ready, { blow: hit, glow: [4, -46], sound: 'armure' });
    this.clashed = false;
    yield* this.strike(hit, { 0.4: () => {
      this.sound('glas', 0.5);
      this.scene.effects.shake(2, 0.14);
      if (this.wear && !this.clashed) this.combat.unleash(new Tremor(this.scene, this.x + this.facing * 40, this.y, this.facing, wave));
    } });
    this.enter('patrol', 'idle');
  }
}
