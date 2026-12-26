import { Hoverer } from './Hoverer.js';
import { Tremor } from '../foes/threats.js';
import { Thread } from '../foes/threats-heures.js';
import { SHOTS } from '../foes/Projectile.js';
import { Pantin } from '../foes/treize/Pantin.js';
import { Reflet } from '../foes/Reflet.js';
import { TILE } from '../../data/constants.js';

/**
 * Maître Fil : quatre mains, et personne au bout. Il monte dans les cintres et laisse jouer
 * ses pantins : couper leurs fils, c'est couper les siens. Pour finir, il cherche une doublure.
 */
export class MaitreFil extends Hoverer {
  choose(player, { x }) {
    const p = this.phase, cast = this.#troupe('pantin').length, double = this.#troupe('reflet').length;
    return this.pick({
      drop: x < 150 ? 3.4 : 1, curtain: 2.6, stitch: x > 110 ? 2.8 : 1.4, bow: this.last && this.last !== 'bow' ? 1.1 : 0,
      ascend: p > 1 && !cast ? 3 : 0, understudy: p > 2 && !double ? 2.6 : 0,
    });
  }

  #troupe(kind) { return this.combat.foes.filter((f) => f.kind === kind && !f.dead); }

  stalk({ dir }) {
    this.face(dir);
    this.show('idle');
    this.drift(this.scene.player.x - dir * 96, this.field.floor - 12 + Math.sin(this.clock * 1.7) * 7, this.stats.walk);
  }

