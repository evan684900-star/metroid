import { Walker } from '../Foe.js';
import { SHOTS } from '../Projectile.js';

/**
 * Urne : tant qu'on ne la frôle pas, c'est de la vaisselle. Réveillée, elle trotte, bondit,
 * et se referme dès qu'elle a peur. Fermée, rien n'entre. Il faut attendre qu'elle rouvre pour cracher.
 */
export class Urne extends Walker {
  constructor(scene, x, y) { super(scene, 'urne', x, y); this.touch = 0; this.enter('dort', 'still'); }

  get asleep() { return this.state === 'dort'; }
  guards() { return this.state === 'close'; }
  notice() {}
  wound(amount, blow) { if (this.asleep) { this.touch = this.stats.touch; this.enter('patrol', 'idle'); } return super.wound(amount, blow); }

  think(dt, player, { x, y, dir }) {
    if (this.reeling(dt)) return;
    if (this.perform(dt)) return;
    this.touchPower = 1;
    const { stats, body } = this;
    if (this.asleep) {
      body.setVelocityX(0);
      if (x < stats.wakes && y < 44 && !player.dead) this.begin(this.#wake());
      return;
    }
    if (!body.blocked.down) return;
    this.face(dir);
    if (this.rest <= 0 && y < 70 && this.combat.mayAttack()) { this.begin(x < stats.reach ? this.#leap() : x < stats.sight ? this.#spit() : this.#shut(1)); return; }
    if (x < 34) this.tread(-dir, stats.walk * 0.8); else if (x > 60) this.tread(dir, stats.walk * (1 + this.wear * 0.25)); else { body.setVelocityX(0); this.show('idle'); }
  }

  *#wake() {
    this.face(this.gap.dir);
    this.enter('wind', 'wake');
    this.sound('urne-eveil');
    this.scene.effects.puffs.emitParticleAt(this.x, this.y - 3, 6);
    yield 0.18;
    this.body.setVelocity(-this.facing * 60, -170);
    yield 0.34;
    this.touch = this.stats.touch;
    this.rest = 0.35;
    this.enter('patrol', 'idle');
  }

  *#leap() {
    const { leap, rest } = this.stats, { body } = this;
    yield* this.ready('wind', leap.ready, { rush: leap.x, glow: [4, -16], sound: 'urne' });
    this.face(this.gap.dir);
    this.enter('strike', 'leap');
    this.touchPower = leap.damage / this.stats.touch;
    body.setVelocity(this.facing * leap.x, -leap.y);
    yield 0.12;
    for (let t = 0; t < 1.2 && !body.blocked.down; t += this.dt) yield;
    this.scene.effects.puffs.emitParticleAt(this.x, this.y - 2, 5);
    this.sound('toc', 0.7);
    this.touchPower = 1;
    yield* this.#shut();
    this.rest = rest;
  }

  *#spit() {
    const { spit, rest } = this.stats;
    yield* this.ready('spit', spit.ready, { glow: [6, -26], sound: 'urne' });
    this.enter('strike', 'idle');
    for (let i = 0; i < spit.count + (this.wear > 1 ? 1 : 0); i++) {
      const far = Phaser.Math.Clamp(this.gap.x, 60, 230) * (1 - i * 0.28);
      this.combat.shoot(this.x + this.facing * 5, this.y - 30, this.facing * far * 0.92, -spit.rise, spit.damage, SHOTS.caillou);
      yield 0.14;
    }
    yield 0.5;                                  // le couvercle encore ouvert : c'est le moment
    yield* this.#shut();
    this.rest = rest + Math.random() * 0.4;
  }

  /** Elle rentre les pattes et retient son souffle. */
  *#shut(long = 0) {
    this.enter('close', 'hide');
    this.touch = 0;
    yield* this.during(this.stats.shut + long, () => this.body.setVelocityX(0));
    this.touch = this.stats.touch;
    this.enter('patrol', 'idle');
  }
}
