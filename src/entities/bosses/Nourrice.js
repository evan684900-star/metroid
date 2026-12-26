import { Hoverer } from './Hoverer.js';
import { Halo, Spike, Tremor } from '../foes/threats.js';
import { Sheet } from '../foes/threats-heures.js';
import { SHOTS } from '../foes/Projectile.js';

/**
 * La Nourrice : elle étend, elle bat, elle aère. Le vent est à elle ; l'écharpe d'Eon,
 * gonflée, permet de s'en servir. Entre deux lessives, elle chante, et c'est là qu'on l'approche.
 */
export class Nourrice extends Hoverer {
  choose(player, { x }) {
    const p = this.phase;
    return this.pick({ beat: x < 150 ? 4 : 1.2, laundry: 2.6, gale: p > 1 ? 2 : 1.2, hush: 1.6, wash: p > 1 ? 2.2 : 0, swing: p > 2 ? 2.6 : 0 });
  }

  /** Elle se tient à une longueur de battoir. */
  stalk({ dir }) {
    this.face(dir);
    this.show('idle');
    this.drift(this.scene.player.x - dir * 104, this.field.floor - 9 + Math.sin(this.clock * 2) * 5, this.stats.walk);
  }

  /** Un coup de battoir, puis d'autres : les taches sont tenaces. */
  *beat() {
    const { beat, run } = this.stats, { scene, field } = this;
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'wind');
      this.warn(4, -128);
      if (!i) this.sound('nourrice');
      this.foretell(beat.ready * (i ? 0.62 : 1) + this.lands(beat), [20, -90]);
      yield* this.during(beat.ready * (i ? 0.62 : 1), () => { this.drift(scene.player.x - this.facing * 66, field.floor - 14, run); });
      this.body.setVelocity(this.facing * beat.lunge, 60);
      yield* this.strike({ ...beat, lunge: 0 }, { 0.34: () => {
        this.y = field.floor;
        this.sound('gardien-coup');
        scene.effects.shake(3, 0.2);
        scene.effects.drops.emitParticleAt(this.x + this.facing * 62, field.floor - 4, 14);
        if (this.phase > 1) this.combat.unleash(new Tremor(scene, this.x + this.facing * 70, field.floor, this.facing, { speed: 240, reach: 260, tint: 0xcfe6ff }));
      } });
      if (this.gap.x > 190) break;
    }
    yield 0.35;
  }

  /** Les draps partent du fil, un haut, un bas. */
  *laundry() {
    const { scene, field, stats: { sheet } } = this, count = 3 + this.phase, lows = Math.random() < 0.5 ? 0 : 1;
    this.face(this.gap.dir);
    this.sound('nourrice');
    yield* this.#breathe(0.55, 'wind');
    const dir = this.facing, from = this.x - dir * 90;
    this.enter('strike', 'blow');
    this.flying = true;
    for (let i = 0; i < count; i++) {
      const low = (i + lows) % 2 === 0;
      this.combat.unleash(new Sheet(scene, Phaser.Math.Clamp(from, field.left + 20, field.right - 20), field.floor - (low ? 16 : 58), dir, sheet));
      if (this.phase > 2 && i % 3 === 2) this.combat.unleash(new Sheet(scene, from, field.floor - 100, dir, sheet));
      this.sound('wings', 0.7);
      yield* this.#breathe(0.56 - this.wear * 0.07, null);
    }
    this.flying = false;
    yield 0.4;
  }

  /** L'heure d'aérer : tout part du même côté, les pinces d'abord. */
  *gale() {
    const { scene, field, stats: { gale } } = this, dir = this.gap.dir, long = 2.2 + this.wear * 0.4;
    this.face(dir);
    this.sound('nourrice');
    this.warn(0, -90);
    yield* this.#breathe(0.7, 'roar');
    this.enter('strike', 'blow');
    this.flying = true;
    scene.winds.puff({ x: field.left, y: field.top, w: field.right - field.left, h: field.floor - field.top, side: dir * gale.push }, long);
    this.sound('souffle');
    const from = dir > 0 ? field.left + 20 : field.right - 20;
    let owed = 0.3;
    for (let t = 0; t < long; t += this.dt) {
      if ((owed -= this.dt) < 0) {
        owed = gale.every - this.wear * 0.05;
        const low = Math.random() < 0.6;
        this.combat.shoot(from, low ? field.floor - 10 - Math.random() * 26 : field.floor - 50 - Math.random() * 80, dir * gale.speed * (0.85 + Math.random() * 0.3), -14, gale.damage, SHOTS.pince);
      }
      this.drift(this.x, field.floor - 26, 60);
      yield;
    }
    this.flying = false;
    yield 0.5;
  }

  /** Une berceuse. Elle ne vise personne ; c'est bien ce qui fait de la peine. */
  *hush() {
    const { scene, stats: { hush } } = this;
    this.enter('strike', 'hush');
    this.flying = true;
    this.warn(14, -92);
    yield* this.#breathe(0.5, null);
    for (let i = 0; i < 2 + this.phase; i++) {
      this.sound('berceuse');
      this.combat.unleash(new Halo(scene, this.x + this.facing * 10, this.y - 70, hush));
      yield* this.#breathe(0.95 - this.wear * 0.12, null);
    }
    this.flying = false;
    yield 0.75;
  }

  /** La lessive déborde : plus de sol. L'air monte, il faut s'y tenir. */
  *wash() {
    const { scene, field, stats: { wash } } = this, { player, effects } = scene;
    this.sound('nourrice');
    this.enter('wind', 'roar');
    this.warn(0, -100);
    const delay = 1.15, stay = 1.15 + this.wear * 0.25;
    for (let x = field.left + 14; x < field.right - 6; x += 26) this.combat.unleash(new Spike(scene, x, field.floor, { key: 'mousse', delay, stay, damage: wash.damage, sound: Math.abs(x - player.x) < 20 ? 'splash' : null }));
    yield* this.during(delay - 0.45, () => this.drift(this.x, field.floor - 90, 160));
    scene.winds.puff({ x: field.left, y: field.top + 40, w: field.right - field.left, h: field.floor - field.top - 40, lift: wash.lift }, stay + 0.75);
    this.sound('souffle');
    this.enter('strike', 'blow');
    this.flying = true;
    yield* this.during(stay + 0.5, () => { this.drift(field.left + (field.right - field.left) / 2, field.floor - 96, 90); if (Math.random() < 0.3) effects.drops.emitParticleAt(this.x + (Math.random() - 0.5) * 80, this.y, 1); });
    this.flying = false;
    this.enter('open', 'kneel');           // à bout de souffle
    yield 1.5;
  }

  /** Elle se balance d'un bout à l'autre du fil, comme les petits, avant. */
  *swing() {
    const { scene, field, stats: { swing } } = this, { effects } = scene, mid = (field.left + field.right) / 2, wide = (field.right - field.left) / 2 - 60;
    let side = this.x < mid ? -1 : 1;
    this.sound('nourrice');
    this.enter('wind', 'wind');
    yield* this.glide(mid + side * wide, field.floor - 150, 420, 1.1);
    this.flying = true;
    for (let i = 0; i < 3; i++) {
      this.face(-side);
      this.enter('wind', 'swing');
      this.warn(20, -70);
      this.foretell(0.36 + swing.time * 0.36, [20, -70]);
      yield* this.during(0.36, () => this.body.setVelocity(0, 0));
      this.enter('strike', 'swing');
      this.sound('swing-faux');
      let struck = false;
      for (let t = 0; t < 1; t += this.dt / swing.time) {
        const a = Math.cos(Math.min(1, t) * Math.PI);
        this.body.setVelocity(0, 0);
        this.setPosition(mid + side * wide * a, field.floor - 4 - 146 * a * a);
        if (Math.floor(t * 40) % 4 === 0) effects.ghost(this, 0x9fd0ff, 0.22);
        if (!struck) struck = this.combat.foeStrike(this, { box: [26, 44, 100, 4], damage: swing.damage });
        yield;
      }
      side *= -1;
    }
    this.flying = false;
    yield 0.4;
  }

  /** Elle gonfle ses jupes sur place. */
  *#breathe(seconds, anim) { if (anim) this.enter('wind', anim); yield* this.during(seconds, () => this.drift(this.x, this.field.floor - 14 + Math.sin(this.clock * 3) * 4, 90)); }

  *shift() {
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', 'roar');
    this.sound('nourrice');
    this.scene.effects.shake(3, 0.7);
    this.scene.effects.release(this.x, this.y - 80, this.stats.ichor, 34, 60);
    yield 0.9;
    yield* this.wash();
  }
}
