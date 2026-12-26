import { SPELLS, TINTS, hasGrand, onlyGrand, spellOf } from '../art/magie.js';
import { DEPTH } from '../data/constants.js';
import { settings } from '../core/settings.js';
import { SLASH_FRAMES } from '../art/slash.js';
import { slashOf } from '../art/outfit.js';
import { GLOW_HUE, HUE } from '../data/hues.js';

const GOLD = [0xffc45a, 0xfff4c8, 0xef7d31];
const DARK = [0x0a0614, 0x2a1236, 0x851d35];
const AMOUNT = { toutes: 1, moins: 0.4, aucune: 0 };

/**
 * Tout ce qui se voit d'un choc : entailles, éclats, lueurs, secousses, arrêts
 * sur image et ralentis. Le jeu n'affiche ni chiffre ni barre de vie ennemie :
 * c'est ici qu'un coup doit se sentir. Aucun de ces effets ne change une règle
 * du jeu, sauf le temps lui-même (`hold` et `slow`).
 */
export class Effects {
  constructor(scene, rig) {
    this.scene = scene;
    this.rig = rig;
    this.frozen = 0;
    this.slowed = 0;
    this.pace = 1;
    this.flying = [];          // images brèves en cours
    this.ink = 0xffffff;
    this.create();
  }

  // --- Particules -----------------------------------------------------------

  create() {
    const { scene } = this;
    const ink = { onEmit: () => this.ink };                 // couleur du prochain éclat, choisie juste avant
    const manual = (key, config, depth = DEPTH.fx) => {
      const emitter = scene.add.particles(0, 0, key, { emitting: false, ...config }).setDepth(depth), emit = emitter.emitParticleAt;
      // Le réglage « Particules » s'applique ici, pour tout le monde à la fois.
      emitter.emitParticleAt = (x, y, count = 1) => {
        const many = count * AMOUNT[settings.get('particles')], n = Math.floor(many) + (Math.random() < many % 1 ? 1 : 0);
        if (n) emit.call(emitter, x, y, n);
      };
      return emitter;
    };
    this.puffs = manual('dot2', { lifespan: { min: 220, max: 480 }, speedX: { min: -34, max: 34 }, speedY: { min: -24, max: -3 }, alpha: { start: 0.55, end: 0 }, tint: [0x8c93a8, 0x57617e] });
    this.drops = manual('dot2', { lifespan: { min: 350, max: 800 }, speedX: { min: -60, max: 60 }, speedY: { min: -170, max: -50 }, gravityY: 460, alpha: { start: 0.95, end: 0.1 }, tint: [0xbfe6da, 0x5fa3b0] }, DEPTH.propsFront);
    this.sparks = manual('dot2', { lifespan: { min: 700, max: 1900 }, speed: { min: 15, max: 95 }, gravityY: -34, alpha: { start: 1, end: 0 }, tint: [0xffc45a, 0xef7d31, 0xfff4c8], blendMode: 'ADD' }, DEPTH.glow);
    this.shards = manual('dot2', { lifespan: { min: 260, max: 620 }, speed: { min: 60, max: 230 }, gravityY: 420, alpha: { start: 1, end: 0.2 }, tint: ink }, DEPTH.propsFront);
    this.beads = manual('dot', { lifespan: { min: 160, max: 320 }, speedX: { min: -32, max: 32 }, speedY: { min: -62, max: -22 }, gravityY: 380, alpha: { start: 0.8, end: 0 }, tint: ink });
    this.wisps = manual('dot2', { lifespan: { min: 500, max: 1200 }, speed: { min: 8, max: 46 }, gravityY: -26, alpha: { start: 0.9, end: 0 }, tint: [0xb07cf0, 0x5a2a9a, 0x7fe3d8], blendMode: 'ADD' }, DEPTH.glow);
    this.vapor = manual('dot2', { lifespan: { min: 260, max: 520 }, speedX: { min: -14, max: 14 }, speedY: { min: -200, max: -120 }, scale: { start: 1, end: 3.4 }, alpha: { start: 0.6, end: 0 }, tint: [0xdfe6ee, 0xaab6c6] }, DEPTH.propsFront);
    this.souls = manual('dot2', { lifespan: { min: 600, max: 1700 }, speed: { min: 12, max: 90 }, gravityY: -70, alpha: { start: 1, end: 0 }, tint: ink, blendMode: 'ADD' }, DEPTH.glow);
  }

  /** La poussière prend la couleur du sol. */
  dust(colors) { if (colors) this.puffs.setParticleTint(colors); }

  /** Une goutte s'écrase. */
  splat(x, y, tint) {
    this.ink = tint;
    this.beads.emitParticleAt(x, y, 3);
  }

  /** Éclats colorés projetés dans une direction. */
  burst(x, y, colors, count, dir = 0) {
    const { shards } = this;
    this.ink = colors[Math.floor(Math.random() * colors.length)];
    shards.setEmitterAngle(dir > 0 ? { min: -65, max: 25 } : dir < 0 ? { min: 155, max: 245 } : { min: 0, max: 360 });
    for (let i = 0; i < count; i++) { if (i % 3 === 0) this.ink = colors[i % colors.length]; shards.emitParticleAt(x, y, 1); }
  }

