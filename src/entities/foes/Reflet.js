import { Foe } from './Foe.js';
import { DEPTH } from '../../data/constants.js';

const NIGHT = 0x12092c;

/**
 * Reflet : il est exactement là où était Eon il y a une seconde, et refait ce
 * qu'il faisait. On ne le sème pas ; on évite de repasser sur ses pas.
 */
export class Reflet extends Foe {
  constructor(scene, x, y) {
    super(scene, 'reflet', x, y);
    this.floats = true;
    this.body.setAllowGravity(false);
    this.body.moves = false;
    this.trail = [];
    this.time = 0;
    this.eyes = [-2, 3].map(() => scene.add.image(this.x, this.y, 'dot2').setTint(0x9ff5e6).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow));
    this.#ink();
    this.#shape(0);
  }

  #ink() { this.setTint(NIGHT).setTintMode(Phaser.TintModes.FILL); }
  #shape(a) { this.fade = a; this.setAlpha(a * 0.86); for (const e of this.eyes) e.setAlpha(a); this.buried = a < 0.6; this.touch = a < 0.9 ? 0 : this.stats.touch; }
  notice() { this.sound('reflet', 0.8); this.trail = []; this.time = 0; }
  died() { for (const e of this.eyes) e.setAlpha(0); }
  destroy(...a) { for (const e of this.eyes ?? []) e.destroy(); super.destroy(...a); }
  enter(state, anim) { super.enter(state, state === 'dead' ? anim : null); }

  think(dt, player) {
    const { stats, trail } = this;
    if (!(this.flash > 0)) this.#ink();
    const far = Math.hypot(player.x - this.home.x, player.y - this.home.y) > stats.leash;
    if (!this.noticed || far || player.dead) { this.#shape(Math.max(0, this.fade - dt * 2)); if (!this.fade) { this.trail = []; this.time = 0; this.noticed = false; } return; }
    this.time += dt;
    const f = player.figure;
    trail.push({ at: this.time, x: player.x, y: player.y, facing: player.facing, key: f.texture.key, frame: f.frame.name, ox: f.originX, oy: f.originY, move: player.arsenal.active ? player.arsenal.move : null });
    // Le coup qu'Eon donne maintenant lui reviendra dans `delay` secondes : on sait donc d'avance quand il se pare.
    const { move = null } = trail.at(-1);
    if (move && move !== this.owed) this.foretell(stats.delay + 0.04, [10, -24]);
    this.owed = move;
    while (trail.length > 1 && trail[1].at < this.time - stats.delay) trail.shift();
    const then = trail[0];
    if (this.time < stats.delay) return;
    this.setPosition(then.x, then.y).setTexture(then.key, then.frame).setOrigin(then.ox, then.oy);
    // Eon change de planche quand il prend une arme : le corps suit les pieds, pas l'image.
    this.body.setOffset(this.displayOriginX - stats.body[0] / 2, this.displayOriginY - stats.body[1]);
    this.face(then.facing);
    this.eyes.forEach((e, i) => e.setPosition(then.x + then.facing * (2 + i * 4), then.y - 25));
    this.#shape(Math.min(1, this.fade + dt * 3));
    if (Math.random() < dt * 14) this.scene.effects.wisps.emitParticleAt(this.x, this.y - 16, 1);
    // Il refait aussi les coups.
    if (then.move && then.move !== this.move) { this.scene.effects.slash(this, then.move, player.arsenal.id); this.struck = false; this.sound('espadon', 0.5); }
    this.move = then.move;
    if (this.move && !this.struck && this.fade > 0.9) this.struck = this.combat.foeStrike(this, { box: this.move.box, damage: stats.slash });
  }

  /** Blessé, il se défait un instant, puis revient à l'heure. */
  wound(amount, blow) { const died = super.wound(amount, blow); if (!died) this.#shape(0.62); return died; }
  knocked() {}
}
