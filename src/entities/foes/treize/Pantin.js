import { Walker } from '../Foe.js';

/**
 * Pantin : ses fils montent plus haut que le plafond. Tant qu'il y pend, les coups
 * l'ébranlent à peine et il se relève toujours. Un coup donné d'en l'air les coupe.
 */
export class Pantin extends Walker {
  constructor(scene, x, y) {
    super(scene, 'pantin', x, y);
    this.strung = true;
  }

  notice() { this.sound('pantin', 0.8); }
  worsen() { this.sound('pantin'); }

  wound(amount, blow) {
    const { player } = this.scene;
    if (!this.strung) return super.wound(amount, blow);
    if (blow.kind === 'arme' && !player.grounded && player.y < this.y - 14) {
      this.strung = false;
      this.felled = true;               // Maître Fil compte ceux qui lui échappent
      this.scene.effects.gash(this.x, this.y - 66, blow.dir, { angle: 10, scale: 1.2 });
      this.sound('ronces');
      const died = super.wound(amount, { ...blow, stagger: 0 });
      if (!died) { this.act = null; this.stunFor = 0; this.begin(this.#collapse()); }
      return died;
    }
    return super.wound(Math.max(1, Math.round(amount * this.stats.held)), { ...blow, stagger: blow.stagger * 0.4 });
  }

  think(dt, player, gap) {
    const { stats, body } = this;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(100); return; }
    this.face(gap.dir);
    if (this.rest <= 0 && gap.x < stats.reach && gap.y < 60 && this.combat.mayAttack()) { this.begin(this.#slash()); return; }
    if (gap.x < 46) { body.setVelocityX(0); this.show('idle'); return; }
    this.tread(gap.dir, stats.walk);
    if ((this.stride = (this.stride ?? 0) - dt) < 0) { this.stride = 0.42; this.sound('pantin', 0.3); }
  }

  /** On le tire en l'air, on le lâche. */
  *#slash() {
    const { slash, rest } = this.stats, { body } = this;
    for (let i = 0; i <= (this.wear ? 2 : 1); i++) {
      this.face(this.gap.dir);
      this.enter('wind', 'wind');
      this.warn(-6, -48);
      if (!i) this.sound('pantin');
      const wait = slash.ready * (i ? 0.7 : 1);
      this.foretell(wait + this.lands(slash), [-6, -48]);
      body.setVelocity(this.facing * Phaser.Math.Clamp(this.gap.x - 34, 0, 120), -170);
      yield* this.during(wait, () => { body.velocity.y = Math.max(body.velocity.y, -170); });
      yield* this.strike(slash);
      while (!body.blocked.down) yield;
    }
    body.setVelocityX(0);
    this.rest = rest + Math.random() * 0.5;
    this.enter('patrol', 'idle');
  }

  /** Plus rien ne le tient. Tout là-haut, quelqu'un renoue. */
  *#collapse() {
    const { body, stats } = this;
    this.enter('limp', 'drop');
    this.sound('eboulis', 0.7);
    this.poise = 1;
    yield* this.during(0.42, () => body.setVelocityX(0));
    this.enter('limp', 'limp');
    yield* this.during(stats.slack, () => body.setVelocityX(0));
    this.enter('limp', 'drop');
    this.anims.reverse();
    this.sound('pantin');
    yield 0.4;
    this.strung = true;
    this.poise = stats.poise;
    this.rest = 0.2;
    this.enter('patrol', 'idle');
  }
}
