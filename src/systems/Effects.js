import { DEPTH } from '../data/constants.js';
import { SLASH_FRAMES } from '../art/slash.js';
import { hash } from '../art/pixels.js';
import { number } from '../art/fx.js';

const TEXT = { normal: 0xf3ead2, crit: 0xffc45a, harm: 0xec5a50, heal: 0x9fe8a0 };

/**
 * Tout ce qui se voit d'un choc : étincelles, tracés, chiffres, secousses,
 * arrêts sur image et ralentis. Aucun de ces effets ne change une règle du jeu,
 * sauf le temps lui-même (`hold` et `slow`).
 */
export class Effects {
  constructor(scene, rig) {
    this.scene = scene;
    this.rig = rig;
    this.frozen = 0;
    this.slowed = 0;
    this.pace = 1;
    this.flying = [];          // chiffres et images fantômes en cours
    this.create();
  }

  // --- Particules -----------------------------------------------------------

  create() {
    const { scene } = this, { width: w, height: h } = scene.scale;
    const breath = { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.7 };
    this.dust = scene.add.particles(0, 0, 'dot', {
      x: { min: -40, max: w + 40 }, y: { min: 0, max: h }, lifespan: 6000, frequency: 90, advance: 5000,
      speedX: { min: -6, max: 6 }, speedY: { min: -8, max: 3 }, alpha: breath, tint: [0x8fb8c8, 0xf4e6c4, 0xffffff],
    }).setDepth(DEPTH.terrain - 1);
    const manual = (key, config, depth = DEPTH.fx) => scene.add.particles(0, 0, key, { emitting: false, ...config }).setDepth(depth);
    this.puffs = manual('dot2', { lifespan: { min: 220, max: 480 }, speedX: { min: -34, max: 34 }, speedY: { min: -24, max: -3 }, alpha: { start: 0.55, end: 0 }, tint: [0x8c93a8, 0x57617e] });
    this.drops = manual('dot2', { lifespan: { min: 350, max: 800 }, speedX: { min: -60, max: 60 }, speedY: { min: -170, max: -50 }, gravityY: 460, alpha: { start: 0.95, end: 0.1 }, tint: [0xbfe6da, 0x5fa3b0] }, DEPTH.propsFront);
    this.sparks = manual('dot2', { lifespan: { min: 700, max: 1900 }, speed: { min: 15, max: 95 }, gravityY: -34, alpha: { start: 1, end: 0 }, tint: [0xffc45a, 0xef7d31, 0xfff4c8], blendMode: 'ADD' }, DEPTH.glow);
    this.shards = manual('dot2', { lifespan: { min: 260, max: 620 }, speed: { min: 60, max: 230 }, gravityY: 420, alpha: { start: 1, end: 0.2 }, tint: [0xffffff] }, DEPTH.propsFront);
    this.wisps = manual('dot2', { lifespan: { min: 500, max: 1200 }, speed: { min: 8, max: 46 }, gravityY: -26, alpha: { start: 0.9, end: 0 }, tint: [0xb07cf0, 0x5a2a9a, 0x7fe3d8], blendMode: 'ADD' }, DEPTH.glow);
  }

  destroy() { for (const e of [this.dust, this.puffs, this.drops, this.sparks, this.shards, this.wisps]) e.destroy(); }

  /** Éclats colorés projetés dans une direction. */
  burst(x, y, colors, count, dir = 0) {
    const { shards } = this;
    shards.setParticleTint(colors[Math.floor(Math.random() * colors.length)]);
    shards.setEmitterAngle(dir > 0 ? { min: -65, max: 25 } : dir < 0 ? { min: 155, max: 245 } : { min: 0, max: 360 });
    for (let i = 0; i < count; i++) { if (i % 3 === 0) shards.setParticleTint(colors[i % colors.length]); shards.emitParticleAt(x, y, 1); }
  }

  // --- Images brèves ---------------------------------------------------------------

  once(key, x, y, { depth = DEPTH.propsFront, flip = false, scale = 1, angle = 0, add = false } = {}) {
    const s = this.scene.add.sprite(Math.round(x), Math.round(y), key, 0).setDepth(depth).setFlipX(flip).setScale(scale).setAngle(angle).play(key);
    if (add) s.setBlendMode(Phaser.BlendModes.ADD);
    s.once('animationcomplete', () => s.destroy());
    return s;
  }

