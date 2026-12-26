import { DEPTH } from '../data/constants.js';
import { ART } from '../art/manifest.js';
import { piece } from '../data/wardrobe.js';
import { SHOTS } from './foes/Projectile.js';
import { perk } from '../systems/Perks.js';
import { HUE } from '../data/hues.js';

/** Le compagnon d'Eon : il suit, il flâne, et mord si la Petite laisse est cousue. */
export class Companion {
  constructor(scene, player) {
    Object.assign(this, { scene, player, x: player.x, y: player.y - 40, vx: 0, vy: 0, clock: Math.random() * 9, ready: 1 });
    this.sprite = scene.add.sprite(this.x, this.y, 'familiers', 0).setDepth(DEPTH.player + 1).setVisible(false);
    this.halo = scene.add.image(this.x, this.y, 'glow-eon').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setVisible(false).setScale(0.6);
    this.light = scene.lighting.add({ x: this.x, y: this.y, radius: 46, power: 0 });
  }

  wear(worn) {
    const chosen = piece(worn, 'compagnon').id, id = chosen === 'aucun' ? (perk('pet') ? 'feufollet' : null) : chosen;
    this.id = id;
    for (const part of [this.sprite, this.halo]) part.setVisible(!!id);
    this.light.power = id ? 0.75 : 0;
    if (!id) return;
    this.sprite.play(`familiers-${id}`);
    this.halo.setTint(piece({ compagnon: id }, 'compagnon').light ?? 0xffffff);
    this.light.hue = piece({ compagnon: id }, 'compagnon').light ?? HUE.eon;
    this.floats = ART.pets.glows?.[id] ?? 0;
  }

  setVisible(on) { for (const part of [this.sprite, this.halo]) part.setVisible(on && !!this.id); this.light.power = on && this.id ? 0.75 : 0; }

  /** Il s'efface et revient avec Eon, quand une flamme les emporte. */
  setAlpha(a) { for (const part of [this.sprite, this.halo]) part.setAlpha(a); return this; }

  /** Eon change de salle ou réapparaît : il est déjà là. */
  recall() { this.x = this.player.x - this.player.facing * 18; this.y = this.player.y - 36; this.vx = this.vy = 0; }

  update(dt) {
    if (!this.id) return;
    const { player, sprite } = this;
    this.clock += dt;
    const t = this.clock, prey = this.#prey(dt);
    const gx = (prey ? prey.x - Math.sign(prey.x - player.x) * 34 : player.x - player.facing * 20) + Math.sin(t * 0.9) * 7;
    const gy = (prey ? prey.body.center.y - 14 : player.y - 38) + Math.sin(t * 2.1) * 4;
    const dx = gx - this.x, dy = gy - this.y;
    if (Math.hypot(dx, dy) > 330) this.recall();
    // Un ressort paresseux : il traîne un peu, puis se dépêche.
    this.vx += (dx * 16 - this.vx * 6.4) * dt; this.vy += (dy * 16 - this.vy * 6.4) * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    const look = prey ? prey.x - this.x : Math.abs(this.vx) > 26 ? this.vx : player.x - this.x;
    if (Math.abs(look) > 5) sprite.setFlipX(look < 0);
    // Il bat plus vite des ailes quand il faut rattraper.
    sprite.anims.timeScale = 1 + Math.min(1.4, Math.hypot(this.vx, this.vy) / 110);
    sprite.setPosition(this.x, this.y);
    this.halo.setPosition(this.x, this.y);
    this.light.x = this.x; this.light.y = this.y;
  }

  /** Avec la Petite laisse : il choisit le plus proche, et lui dit ce qu'il en pense. */
  #prey(dt) {
    const power = perk('pet');
    if (!power) return null;
    const { combat } = this.scene, { player } = this;
    let best = null, near = 170;
    for (const foe of combat.foes) if (!foe.dead && !foe.buried && !foe.asleep && foe.noticed) { const d = Math.hypot(foe.x - player.x, foe.y - player.y); if (d < near) { near = d; best = foe; } }
    this.ready -= dt;
    if (!best || this.ready > 0) return best;
    this.ready = 1.7;
    const dx = best.x - this.x, dy = best.body.center.y - this.y, d = Math.hypot(dx, dy) || 1;
    combat.cast(this.x, this.y, (dx / d) * 260, (dy / d) * 260, power, SHOTS.ami);
    return best;
  }
}
