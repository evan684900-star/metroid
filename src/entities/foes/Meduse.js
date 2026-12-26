import { Foe } from './Foe.js';
import { SHOTS } from './Projectile.js';
import { HUE } from '../../data/hues.js';

/** Méduse : elle dérive au-dessus d'Eon, puis relâche tout ce qu'elle retenait. */
export class Meduse extends Foe {
  constructor(scene, x, y) {
    super(scene, 'meduse', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.phase = Math.random() * 6;
    this.light = scene.lighting.add({ hue: HUE.sorts, x: this.x, y: this.y, radius: 74, power: 0.85, flicker: 0.05 });
  }

  /** Une aile de lumière part dans toutes les directions quand elle se déchire. */
  worsen() {
    const { count, speed, damage } = this.stats.sparks;
    for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2 + 0.3; this.combat.shoot(this.x, this.y - 34, Math.cos(a) * speed, Math.sin(a) * speed, damage, SHOTS.etincelle); }
  }

  died() { this.light.power = 0; }
  destroy(...a) { this.scene?.lighting.remove(this.light); super.destroy(...a); }

  think(dt, player, gap) {
    const { stats, home, body } = this;
    this.phase += dt;
    this.light.x = this.x; this.light.y = this.y - 34;
    if (this.reeling(dt)) { body.velocity.y *= Math.exp(-4 * dt); return; }
    if (this.perform(dt)) return;
    let gx = home.x + Math.sin(this.phase * 0.4) * 30, gy = home.y + Math.sin(this.phase * 0.9) * 14;
    if (this.noticed) {
      gx = Phaser.Math.Clamp(player.x, home.x - stats.leash, home.x + stats.leash);
      gy = Phaser.Math.Clamp(player.y - stats.above, home.y - 120, home.y + 120);
      if (gap.x < 30 && gap.dy > 24 && gap.dy < 96 && this.rest <= 0 && this.combat.mayAttack()) { this.begin(this.#shock()); return; }
    }
    // Elle avance par battements, comme si l'air était de l'eau.
    const beat = Math.max(0, Math.sin(this.phase * 2.6)), cap = stats.drift * (0.5 + beat * 1.6), ease = 1 - Math.exp(-2.4 * dt);
    let vx = Phaser.Math.Clamp((gx - this.x) * 1.4, -cap, cap), vy = Phaser.Math.Clamp((gy - this.y) * 1.4, -cap, cap) + 10 - beat * 22;
    const solid = (x, y) => this.grid.solid(Math.floor(x / 16), Math.floor(y / 16));
    if (solid(this.x + Math.sign(vx) * 22, this.y - 30)) vx = 0;
    if (solid(this.x, this.y + (vy > 0 ? 4 : -62))) vy = -Math.sign(vy) * 14;
    body.velocity.x += (vx - body.velocity.x) * ease;
    body.velocity.y += (vy - body.velocity.y) * ease;
  }

  *#shock() {
    const { shock, ready, rest } = this.stats, { body, scene } = this;
    this.enter('wind', 'wind');
    this.warn(0, -30);
    this.foretell(ready, [0, -30]);
    this.sound('meduse');
    yield* this.during(ready, () => body.setVelocity(body.velocity.x * 0.9, -16));
    this.enter('strike', 'shock');
    this.sound('decharge');
    let struck = false;
    yield* this.during(shock.time, () => {
      body.setVelocity(0, 0);
      this.light.radius = 90 + Math.random() * 40;
      if (Math.random() < 0.6) scene.effects.once('gash', this.x + (Math.random() - 0.5) * 36, this.y + Math.random() * 24, { add: true, angle: 60 + Math.random() * 60, scale: 0.4 }).setTint(0x9ff0ff);
      if (!struck) struck = this.combat.foeStrike(this, shock);
    });
    this.light.radius = 74;
    this.rest = rest + Math.random() * 0.6;
    this.enter('patrol', 'idle');
  }
}