  /** Quatre mains d'un coup. */
  *drop() {
    const { drop, run } = this.stats, { scene, field } = this;
    for (let i = 0; i < (this.phase > 1 ? 2 : 1); i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'wind');
      this.warn(6, -132);
      if (!i) this.sound('maitre-fil');
      this.foretell(drop.ready * (i ? 0.65 : 1) + this.lands(drop), [20, -96]);
      yield* this.during(drop.ready * (i ? 0.65 : 1), () => this.drift(scene.player.x - this.facing * 58, field.floor - 20, run));
      this.body.setVelocity(this.facing * 70, 0);
      yield* this.strike(drop, { 0.32: () => {
        this.y = field.floor;
        scene.effects.shake(3.8, 0.25);
        this.sound('fracas');
        for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 40, field.floor, dir, { speed: 215 + this.wear * 30, reach: 250 }));
      } });
    }
    yield 0.4;
  }

  /** Le rideau descend, fil par fil. Il reste toujours une place pour une personne. */
  *curtain() {
    const { scene, field, stats: { thread } } = this, waves = 1 + this.phase, step = 27;
    this.enter('wind', 'roar');
    this.sound('maitre-fil');
    this.warn(0, -110);
    yield* this.#hang(0.5);
    this.enter('strike', 'play');
    this.flying = true;
    for (let k = 0; k < waves; k++) {
      const { player } = scene, aim = Phaser.Math.Clamp(player.x + (Math.random() - 0.5) * 150, field.left + 40, field.right - 40), delay = thread.delay - this.wear * 0.08;
      const way = k % 2 ? -1 : 1;
      for (let x = field.left + 10, i = 0; x < field.right - 6; x += step, i++) {
        if (Math.abs(x - aim) < 25 || (i % 7 === 3 + (k % 2) && Math.abs(x - aim) > 90)) continue;          // les places libres
        const late = (way > 0 ? x - field.left : field.right - x) / (field.right - field.left) * 0.34;
        this.combat.unleash(new Thread(scene, x, field.floor - 6, { delay: delay + late, damage: thread.damage }));
      }
      scene.effects.ring(aim, field.floor - 12, 'glow-warm', 1.6);
      yield* this.#hang(delay + 0.72);
    }
    this.flying = false;
    yield 0.3;
  }

  /** Des épingles en éventail. Une bonne lame les lui rend. */
  *stitch() {
    const { scene, stats: { pin } } = this;
    this.enter('wind', 'stitch');
    this.sound('maitre-fil');
    this.warn(38, -90);
    yield* this.#hang(0.5);
    this.enter('strike', 'stitch');
    this.flying = true;
    for (let i = 0; i < 1 + this.phase; i++) {
      this.face(this.gap.dir);
      const x = this.x + this.facing * 42, y = this.y - 88, aim = Math.atan2(scene.player.y - 14 - y, scene.player.x - x), n = 3 + (i % 2);
      for (let j = 0; j < n; j++) { const a = aim + (j - (n - 1) / 2) * 0.24; this.combat.shoot(x, y, Math.cos(a) * pin.speed, Math.sin(a) * pin.speed, pin.damage, SHOTS.epingle); }
      yield* this.#hang(0.62 - this.wear * 0.08);
    }
    this.flying = false;
    yield 0.35;
  }

  /** Il salue. Personne n'applaudit ; il attend quand même un peu. */
  *bow() {
    this.face(this.gap.dir);
    this.enter('open', 'bow');
    this.sound('pantin');
    yield 1.35;
  }

  /** Il monte dans les cintres, et ses acteurs entrent en scène. */
  *ascend() {
    const { scene, field } = this, { effects } = scene, mid = (field.left + field.right) / 2, high = field.floor - 236;
    this.enter('wind', 'roar');
    this.sound('maitre-fil');
    this.touch = 0;
    yield* this.glide(mid, high, 330, 1.3);
    const cast = [-1, 1].map((side) => {
      const actor = new Pantin(scene, Phaser.Math.Clamp(mid + side * 150, field.left + 40, field.right - 40) / TILE, field.floor / TILE);
      actor.stats = { ...actor.stats, purse: 0, motes: 1 };
      actor.noticed = true;
      actor.felled = false;
      scene.terrain.collideWith(actor);
      this.combat.foes.push(actor);
      effects.puffs.emitParticleAt(actor.x, field.floor - 4, 12);
      return actor;
    });
    this.sound('pantin');
    this.enter('strike', 'play');
    this.flying = true;
    let owed = 2.4;
    for (let t = 0; t < 20 && cast.some((a) => !a.dead && !a.felled); t += this.dt) {
      this.drift(mid + Math.sin(t * 0.8) * 70, high + Math.sin(t * 1.9) * 8, 120);
      if ((owed -= this.dt) < 0) { owed = 2.6 - this.wear * 0.4; this.combat.unleash(new Thread(scene, scene.player.x, field.floor - 6, { delay: 0.85, damage: this.stats.thread.damage })); }
      yield;
    }
    this.flying = false;
    this.touch = this.stats.touch;
    if (cast.some((a) => !a.dead && !a.felled)) { yield* this.glide(this.x, field.floor - 14, 260, 1); return; }
    // Plus de fils au bout des doigts : il tombe comme les autres.
    effects.gash(this.x, this.y - 150, 1, { angle: 8, scale: 1.8 });
    this.sound('ronces');
    this.stunFor = 3.4;
    this.enter('stunned', 'kneel');
    while (this.y < field.floor - 2) yield;
    effects.shake(5, 0.35);
    this.sound('fracas');
    effects.puffs.emitParticleAt(this.x, field.floor - 3, 26);
    yield;
  }

  /** Une doublure, avec ta démarche. */
  *understudy() {
    const { scene } = this;
    this.enter('wind', 'play');
    this.sound('maitre-fil');
    yield* this.#hang(0.9);
    const double = new Reflet(scene, scene.player.x / TILE, scene.player.y / TILE);
    double.stats = { ...double.stats, purse: 0, motes: 2, leash: 9999 };
    double.noticed = true;
    this.combat.foes.push(double);
    scene.effects.ring(scene.player.x, scene.player.y - 18, 'glow-rift', 3);
    this.sound('reflet');
    yield 0.4;
  }

  *#hang(seconds) { yield* this.during(seconds, () => this.drift(this.x, this.field.floor - 16 + Math.sin(this.clock * 2) * 6, 80)); }

  *shift(wear) {
    this.enter('shift', 'hurt');
    yield 0.2;
    this.enter('shift', 'bow');
    this.sound('maitre-fil');
    yield 0.8;
    this.scene.effects.shake(3, 0.6);
    this.scene.effects.release(this.x, this.y - 90, this.stats.ichor, 30, 60);
    this.sacred = false;
    if (wear === 1) yield* this.ascend(); else { yield* this.understudy(); yield* this.curtain(); }
  }

  died() { for (const f of this.combat.foes) if ((f.kind === 'pantin' || f.kind === 'reflet') && !f.dead) { f.strung = false; f.wound(999, { dir: 1, push: 0, stagger: 0 }); } super.died(); }
}
