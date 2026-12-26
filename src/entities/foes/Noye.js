import { Walker } from './Foe.js';

/** Noyé : il dort sous la surface. Il ne veut pas te tuer, il veut que tu restes. */
export class Noye extends Walker {
  constructor(scene, x, y) {
    super(scene, 'noye', x, y);
    this.buried = true;
    this.enter('under', 'idle');
    this.setVisible(false);
  }

  worsen() { this.sound('noye', 0.8); }

  think(dt, player, gap) {
    if (this.state === 'under' && !this.act) {
      this.body.setVelocityX(0);
      if (gap.x < this.stats.rises && gap.y < 50 && this.noticed) this.begin(this.#rise());
      else if (Math.random() < dt * 1.5) this.scene.effects.drops.emitParticleAt(this.x, this.y - 1, 1);
    }
    if (this.reeling(dt) || this.perform(dt) || this.state === 'under') return;
    const { stats } = this;
    if (!this.noticed) { this.roam(60); return; }
    this.face(gap.dir);
    if (gap.x < stats.reach && gap.y < 50 && this.rest <= 0 && this.combat.mayAttack()) { this.begin(this.#grab()); return; }
    if (gap.x < 24) { this.body.setVelocityX(0); this.show('idle'); } else this.tread(gap.dir, stats.walk * (1 + this.wear * 0.35));
  }

  *#rise() {
    const { effects } = this.scene;
    this.face(this.gap.dir);
    this.sound('noye');
    yield* this.during(0.4, () => { if (Math.random() < 0.5) effects.drops.emitParticleAt(this.x + (Math.random() - 0.5) * 20, this.y - 1, 1); });
    this.setVisible(true);
    this.enter('rising', 'rise');
    effects.drops.emitParticleAt(this.x, this.y - 3, 18);
    this.sound('splash', 0.7);
    yield 0.3;
    this.buried = false;
    yield 0.3;
    this.rest = 0.25;
    this.enter('patrol', 'idle');
  }

  *#grab() {
    const { grab, rest } = this.stats, { player } = this.scene, before = player.vitals.hp;
    yield* this.ready('wind', grab.ready, { blow: grab, glow: [10, -40], sound: 'noye' });
    yield* this.strike(grab);
    // Ses mains gardent un peu de lumière.
    if (player.vitals.hp < before) { player.vitals.gain(-Math.min(grab.drain, player.vitals.echo)); this.scene.effects.release(player.x, player.y - 18, [0x7fe3d8, 0xffffff], 10, 14); }
    this.rest = rest * (1 - this.wear * 0.25) + Math.random() * 0.4;
    this.enter('patrol', 'idle');
  }
}
