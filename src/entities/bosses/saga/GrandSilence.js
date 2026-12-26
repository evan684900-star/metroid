import { Boss } from '../Boss.js';
import { Tremor, Halo } from '../../foes/threats.js';
import { Shut } from '../../foes/threats-saga.js';
import { SHOTS } from '../../foes/Projectile.js';
import { bus } from '../../../core/bus.js';
import { audio } from '../../../core/audio.js';
import { HUE } from '../../../data/hues.js';
import { Choir } from './Choir.js';

const TRACKS = ['boss-silence-1', 'boss-silence-2', 'boss-silence-3'];

/**
 * Le Grand Silence : la forme de toutes les portes qu'on a fermées sur quelqu'un. À chaque
 * phase il en perd, et la musique perd un instrument ; jusqu'à ce qu'il ne reste rien. Alors
 * quelqu'un, dehors, se met à chanter.
 */
export class GrandSilence extends Boss {
  get gentle() { return true; }
  get solemn() { return true; }
  constructor(scene, data) {
    super(scene, data);
    this.crack = scene.lighting.add({ x: this.x, y: this.y - 110, radius: 180, power: 0.4, hue: HUE.or, mist: 1.6 });
  }

  get calm() { return 'idle'; }
  get gait() { return 'idle'; }
  /** Sa hauteur : la caméra lève les yeux pour qu'on le voie en entier. */
  get crown() { return 206; }
  /** Il a trois corps, selon ce qu'il lui reste de portes. */
  show(anim, restart) { const own = `${anim}-${this.wear}`; super.show(this.wear && this.sheet.anims[own] ? own : anim, restart); }
  #blow(name) { const b = this.stats[name], own = `${b.anim}-${this.wear}`; return this.wear && this.sheet.anims[own] ? { ...b, anim: own } : b; }

  step(dt, player) {
    super.step(dt, player);
    this.choir?.update(dt);
    Object.assign(this.crack, { x: this.x, y: this.y - 110, power: this.crack.power + ((this.dead ? 1.6 : [0.4, 0.55, 1][this.wear]) - this.crack.power) * Math.min(1, dt * 2) });
  }

  choose(player, { x }) {
    const p = this.phase;
    if (x > 170) return this.pick({ shut: 3, doors: 2.6, knell: p > 1 ? 2 : 1, stride: 2, words: p > 1 ? 2 : 1 });
    return this.pick({ fist: 3.4, clap: 2.4, shut: 1.6, knell: 1.4, doors: p > 1 ? 1.4 : 0.6 });
  }

  stalk({ x, dir }) {
    this.face(dir);
    if (x > 120) this.tread(dir, this.stats.walk * (1 + this.wear * 0.5), 'idle'); else { this.body.setVelocityX(0); this.show('idle'); }
    if (x > 120 && (this.tock = (this.tock ?? 0) - this.dt) < 0) { this.tock = 1.1 - this.wear * 0.2; this.scene.effects.shake(1.2, 0.12); this.sound('gardien-coup', 0.35); }
  }

