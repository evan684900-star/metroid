import { Boss } from './Boss.js';
import { Tremor } from '../foes/threats.js';
import { Remembrance, Surge } from '../foes/threats-heures.js';

/**
 * Le Roi d'Hier : Eon tel qu'il était, avec ses armes et ses gestes. Il esquive, il enchaîne,
 * il arrête l'heure, il se soigne à genoux. À la fin, il se souvient de ce qu'il vient de faire,
 * et ça fait mal une deuxième fois.
 */
export class Hier extends Boss {
  choose(player, { x, dy }) {
    const p = this.phase;
    if (p > 2 && !this.mended && this.hp < this.maxHp * 0.22 && x > 110) return 'mend';
    if (x > 170) return this.pick({ thrust: 3, surge: 2.4, plunge: 2, rush: 2.4, hours: p > 1 ? 2.4 : 0, serve: 2 });
    return this.pick({ combo: 4, thrust: x > 90 ? 2 : 0.6, plunge: dy < -50 ? 4 : 1.2, rush: 1.6, surge: 0.8, hours: p > 1 ? 1.5 : 0 });
  }

  stalk({ x, dir }) {
    this.face(dir);
    if (x > 104) this.tread(dir, this.stats.walk); else if (x < 54) this.tread(-dir, this.stats.walk * 0.8); else { this.body.setVelocityX(0); this.show('idle'); }
  }

  /** En dernière phase, chaque coup laisse derrière lui le souvenir d'un coup. */
  *hit(blow, at) {
    const { x, y, facing } = this;
    if (this.phase > 2) this.combat.unleash(new Remembrance(this.scene, this, blow, { x, y, facing, delay: 0.85 }));
    yield* this.strike(blow, at);
  }

  /** Tes trois coups. Tu les connais. */
  *combo() {
    const { chop, sweep, thrust, walk } = this.stats, moves = [['wind', chop], ['draw', sweep], ['coil', thrust]];
    yield* this.close(82, walk * 2, 0.9);
    for (const [i, [pose, blow]] of moves.slice(0, 1 + this.phase).entries()) {
      this.face(this.gap.dir);
      yield* this.ready(pose, blow.ready * (i ? 0.55 : 1), { blow, glow: [-6, -70], sound: i ? null : 'lame' });
      yield* this.hit(blow);
      if (this.gap.x > 170) break;
    }
    yield 0.3;
  }

  /** La balle qu'on se renvoie. Vous avez le même bras. */
  *serve() { yield* this.rally({ ready: 'cast', swing: 'sweep', times: 2 + this.phase, speed: 185 + this.wear * 15, damage: 20, from: [20, -30], sound: 'charge' }); }

  *thrust() {
    const { thrust } = this.stats;
    this.face(this.gap.dir);
    yield* this.ready('coil', thrust.ready, { blow: thrust, glow: [-20, -34], sound: 'armure' });
    yield* this.hit(thrust);
    yield 0.32;
  }

