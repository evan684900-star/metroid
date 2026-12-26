import { Boss } from './Boss.js';
import { Tremor } from '../foes/threats.js';
import { Specter } from '../foes/threats-grands.js';
import { SHOTS } from '../foes/Projectile.js';

/** Le Gardien Sans Visage : il frappe la pierre depuis cent ans. Il sait où elle casse. */
export class Gardien extends Boss {
  choose(player, { x }) {
    const p = this.phase;
    if (x > 210) return this.pick({ charge: 3.4, hurl: 3, quarry: p > 1 ? 2 : 0, relief: p > 1 ? 1.8 : 0, slam: 1.5 });
    return this.pick({ slam: 3, sweep: x < 130 ? 3 : 1, charge: x > 120 ? 1 : 0, hurl: x > 150 ? 1.5 : 0, quarry: p > 1 ? 1 : 0, march: p > 2 ? 2.4 : 0, relief: p > 1 ? 1.4 : 0 });
  }

  stalk({ x, dir }) {
    this.face(dir);
    if (x > 110) { this.tread(dir, this.stats.walk * 0.7); this.#step(); } else { this.body.setVelocityX(0); this.show('idle'); }
  }

  #step() { if ((this.stride = (this.stride ?? 0) - this.dt) < 0) { this.stride = 0.44; this.sound('pierre', 0.8); this.scene.effects.shake(1, 0.12); } }

  /** Masse abattue : deux ondes de choc, et la voûte s'en souvient. */
  *slam() {
    const { slam, stones, walk } = this.stats, { scene } = this, p = this.phase;
    yield* this.close(96, walk * 1.6);
    for (let i = 0; i < (p === 3 ? 3 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', slam.ready * (i ? 0.62 : 1 - this.wear * 0.1), { blow: slam, glow: [-6, -118], sound: 'pierre' });
      yield* this.strike(slam, { 0.36: () => {
        const x = this.x + this.facing * 72;
        scene.effects.shake(5, 0.35);
        scene.effects.puffs.emitParticleAt(x, this.y - 4, 22);
        this.sound('gardien-coup');
        for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, x + dir * 14, this.y, dir, { reach: 420, speed: 200 + this.wear * 25 }));
        if (p > 1) this.rain(p, stones);
      } });
    }
    yield 0.35;
  }

  *sweep() {
    const { sweep, walk } = this.stats;
    yield* this.close(104, walk * 1.6, 1);
    yield* this.ready('draw', sweep.ready * (1 - this.wear * 0.12), { blow: sweep, glow: [-40, -50], sound: 'armure' });
    yield* this.strike(sweep);
    if (this.phase > 1 && this.gap.x < 140) { this.face(this.gap.dir); yield* this.ready('draw', 0.26, { blow: sweep, glow: [-40, -50] }); yield* this.strike(sweep); }
    yield 0.25;
  }

  /** Il traverse l'arène, et c'est le mur qui l'arrête. */
  *charge() {
    const { run, stones } = this.stats, { effects } = this.scene, { body } = this;
    yield* this.ready('draw', 0.62, { rush: run * 0.7, glow: [10, -80], sound: 'gardien' });
    this.enter('strike', 'charge');
    const { facing } = this;
    for (let t = 0; t < 2.6 && !this.blockedAhead(facing); t += this.dt) {
      this.touchPower = 2;
      body.setVelocityX(facing * run * Math.min(1, 0.3 + t * 2));
      this.#step();
      if (Math.random() < this.dt * 30) effects.puffs.emitParticleAt(this.x - facing * 24, this.y - 3, 2);
      yield;
    }
    body.setVelocityX(0);
    effects.shake(6, 0.4);
    effects.puffs.emitParticleAt(this.x + facing * 34, this.y - 40, 26);
    this.sound('fracas');
    this.rain(2 + this.phase, { ...stones, spread: 260 });
    this.enter('open', 'kneel');
    yield 1.15;
  }

