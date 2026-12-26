import { Boss } from '../Boss.js';
import { Tremor } from '../../foes/threats.js';
import { Geyser } from '../../foes/threats-saga.js';
import { SHOTS } from '../../foes/Projectile.js';
import { HUE } from '../../../data/hues.js';

/**
 * Le Terril : tout ce qu'on a sorti de terre, et qui brûle encore dedans. Sa peau ne sent
 * presque rien. Son cœur est dessous : on plonge, et l'on jaillit au travers.
 */
export class Terril extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.furnace = scene.lighting.add({ x: this.x, y: this.y - 50, radius: 150, power: 0.2, hue: HUE.braise, mist: 1.4 });
    const struck = (dx, dy) => this.#pierced(dy);
    scene.player.on('surfaced', struck);
    scene.events.once('shutdown', () => scene.player.off('surfaced', struck));
  }

  get gaping() { return this.state === 'gape'; }

  /** La peau de pierre boit la moitié du coup ; la gueule ouverte, non. */
  wound(amount, blow) { return super.wound(Math.max(1, Math.round(amount * (blow.kind === 'coeur' ? 1 : this.gaping || this.stunned || this.state === 'open' ? 1.15 : 0.45))), blow); }

  /** Eon vient de lui passer au travers, par en dessous. */
  #pierced(dy) {
    const { player, effects } = this.scene;
    if (this.dead || this.sealed || dy > -0.3 || Math.abs(player.x - this.x) > 74 || player.y < this.y - 60) return;
    const open = this.gaping, amount = Math.round((open ? this.stats.pierce : this.stats.pierce * 0.45) * (0.9 + Math.random() * 0.2));
    player.shield(0.5, 'dash');
    effects.bloom(player.x, this.y - 40, [0xffe0a0, 0xff8a34, 0xd8402c], true);
    effects.hold(0.12);
    effects.shake(5, 0.35);
    this.sound('coeur');
    const died = this.wound(amount, { dir: player.facing, push: 0, stagger: open ? 40 : 8, kind: 'coeur' });
    if (died) this.sound(this.stats.deathSound);
  }

  step(dt, player) {
    super.step(dt, player);
    const hot = this.dead ? 0 : this.gaping || this.stunned ? 1.3 : 0.3 + this.wear * 0.15 + Math.sin(this.clock * 2.4) * 0.08;
    this.furnace.power += (hot - this.furnace.power) * Math.min(1, dt * 4);
    this.furnace.x = this.x;
  }

  choose(player, { x }) {
    const p = this.phase;
    if (player.under) return this.pick({ cough: 3, breath: 3 });      // on ne se cache pas longtemps dans son ventre
    if (x < 130) return this.pick({ fist: 3, both: p > 1 ? 2.6 : 1, breath: 2, cough: 1.4 });
    return this.pick({ hurl: 3, cough: 3, breath: 2.4, both: p > 1 ? 1.4 : 0 });
  }

  /** Une montagne ne court pas. Elle s'approche. */
  stalk({ x, dir }) {
    this.face(dir);
    this.body.setVelocityX(x > 120 ? dir * this.stats.walk * (1 + this.wear * 0.4) : 0);
    this.show('idle');
    if (x > 120 && Math.random() < 0.2) this.scene.effects.puffs.emitParticleAt(this.x + (Math.random() - 0.5) * 120, this.y - 2, 1);
  }

  #crash(x, power = 1) {
    const { scene, stats: { wave } } = this;
    scene.effects.shake(5 * power, 0.35);
    scene.effects.burst(x, this.y - 6, [0x8a98a8, 0x3a4250, 0xf07030], 22);
    scene.effects.puffs.emitParticleAt(x, this.y - 3, 16);
    this.sound('gardien-coup');
    for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, x, this.y, dir, wave));
  }

  *fist() {
    const { slam } = this.stats;
    for (let i = 0; i < Math.min(2, this.phase); i++) {
      this.face(this.gap.dir);
      yield* this.ready('raise', slam.ready * (i ? 0.7 : 1), { blow: slam, glow: [40, -140], sound: 'terril' });
      yield* this.strike(slam, { 0.26: () => this.#crash(this.x + this.facing * 96) });
    }
    yield 0.4;
  }

  *both() {
    const { slam2 } = this.stats;
    yield* this.ready('raise2', slam2.ready, { blow: slam2, glow: [0, -160], sound: 'terril' });
    yield* this.strike(slam2, { 0.26: () => { this.#crash(this.x + 96, 1.2); this.#crash(this.x - 96, 1.2); this.rain(3 + this.wear * 2, { spread: 230, key: 'minerai', damage: 17, debris: [0x8a98a8, 0x3a4250, 0xf07030] }); } });
    yield 0.6;
  }

  /** Il arrache un pan de lui-même et le jette. */
  *hurl() {
    const { shale } = this.stats;
    for (let k = 0; k <= Math.min(1, this.wear); k++) {
      this.face(this.gap.dir);
      yield* this.ready('raise', 0.5, { glow: [40, -140], sound: 'terre' });
      const n = 4 + this.wear, far = Phaser.Math.Clamp(this.gap.x, 60, 340);
      for (let i = 0; i < n; i++) {
        const vy = -(230 + i * 26), air = (2 * -vy + 60) / SHOTS.schiste.fall;
        this.combat.shoot(this.x + this.facing * 70, this.y - 120, this.facing * (far - 70 + (i - n / 2) * 46) / air, vy, shale, { ...(i % 2 ? SHOTS.braise : SHOTS.schiste), fall: SHOTS.schiste.fall, turn: 0, sound: i ? null : 'terre' });
      }
      yield 0.55;
    }
  }

  /** Des quintes de braise, l'une après l'autre, sous les pieds d'Eon. */
  *cough() {
    const { scene, field, stats: { geyser } } = this, n = 3 + this.wear * 2;
    yield* this.ready('choke', 0.5, { glow: [30, -90], sound: 'terril' });
    for (let i = 0; i < n; i++) {
      const x = Phaser.Math.Clamp(scene.player.x + scene.player.body.velocity.x * 0.35, field.left + 24, field.right - 24);
      this.combat.unleash(new Geyser(scene, x, field.floor, geyser));
      yield 0.42 - this.wear * 0.06;
    }
    yield 0.7;
  }

  /** La gueule s'ouvre : il souffle son feu devant lui. C'est là qu'on voit son cœur. */
  *breath() {
    const { scene, stats: { ember } } = this;
    this.face(this.gap.dir);
    yield* this.ready('choke', 0.6, { glow: [40, -100], sound: 'terril' });
    this.enter('gape', 'gape');
    this.sound('souffle');
    const time = 2.5 + this.wear * 0.4;
    for (let t = 0, wait = 0; t < time; t += this.dt) {
      if ((wait -= this.dt) < 0) {
        wait = 0.13 - this.wear * 0.02;
        const a = Math.sin(t * 2.6) * 0.5 - 0.12, v = ember.speed * (0.85 + Math.random() * 0.3);
        this.combat.shoot(this.x + this.facing * 62, this.y - 84, this.facing * Math.cos(a) * v, Math.sin(a) * v, ember.damage, { ...SHOTS.braise, turn: 0, sound: null });
        if (this.wear > 1) this.combat.shoot(this.x - this.facing * 40, this.y - 110, -this.facing * Math.cos(a) * v * 0.8, Math.sin(a) * v - 60, ember.damage, { ...SHOTS.braise, turn: 0, fall: 160, sound: null });
      }
      yield;
    }
    this.enter('open', 'choke');
    yield 0.7;
  }

  *shift(wear) {
    const { scene } = this;
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', 'gape');
    this.sound('terril');
    scene.effects.shake(6, 1.4);
    for (let i = 0; i < 5; i++) { scene.effects.release(this.x, this.y - 90, [0xffe0a0, 0xff8a34, 0xd8402c], 14, 90); yield 0.22; }
    scene.lighting.alpha = Math.max(0.1, scene.lighting.alpha - 0.05);
    const { left, right, floor } = this.field, n = 5 + wear * 2;
    for (let i = 0; i < n; i++) { this.combat.unleash(new Geyser(scene, left + 30 + (i + 0.5) * (right - left - 60) / n, floor, { ...this.stats.geyser, delay: 0.9 + (i % 2) * 0.8 })); }
    yield 1.6;
  }
}
