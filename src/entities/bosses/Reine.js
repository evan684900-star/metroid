import { Boss } from './Boss.js';
import { Spike } from '../foes/threats.js';
import { SHOTS } from '../foes/Projectile.js';
import { Phalene } from '../foes/Phalene.js';

/** La Reine des Murmures : elle ne marche pas, elle repousse ailleurs. */
export class Reine extends Boss {
  get calm() { return this.phase === 3 ? 'torn' : 'idle'; }

  choose(player, { x }) {
    const p = this.phase, moths = this.combat.foes.filter((f) => f.kind === 'phalene' && !f.dead).length;
    return this.pick({ sweep: x < 110 ? 4 : 0, roots: 3, whispers: 3, call: moths < 2 ? 1.6 : 0, wander: x > 200 || x < 50 ? 3 : 1, grove: p > 1 ? 2 : 0, clearing: p > 1 ? 1.8 : 0, swarm: p > 1 ? 2 : 0 });
  }

  *sweep() {
    const { sweep } = this.stats;
    for (let i = 0; i < this.phase; i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', sweep.ready * (i ? 0.55 : 1), { blow: sweep, glow: [-28, -84], sound: i ? null : 'reine' });
      yield* this.strike(sweep);
      if (this.gap.x > 150) break;
    }
    yield 0.3;
  }

  /** Une ligne de racines court vers Eon. */
  *roots() {
    const { scene, field, stats: { roots } } = this;
    yield* this.ready('root', 0.34, { glow: [26, -20], sound: 'racine' });
    const dir = this.facing;
    for (let i = 0; i < 12; i++) {
      const x = this.x + dir * (50 + i * 30);
      if (x < field.left + 12 || x > field.right - 12) break;
      this.combat.unleash(new Spike(scene, x, field.floor, { ...roots, delay: 0.42 }));
      yield 0.075;
    }
    // Ensuite, elle vise.
    for (let i = 0; i < this.wear * 2; i++) { yield 0.34; this.combat.unleash(new Spike(scene, scene.player.x, field.floor, { ...roots, delay: 0.5 })); }
    yield 0.4;
  }

  /** Le sol entier, un pas sur deux : il faut lire où se tenir. */
  *grove() {
    const { scene, field, stats: { roots } } = this, step = 34, waves = this.phase;
    yield* this.ready('call', 0.5, { glow: [0, -110], sound: 'reine' });
    const from = Math.random() < 0.5 ? 0 : 1;
    for (let k = 0; k < waves; k++) {
      for (let x = field.left + 20 + ((from + k) % 2) * step, i = 0; x < field.right - 10; x += step * 2, i++) this.combat.unleash(new Spike(scene, x, field.floor, { ...roots, delay: 0.72 }));
      yield 0.95;
    }
  }

  /** Tout le sol se hérisse, sauf une clairière. Elle la montre d'abord : elle est bien élevée. */
  *clearing() {
    const { scene, field, stats: { roots } } = this, { effects, player } = scene, times = this.phase;
    yield* this.ready('call', 0.5, { glow: [0, -110], sound: 'reine' });
    for (let k = 0; k < times; k++) {
      const far = Math.min(170, 90 + k * 30), side = player.x < field.left + 190 ? 1 : player.x > field.right - 190 ? -1 : Math.random() < 0.5 ? 1 : -1;
      const safe = Phaser.Math.Clamp(player.x + side * far, field.left + 40, field.right - 40);
      effects.ring(safe, field.floor - 14, 'glow-warm', 3);
      for (let i = 0; i < 12; i++) effects.release(safe + (Math.random() - 0.5) * 40, field.floor - Math.random() * 30, [0xf0ffd8, 0xb8f09a], 1);
      const delay = 1.05 - this.wear * 0.09;
      for (let x = field.left + 14; x < field.right - 8; x += 24) if (Math.abs(x - safe) > 36) this.combat.unleash(new Spike(scene, x, field.floor, { ...roots, delay }));
      yield delay + 0.55;
    }
  }

  /** Des mots qui cherchent quelqu'un. La lame les renvoie. */
  *whispers() {
    const { scene, stats: { whisper } } = this, count = 2 + this.phase;
    yield* this.ready('whisper', 0.55, { glow: [6, -92], sound: 'whisper' });
    this.enter('strike', 'whisper');
    for (let i = 0; i < count; i++) {
      this.face(this.gap.dir);
      const a = Math.atan2(scene.player.y - 20 - (this.y - 92), scene.player.x - this.x) + (i % 2 ? 0.5 : -0.5);
      this.combat.shoot(this.x + this.facing * 14, this.y - 92, Math.cos(a) * whisper.speed, Math.sin(a) * whisper.speed, whisper.damage, SHOTS.souffle);
      yield 0.3;
    }
    yield 0.4;
  }

