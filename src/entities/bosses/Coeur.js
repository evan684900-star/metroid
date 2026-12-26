import { Boss } from './Boss.js';
import { Beam, Halo, Spike, Tremor } from '../foes/threats.js';
import { SHOTS } from '../foes/Projectile.js';
import { Reflet } from '../foes/Reflet.js';
import { HUE } from '../../data/hues.js';
import { audio } from '../../core/audio.js';

const FURY = [0, 0.7, 1.4, 2];
const GHOSTS = ['guard', 'forest', 'bells', 'throat'];

/**
 * Le Cœur de l'Abîme : il ne se bat pas, il bat. C'est tout son corps qui répond.
 * Quatre phases : il s'éveille ; il se souvient d'Eon ; il se souvient des gardiens
 * tombés, et frappe comme eux ; il n'a plus que la peur.
 */
export class Coeur extends Boss {
  constructor(scene, data) {
    super(scene, data);
    this.body.setAllowGravity(false).setGravityY(0);
    this.light = scene.lighting.add({ hue: HUE.menace, x: this.x, y: this.y - 90, radius: 150, power: 0.75, flicker: 0.08 });
  }

  get frantic() { return this.phase === 4; }
  get calm() { return this.frantic ? 'rage' : 'idle'; }
  get fury() { return FURY[this.wear]; }
  get middle() { return { x: this.x, y: this.y - 92 }; }
  sleep() { this.body.setVelocity(0, 0); }
  face() { this.facing = 1; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }

  choose() {
    const p = this.phase, echo = this.combat.foes.some((f) => f.kind === 'reflet' && !f.dead);
    return this.pick({ beats: 3, gaze: 3, bones: 3, burst: 2, mirror: p > 1 && !echo ? 2 : 0, remember: p > 2 ? 4.5 : 0, arrest: p > 1 ? 2.2 : 0 });
  }

  stalk() { this.body.setVelocity(0, 0); this.show(this.calm); }

  /** Il bat : chaque battement est un cercle à traverser. */
  *beats() {
    const { beat } = this.stats, count = [2, 3, 3, 4][this.wear], { x, y } = this.middle;
    yield* this.ready('wind', 0.55, { glow: [0, -92], sound: 'battement' });
    for (let i = 0; i < count; i++) {
      this.enter('strike', 'burst');
      this.sound('battement');
      this.scene.effects.shake(2.4, 0.2);
      this.combat.unleash(new Halo(this.scene, x, y, { ...beat, speed: beat.speed + this.fury * 16, start: 40 }));
      yield 0.7 - this.fury * 0.06;
    }
    yield 0.4;
  }

  /** Il s'arrête. Plus de musique, plus de lumière. Un battement, un autre, et le troisième traverse toute la salle. */
  *arrest() {
    const { scene, stats: { beat } } = this, { effects, lighting } = scene, { x, y } = this.middle, day = lighting.alpha, glow = this.light.power;
    this.enter('wind', 'wind');
    audio.drown(true);
    yield* this.during(0.7, (t) => { lighting.alpha = day + (0.88 - day) * t; this.light.power = glow * (1 - t * 0.7); });
    for (let k = 0; k < (this.frantic ? 2 : 1); k++) {
      for (let i = 0; i < 2; i++) {
        this.sound('battement');
        effects.ring(x, y, 'glow-menace', 3 + i * 3);
        effects.shake(1.5 + i * 1.5, 0.2);
        this.light.power = glow;
        yield* this.during(0.62, (t) => { this.light.power = glow * (1 - t * 0.7); });
      }
      this.enter('strike', 'burst');
      audio.drown(false);
      this.sound('battement', 1.4);
      this.sound('fracas');
      effects.shake(8, 0.6);
      effects.ring(x, y, 'glow-menace', 16);
      this.light.power = glow;
      lighting.alpha = day;
      for (const start of [40, 62]) this.combat.unleash(new Halo(scene, x, y, { speed: 430, reach: 760, damage: beat.damage * 1.5, tint: 0xff9a8a, start }));
      yield 1;
    }
    yield 0.6;
  }

  /** Son œil cherche Eon. */
  *gaze() {
    const { gaze } = this.stats, from = () => this.middle;
    this.enter('wind', 'gaze');
    this.sound('coeur');
    const twice = this.phase > 1 ? 2 : 1;
    for (let i = 0; i < twice; i++) {
      const look = { ...gaze, aim: 0.85 - this.fury * 0.12, lock: 0.24, fire: this.frantic ? 1.3 : 0.6, sweep: this.frantic ? 0.5 : 0.12, reach: 640 };
      this.combat.unleash(new Beam(this.scene, from, look));
      yield look.aim + look.lock + look.fire + 0.12;
    }
  }

  /** Des os sortent sous Eon, l'un après l'autre. */
  *bones() {
    const { scene, field, stats: { bone } } = this;
    yield* this.ready('wind', 0.4, { glow: [0, -92], sound: 'coeur' });
    this.enter('strike', this.calm);
    const count = [5, 7, 7, 9][this.wear];
    for (let i = 0; i < count; i++) {
      const { player } = scene, lead = player.body.velocity.x * 0.18;
      for (const dx of this.frantic ? [-38, 0, 38] : [0]) {
        const x = player.x + lead + dx;
        if (x > field.left + 10 && x < field.right - 10) this.combat.unleash(new Spike(scene, x, field.floor, { ...bone, key: 'os-dresse', delay: 0.52 }));
      }
      yield 0.42 - this.fury * 0.05;
    }
    yield 0.4;
  }

