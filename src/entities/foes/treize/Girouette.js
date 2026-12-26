import { Walker } from '../Foe.js';

/**
 * Girouette : un coq de toit. Il regarde toujours d'où vient le coup, et son profil de
 * fer l'arrête ; mais il met un instant à tourner. Son cri souffle pour de vrai.
 */
export class Girouette extends Walker {
  constructor(scene, x, y) { super(scene, 'girouette', x, y); this.turnIn = 0; }

  notice() { this.sound('girouette', 0.8); }
  worsen() { this.sound('grille'); }

  /** De face, il pare tout. Dans le dos, pendant un cri ou sonné, il ne pare rien. */
  guards({ kind }, dir) {
    if (kind !== 'arme' || dir === this.facing || !['patrol', 'wind'].includes(this.state) || this.crowing) return false;
    this.turnIn = Math.max(this.turnIn, 0.1);
    this.rest = Math.min(this.rest, 0.15);
    return true;
  }

  think(dt, player, gap) {
    const { stats, body } = this;
    this.touchPower = this.state === 'strike' ? stats.spin.damage / stats.touch : 1;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(70); return; }
    // Le vent tourne : il lui faut un temps pour suivre.
    if (gap.dir !== this.facing) { if ((this.turnIn += dt) > stats.turn * (this.wear ? 0.7 : 1)) { this.face(gap.dir); this.turnIn = 0; this.sound('girouette', 0.4); } } else this.turnIn = 0;
    if (this.rest <= 0 && gap.dir === this.facing && gap.y < 70 && this.combat.mayAttack()) {
      if (gap.x < stats.reach) { this.begin(this.#spin()); return; }
      if (gap.x < 190) { this.begin(this.#crow()); return; }
    }
    if (gap.x < 40) { body.setVelocityX(0); this.show('idle'); } else this.tread(this.facing, stats.walk);
  }

  /** Il tourne sur lui-même, comme un soir d'orage, puis il ne sait plus où est le nord. */
  *#spin() {
    const { spin, rest } = this.stats, { body } = this;
    this.foretell(spin.ready + 0.06, [10, -46]);
    yield* this.ready('wind', spin.ready, { glow: [10, -46], sound: 'girouette' });
    this.enter('strike', 'spin');
    const way = this.facing;
    this.sound('swing-ombrelle');
    yield* this.during(spin.time * (this.wear ? 1.4 : 1), (t) => {
      const stuck = this.blockedAhead(way);
      body.setVelocityX(stuck ? 0 : way * spin.speed * Math.sin(Math.min(1, t * 1.3 + 0.15) * Math.PI * 0.5));
      this.combat.foeStrike(this, spin);
    });
    this.unsay();
    body.setVelocityX(0);
    this.enter('dizzy', 'daze');
    yield 0.8;
    this.rest = rest + Math.random() * 0.4;
    this.enter('patrol', 'idle');
  }

  *#crow() {
    const { crow, rest } = this.stats, { scene } = this;
    this.crowing = true;
    yield* this.ready('wind', crow.ready, { glow: [14, -52], sound: 'girouette' });
    this.enter('crowing', 'crow');
    this.sound('coq');
    const long = 210, side = this.facing * crow.push;
    scene.winds.puff({ x: this.facing > 0 ? this.x : this.x - long, y: this.y - 70, w: long, h: 74, side }, crow.time);
    scene.effects.shake(1.2, 0.3);
    yield* this.during(crow.time * 0.8, () => this.body.setVelocityX(0));
    this.crowing = false;
    this.rest = rest + 0.6 + Math.random() * 0.6;
    this.enter('patrol', 'idle');
  }

  wound(...a) { this.crowing = false; return super.wound(...a); }
}
