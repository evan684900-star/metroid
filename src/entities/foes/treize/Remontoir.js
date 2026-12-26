import { Walker } from '../Foe.js';
import { Halo } from '../threats.js';

/**
 * Remontoir : un soldat de fer-blanc. Tant que son ressort est tendu, il charge et cogne ses
 * cymbales. Puis il s'arrête au milieu d'un geste, et se remonte tout seul : c'est là qu'on frappe.
 */
export class Remontoir extends Walker {
  constructor(scene, x, y) { super(scene, 'remontoir', x, y); this.spring = this.stats.spring; }

  notice() { this.sound('ressort-long', 0.7); }
  worsen() { this.sound('ressort'); }

  think(dt, player, gap) {
    const { stats, body } = this;
    if (this.reeling(dt) || this.perform(dt)) return;
    if (!this.noticed) { this.roam(80); return; }
    this.spring -= dt;
    if (this.spring <= 0) { this.begin(this.#unwind()); return; }
    this.face(gap.dir);
    if (this.rest <= 0 && gap.x < stats.reach && gap.y < 50 && this.combat.mayAttack()) { this.begin(this.#clash()); return; }
    // Le pas ralentit avec le ressort.
    const pace = 0.45 + 0.55 * (this.spring / stats.spring);
    if (gap.x < 30) { body.setVelocityX(0); this.show('idle'); return; }
    this.tread(gap.dir, stats.chase * pace);
    this.anims.timeScale = pace;
    if ((this.tick = (this.tick ?? 0) - dt) < 0) { this.tick = 0.3 / pace; this.sound('tic', 0.5); }
  }

  *#clash() {
    const { clash, rest, ring } = this.stats;
    for (let i = 0; i <= (this.wear ? 2 : 1); i++) {
      this.face(this.gap.dir);
      yield* this.ready('wind', clash.ready * (i ? 0.55 : 1), { blow: clash, glow: [16, -34], sound: i ? null : 'armure' });
      yield* this.strike(clash, { 0.2: () => {
        this.sound('cymbales');
        this.scene.effects.ring(this.x + this.facing * 16, this.y - 30, 'glow-warm', 1.6);
        if (this.wear) this.combat.unleash(new Halo(this.scene, this.x + this.facing * 16, this.y - 28, ring));
      } });
      this.spring -= 0.5;
    }
    this.rest = rest + Math.random() * 0.4;
    this.enter('patrol', 'idle');
  }

  /** À plat. Un coup suffit alors à le renverser. */
  *#unwind() {
    const { body, stats } = this;
    this.sound('ressort');
    this.enter('spent', 'spent');
    this.poise = Math.min(this.poise, 1);
    yield* this.during(stats.slack, () => body.setVelocityX(0));
    this.sound('ressort-long');
    this.enter('spent', 'idle');
    this.anims.timeScale = 3;
    yield* this.during(0.7, () => body.setVelocityX(0));
    this.spring = stats.spring * (this.wear ? 1.3 : 1);
    this.poise = stats.poise;
    this.rest = 0.2;
    this.enter('patrol', 'idle');
  }
}
