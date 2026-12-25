import { Walker } from './Foe.js';
import { Halo } from './threats.js';
import { HUE } from '../../data/hues.js';

/** Choriste : il recule, ouvre les bras, et chante. Le cercle de son se traverse en esquivant. */
export class Choriste extends Walker {
  constructor(scene, x, y) {
    super(scene, 'choriste', x, y);
    this.light = scene.lighting.add({ hue: HUE.faille, x: this.x, y: this.y - 34, radius: 60, power: 0.55 });
  }

  notice() { this.sound('choriste', 0.7); }
  died() { this.light.power = 0; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }

  think(dt, player, gap) {
    this.light.x = this.x; this.light.y = this.y - 34;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(80); return; }
    const { stats } = this;
    this.face(gap.dir);
    if (this.rest <= 0 && gap.x < stats.far && gap.y < 110 && this.combat.mayAttack()) { this.begin(this.#sing()); return; }
    if (gap.x < stats.near) this.tread(-gap.dir, stats.walk * 1.7);
    else if (gap.x > stats.far) this.tread(gap.dir, stats.walk);
    else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *#sing() {
    const { stats } = this, mouth = () => [this.x + this.facing * 6, this.y - 40];
    yield* this.ready('wind', stats.ready, { glow: [6, -42], sound: 'choriste' });
    this.enter('strike', 'sing');
    for (let i = 0; i <= this.wear; i++) {
      this.sound('chant');
      this.combat.unleash(new Halo(this.scene, ...mouth(), stats.ring));
      yield* this.during(0.5, () => this.body.setVelocityX(0));
    }
    yield 0.25;
    this.rest = stats.rest + Math.random() * 0.6;
    this.enter('patrol', 'idle');
  }
}
