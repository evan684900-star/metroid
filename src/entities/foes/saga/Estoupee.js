import { Walker } from '../Foe.js';

/** Estoupée : les chiffons mouillés qu'on avait bourrés sous la porte. Les coups s'y perdent ; le feu, non. */
export class Estoupee extends Walker {
  constructor(scene, x, y) { super(scene, 'estoupee', x, y); }

  notice() { this.sound('souffle', 0.7); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    const { stats } = this;
    if (!this.noticed) { this.roam(60); return; }
    this.face(dir);
    if (this.rest <= 0 && x < stats.reach + 60 && y < 56 && this.combat.mayAttack()) { this.begin(this.#engulf()); return; }
    if (x > 34) this.tread(dir, stats.walk * (1 + this.wear * 0.4)); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  /** Le linge boit le coup, sauf s'il brûle ou s'il vient de se refermer sur du vide. */
  wound(amount, blow) {
    const { soft, burns } = this.stats, open = this.state === 'open' || this.stunned;
    return super.wound(Math.max(1, Math.round(amount * (blow.kind === 'feu' ? burns : open ? 1.25 : soft))), blow);
  }

  *#engulf() {
    const { engulf, smother, rest } = this.stats, { player, effects } = this.scene;
    yield* this.ready('wind', engulf.ready, { blow: engulf, glow: [10, -30], sound: 'souffle' });
    const before = player.vitals.hp;
    yield* this.strike(engulf);
    if (player.vitals.hp < before) {                  // il a serré : l'Echo s'en va avec le souffle
      player.vitals.echo = Math.max(0, player.vitals.echo - smother);
      player.vitals.tell();
      effects.release(player.x, player.y - 18, [0x7ff0e0, 0x2c3c44], 16, 14);
    }
    this.enter('open', 'hold');
    yield* this.during(1.05 - this.wear * 0.15, () => this.body.setVelocityX(0));
    this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.4;
    this.enter('patrol', 'idle');
  }
}
