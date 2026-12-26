import { Hoverer } from '../Hoverer.js';
import { Tremor } from '../../foes/threats.js';
import { Blast } from '../../foes/threats-saga.js';
import { SHOTS } from '../../foes/Projectile.js';
import { bus } from '../../../core/bus.js';
import { HUE } from '../../../data/hues.js';

/**
 * Le Grisou : on ne le voit pas, on ne le sent pas. L'oiseau, lui, sait. Il se montre quand il
 * frappe, quand le Canari chante près de lui, et quand il prend feu.
 */
export class Grisou extends Hoverer {
  constructor(scene, data) {
    super(scene, data);
    this.seen = 0;
    this.breath = scene.lighting.add({ x: this.x, y: this.y - 60, radius: 130, power: 0, hue: HUE.lune, mist: 1.5 });
  }

  /** Le Canari est passé : il le voit, et tu le vois. */
  reveal() { this.seen = 3.4; this.scene.effects.ring(this.x, this.y - 60, 'glow-cold', 2); }
  get lit() { return this.asleep || this.dead || this.sacred || this.stunned || this.state === 'strike' || this.state === 'open' || this.state === 'fire' || this.wear > 1; }

  step(dt, player) {
    super.step(dt, player);
    this.seen -= dt;
    const goal = this.lit ? 1 : this.seen > 0 ? 0.82 : this.state === 'wind' ? 0.34 : 0.07;
    if (!this.dead) this.setAlpha(this.alpha + (goal - this.alpha) * Math.min(1, dt * (goal > this.alpha ? 12 : 3)));
    Object.assign(this.breath, { x: this.x, y: this.y - 60, power: this.dead ? 0 : this.alpha * 0.8 });
    // Même invisible, il dérange la poussière.
    if (!this.dead && !this.asleep && Math.random() < dt * 14) this.scene.effects.release(this.x + (Math.random() - 0.5) * 50, this.y - Math.random() * 90, [0x9fc4ff, 0x4a78ff, 0xd0f0ec], 1, 4);
  }

  choose(player, { x }) {
    const p = this.phase;
    if (this.pools && !(this.breaths > 0) && p > 1) { this.breaths = 3; return 'fill'; }
    this.breaths = (this.breaths ?? 2) - 1;
    if (x > 160) return this.pick({ marsh: 3, palm: 2.4, chain: p > 1 ? 3 : 1.4, spit: 1.6 });
    return this.pick({ clap: 3.2, palm: 2, marsh: 1.6, chain: p > 1 ? 1.6 : 0.8 });
  }
  get pools() { return this.scene.gas.pools.length > 0; }

  stalk({ x, dir }) {
    const { player } = this.scene;
    this.face(dir);
    this.show(this.wear > 1 ? 'burn' : 'idle');
    this.drift(player.x - dir * (104 - this.wear * 14), player.y - 8 + Math.sin(this.clock * 1.7) * 18, this.stats.walk * (1 + this.wear * 0.35));
  }

  /** Les deux mains se referment, et l'air avec. */
  *clap() {
    const { clap, run, blast } = this.stats, { scene } = this, { player } = scene;
    yield* this.glide(player.x - this.gap.dir * 66, Math.min(player.y, this.field.floor), run, 0.8);
    this.face(this.gap.dir);
    yield* this.ready('wind', clap.ready, { blow: clap, glow: [30, -60], sound: 'grisou', still: false });
    yield* this.strike(clap, { 0.3: () => { this.combat.unleash(new Blast(scene, this.x + this.facing * 46, this.y - 44, { ...blast, delay: 0.16, radius: 46 })); } });
    if (this.wear) for (const o of [-1, 1]) this.combat.unleash(new Blast(scene, this.x + o * 110, this.y - 30, { ...blast, delay: 0.7 }));
    this.enter('open', 'idle');
    yield 0.55;
  }

  /** Une main immense, à plat. */
  *palm() {
    const { palm, run, wave } = this.stats, { scene } = this, { player } = scene;
    this.enter('wind', 'idle');
    yield* this.glide(player.x - this.gap.dir * 80, this.field.floor, run * 1.3, 0.9);
    this.face(this.gap.dir);
    yield* this.ready('wind', palm.ready, { blow: palm, glow: [20, -90], sound: 'grisou' });
    yield* this.strike(palm, { 0.62: () => {
      scene.effects.shake(4, 0.25);
      this.sound('gardien-coup');
      const dir = this.facing, x = this.x + dir * 64;
      if (this.wear > 1) for (const d of [-1, 1]) this.combat.unleash(new Tremor(scene, x, this.field.floor, d, wave)); else this.combat.unleash(new Tremor(scene, x, this.field.floor, dir, wave));
    } });
    yield 0.45;
  }