  /** Lueurs colorées qui montent : ce qui s'échappe d'un corps. */
  release(x, y, colors, count, spread = 0) {
    for (let i = 0; i < count; i++) {
      this.ink = colors[Math.floor(Math.random() * colors.length)];
      this.souls.emitParticleAt(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, 1);
    }
  }

  // --- Coups et blessures ------------------------------------------------------------

  /** Trait lumineux en travers du corps touché. */
  gash(x, y, dir, { angle = (Math.random() - 0.5) * 70, scale = 1, tint = 0 } = {}) {
    const s = this.once('gash', x, y, { depth: DEPTH.glow, flip: dir < 0, scale, angle });
    if (tint) s.setTint(tint);
    return s;
  }

  /** Un coup porté. Un critique se lit à sa croix d'or, un coup lourd à son éclat. */
  hit(x, y, dir, colors, { crit = false, heavy = false } = {}) {
    this.scene.lighting.flash(x, y, { hue: crit ? GOLD[0] : HUE.or, radius: crit ? 150 : heavy ? 120 : 84, power: crit ? 1.3 : 0.95, life: crit ? 0.3 : 0.18 });
    const angle = (Math.random() - 0.5) * 60;
    this.gash(x, y, dir, { angle, scale: crit ? 1.35 : heavy ? 1.2 : 0.95 });
    this.impact(x, y, crit ? 1.2 : 0.75);
    this.burst(x, y, colors, crit ? 18 : heavy ? 14 : 9, dir);
    if (!crit) return;
    this.gash(x, y, dir, { angle: angle + 90, scale: 1.1, tint: GOLD[0] });
    this.ring(x, y, 'glow-warm', 0.9, 0.6);
    this.release(x, y, GOLD, 12, 8);
  }