  *call() {
    const { scene, field } = this;
    yield* this.ready('call', 0.6, { glow: [0, -110], sound: 'reine' });
    for (const side of this.phase > 1 ? [-1, 0, 1] : [-1, 1]) {
      const moth = new Phalene(scene, Phaser.Math.Clamp(this.x + side * 120, field.left + 40, field.right - 40) / 16, (field.floor - 110) / 16);
      moth.stats = { ...moth.stats, purse: 0 };
      moth.noticed = true;
      this.combat.foes.push(moth);
      scene.effects.ring(moth.x, moth.y, 'glow-cold', 1.2);
    }
    yield 0.4;
  }

  /** Toutes les phalènes de la forêt d'un coup : des murs d'ailes traversent la clairière, chacun avec un trou. */
  *swarm() {
    const { scene, field, stats: { whisper } } = this, walls = 2 + this.phase, rows = 9, tall = 19;
    yield* this.ready('call', 0.6, { glow: [0, -110], sound: 'reine' });
    this.sound('wings');
    let hole = 1;
    for (let k = 0; k < walls; k++) {
      const dir = k % 2 ? -1 : 1, x = dir > 0 ? field.left + 6 : field.right - 6;
      hole = Phaser.Math.Clamp(hole + (Math.random() < 0.5 ? -1 : 1), 0, 2);          // jamais plus haut qu'un saut
      for (let i = 0; i < rows; i++) {
        if (i === hole || i === hole + 1) continue;
        const moth = this.combat.shoot(x - dir * Math.abs(i - 4) * 5, field.floor - 10 - i * tall, dir * (150 + this.wear * 18), 0, whisper.damage, SHOTS.nuee);
        moth.from = this;
      }
      scene.effects.release(x, field.floor - 80, [0xd5ffb0, 0xffffff], 16, 90);
      this.sound('phalene');
      yield 1.35 - this.wear * 0.12;
    }
    yield 1;
  }

  /** Elle s'enfonce, et ressort là où Eon se tient. */
  *wander() {
    const { scene, field } = this, { effects } = scene;
    this.enter('sink', 'sink');
    this.sound('racine');
    yield 0.35;
    this.touch = 0;
    yield 0.2;
    this.buried = true;
    this.setVisible(false);
    let x = this.x;
    for (let t = 0; t < 0.85; t += this.dt) {
      x += (scene.player.x - x) * Math.min(1, this.dt * 5);
      effects.puffs.emitParticleAt(x + (Math.random() - 0.5) * 34, field.floor - 2, 1);
      yield;
    }
    this.x = Phaser.Math.Clamp(x, field.left + 46, field.right - 46);
    this.warnAt = scene.effects.ring(this.x, field.floor - 6, 'glow-menace', 5);
    this.foretell(0.34, [0, -20]);
    yield 0.34;
    this.face(this.gap.dir);
    this.setVisible(true);
    this.buried = false;
    this.enter('strike', 'emerge');
    effects.shake(3, 0.25);
    effects.burst(this.x, field.floor - 10, [0x4f5f3c, 0x2c3a30, 0xb8f09a], 24);
    this.sound('racine');
    for (const dx of [-34, 34]) this.combat.unleash(new Spike(scene, this.x + dx, field.floor, { ...this.stats.roots, delay: 0.1 }));
    this.combat.foeStrike(this, { box: [26, 26, 96, 0], damage: this.stats.sweep.damage });
    this.unsay();
    this.touch = this.stats.touch;
    yield 0.6;
  }

  /** Ce qui restait de la reine tombe ; il ne reste que la forêt. */
  *shift(wear) {
    this.enter('shift', 'kneel');
    yield 0.2;
    this.sound('reine');
    this.scene.effects.shake(3.5, 0.8);
    this.scene.effects.release(this.x, this.y - 70, this.stats.ichor, 40, 60);
    this.enter('shift', 'call');
    yield 0.7;
    if (wear > 1) yield* this.clearing();
    yield* this.swarm();
  }

  died() { for (const f of this.combat.foes) if (f.kind === 'phalene' && !f.dead) f.wound(999, { dir: 1, push: 0, stagger: 0 }); super.died(); }
}