  slash(player, move, id) {
    const [shape, x, y, size] = move.slash;
    const s = this.once(`slash-${id}-${shape}-${size}`, player.x + x * player.facing, player.y - y, { depth: DEPTH.player + 1, flip: player.facing < 0 });
    // Le tracé suit Eon pendant qu'il se dessine.
    this.flying.push({ life: SLASH_FRAMES / 24, tick: () => s.active && s.setPosition(Math.round(player.x + x * player.facing), Math.round(player.y - y)) });
  }

  impact(x, y, scale = 1) { this.once('impact', x, y, { depth: DEPTH.glow, scale, angle: Math.floor(Math.random() * 4) * 90 }); }

  /** Silhouette laissée derrière un dash. */
  ghost(sprite, color, alpha = 0.55) {
    const g = this.scene.add.image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name).setOrigin(sprite.originX, sprite.originY)
      .setFlipX(sprite.flipX).setDepth(sprite.depth - 1).setTint(color).setTintMode(Phaser.TintModes.FILL).setAlpha(alpha);
    this.flying.push({ life: 0.26, total: 0.26, tick: (t) => g.setAlpha(alpha * t), end: () => g.destroy() });
  }

  number(value, x, y, kind = 'normal') {
    const text = `${value}${kind === 'crit' ? '!' : ''}`, key = `num-${kind}-${text}`, { textures } = this.scene;
    if (!textures.exists(key)) textures.addCanvas(key, number(text, TEXT[kind]));
    const n = this.scene.add.image(Math.round(x + (hash(value, this.flying.length) - 0.5) * 14), Math.round(y), key).setDepth(DEPTH.foreground - 1).setScale(kind === 'crit' ? 2 : 1);
    let vy = kind === 'crit' ? -74 : -58, fy = n.y;
    this.flying.push({ life: 0.7, total: 0.7, tick: (t, dt) => { fy += vy * dt; vy += 130 * dt; n.y = Math.round(fy); n.setAlpha(Math.min(1, t * 3)); }, end: () => n.destroy() });
  }

  /** Anneau de lumière qui s'ouvre : coup chargé prêt, esquive parfaite. */
  ring(x, y, key = 'glow-cold', scale = 1.6) {
    const g = this.scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.2);
    this.flying.push({ life: 0.32, total: 0.32, tick: (t) => g.setScale(0.2 + (1 - t) * scale).setAlpha(t), end: () => g.destroy() });
    return g;
  }

  // --- Temps et caméra -----------------------------------------------------------

  /** Arrêt sur image : le poids d'un coup. */
  hold(seconds) { this.frozen = Math.max(this.frozen, seconds); }
  slow(seconds, pace = 0.35) { this.slowed = seconds; this.pace = pace; this.#clock(); }
  shake(force, seconds) { if (force >= this.rig.shakeForce || this.rig.shakeTime <= 0) this.rig.shake(force, seconds); }

  #clock() {
    this.scene.physics.world.timeScale = 1 / this.pace;
    this.scene.anims.globalTimeScale = this.pace;
  }

  /** Renvoie la durée à simuler, ou 0 si l'image est figée. */
  time(dt) {
    const { physics, anims } = this.scene;
    if (this.frozen > 0) {
      this.frozen -= dt;
      if (!this.paused) { this.paused = true; physics.world.pause(); anims.globalTimeScale = 0.0001; }
      if (this.frozen > 0) return 0;
    }
    if (this.paused) { this.paused = false; physics.world.resume(); this.#clock(); }
    if (this.slowed > 0 && (this.slowed -= dt) <= 0) { this.pace = 1; this.#clock(); }
    return dt * this.pace;
  }

  update(dt) {
    this.flying = this.flying.filter((f) => {
      f.life -= dt;
      if (f.life <= 0) { f.end?.(); return false; }
      f.tick?.(f.life / (f.total ?? 1), dt);
      return true;
    });
  }

  /** Remet l'horloge du jeu à l'heure en quittant la salle. */
  reset() { this.frozen = 0; this.slowed = 0; this.pace = 1; this.paused = false; this.scene.anims.globalTimeScale = 1; }
}