  /** L'onde qu'il t'a apprise. */
  *surge() {
    const { scene, stats: { surge } } = this;
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('cast', i ? 0.36 : 0.52, { glow: [-10, -50], sound: i ? null : 'charge' });
      this.sound('onde');
      this.combat.unleash(new Surge(scene, this.x + this.facing * 24, this.y, this.facing, { ...surge, speed: surge.speed + i * 40 }));
      yield 0.28;
    }
    yield 0.35;
  }

  /** Il traverse, et frappe dans le dos. Pendant l'esquive, on ne touche que l'air. */
  *rush() {
    const { run, sweep } = this.stats, { effects } = this.scene, dir = this.gap.dir;
    this.face(dir);
    yield* this.ready('dash', 0.2, { glow: [0, -40], sound: 'dash' });
    const goal = Math.max(100, this.gap.x + 66);
    this.enter('dash', 'dash');
    this.buried = true;
    for (let gone = 0, k = 0; gone < goal && !this.blockedAhead(dir); gone += run * this.dt) { this.body.setVelocityX(dir * run); if (k++ % 3 === 0) effects.ghost(this, 0xffd890, 0.4); yield; }
    this.buried = false;
    this.body.setVelocityX(0);
    this.face(this.gap.dir);
    yield* this.ready('draw', sweep.ready * 0.75, { blow: sweep, glow: [-20, -34] });
    yield* this.hit(sweep);
    yield 0.35;
  }

  *plunge() {
    const { body, scene, field } = this, { effects } = scene;
    for (let i = 0; i < (this.phase > 1 ? 2 : 1); i++) {
      yield* this.ready('coil', i ? 0.14 : 0.26, { glow: [0, -30], sound: 'armure' });
      this.enter('strike', 'leap');
      this.sound('double');
      effects.puffs.emitParticleAt(this.x, this.y - 2, 10);
      body.setGravityY(0);
      const from = this.x, height = 138;
      for (let t = 0; t < 1;) { t += this.dt / 0.38; const k = Math.min(1, t); this.x = Phaser.Math.Clamp(from + (scene.player.x - from) * k, field.left + 24, field.right - 24); this.y = field.floor - height * Math.sin(k * Math.PI / 2); body.setVelocity(0, 0); yield; }
      this.warn(0, -10);
      this.foretell(0.3, [0, -30]);
      yield* this.during(0.2, () => body.setVelocity(0, 0));
      for (let k = 0; !body.blocked.down && this.y < field.floor - 1; k++) { body.setVelocity(0, 640); if (k % 2) effects.ghost(this, 0xffd890, 0.3); this.combat.foeStrike(this, { box: [14, 14, 60, -20], damage: this.stats.plunge }); yield; }
      body.setGravityY(1000).setVelocity(0, 0);
      this.unsay();
      this.enter('open', 'stab');
      effects.shake(4.4, 0.28);
      this.sound('fracas');
      for (const dir of [-1, 1]) this.combat.unleash(new Tremor(scene, this.x + dir * 14, this.y, dir, { reach: 260 + this.wear * 60, speed: 235, tint: 0xffe0a8 }));
      yield i || this.phase === 1 ? 0.5 : 0.24;
    }
  }

  /** Il arrête l'heure. Quand elle repart, il est à trois endroits, l'un après l'autre. */
  *hours() {
    const { scene, field, stats } = this, { player, effects } = scene;
    yield* this.ready('cast', 0.45, { glow: [0, -60], sound: 'suspens' });
    effects.slow(0.55, 0.12);
    effects.ring(this.x, this.y - 40, 'glow-cold', 6);
    this.buried = true;
    this.setAlpha(0.15);
    const blows = [stats.sweep, stats.chop, stats.thrust, stats.sweep], sides = Math.random() < 0.5 ? [-1, 1, -1, 1] : [1, -1, 1, -1];
    for (let i = 0; i < 2 + this.wear; i++) {
      const side = sides[i], blow = blows[i], x = Phaser.Math.Clamp(player.x + side * (blow === stats.thrust ? 104 : 62), field.left + 20, field.right - 20);
      this.combat.unleash(new Remembrance(scene, this, blow, { x, y: field.floor, facing: -side, delay: 0.72 + i * 0.44, power: 0.85, tint: 0xffe2a8 }));
      this.sound('tic');
      yield 0.12;
    }
    yield 0.72 + (1 + this.wear) * 0.42;
    this.x = Phaser.Math.Clamp(player.x - player.facing * 120, field.left + 30, field.right - 30);
    this.buried = false;
    this.setAlpha(1);
    this.face(this.gap.dir);
    this.sound('reprise');
    this.enter('open', 'idle');
    yield 0.7;
  }

  /** Il se soigne comme toi : à genoux, la tête baissée. Une seule fois, si on le laisse faire. */
  *mend() {
    const { scene, stats } = this, { effects } = scene;
    this.mended = true;
    this.enter('open', 'kneel');
    this.sound('charge');
    const hope = this.hp;
    for (let t = 0; t < 1.7; t += this.dt) {
      if (hope - this.hp > stats.mend.breaks) { this.sound('fracas'); effects.ring(this.x, this.y - 30, 'glow-menace', 4); this.stunFor = 2.2; this.enter('stunned', 'kneel'); yield; return; }
      if (Math.random() < 0.4) effects.release(this.x + (Math.random() - 0.5) * 40, this.y - Math.random() * 40, [0xffc9b0, 0xffc45a, 0xec7150], 1);
      yield;
    }
    this.hp = Math.min(this.maxHp * 0.3, this.hp + this.maxHp * stats.mend.gain);
    this.tell();
    effects.mend(this, true);
    this.sound('relique');
    yield 0.2;
  }

  *shift(wear) {
    this.enter('shift', 'kneel');
    yield 0.2;
    this.sound('hier');
    this.enter('shift', 'roar');
    this.scene.effects.ring(this.x, this.y - 40, 'glow-warm', 6);
    this.scene.effects.shake(3, 0.6);
    yield 0.8;
    if (wear === 1) yield* this.hours();
  }
}
