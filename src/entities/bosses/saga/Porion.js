import { Boss } from '../Boss.js';
import { Tremor } from '../../foes/threats.js';
import { Cart } from '../../foes/threats-saga.js';
import { Lift } from '../../../world/Lift.js';
import { HUE } from '../../../data/hues.js';

/**
 * Le Porion : on lui a dit de garder la grille jusqu'au contrordre. La cage monte avec eux.
 * Derrière sa grille, rien ne l'atteint : on la pare, on passe dessous, ou on attend qu'il frappe.
 */
export class Porion extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.lift = new Lift(scene, this.field);
    this.lamp = scene.lighting.add({ x: this.x, y: this.y - 100, radius: 120, power: 0.4, hue: HUE.flamme });
  }

  unleash() { super.unleash(); this.lift.start(); }
  get bare() { return this.wear >= 2; }
  get calm() { return this.bare ? 'stand2' : 'idle'; }

  /** La grille arrête tout ce qui vient d'en face, tant qu'il ne frappe pas. */
  guards(blow, dir) {
    if (this.sealed) return true;
    if (this.bare || this.stunned || this.state === 'open' || this.state === 'strike' || blow.kind === 'griffe') return false;
    return dir === -this.facing;
  }

  step(dt, player) {
    super.step(dt, player);
    const { lift, lamp } = this;
    lift.update(dt, this.dead ? 1 : Math.max(0, this.wear - 0.4) / 2 + (1 - this.hp / this.maxHp) * 0.3);
    Object.assign(lamp, { x: this.x + this.facing * 8, y: this.y - 104, power: this.dead ? Math.max(0, lamp.power - dt) : this.asleep ? 0.4 : 0.9 });
  }

  choose(player, { x }) {
    const p = this.phase;
    if (p > 2) return x > 150 ? this.pick({ pounce: 3, lunge: 3, carts: 1 }) : this.pick({ flurry: 4, pounce: 1.4, lunge: x > 90 ? 2 : 0.6, carts: 0.7 });
    if (x > 150) return this.pick({ ram: 3, carts: p > 1 ? 3 : 1.4, crush: 1.5 });
    return this.pick({ swipe: 3.4, crush: 2.2, ram: x > 70 ? 2 : 0.8, carts: p > 1 ? 1.2 : 0 });
  }

  stalk({ x, dir }) {
    this.face(dir);
    const { walk } = this.stats;
    if (x > 84) this.tread(dir, walk * (this.bare ? 2 : 1), this.bare ? 'run2' : 'walk'); else { this.body.setVelocityX(0); this.show(this.calm); }
  }

  /** La barre à mine, d'un revers. */
  *swipe() {
    const { sweep, walk } = this.stats;
    yield* this.close(92, walk * 1.7, 0.9);
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('draw', sweep.ready * (i ? 0.66 : 1), { blow: sweep, glow: [-26, -70], sound: i ? null : 'armure' });
      yield* this.strike(sweep);
      if (this.stunned || this.gap.x > 150) break;
    }
    yield 0.35;
  }

  /** Il baisse la tête derrière sa grille, et il avance. */
  *ram() {
    const { bash } = this.stats;
    this.face(this.gap.dir);
    yield* this.ready('brace', bash.ready, { blow: bash, glow: [30, -60], sound: 'porion' });
    yield* this.strike(bash, { 0.2: () => this.scene.effects.shake(2, 0.2) });
    this.enter('open', 'hurt');                         // la grille pèse : il lui faut un instant pour la relever
    yield* this.during(0.75 - this.wear * 0.2, () => this.body.setVelocityX(this.body.velocity.x * 0.9));
  }

  *crush() {
    const { slam, wave, walk } = this.stats;
    yield* this.close(100, walk * 1.9, 1);
    yield* this.ready('raise', slam.ready, { blow: slam, glow: [0, -140], sound: 'armure' });
    yield* this.strike(slam, { 0.27: () => this.#quake(this.x + this.facing * 70, wave) });
    yield 0.5;
  }

  #quake(x, wave) {
    const { scene } = this;
    scene.effects.shake(4.5, 0.3);
    scene.effects.puffs.emitParticleAt(x, this.y - 3, 14);
    this.sound('gardien-coup');
    for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, x, this.y, dir, wave));
    if (this.wear) this.rain(2 + this.wear, { spread: 170, key: 'minerai', damage: 16, debris: [0x8a98a8, 0x2a303c, 0x565c6c] });
  }

  /** Un coup de sifflet, et la mine répond. */
  *carts() {
    const { scene, field, stats: { cart } } = this;
    this.enter('wind', 'whistle');
    yield 0.32;
    this.sound('sifflet');
    scene.effects.ring(this.x + this.facing * 14, this.y - 104, 'glow-warm', 2.4);
    for (let i = 0; i <= this.wear; i++) {
      const dir = (i + (Math.random() < 0.5 ? 0 : 1)) % 2 ? -1 : 1;
      this.combat.unleash(new Cart(scene, dir > 0 ? field.left + 34 : field.right - 34, field.floor, dir, { ...cart, delay: 0.75 + i * 0.85 }));
      yield 0.3;
    }
    yield 0.6;
  }

  // --- Sans la grille -------------------------------------------------------------------

  *flurry() {
    const { cut, thrust, run } = this.stats;
    yield* this.close(96, run, 0.9);
    for (let i = 0; i < 3; i++) {
      this.face(this.gap.dir);
      const last = i === 2;
      yield* this.ready('draw2', (last ? 0.5 : cut.ready) * (i && !last ? 0.7 : 1), { blow: last ? thrust : cut, glow: [-24, -84], sound: i ? null : 'armure' });
      yield* this.strike(last ? thrust : cut);
      if (this.gap.x > 190) break;
    }
    yield 0.42;
  }

  *lunge() {
    const { thrust } = this.stats;
    this.face(this.gap.dir);
    yield* this.ready('draw2', thrust.ready, { blow: thrust, glow: [-24, -84], sound: 'porion' });
    yield* this.strike(thrust);
    yield 0.45;
  }

  /** Il saute. Un homme de cette taille ne devrait pas. */
  *pounce() {
    const { pounce, wave } = this.stats, { body, scene } = this;
    yield* this.ready('draw2', 0.45, { glow: [0, -110], sound: 'porion' });
    this.face(this.gap.dir);
    this.enter('air', 'leap');
    body.setVelocity(Phaser.Math.Clamp(this.gap.dx * 1.25, -300, 300), -470);
    yield 0.12;
    for (let t = 0; t < 1.4 && !body.blocked.down; t += this.dt) { if (Math.random() < 0.4) scene.effects.ghost(this, 0xffb060, 0.3); if (!this.heralded && body.velocity.y > 160) this.foretell(0, [0, -60]); yield; }
    this.unsay();
    body.setVelocityX(0);
    if (this.gap.x < 58 && this.gap.y < 60) this.combat.harm(pounce, this.x, { foe: this });
    this.#quake(this.x, wave);
    this.enter('open', 'kneel');
    yield 0.8;
  }

  *shift(wear) {
    const { scene } = this, { effects } = scene;
    this.enter('shift', 'kneel');
    yield 0.2;
    if (wear === 1) {                                     // la lampe s'éteint : il connaît le chemin
      this.sound('ignite');
      yield* this.during(0.9, (t) => { this.lift.lit = 1 - 0.7 * t; });
      this.enter('shift', 'roar');
      this.sound('porion');
      yield 0.7;
      yield* this.carts();
      return;
    }
    // Le jour. Il pose sa grille. Personne ne lui a dit qu'il pouvait.
    this.enter('shift', 'roar');
    this.sound('fracas');
    effects.shake(6, 0.6);
    effects.burst(this.x + this.facing * 34, this.y - 50, [0x8a98a8, 0x565c6c, 0xffe0a8], 30, this.facing);
    yield* this.during(0.9, (t) => { this.lift.lit = 0.3 + 0.7 * t; });
    yield* this.pounce();
  }

  died() { this.lift.stop(); super.died(); }
}
