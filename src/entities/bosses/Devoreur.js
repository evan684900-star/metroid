import { Boss } from './Boss.js';
import { Halo, Tremor } from '../foes/threats.js';
import { Tide } from '../foes/threats-grands.js';
import { SHOTS } from '../foes/Projectile.js';

/** Le Dévoreur d'Échos : il avale les voix. Une Onde dans la gorge, et il s'étrangle. */
export class Devoreur extends Boss {
  choose(player, { x }) {
    if (x > 200) return this.pick({ inhale: 3, spit: 3, leap: 3, chorus: this.phase > 1 ? 2.6 : 0, tide: this.phase > 1 ? 2 : 0 });
    return this.pick({ bite: x < 90 ? 4 : 1, leap: 2.4, inhale: x > 70 ? 2 : 0.6, spit: x > 100 ? 2 : 0.6, chorus: this.phase > 1 ? 1.8 : 0, tide: this.phase > 1 ? 1.4 : 0 });
  }

  stalk({ x, dir }) { this.face(dir); if (x > 90) this.tread(dir, this.stats.walk); else { this.body.setVelocityX(0); this.show('idle'); } }

  *bite() {
    const { bite, walk } = this.stats;
    yield* this.close(78, walk * 2, 0.9);
    for (let i = 0; i < (this.phase === 3 ? 2 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('crouch', bite.ready, { blow: bite, glow: [30, -40], sound: i ? null : 'devoreur' });
      yield* this.strike(bite);
    }
    yield 0.35;
  }

  /** Il aspire tout ce qui fait du bruit. Courir suffit à peine. */
  *inhale() {
    const { pull, gulp } = this.stats, { scene } = this, { player, effects, terrain: { grid } } = scene;
    yield* this.ready('crouch', 0.3, { glow: [30, -40], sound: 'devoreur' });
    this.enter('inhale', 'inhale');
    this.sound('aspire');
    for (let t = 0; t < 1.9; t += this.dt) {
      const { gap, facing } = this, mouth = this.x + facing * 34, ahead = gap.dir === facing && gap.x < 330 && gap.y < 90;
      if (Math.random() < 0.8) { const far = 60 + Math.random() * 200; effects.gust(mouth + facing * far, this.y - 34 + (Math.random() - 0.5) * 90, mouth, this.y - 34); }
      if (ahead && !player.dead && !player.phasing) {
        const step = -facing * pull * (1 + this.wear * 0.12) * Math.min(1, t * 3) * this.dt, tx = Math.floor((player.x + step - facing * 6) / 16);
        if (!grid.solid(tx, Math.floor((player.y - 8) / 16))) player.x += step;
        if (gap.x < 44 && gap.y < 56 && player.safe <= 0) { this.combat.harm(gulp, this.x, { dodged: false }); this.enter('strike', 'gulp'); this.sound('gobe'); yield 0.45; yield* this.#volley(6); return; }
      }
      yield;
    }
    this.enter('open', 'gulp');
    this.sound('gobe');
    yield 0.5;
    if (this.phase > 1) yield* this.#volley(3 + this.phase);
  }

  /** La voix d'Eon lui reste en travers. */
  wound(amount, blow) {
    const choked = this.state === 'inhale' && blow.kind === 'onde';
    const died = super.wound(choked ? amount * 2 : amount, blow);
    if (!choked || died || this.sacred || this.state === 'shift') return died;
    this.act = null;
    this.enter('stunned', 'kneel');
    this.stunFor = 2.6;
    this.poise = 0;
    this.scene.effects.slow(0.4, 0.35);
    this.scene.effects.release(this.x + this.facing * 30, this.y - 30, this.stats.ichor, 40, 40);
    this.sound('devoreur');
    return false;
  }

  *spit() { yield* this.ready('crouch', 0.36, { glow: [30, -46], sound: 'devoreur' }); yield* this.#volley(4 + this.phase); }

  *#volley(count) {
    this.enter('strike', 'spit');
    yield 0.28;
    this.sound('crache');
    const reach = Math.min(300, this.gap.x), { note } = this.stats;
    for (let i = 0; i < count; i++) {
      const k = (i + 0.5) / count;
      this.combat.shoot(this.x + this.facing * 30, this.y - 40, this.facing * (30 + reach * 1.9 * k), -150 - 90 * (1 - k), note.damage, SHOTS.note);
    }
    yield 0.6;
  }

  /** Il rend tout vers le haut. Les voix retombent sur toute l'arène, avec un silence quelque part. */
  *chorus() {
    const { field, scene, stats: { note } } = this, { fall } = SHOTS.note, waves = this.phase - 1;
    yield* this.ready('crouch', 0.5, { glow: [0, -60], sound: 'devoreur' });
    for (let k = 0; k < waves + 1; k++) {
      this.enter('strike', 'spit');
      yield 0.2;
      this.sound('crache');
      scene.effects.shake(2, 0.2);
      const step = 46, hole = Math.floor(Math.random() * 3) - 1, at = Math.round((scene.player.x - field.left) / step) + hole;
      for (let i = 1; i * step < field.right - field.left - 10; i++) {
        if (i === at) continue;
        const air = 1.5, up = -fall * air / 2 - 30;
        this.combat.shoot(this.x, this.y - 44, (field.left + i * step - this.x) / air, up, note.damage, SHOTS.note);
      }
      yield 1.05;
    }
    yield 0.4;
  }

  /** Il se jette contre le bord, et tout le lac se lève : des vagues de voix d'un mur à l'autre. */
  *tide() {
    const { body, scene, field, stats } = this, { effects, player } = scene, side = player.x > (field.left + field.right) / 2 ? -1 : 1, reach = scene.cameras.main.width * 0.6;
    // Loin, mais jamais hors de l'image : une vague doit se voir partir.
    const goal = side < 0 ? Math.max(field.left + 52, player.x - reach) : Math.min(field.right - 52, player.x + reach);
    this.face(side);
    yield* this.ready('crouch', 0.6, { glow: [0, -60], sound: 'devoreur' });
    this.enter('strike', 'leap');
    const air = 1.05;
    body.setVelocity(Phaser.Math.Clamp((goal - this.x) / air, -640, 640), -525);
    yield 0.12;
    while (!body.blocked.down) yield;
    body.setVelocityX(0);
    this.enter('open', 'land');
    effects.shake(7, 0.5);
    effects.drops.emitParticleAt(this.x, this.y - 4, 50);
    effects.spell('gerbe', this.x, field.floor + 2, 'faille', { scale: 2.6 });
    this.sound('fracas');
    this.face(-side);
    for (let i = 0; i < 1 + this.phase; i++) {
      this.combat.unleash(new Tide(scene, this.x - side * 30, field.floor, -side, { speed: 178 + i * 16 + this.wear * 10, damage: stats.land * 0.75, end: side < 0 ? field.right - 8 : field.left + 8 }));
      // À la fin, la vague d'en face part aussi.
      if (this.phase > 2 && i === 1) this.combat.unleash(new Tide(scene, side < 0 ? field.right - 12 : field.left + 12, field.floor, side, { speed: 178, damage: stats.land * 0.75, end: this.x - side * 50 }));
      this.sound('choir', 0.5);
      yield 1.12 - this.wear * 0.08;
    }
    yield 0.6;
  }

  /** Tout son poids, là où tu étais. */
  *leap() {
    const { body, scene, field, stats } = this, { effects } = scene;
    for (let i = 0; i < [1, 2, 3][this.wear]; i++) {
      this.face(this.gap.dir);
      yield* this.ready('crouch', i ? 0.2 : 0.42, { glow: [0, -60], sound: i ? null : 'devoreur' });
      this.enter('strike', 'leap');
      this.touchPower = 1;
      const air = 0.78, goal = Phaser.Math.Clamp(scene.player.x, field.left + 50, field.right - 50);
      body.setVelocity(Phaser.Math.Clamp((goal - this.x) / air, -420, 420), -390);
      yield 0.12;
      while (!body.blocked.down) { if (!this.heralded && body.velocity.y > -120) this.foretell(0, [30, -40]); if (body.velocity.y > 60) this.combat.foeStrike(this, { box: [34, 34, 30, -8], damage: stats.land }); yield; }
      body.setVelocityX(0);
      this.unsay();
      this.enter('open', 'land');
      effects.shake(5, 0.3);
      effects.drops.emitParticleAt(this.x, this.y - 4, 30);
      this.sound('fracas');
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 40, this.y, dir, { reach: 260, tint: 0xbcd0ff }));
      if (this.phase === 3) this.combat.unleash(new Halo(scene, this.x, this.y - 30, { speed: 170, reach: 230, damage: 13, tint: 0xc9a0ff }));
      yield 0.36;
    }
    yield 0.3;
  }

  *shift() {
    this.enter('shift', 'kneel');
    this.sound('devoreur');
    // Des voix lui échappent.
    yield* this.during(1.2, () => { if (Math.random() < 0.7) this.scene.effects.release(this.x + this.facing * 20, this.y - 40, [0xf2e4ff, 0xb07cf0, 0x7fe3d8], 2, 30); });
    this.sound('choir');
    yield* this.tide();
  }
}
