import { Boss } from './Boss.js';
import { Halo, Tremor } from '../foes/threats.js';
import { HUE } from '../../data/hues.js';

/** Le Chevalier du Silence : rapide, exact. Il éteint la lumière avant de perdre. */
export class Silence extends Boss {
  choose(player, { x, dy }) {
    const p = this.phase;
    if (x > 190) return this.pick({ thrust: 3, pursue: p > 1 ? 3 : 1.5, plunge: 2.5, toll: 1.5, vow: p > 1 ? 2.2 : 0 });
    return this.pick({ chop: 3, sweep: 3, thrust: x > 90 ? 2 : 0.5, plunge: dy < -50 ? 4 : 1.2, toll: x < 120 ? 1.4 : 1, pursue: p > 1 ? 2 : 0, vow: p > 1 ? 1.6 : 0 });
  }

  stalk({ x, dir }) {
    this.face(dir);
    if (x > 120) this.tread(dir, this.stats.walk); else if (x < 60) this.tread(-dir, this.stats.walk * 0.7); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  *chop() {
    const { chop, walk } = this.stats;
    yield* this.close(98, walk * 1.9, 1.1);
    yield* this.ready('wind', chop.ready * (1 - this.wear * 0.12), { glow: [-4, -118], sound: 'armure' });
    yield* this.strike(chop, { 0.36: () => {
      this.scene.effects.shake(3.4, 0.22);
      this.scene.effects.puffs.emitParticleAt(this.x + this.facing * 84, this.y - 3, 14);
      if (this.phase > 1) this.combat.unleash(new Tremor(this.scene, this.x + this.facing * 90, this.y, this.facing, { speed: 280, reach: 300 }));
    } });
    if (this.phase > 1 && this.gap.x < 150) yield* this.sweep(0.6);
    yield 0.18;
  }

  *sweep(haste = 1) {
    const { sweep, walk } = this.stats;
    if (haste === 1) yield* this.close(104, walk * 1.9, 1.1);
    this.face(this.gap.dir);
    yield* this.ready('draw', sweep.ready * haste, { glow: [-44, -36], sound: haste === 1 ? 'armure' : null });
    yield* this.strike(sweep);
    yield 0.16;
  }

  *thrust() {
    const { thrust } = this.stats;
    for (let i = 0; i < (this.phase === 3 ? 2 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('coil', thrust.ready * (i ? 0.6 : 1), { glow: [-30, -40], sound: 'armure' });
      this.trailing = 0;
      yield* this.strike(thrust);
    }
    yield 0.3;
  }

  /** Il est déjà de l'autre côté. */
  *pursue() {
    const { run } = this.stats, { effects } = this.scene, dir = this.gap.dir;
    this.face(dir);
    yield* this.ready('dash', 0.24, { glow: [0, -50], sound: 'lame' });
    const goal = Math.max(90, this.gap.x + 74);
    this.enter('dash', 'dash');
    this.touch = 0;
    for (let gone = 0, k = 0; gone < goal && !this.blockedAhead(dir); gone += run * this.dt) {
      this.body.setVelocityX(dir * run);
      if (k++ % 3 === 0) effects.ghost(this, 0x5d6fa8, 0.4);
      yield;
    }
    this.touch = this.stats.touch;
    this.body.setVelocityX(0);
    yield* this.sweep(0.75);
  }

  /** Le serment : quatre gestes appris par cœur, dans l'ordre, sans respirer. Ensuite, il souffle. */
  *vow() {
    const { thrust, chop, sweep } = this.stats, { effects } = this.scene;
    yield* this.ready('coil', 0.62, { glow: [-30, -40], sound: 'lame' });
    effects.ring(this.x, this.y - 40, 'glow-cold', 3);
    yield* this.strike(thrust);
    this.face(this.gap.dir);
    yield* this.ready('draw', 0.26, { glow: [-44, -36] });
    yield* this.strike(sweep);
    if (this.phase > 2) yield* this.pursue();
    this.face(this.gap.dir);
    yield* this.ready('wind', 0.34, { glow: [-4, -118], sound: 'armure' });
    yield* this.strike(chop, { 0.36: () => {
      effects.shake(4, 0.3);
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(this.scene, this.x + this.facing * 84, this.y, dir, { speed: 260, reach: 320 }));
    } });
    this.enter('open', 'kneel');
    yield 1.25;
  }

  /** Il disparaît vers la voûte, et retombe sur l'épée. */
  *plunge() {
    const { body, scene, field } = this, { effects } = scene;
    for (let i = 0; i < (this.phase === 3 ? 2 : 1); i++) {
      yield* this.ready('coil', i ? 0.16 : 0.3, { glow: [0, -30], sound: 'armure' });
      this.enter('strike', 'plunge');
      this.sound('jump');
      effects.puffs.emitParticleAt(this.x, this.y - 2, 12);
      body.setGravityY(0);
      const from = this.x, height = 150;
      for (let t = 0; t < 1;) { t += this.dt / 0.36; const { left, right } = field; this.x = Phaser.Math.Clamp(from + (scene.player.x - from) * Math.min(1, t), left + 24, right - 24); this.y = field.floor - height * Math.sin(Math.min(1, t) * Math.PI / 2); body.setVelocity(0, 0); yield; }
      this.warn(0, -10);
      yield* this.during(0.2, () => body.setVelocity(0, 0));
      for (let k = 0; !body.blocked.down && this.y < field.floor - 1; k++) { body.setVelocity(0, 680); if (k % 2) effects.ghost(this, 0x8fa0d8, 0.35); this.combat.foeStrike(this, { box: [16, 16, 90, -26], damage: this.stats.plunge }); yield; }
      body.setGravityY(1000).setVelocity(0, 0);
      this.enter('open', 'stab');
      effects.shake(5, 0.3);
      effects.puffs.emitParticleAt(this.x, this.y - 3, 20);
      this.sound('fracas');
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 16, this.y, dir, { reach: 360, speed: 235 }));
      yield i || this.phase < 3 ? 0.55 : 0.3;
    }
  }

  /** Il sonne la cloche qu'on lui avait dit de faire taire. */
  *toll() {
    const { toll } = this.stats, { scene } = this;
    this.enter('wind', 'toll');
    this.warn(0, -70);
    yield 0.42;
    for (let i = 0; i < 1 + this.phase; i++) {
      this.sound('glas');
      scene.effects.shake(1.6, 0.3);
      this.combat.unleash(new Halo(scene, this.x + this.facing * 14, this.y - 40, toll));
      yield 0.56 - this.wear * 0.05;
    }
    yield 0.3;
  }

  *shift(wear) {
    const { lighting, effects } = this.scene;
    this.enter('shift', 'kneel');
    yield 0.8;
    this.sound('glas');
    effects.ring(this.x, this.y - 40, 'glow-cold', 5);
    if (wear < 2) { yield* this.toll(); return; }
    // Dernière phase : il ne reste que sa lame et le cadran d'Eon pour y voir.
    this.dark = lighting.alpha;
    this.glint = lighting.add({ hue: HUE.lune, x: this.x, y: this.y - 40, radius: 90, power: 0.8 });
    yield* this.during(1, (t) => { lighting.alpha = this.dark + (0.86 - this.dark) * t; });
  }

  step(dt, player) { super.step(dt, player); if (this.glint) { this.glint.x = this.x + this.facing * 20; this.glint.y = this.y - 44; } }
  died() { if (this.glint) { this.scene.tweens.add({ targets: this.scene.lighting, alpha: this.dark, duration: 2600 }); this.glint.power = 0; } super.died(); }
}