  #quake(x) {
    const { scene, stats: { wave } } = this;
    scene.effects.shake(5, 0.3);
    scene.effects.puffs.emitParticleAt(x, this.y - 3, 16);
    this.sound('porte');
    for (const d of [-1, 1]) this.combat.unleash(new Tremor(scene, x, this.y, d, wave));
  }

  /** Il abat une porte, comme on referme un livre. */
  *fist() {
    const { slam, walk } = this.stats;
    yield* this.close(110, walk * 2.6, 0.9);
    for (let i = 0; i < Math.min(2, this.phase) + (this.wear > 1 ? 1 : 0); i++) {
      this.face(this.gap.dir);
      yield* this.ready('raise', slam.ready * (i ? 0.64 : 1), { blow: this.#blow('slam'), glow: [30, -170], sound: i ? null : 'grand-silence' });
      yield* this.strike(this.#blow('slam'), { 0.27: () => this.#quake(this.x + this.facing * 86) });
      if (this.gap.x > 190) break;
    }
    yield 0.42;
  }

  /** Les deux bras s'ouvrent. Ils vont se refermer. */
  *clap() {
    const { close, walk } = this.stats;
    yield* this.close(80, walk * 2.6, 0.8);
    yield* this.ready('wide', close.ready, { blow: this.#blow('close'), glow: [0, -130], sound: 'grand-silence' });
    yield* this.strike(this.#blow('close'), { 0.32: () => { this.scene.effects.shake(5, 0.28); this.sound('porte'); if (this.wear) this.combat.unleash(new Halo(this.scene, this.x, this.y - 70, { speed: 200, reach: 260, damage: 18, tint: 0x9a90c8 })); } });
    yield 0.5;
  }

  /** Deux portes, une de chaque côté d'Eon. Puis encore deux. */
  *shut() {
    const { scene, field, stats: { doors } } = this, { player } = scene;
    yield* this.ready('wide', 0.5, { glow: [0, -150], sound: 'grand-silence' });
    for (let i = 0; i < 2 + this.wear; i++) {
      this.combat.unleash(new Shut(scene, Phaser.Math.Clamp(player.x + player.body.velocity.x * 0.3, field.left + 40, field.right - 40), field.floor, { ...doors, delay: doors.delay - this.wear * 0.08 }));
      yield 0.62 - this.wear * 0.08;
    }
    this.enter('strike', 'close');
    yield 0.9;
  }

  /** Il pleut des portes. */
  *doors() {
    const { lintel } = this.stats;
    yield* this.ready('raise', 0.55, { glow: [20, -180], sound: 'grand-silence' });
    this.rain(4 + this.wear * 2, { spread: 240, gap: 0.2, key: 'porte-seule', damage: lintel, delay: 0.85, debris: [0xac8458, 0x4c3432, 0x2a1c22] });
    yield 1.2;
    this.enter('patrol', 'idle');
    yield 0.4;
  }

  /** Un pas, un silence. Un pas, un silence. Le deuxième silence est plus grand. */
  *knell() {
    const { hush } = this.stats, { scene } = this;
    yield* this.ready('wide', 0.6, { glow: [0, -150], sound: 'mutisme' });
    audio.duck(2.2, 0.08);
    for (let i = 0; i < 2 + this.wear; i++) {
      this.combat.unleash(new Halo(scene, this.x, this.y - 70, { ...hush, speed: hush.speed + i * 22, tint: 0x8a80c0 }));
      scene.player.vitals.echo = Math.max(0, scene.player.vitals.echo - 6);
      scene.player.vitals.tell();
      yield 0.62;
    }
    yield 0.5;
  }

  /** Tout ce qu'on n'a pas dit. */
  *words() {
    const { word } = this.stats, n = 6 + this.wear * 3;
    yield* this.ready('raise', 0.5, { glow: [0, -170], sound: 'grand-silence' });
    for (let i = 0; i < n; i++) { const a = Math.atan2(this.gap.dy + 130, this.gap.dx) + Math.sin(i * 1.7) * 0.6; this.combat.shoot(this.x, this.y - 150, Math.cos(a) * word.speed, Math.sin(a) * word.speed, word.damage, { ...SHOTS.silence, sound: i % 3 ? null : 'silence' }); yield 0.11; }
    yield 0.6;
  }

  /** Il avance, les bras devant. Il ferme en marchant. */
  *stride() {
    const { scene, stats: { doors } } = this;
    yield* this.ready('wide', 0.4, { glow: [0, -150], sound: 'grand-silence' });
    this.face(this.gap.dir);
    this.enter('run', 'idle');
    for (let t = 0, w = 0; t < 1.5 && this.gap.x > 60; t += this.dt) { this.face(this.gap.dir); this.body.setVelocityX(this.blockedAhead(this.facing) ? 0 : this.facing * this.stats.run); if ((w -= this.dt) < 0) { w = 0.3; scene.effects.shake(1.6, 0.12); this.sound('gardien-coup', 0.4); } yield; }
    this.body.setVelocityX(0);
    yield* this.strike(this.#blow('close'), { 0.32: () => { this.sound('porte'); scene.effects.shake(4, 0.2); } });
    if (this.wear) this.combat.unleash(new Shut(scene, scene.player.x, this.field.floor, doors));
    yield 0.5;
  }

  *shift(wear) {
    const { scene } = this, { effects, score, lighting } = scene;
    this.wear = wear - 1;                                   // il perd ses portes devant nous
    this.enter('shift', 'hurt');
    this.sound('porte');
    effects.shake(6, 0.8);
    yield 0.7;
    this.wear = wear;
    for (let i = 0; i < 16; i++) effects.burst(this.x + (Math.random() - 0.5) * 120, this.y - 30 - Math.random() * 130, [0xac8458, 0x7a5642, 0x2a1c22], 5);
    if (wear === 1) {
      this.enter('shift', 'wide');
      this.sound('grand-silence');
      score.stage(TRACKS[1], 1.4);
      yield 0.9;
      yield* this.doors();
      return;
    }
    // Plus rien. Pas une note, pas un pas. On entend sa propre respiration.
    this.enter('shift', this.sheet.anims.still ? 'still' : 'idle');
    score.stage(null, 0.1);
    audio.music(null, { fade: 0.4 });
    bus.emit('hush', true);
    this.sound('mutisme');
    const dark = lighting.alpha;
    yield* this.during(3.6, (t) => { lighting.alpha = dark + (0.86 - dark) * Math.min(1, t * 1.6); this.body.setVelocityX(0); });
    bus.emit('message', { text: 'Dehors, quelqu’un vient de chanter la première note.', seconds: 3.4 });
    this.sound('repons');
    yield 1.6;
    bus.emit('hush', false);
    score.stage(TRACKS[2], 0.8);
    effects.ring(this.x, this.y - 110, 'glow-warm', 10);
    yield* this.during(1.4, (t) => { lighting.alpha = 0.86 + (dark * 0.6 - 0.86) * t; });
    this.choir = new Choir(scene, this);
  }

  died() { this.choir?.destroy(); super.died(); }
}
