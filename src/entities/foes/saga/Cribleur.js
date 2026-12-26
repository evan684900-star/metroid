import { Walker } from '../Foe.js';
import { Tremor } from '../threats.js';
import { SHOTS } from '../Projectile.js';

/** Cribleur : il trie. Ce qui passe au travers est du charbon ; ce qui reste, il te le jette. */
export class Cribleur extends Walker {
  constructor(scene, x, y) { super(scene, 'cribleur', x, y); }

  notice() { this.sound('hit-bois', 0.8); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    const { stats } = this;
    if (!this.noticed) { if (this.clock % 9 < 4) { this.body.setVelocityX(0); this.show('sift'); } else this.roam(60); return; }
    this.face(dir);
    if (this.rest <= 0 && y < 110 && this.combat.mayAttack()) {
      if (x < stats.reach && y < 56) { this.begin(this.#slam()); return; }
      if (x > 84) { this.begin(this.#toss()); return; }
    }
    if (x < stats.tooClose && this.rest > 0.3) this.tread(-dir, stats.walk); else if (x > 150) this.tread(dir, stats.walk * 1.2); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#toss() {
    const { toss, rest } = this.stats;
    for (let k = 0; k < (this.wear ? 2 : 1); k++) {
      this.face(this.gap.dir);
      yield* this.ready('sift', toss.ready * (k ? 0.7 : 1), { glow: [10, -46], sound: 'terre' });
      this.enter('strike', 'toss');
      yield 0.16;
      const far = Phaser.Math.Clamp(this.gap.x, 70, 280);
      for (let i = 0; i < toss.count + this.wear; i++) {
        const vy = -toss.speed * (0.8 + i * 0.16), air = (2 * -vy) / SHOTS.schiste.fall;
        this.combat.shoot(this.x + this.facing * 20, this.y - 52, this.facing * (far + (i - 1) * 34) / air, vy, toss.damage, { ...SHOTS.schiste, sound: i ? null : 'terre' });
      }
      yield 0.4;
    }
    this.#breathe(rest);
  }

  *#slam() {
    const { slam, wave, rest } = this.stats;
    yield* this.ready('wind', slam.ready, { blow: slam, glow: [6, -66], sound: 'armure' });
    yield* this.strike(slam, { 0.34: () => {
      const { effects } = this.scene;
      effects.shake(3, 0.2);
      effects.puffs.emitParticleAt(this.x + this.facing * 52, this.y - 3, 12);
      this.sound('gardien-coup');
      if (!this.clashed) this.combat.unleash(new Tremor(this.scene, this.x + this.facing * 56, this.y, this.facing, wave));
      this.clashed = false;
    } });
    yield 0.25;
    this.#breathe(rest);
  }

  #breathe(rest) { this.rest = rest * (this.wear ? 0.7 : 1) + Math.random() * 0.4; this.enter('patrol', 'idle'); }
}
