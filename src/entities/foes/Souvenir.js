import { DEPTH } from '../../data/constants.js';
import { SHOTS } from './Projectile.js';
import { Walker } from './Foe.js';

const LASH = 0.62;            // le temps de voir venir

/**
 * Un souvenir de l'escrime d'Eon : un partenaire de lumière. Il encaisse tout, ne blesse
 * jamais, et montre un coup quand on le lui demande. Voir systems/Lessons.js.
 */
export class Souvenir extends Walker {
  constructor(scene, x, y) {
    super(scene, 'souvenir', x, y);
    this.setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.player - 1).setAlpha(0);
    this.light = scene.lighting.add({ hue: 0xffd890, x: this.x, y: this.y - 20, radius: 74, power: 0 });
    this.lesson = null;           // ce qu'il montre : 'renvoi', 'esquive', 'parade', ou rien
    this.leaving = false;
  }

  /** Il note le coup, chancelle pour de rire, et ne perd jamais rien. */
  wound(amount, { dir, kind }) {
    if (kind === 'parade') dir *= 2.5;
    this.flash = 0.09;
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.act = null;
    this.enter('hurt', 'hurt');
    this.rest = 0.7;
    this.body.setVelocityX(dir * 22);          // il reste à portée : on apprend, on ne court pas après
    this.scene.effects.release(this.x, this.y - 20, this.stats.ichor, 8, 14);
    this.onHit?.(kind);
    return false;
  }
  jarred() {}

  leave() { this.leaving = true; this.act = null; this.touch = 0; this.enter('leave', 'gaze'); }

  think(dt, player, gap) {
    const { body } = this;
    this.light.x = this.x; this.light.y = this.y - 20;
    if (this.leaving) {
      body.setVelocityX(0);
      if (this.clock < 1.1) return;
      this.setAlpha(Math.max(0, this.alpha - dt * 0.9));
      this.light.power = this.alpha * 0.6;
      if (Math.random() < 0.6) this.scene.effects.release(this.x, this.y - 18, this.stats.ichor, 1, 22);
      if (!this.alpha) this.gone = true;
      return;
    }
    this.setAlpha(Math.min(0.92, this.alpha + dt));
    this.light.power = this.alpha * 0.6;
    if (this.state === 'hurt') { body.setVelocityX(body.velocity.x * Math.exp(-7 * dt)); if (this.clock > 0.34) this.enter('patrol', 'idle'); return; }
    if (this.perform(dt)) return;
    // Il revient à sa place, et ne quitte pas Eon des yeux.
    const back = this.home.x - this.x;
    if (Math.abs(back) > 60) { this.face(Math.sign(back)); body.setVelocityX(Math.sign(back) * 60); this.show('walk'); return; }
    body.setVelocityX(0);
    this.face(gap.dir);
    this.show('idle');
    if (this.rest > 0 || !this.lesson || gap.x > 260 || this.scene.busy) return;
    this.begin(this.lesson === 'renvoi' ? this.#toss(player) : this.#lash(player));
  }

  /** Une balle de lumière, lente et bien droite. */
  *#toss(player) {
    if (this.gap.x < 84) { this.rest = 0.3; this.enter('patrol', 'idle'); return; }          // trop près : on ne la verrait pas venir
    yield* this.ready('focus', 0.5, { glow: [0, -20], sound: 'charge' });
    this.enter('strike', 'cast');
    const dx = player.x - this.x, dy = player.y - 18 - (this.y - 20), far = Math.hypot(dx, dy) || 1;
    this.combat.shoot(this.x + this.facing * 14, this.y - 20, dx / far * 125, dy / far * 125, 1, SHOTS.lecon).from = this;
    this.rest = 2.4;
    yield 0.4;
    this.enter('patrol', 'idle');
  }

  /** Un grand geste, très annoncé. Il ne fait que pousser. */
  *#lash(player) {
    if (this.gap.x > 74) {
      for (let t = 0; t < 1.6 && this.gap.x > 60; t += this.dt) { this.face(this.gap.dir); this.body.setVelocityX(this.gap.dir * 84); this.show('walk'); yield; }
      this.body.setVelocityX(0);
    }
    this.face(this.gap.dir);
    yield* this.ready('focus', LASH, { glow: [16, -20], sound: 'charge', blow: { box: true, hit: [0, 1], anim: 'claw' } });
    this.unsay();
    this.enter('strike', 'claw');
    this.sound('swing-epee');
    this.body.setVelocityX(this.facing * 190);
    this.scene.effects.gash(this.x + this.facing * 26, this.y - 20, this.facing, { angle: 10, scale: 1.5, tint: 0xffe2b0 });
    let missed = false;
    const { parry } = this.combat;
    for (let t = 0; t < 0.24; t += this.dt) {
      const reach = Math.abs(player.x - this.x) < 46 && Math.abs(player.y - this.y) < 40;
      if (reach && parry.meets(this)) { this.onParried?.(); this.rest = 1.2; return; }
      if (reach && player.guard && player.safe > 0) missed = true;
      else if (reach && !missed && player.safe <= 0) { player.body.setVelocity(this.facing * 170, -90); this.scene.effects.impact(player.x, player.y - 18, 0.6); break; }
      yield;
    }
    this.body.setVelocityX(0);
    if (missed) this.onDodged?.();
    this.rest = 1.5;
    yield 0.3;
    this.enter('patrol', 'idle');
  }

  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }
}
