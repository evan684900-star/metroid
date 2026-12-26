import { Boss } from './Boss.js';
import { Fall, Tremor } from '../foes/threats.js';
import { Cog, Needle } from '../foes/threats-heures.js';

/**
 * L'Horloger : il s'est enfermé dans sa plus belle horloge, et il ne supporte pas le retard.
 * Ses aiguilles s'arrêtent avec le Suspens. Quand il se remonte, il faut l'en empêcher.
 */
export class Horloger extends Boss {
  choose(player, { x, dy }) {
    const p = this.phase, tired = p > 2 && !this.rewound && this.hp < this.maxHp * 0.24;
    if (tired) return 'rewind';
    if (x > 170) return this.pick({ pike: 1.6, roll: 3, twelve: 3, skip: p > 1 ? 3 : 0, gears: p > 1 ? 2 : 0 });
    return this.pick({ reap: 3, pike: x > 80 ? 3 : 1, roll: 1.4, twelve: dy < -50 ? 3 : 1.6, skip: p > 1 ? 2 : 0, gears: p > 1 ? 1 : 0 });
  }

  /** Il marche au pas de l'horloge : un pas, un temps. */
  stalk({ x, dir }) {
    this.face(dir);
    const beat = Math.floor(this.clock * 2.4) % 2 === 0;
    if (x > 110 && beat) this.tread(dir, this.stats.walk * 1.7); else if (x < 56 && beat) this.tread(-dir, this.stats.walk); else { this.body.setVelocityX(0); this.show('idle'); }
    if ((this.tock = (this.tock ?? 0) - this.dt) < 0) { this.tock = 0.42; this.sound('tic', 0.6); }
  }

  /** La grande aiguille, droit devant. */
  *pike() {
    const { pike, walk } = this.stats;
    yield* this.close(190, walk * 2, 0.8);
    for (let i = 0; i < (this.phase > 1 ? 2 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('coil', pike.ready * (i ? 0.55 : 1), { blow: pike, glow: [-24, -40], sound: i ? 'tic' : 'horloger' });
      yield* this.strike(pike);
    }
    yield 0.35;
  }

  /** Un quart de tour, puis le quart d'heure d'après. */
  *reap() {
    const { reap, walk } = this.stats;
    yield* this.close(96, walk * 2.2, 0.9);
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('draw', reap.ready * (i ? 0.6 : 1), { blow: reap, glow: [-36, -40], sound: i ? 'tic' : 'armure' });
      yield* this.strike(reap, this.phase > 2 && i === 2 ? { 0.4: () => this.#knell() } : {});
      if (this.gap.x > 150) break;
    }
    yield 0.3;
  }

  #knell() {
    const { scene } = this;
    scene.effects.shake(3.4, 0.25);
    this.sound('gong', 0.5);
    for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 40, this.y, dir, { speed: 250, reach: 300, tint: 0xffe0a8 }));
  }

  /** Une roue de rechange. Il en a plein. */
  *roll() {
    const { scene, field, stats: { cog } } = this;
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      this.enter('strike', 'roll');
      if (!i) this.warn(6, -40);
      yield 0.34;
      this.sound('ressort');
      this.combat.unleash(new Cog(scene, this.x + this.facing * 40, field.floor, this.facing, { ...cog, speed: cog.speed + i * 46, bounces: this.wear + 1, field }));
      yield 0.42;
    }
    yield 0.35;
  }

  /** Un demi-cadran se dessine au-dessus d'Eon, et chaque heure tire à son tour. */
  *twelve() {
    const { scene, stats: { needle } } = this, count = [6, 9, 12][this.wear];
    this.face(this.gap.dir);
    yield* this.ready('strike', 0.5, { glow: [0, -130], sound: 'horloger' });
    this.enter('strike', 'hold');
    for (let i = 0; i < count; i++) {
      const a = -Math.PI - 0.12 + i / (count - 1) * (Math.PI + 0.24);
      this.combat.unleash(new Needle(scene, scene.player.x, scene.player.y, { ...needle, track: { x: Math.cos(a) * 98, y: Math.sin(a) * 84 + 2 }, delay: 0.62 + i * needle.every }));
      this.sound('tic', 0.8);
      yield 0.045;
    }
    yield 0.7 + count * needle.every * 0.75;
  }

  /** Il saute des secondes. On le voit tic, tic, tic, et il est derrière. */
  *skip() {
    const { scene, field, stats } = this, { effects, player } = scene, from = this.x;
    yield* this.ready('coil', 0.34, { glow: [0, -60], sound: 'horloger' });
    this.touch = 0;
    for (let i = 1; i <= 3; i++) {
      effects.ghost(this, 0xffd890, 0.7);
      const goal = Phaser.Math.Clamp(player.x + player.facing * -56, field.left + 40, field.right - 40);
      this.x = from + (goal - from) * (i / 3);
      this.face(Math.sign(player.x - this.x) || 1);
      this.sound('tic');
      effects.sparks.emitParticleAt(this.x, this.y - 40, 6);
      yield 0.13;
    }
    this.touch = stats.touch;
    this.face(this.gap.dir);
    yield* this.ready('draw', 0.3, { blow: stats.reap, glow: [-36, -40] });
    yield* this.strike(stats.reap);
    yield 0.45;
  }

  /** Le plafond perd ses pièces. */
  *gears() {
    yield* this.ready('strike', 0.45, { glow: [0, -130], sound: 'horloger' });
    this.#knell();
    this.rain(4 + this.wear * 2, { spread: 230, gap: 0.16, key: 'engrenage-petit', damage: this.stats.gears.damage, debris: [0xffe0a8, 0xb07a40, 0x5a3a24] });
    yield 1.1;
  }

  /** À bout de ressort, il met la clé et tourne. Le frapper assez fort casse la clé. */
  *rewind() {
    const { scene, stats: { rewind } } = this;
    this.rewound = true;
    this.enter('open', 'kneel');
    this.sound('ressort-long');
    let hope = this.hp;
    for (let i = 0; i < 6; i++) {
      yield 0.5;
      if (hope - this.hp > rewind.breaks) {
        this.sound('fracas');
        scene.effects.burst(this.x, this.y - 60, this.stats.ichor, 26);
        this.stunFor = 2.6;
        this.enter('stunned', 'kneel');
        yield;
        return;
      }
      const gain = Math.round(this.maxHp * rewind.gain);
      this.hp = Math.min(this.maxHp * 0.3, this.hp + gain);
      hope += gain;
      this.sound('ressort');
      scene.effects.ring(this.x, this.y - 60, 'glow-warm', 1.4);
      this.tell();
    }
    yield* this.twelve();
  }

  *shift(wear) {
    this.enter('shift', 'kneel');
    yield 0.2;
    this.sound('horloger');
    this.enter('shift', 'roar');
    this.scene.effects.shake(3, 0.8);
    for (let i = 0; i < 3; i++) { this.sound('gong', 0.4); this.scene.effects.ring(this.x, this.y - 60, 'glow-warm', 3 + i); yield 0.36; }
    if (wear === 1) yield* this.skip(); else yield* this.twelve();
  }
}
