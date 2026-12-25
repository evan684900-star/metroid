import { DEPTH } from '../data/constants.js';
import { settings } from '../core/settings.js';
import { piece } from '../data/wardrobe.js';

/** Façons de tomber : pesanteur, vitesse, durée de vie. */
export const FALLS = {
  feuille: { gravityY: 26, speedX: [-26, 26], speedY: [-22, 6], lifespan: 1300, rotate: true, sway: true },
  monte: { gravityY: -34, speedX: [-14, 14], speedY: [-26, -4], lifespan: 950 },
  gicle: { gravityY: 330, speedX: [-60, 60], speedY: [-110, -30], lifespan: 620, rotate: true },
  flotte: { gravityY: -5, speedX: [-20, 20], speedY: [-16, 10], lifespan: 1500 },
};

/** Le sillage d'Eon : ce qu'il sème en courant, en esquivant, en retombant. */
export class Trail {
  constructor(scene) { this.scene = scene; this.owed = 0; this.ghosts = null; }

  wear(worn) {
    this.emitter?.destroy();
    this.emitter = null;
    const { shape, colors, move, glow, ghosts } = piece(worn, 'sillage');
    this.ghosts = ghosts ?? null;
    if (!shape) return;
    const m = FALLS[move], between = ([min, max]) => ({ min, max });
    this.emitter = this.scene.add.particles(0, 0, `sillage-${shape}`, {
      emitting: false, lifespan: { min: m.lifespan * 0.6, max: m.lifespan }, gravityY: m.gravityY, speedX: between(m.speedX), speedY: between(m.speedY),
      rotate: m.rotate ? { start: 0, end: 200 } : 0, alpha: { start: 1, end: 0, ease: 'Quad.In' }, tint: colors, blendMode: glow ? 'ADD' : 'NORMAL',
    }).setDepth(glow ? DEPTH.glow : DEPTH.player - 1);
  }

  /** `count` d'un coup : esquive, atterrissage. */
  puff(x, y, count, spread = 10) {
    if (!this.emitter || settings.is('particles', 'aucune')) return;
    const n = settings.is('particles', 'moins') ? Math.ceil(count / 2) : count;
    for (let i = 0; i < n; i++) this.emitter.emitParticleAt(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, 1);
  }

  /** `speed` : allure d'Eon. Plus il va vite, plus il en sème. */
  update(dt, x, y, speed) {
    if (!this.emitter) return;
    this.owed += dt * (speed > 200 ? 46 : speed > 110 ? 11 : speed > 40 ? 3 : 0);
    if (this.owed < 1) return;
    const n = Math.floor(this.owed);
    this.owed -= n;
    this.puff(x, y - 12, n, 18);
  }

  setVisible(on) { this.emitter?.setVisible(on); }
}