  /** Un ennemi s'éteint : sa lumière quitte le corps d'un coup. */
  bloom(x, y, colors, big = false) {
    this.scene.lighting.flash(x, y, { hue: colors[0], radius: big ? 260 : 150, power: big ? 1.6 : 1.2, life: big ? 0.9 : 0.5 });
    this.impact(x, y, big ? 1.7 : 1.3);
    // Le reste attend la fin de l'arrêt sur image : d'abord le silence, puis la couleur.
    this.#after(() => {
      this.ring(x, y, 'glow-warm', big ? 1.5 : 0.8, big ? 0.6 : 0.5);
      this.burst(x, y, colors, big ? 34 : 14);
      this.release(x, y, colors, big ? 46 : 20, big ? 40 : 18);
    });
  }

  /** Un filet d'air file d'un point à un autre. */
  gust(x, y, tx, ty, tint = Math.random() < 0.5 ? 0xf2e4ff : 0x9adbe8) {
    const s = this.scene.add.image(x, y, 'dot2').setDepth(DEPTH.glow).setAlpha(0).setTint(tint).setScale(3, 1).setRotation(Math.atan2(ty - y, tx - x));
    this.flying.push({ life: 0.4, total: 0.4, tick: (t) => { const k = (1 - t) ** 2; s.setPosition(x + (tx - x) * k, y + (ty - y) * k).setAlpha(0.8 * Math.sin(t * Math.PI)); }, end: () => s.destroy() });
  }

  #after(then) { this.flying.push({ life: 0, total: 1, tick: () => {}, end: then }); }

  /** Eon est touché : une déchirure noire, cernée de blanc. */
  fracture(x, y, dir) {
    this.scene.lighting.flash(x, y, { hue: HUE.menace, radius: 150, power: 1.2, life: 0.4 });
    const angle = (Math.random() - 0.5) * 50;
    this.gash(x, y, dir, { angle, scale: 2 });
    this.gash(x, y, dir, { angle, scale: 1.5, tint: DARK[0] }).setTintMode(Phaser.TintModes.FILL);
    this.impact(x, y, 1.3);
    this.burst(x, y, DARK, 16, dir);
    this.burst(x, y, [0xec7150, 0xc13a3f], 6, dir);
  }

  /** De la vie revient à Eon ; `full` : un vrai soin, pas quelques gouttes volées. */
  mend(player, full = true) {
    this.ring(player.x, player.y - 18, 'glow-warm', full ? 0.9 : 0.5, full ? 0.8 : 0.4);
    for (let i = 0; i < (full ? 12 : 5); i++) this.release(player.x + (Math.random() - 0.5) * 20, player.y - Math.random() * 30, [0xffc9b0, 0xffc45a, 0xec7150], 1);
    if (full) player.glint(0xffe2c0, 0.1);
  }

  // --- Images brèves ---------------------------------------------------------------

  once(key, x, y, { depth = DEPTH.propsFront, flip = false, scale = 1, angle = 0, add = false } = {}) {
    const s = this.scene.add.sprite(x, y, key, 0).setDepth(depth).setFlipX(flip).setScale(scale).setAngle(angle).play(key);
    if (add) s.setBlendMode(Phaser.BlendModes.ADD);
    s.once('animationcomplete', () => s.destroy());
    return s;
  }

  /**
   * Un sort (art/magie.js), centré sur (x, y) ou posé au sol selon l'effet. `tint` : un nom de couleur,
   * ou une couleur ; `flat` l'écrase, comme vu de biais ; `back` le glisse derrière les personnages.
   */
  spell(name, x, y, tint = 'echo', { scale = 1, flat = 1, angle = 0, flip = false, back = false, alpha = 1, power = 0.8 } = {}) {
    const grand = onlyGrand(name) || (scale > 1.45 && hasGrand(name)), key = spellOf(this.scene, name, tint, grand);
    if (!key) return null;
    const s = this.once(key, Math.round(x), Math.round(y), { depth: back ? DEPTH.player - 1 : DEPTH.glow, angle, flip, add: !back });
    s.setOrigin(0.5, SPELLS[name].oy / 96).setScale(grand ? scale / 2 : scale, (grand ? scale / 2 : scale) * flat).setAlpha(alpha);
    if (grand && settings.is('flashes', 'off')) s.setAlpha(alpha * 0.45);
    if (power) this.scene.lighting.flash(x, y - (SPELLS[name].oy > 60 ? 24 : 0), { hue: (TINTS[tint] ?? [0, tint])[1], radius: 50 + scale * 60, power, life: 0.5 });
    return s;
  }

  /** Le sort d'un gardien, le sien et à ses couleurs : derrière lui quand il le prépare, devant quand il change. */
  charm(boss, { scale = 2.4, back = false, alpha = 1, tint = boss.stats.ichor[0] } = {}) {
    const { magic } = boss.stats, standing = SPELLS[magic].oy > 60, { x, y } = boss.heart;
    return this.spell(magic, x, standing ? boss.field.floor + 2 : y, tint, { scale, back, alpha });
  }

  slash(player, move, id, scale = 1) {
    const [, x, y] = move.slash;
    const s = this.once(slashOf(this.scene, id, move), player.x + x * player.facing, player.y - y, { depth: DEPTH.player + 1, flip: player.facing < 0, scale });
    // Le tracé suit Eon pendant qu'il se dessine.
    this.flying.push({ life: SLASH_FRAMES / 24, tick: () => s.active && s.setPosition(player.x + x * player.facing, player.y - y) });
  }

  /** Un souffle de vapeur, qui monte de `height` pixels. */
  steam(x, y, height) { if (this.rise !== height) { this.rise = height; this.vapor.setParticleSpeed({ min: -14, max: 14 }, { min: -height * 2.2, max: -height * 1.3 }); } this.vapor.emitParticleAt(x, y, 1); }

  impact(x, y, scale = 1) { this.once('impact', x, y, { depth: DEPTH.glow, scale, angle: Math.floor(Math.random() * 4) * 90 }); }

  /** Silhouette laissée derrière un dash. */
  ghost(sprite, color, alpha = 0.55) {
    const g = this.scene.add.image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name).setOrigin(sprite.originX, sprite.originY)
      .setFlipX(sprite.flipX).setDepth(sprite.depth - 1).setTint(color).setTintMode(Phaser.TintModes.FILL).setAlpha(alpha);
    this.flying.push({ life: 0.26, total: 0.26, tick: (t) => g.setAlpha(alpha * t), end: () => g.destroy() });
  }

  /** Anneau de lumière qui s'ouvre : coup chargé prêt, esquive parfaite. */
  ring(x, y, key = 'glow-cold', scale = 1.6, power = 1) {
    this.scene.lighting.flash(x, y, { hue: GLOW_HUE[key], radius: 60 + scale * 70, power, life: 0.45 });
    const g = this.scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.2).setAlpha(power);
    this.flying.push({ life: 0.32, total: 0.32, tick: (t) => g.setScale(0.2 + (1 - t) * scale).setAlpha(t * power), end: () => g.destroy() });
    return g;
  }

  /** L'étoile d'or : ce coup-là se pare. Quatre branches qui jaillissent, tournent, et s'éteignent. */
  gleam(x, y) {
    this.scene.lighting.flash(x, y, { hue: HUE.or, radius: 90, power: 1.3, life: 0.3 });
    const s = this.scene.add.image(x, y, 'gleam').setDepth(DEPTH.glow + 2).setBlendMode(Phaser.BlendModes.ADD).setScale(0.3);
    const core = this.scene.add.image(x, y, 'gleam').setDepth(DEPTH.glow + 2).setScale(0.3);
    this.flying.push({ life: 0.36, total: 0.36, tick: (t) => {
      const k = Math.sin(Math.min(1, (1 - t) * 2.6) * Math.PI / 2) * Math.min(1, t * 2.4);
      s.setScale(0.3 + k * 1.15).setAngle((1 - t) * 60); core.setScale(0.2 + k * 0.7).setAngle((1 - t) * 60);
    }, end: () => { s.destroy(); core.destroy(); } });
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