  /** Des bulles d'air bleu là où Eon allait passer. */
  *marsh() {
    const { blast } = this.stats, { scene } = this, { player } = scene, n = 4 + this.wear * 2;
    this.enter('wind', 'breathe');
    this.sound('souffle');
    yield 0.35;
    for (let i = 0; i < n; i++) {
      this.combat.unleash(new Blast(scene, player.x + player.body.velocity.x * 0.5 + (i ? (Math.random() - 0.5) * 120 : 0), player.y - 16 - (i % 3) * 22, { ...blast, drift: 14 }));
      this.hangs();
      yield 0.34 - this.wear * 0.05;
    }
    yield 0.6;
  }
  hangs() { this.body.setVelocity(0, 0); }

  /** Une traînée de poudre, d'un mur à l'autre. Il faut être derrière elle, ou au-dessus. */
  *chain() {
    const { blast } = this.stats, { scene, field } = this, dir = this.gap.dir, n = 8, step = (field.right - field.left - 60) / (n - 1);
    yield* this.ready('breathe', 0.55, { glow: [20, -80], sound: 'grisou' });
    for (let i = 0; i < n; i++) { const x = dir > 0 ? field.left + 30 + i * step : field.right - 30 - i * step; this.combat.unleash(new Blast(scene, x, field.floor - 26, { ...blast, radius: 42, delay: 0.8 + i * 0.16 })); if (this.wear > 1 && i % 2) this.combat.unleash(new Blast(scene, x, field.floor - 118, { ...blast, radius: 40, delay: 0.8 + i * 0.16 })); }
    yield 1.5;
  }

  *spit() {
    const { spark } = this.stats;
    yield* this.ready('wind', 0.4, { glow: [20, -80], sound: 'grisou' });
    this.enter('strike', 'clap');
    for (let i = 0; i < 3 + this.wear; i++) { const a = Math.atan2(this.gap.dy + 40, this.gap.dx) + (Math.random() - 0.5) * 0.5; this.combat.shoot(this.x + this.facing * 24, this.y - 60, Math.cos(a) * spark.speed, Math.sin(a) * spark.speed, spark.damage, SHOTS.braise); yield 0.16; }
    yield 0.4;
  }

  /** Il se défait dans toute la salle. L'oiseau se tait. Il faut une niche. */
  *fill() {
    const { scene } = this, { gas } = scene;
    this.enter('wind', 'breathe');
    this.sound('mutisme');
    bus.emit('hush', true);
    if (!this.told) { this.told = true; bus.emit('message', { text: 'L’oiseau s’est tu. Une niche, vite.', seconds: 2.4 }); }
    const pool = gas.pools[0];
    Object.assign(pool, { state: 'grisou', clock: 0, from: Math.random() < 0.5 ? 1 : -1 });
    this.buried = true;                                   // il est l'air, maintenant
    yield* this.during(3.3, () => { this.hangs(); this.alpha *= 0.96; });
    for (let t = 0; t < 1.6 && pool.state === 'feu'; t += this.dt) yield;
    this.buried = false;
    bus.emit('hush', false);
    // Il s'est brûlé aussi. C'est le moment.
    this.enter('open', 'hurt');
    this.sound('grisou');
    scene.effects.burst(this.x, this.y - 60, this.stats.ichor, 24);
    this.combat.sure = true;
    yield 1.7;
  }

  *shift(wear) {
    const { scene } = this;
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', wear > 1 ? 'burn' : 'breathe');
    this.sound('grisou');
    scene.effects.shake(5, 1);
    for (let i = 0; i < 4; i++) { scene.effects.release(this.x, this.y - 60, this.stats.ichor, 14, 80); yield 0.24; }
    if (wear > 1) { this.breath.hue = HUE.braise; yield* this.chain(); } else yield* this.fill();
  }

  died() { this.setAlpha(1); bus.emit('hush', false); super.died(); }
}