  /** Une couronne d'éclats, avec toujours une brèche. */
  *burst() {
    const { burst } = this.stats, { x, y } = this.middle;
    yield* this.ready('wind', 0.6, { glow: [0, -92], sound: 'battement' });
    for (let k = 0; k < [1, 2, 2, 3][this.wear]; k++) {
      this.enter('strike', 'burst');
      const gapAt = Math.random() * Math.PI * 2;
      for (let i = 0; i < burst.count; i++) {
        const a = (i / burst.count) * Math.PI * 2 + k * 0.22;
        if (Math.abs(Phaser.Math.Angle.Wrap(a - gapAt)) < 0.45) continue;
        this.combat.shoot(x + Math.cos(a) * 34, y + Math.sin(a) * 34, Math.cos(a) * burst.speed, Math.sin(a) * burst.speed, burst.damage, SHOTS.sang);
      }
      yield 0.6;
    }
    yield 0.3;
  }

  /** Un gardien tombé lui revient en mémoire. À la fin, ils reviennent deux par deux. */
  *remember() {
    for (let i = 0; i < (this.frantic ? 2 : 1); i++) {
      this.ghosts = this.ghosts?.length ? this.ghosts : Phaser.Utils.Array.Shuffle(GHOSTS.slice());
      yield* this.ready('gaze', i ? 0.35 : 0.6, { glow: [0, -92], sound: 'whisper' });
      yield* this[`_${this.ghosts.pop()}`]();
    }
    yield 0.35;
  }

  /** Le Gardien : la voûte tombe, et deux ondes viennent des murs. */
  *_guard() {
    const { scene, field } = this;
    this.sound('gardien');
    scene.effects.shake(4, 0.6);
    this.rain(5, { damage: this.stats.bone.damage, spread: 230, gap: 0.14 });
    yield 0.7;
    for (let k = 0; k < 2; k++) {
      this.sound('gardien-coup');
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, dir > 0 ? field.left + 26 : field.right - 26, field.floor, dir, { reach: 420, speed: 190, damage: this.stats.beat.damage, tint: 0xffc9a0 }));
      yield 0.8;
    }
  }

  /** La Reine : un pas de racines sur deux. */
  *_forest() {
    const { scene, field } = this, step = 34;
    this.sound('reine');
    for (let k = 0; k < 3; k++) {
      for (let x = field.left + 20 + (k % 2) * step; x < field.right - 10; x += step * 2) this.combat.unleash(new Spike(scene, x, field.floor, { damage: this.stats.bone.damage, delay: 0.72 }));
      yield 0.92;
    }
  }

  /** Le Chevalier : une cloche à gauche, une cloche à droite. */
  *_bells() {
    const { scene, field } = this;
    for (let k = 0; k < 4; k++) {
      const x = k % 2 ? field.right - 40 : field.left + 40;
      this.sound('glas');
      scene.effects.ring(x, field.floor - 50, 'glow-cold', 3);
      this.combat.unleash(new Halo(scene, x, field.floor - 50, { speed: 200, reach: 380, damage: this.stats.beat.damage, tint: 0xdfe8ff }));
      yield 0.72;
    }
  }

  /** Le Dévoreur : il aspire, et les voix avalées ressortent. */
  *_throat() {
    const { scene } = this, { player, effects, terrain: { grid } } = scene, { x, y } = this.middle;
    this.sound('aspire');
    for (let t = 0; t < 1.9; t += this.dt) {
      const dir = Math.sign(this.x - player.x) || 1, step = dir * 92 * Math.min(1, t * 3) * this.dt, a = Math.random() * Math.PI * 2;
      if (Math.random() < 0.8) effects.gust(x + Math.cos(a) * 190, y + Math.sin(a) * 120, x, y);
      if (!player.dead && !player.phasing && !grid.solid(Math.floor((player.x + step + dir * 6) / 16), Math.floor((player.y - 8) / 16))) player.x += step;
      yield;
    }
    this.enter('strike', 'burst');
    this.sound('crache');
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.105 * i); this.combat.shoot(x, y, Math.cos(a) * 210, Math.sin(a) * 210, this.stats.burst.damage, SHOTS.note); }
    yield 0.6;
  }

  /** Il se souvient d'Eon, et le rend mal. */
  *mirror() {
    const { scene } = this;
    yield* this.ready('gaze', 0.5, { glow: [0, -92], sound: 'whisper' });
    const echo = new Reflet(scene, scene.player.x / 16, scene.player.y / 16);
    echo.stats = { ...echo.stats, leash: 2000, purse: 0 };
    echo.noticed = true;
    echo.notice();
    this.combat.foes.push(echo);
    yield 0.3;
  }

  *shift(wear) {
    const { effects, lighting } = this.scene;
    this.enter('shift', 'wind');
    yield 0.2;
    this.sound('coeur');
    this.enter('shift', 'burst');
    effects.shake(6, 0.8);
    effects.ring(this.x, this.y - 92, 'glow-menace', 14);
    this.light.radius = 150 + wear * 40;
    yield* this.during(0.7, (t) => { lighting.alpha = Math.min(0.8, lighting.alpha + 0.0016 * (1 - t)); });
    yield* this.arrest();
  }

  died() { for (const f of this.combat.foes) if (f.kind === 'reflet' && !f.dead) f.wound(9999, { dir: 1, push: 0, stagger: 0 }); super.died(); }
}
