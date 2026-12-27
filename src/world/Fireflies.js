import { TILE, DEPTH } from '../data/constants.js';
import { HUE } from '../data/hues.js';
import { audio } from '../core/audio.js';

const REST = 1.5;             // secondes avant qu'elle revienne à sa place

/** Une luciole : grosse comme le poing, assez solide pour qu'on rebondisse dessus. */
class Firefly {
  constructor(scene, x, y, seed) {
    Object.assign(this, { scene, home: { x, y }, seed, away: 0, dx: 0, dy: 0 });
    this.sprite = scene.add.sprite(x, y, 'luciole').setDepth(DEPTH.propsFront + 1);
    this.halo = scene.add.image(x, y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.6);
    this.light = scene.lighting.add({ x, y, radius: 62, power: 0.8, hue: HUE.or, flicker: 0.05, seed });
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get awake() { return this.away <= 0; }

  /** Eon vient d'y prendre appui : elle file de l'autre côté, et reviendra. */
  spring(dx, dy) { this.away = REST; this.dx = dx * 260; this.dy = dy * 260; audio.play('tic', { near: 0.5, rate: 2 }); }

  update(dt, time) {
    const { sprite, home, seed } = this, t = time * 0.001 + seed * 1.7;
    let x = home.x + Math.sin(t * 1.3) * 3 + Math.sin(t * 3.1) * 1.4, y = home.y + Math.sin(t * 1.9) * 3.4;
    if (this.away > 0) {
      this.away -= dt;
      const k = 1 - this.away / REST;                                  // elle part d'un trait, puis revient en flânant
      const out = k < 0.3 ? Math.sin(k / 0.3 * Math.PI / 2) : 1 - ((k - 0.3) / 0.7) ** 2 * (3 - 2 * (k - 0.3) / 0.7);
      x += this.dx * 0.3 * out; y += this.dy * 0.3 * out;
    }
    sprite.setPosition(x, y).setFrame(Math.floor(time / 45 + seed) % 4).setAlpha(this.awake ? 1 : 0.6);
    if (Math.sin(t * 1.3) > 0 !== sprite.flipX) sprite.setFlipX(!sprite.flipX);
    this.halo.setPosition(x, y).setAlpha((this.awake ? 0.75 : 0.25) + 0.12 * Math.sin(t * 5));
    Object.assign(this.light, { x, y, power: this.awake ? 0.8 : 0.3 });
  }
}

/** Les lucioles d'une salle, [x, y] en tuiles. Le Ricochet s'en sert de marches. */
export class Fireflies {
  constructor(scene, list = []) { this.list = list.map(([x, y], i) => new Firefly(scene, x * TILE, y * TILE, i)); }
  update(dt, time) { for (const f of this.list) f.update(dt, time); }
}