  /** Un bloc arraché au sol, puis un autre : ils décrivent une cloche, il faut avancer dessous. */
  *hurl() {
    const { stones, sweep } = this.stats, count = 1 + this.phase;
    yield* this.ready('draw', 0.5, { glow: [-36, -60], sound: 'pierre' });
    yield* this.strike({ ...sweep, box: null, lunge: 0 }, { 0.3: () => {
      this.sound('gardien-coup', 0.7);
      this.scene.effects.shake(2.4, 0.2);
      for (let i = 0; i < count; i++) {
        const air = 0.95 + i * 0.16, aim = this.gap.dx + (i - (count - 1) / 2) * 62;
        this.combat.shoot(this.x + this.facing * 40, this.y - 62, Phaser.Math.Clamp((aim - this.facing * 40) / air, -420, 420), -SHOTS.caillou.fall * air / 2 + 40, stones.damage, SHOTS.caillou);
      }
    } });
    yield 0.3;
  }

  /** Trois pas, trois ondes, de plus en plus près. Personne ne lui a dit d'arrêter de compter. */
  *march() {
    const { scene, stats: { slam } } = this;
    this.enter('wind', 'roar');
    this.warn(0, -90);
    this.sound('gardien');
    yield 0.5;
    for (let i = 0; i < 4; i++) {
      this.face(this.gap.dir);
      this.enter('strike', 'walk');
      for (let t = 0; t < 0.34; t += this.dt) { this.tread(this.facing, 130); yield; }
      this.body.setVelocityX(0);
      scene.effects.shake(4, 0.25);
      this.sound('gardien-coup');
      scene.effects.puffs.emitParticleAt(this.x, this.y - 3, 14);
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 24, this.y, dir, { reach: 300, speed: 190 + i * 32, damage: slam.damage * 0.6 }));
      yield 0.24;
    }
    this.enter('open', 'kneel');
    yield 0.9;
  }

  /** Il hurle, et le plafond répond. */
  *quarry() {
    this.enter('wind', 'roar');
    this.warn(0, -90);
    yield 0.4;
    this.sound('gardien');
    this.scene.effects.shake(4, 0.9);
    this.rain(5 + this.phase * 2, { ...this.stats.stones, spread: 300, gap: 0.16 });
    yield 1.3;
  }

  /**
   * La relève : trois cents frères se lèvent à leur place, et frappent l'un après l'autre.
   * Il en manque un. Sa place est vide, elle brille un peu : c'est la seule où rien ne tombe.
   */
  *relief() {
    const { scene, field, stats: { slam } } = this, { effects, player } = scene, step = 72, n = Math.floor((field.right - field.left - 40) / step);
    this.enter('wind', 'roar');
    this.warn(0, -90);
    this.sound('gardien');
    effects.shake(3, 0.6);
    for (let wave = 0; wave < this.phase - 1; wave++) {
      const spot = (i) => field.left + 20 + step * (i + 0.5), here = Phaser.Math.Clamp(Math.round((player.x - field.left - 20) / step - 0.5), 0, n - 1);
      const empty = Phaser.Math.Clamp(here + (here < n / 2 ? 1 : -1) * (1 + Math.floor(Math.random() * 2)), 0, n - 1), east = Math.random() < 0.5;
      for (let i = 0; i < n; i++) {
        if (i === empty) continue;
        const rank = east ? i : n - 1 - i;
        this.combat.unleash(new Specter(scene, spot(i) - 20, field.floor, { skin: 'gardien', wind: 'wind', blow: 'slam', delay: 1.15 + rank * 0.11, damage: slam.damage * 0.8 }));
      }
      const x = spot(empty), lamp = scene.lighting.add({ hue: 0xffd890, x, y: field.floor - 20, radius: 70, power: 0.9 });
      effects.flying.push({ life: 1.5 + n * 0.11, total: 1, tick: () => { if (Math.random() < 0.5) effects.release(x + (Math.random() - 0.5) * 40, field.floor - Math.random() * 40, [0xfff4c8, 0xffc45a], 1); }, end: () => scene.lighting.remove(lamp) });
      effects.ring(x, field.floor - 20, 'glow-warm', 2.4);
      yield 1.5 + n * 0.11;
    }
    yield 0.3;
  }

  *shift(wear) {
    if (wear > 1) yield* this.quarry();
    yield* this.relief();
  }
}
