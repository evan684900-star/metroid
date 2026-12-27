import { HUE } from '../data/hues.js';
import { audio } from '../core/audio.js';

const BURN = { lasts: 3.2, every: 0.4 };        // une brûlure mord huit fois, et se rallume à chaque coup
export const CRACKS = 5;                        // au-delà, il n'y a plus de place
const FADE = 7;                                 // secondes avant qu'une fêlure se referme
const FIRE = [0xfff4c8, 0xffc45a, 0xef7d31];

/**
 * Les maux qu'une arme laisse derrière elle : la brûlure de l'Encensoir, les fêlures de la
 * Rivelaine. Rien ne s'affiche en chiffres : on voit les flammes, et on compte les fentes.
 */
export class Ailments {
  constructor(scene, combat) {
    Object.assign(this, { scene, combat });
    this.burning = new Map();
    this.cracked = new Map();
  }

  // --- Brûler ---------------------------------------------------------------------------

  /** `power` : ce que chaque morsure enlève. */
  burn(foe, power) {
    if (foe.dead || foe.sealed) return;
    const old = this.burning.get(foe);
    if (old) { old.left = BURN.lasts; old.power = Math.max(old.power, power); return; }
    this.burning.set(foe, { left: BURN.lasts, next: BURN.every, power, light: this.scene.lighting.add({ x: foe.x, y: foe.y, radius: 70, power: 0.8, hue: HUE.or, mist: 0.8 }) });
    audio.play('embrase', { near: 0.7 });
  }

  #flame(foe, b, dt) {
    const { effects } = this.scene, { body } = foe, { x, y } = foe.heart;
    Object.assign(b.light, { x, y, power: 0.7 + Math.random() * 0.3 });
    if (Math.random() < dt * 34) effects.release(foe.x + (Math.random() - 0.5) * body.width, body.bottom - Math.random() * body.height * 0.8, FIRE, 1);
    b.left -= dt;
    if ((b.next -= dt) > 0) return b.left > 0;
    b.next += BURN.every;
    if (!foe.buried && !foe.sealed) this.combat.scald(foe, b.power);
    return b.left > 0;
  }

  // --- Fêler ----------------------------------------------------------------------------

  crack(foe) {
    if (foe.dead || foe.sealed) return;
    const c = this.cracked.get(foe) ?? { marks: [], left: 0 }, { body } = foe;
    this.cracked.set(foe, c);
    c.left = FADE;
    if (c.marks.length >= CRACKS) return;
    const n = c.marks.length, sprite = this.scene.add.image(0, 0, `felure-${n % 3}`).setDepth(foe.depth + 1).setAngle([0, 90, 35, -40, 160][n]);
    c.marks.push({ sprite, dx: (((n * 37) % 100) / 100 - 0.5) * body.width * 0.7, dy: (((n * 61 + 20) % 100) / 100 - 0.5) * body.height * 0.6 });
    audio.play('fele', { near: 0.7, rate: 1 + n * 0.09 });
  }

  /** Combien de fêlures il porte. */
  cracks(foe) { return this.cracked.get(foe)?.marks.length ?? 0; }

  /** Tout éclate. Renvoie le nombre de fêlures qui ont cédé. */
  shatter(foe) {
    const c = this.cracked.get(foe);
    if (!c?.marks.length) return 0;
    const { effects } = this.scene, n = c.marks.length;
    for (const { sprite } of c.marks) { effects.burst(sprite.x, sprite.y, [0xffffff, 0xffd9a0, ...foe.stats.ichor], 6); effects.gash(sprite.x, sprite.y, 1, { scale: 0.7 }); }
    const { x, y } = foe.heart;
    effects.spell('eclat', x, y, 'or', { scale: 0.7 + n * 0.16 });
    effects.shake(2 + n * 0.6, 0.2);
    effects.hold(0.04 + n * 0.014);
    audio.play('brise', { rate: 1.1 - n * 0.05 });
    this.#mend(foe, c);
    return n;
  }

  #mend(foe, c) { for (const { sprite } of c.marks) sprite.destroy(); this.cracked.delete(foe); }

  // --- Chaque image ---------------------------------------------------------------------

  update(dt) {
    for (const [foe, b] of this.burning) {
      if (!foe.active || foe.dead || !this.#flame(foe, b, dt)) { this.scene.lighting.remove(b.light); this.burning.delete(foe); }
    }
    for (const [foe, c] of this.cracked) {
      if (!foe.active || foe.dead || (c.left -= dt) <= 0) { this.#mend(foe, c); continue; }
      const { x, y } = foe.heart;
      for (const { sprite, dx, dy } of c.marks) sprite.setPosition(x + dx, y + dy).setVisible(!foe.buried).setAlpha(Math.min(1, c.left));
    }
  }
}
