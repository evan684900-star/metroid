import { DEPTH } from '../data/constants.js';
import { HUE } from '../data/hues.js';
import { view } from '../core/viewport.js';
import { settings } from '../core/settings.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';

const FRONT = DEPTH.foreground + 10;       // devant tout, le temps d'une image
const NIGHT = 0x05040f, BONE = 0xf4ead2, BLOOD = 0x5a0f22;

/**
 * Les grands moments d'un combat de gardien : il change de phase, il reçoit le
 * dernier coup. Rien ici ne change une règle du jeu. L'option « Éclairs » coupée,
 * les images claires deviennent sombres : jamais d'écran blanc.
 */
export class Drama {
  constructor(scene, effects) { Object.assign(this, { scene, effects }); }

  get bright() { return !settings.is('flashes', 'off'); }

  // --- Il change de phase -------------------------------------------------------------

  /** Tout s'arrête, tout s'assombrit : on n'entend plus la musique que de loin. */
  falter(boss) {
    const { effects } = this;
    audio.drown(true);
    audio.play('glas', { near: 0.8, rate: 0.8 });
    effects.hold(0.14);
    effects.slow(0.35, 0.35);
    effects.shake(4, 0.3);
    this.#dim(boss);
    effects.charm(boss, { scale: 2 });
  }

  /** Ce qui traînait dans l'air revient vers lui. `t` : de 0 à 1. */
  gather(boss, t) {
    const { x, y } = boss.heart, far = 250 - t * 120;
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * Math.PI * 2;
      this.effects.gust(x + Math.cos(a) * far, y + Math.sin(a) * far * 0.6, x, y, boss.stats.ichor[i]);
    }
  }

  /** Et tout repart d'un coup, plus fort. `wear` : le nombre de crans passés. */
  erupt(boss, wear, line) {
    const { effects, scene } = this, { player } = scene, { x, y } = boss.heart, last = wear === boss.stats.worn.length;
    this.shade?.lift();
    audio.surge(wear, last);
    audio.play('fracas');
    audio.play('gong', { near: 0.7 });
    effects.hold(0.05);
    effects.shake(7, 0.6);
    effects.ring(x, y, last ? 'glow-menace' : 'glow-warm', 12);
    effects.ring(x, y, 'glow-cold', 6);
    effects.burst(x, y, boss.stats.ichor, 40);
    effects.release(x, y, boss.stats.ichor, 50, 60);
    effects.charm(boss, { scale: 3.4, alpha: 0.7, tint: last ? 'sang' : boss.stats.ichor[0] });
    effects.spell('colonne', x, boss.field.floor, last ? 'sang' : boss.stats.ichor[0], { scale: 2.2, back: true });
    this.#rays(x, y, boss.stats.ichor[0]);
    for (let i = -8; i <= 8; i++) effects.puffs.emitParticleAt(x + i * 22, boss.field.floor - 3, 2);
    // L'onde repousse Eon sans le blesser.
    if (!player.dead && !player.script) player.body.velocity.x += Math.sign(player.x - x || 1) * 240;
    if (line) bus.emit('outcry', { text: line, last });
  }

  /** La nuit tombe derrière lui : il ne reste que sa silhouette et sa lueur. */
  #dim(boss) {
    const { scene, effects } = this, sheet = scene.add.rectangle(-8, -8, view.width + 16, view.height + 16, NIGHT).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.props - 1).setAlpha(0);
    const lamp = scene.lighting.add({ hue: boss.stats.ichor[0], x: boss.x, y: boss.heart.y, radius: 170, power: 0 });
    this.shade?.end();
    const shade = this.shade = { up: true, life: 6, total: 6, level: 0, lift: () => { shade.up = false; }, end: () => { sheet.destroy(); scene.lighting.remove(lamp); if (this.shade === shade) this.shade = null; } };
    shade.tick = (_, dt) => {
      shade.level = Phaser.Math.Clamp(shade.level + (shade.up ? dt * 5 : -dt * 3), 0, 1);
      sheet.setAlpha(shade.level * 0.88);
      lamp.power = shade.level;
      if (!shade.up && !shade.level) shade.life = 0;
    };
    effects.flying.push(shade);
  }

  /** Des traits de vitesse, du bord de l'écran vers lui. */
  #rays(x, y, color) {
    const { scene, effects } = this, g = scene.add.graphics().setDepth(DEPTH.glow).setBlendMode(Phaser.BlendModes.ADD), n = 26, far = view.width;
    for (let i = 0; i < n; i++) {
      const a = (i + Math.random() * 0.7) / n * Math.PI * 2, near = 50 + Math.random() * 70, w = 0.008 + Math.random() * 0.022;
      g.fillStyle(i % 3 ? color : 0xffffff, this.bright ? 0.5 : 0.22).fillTriangle(x + Math.cos(a) * near, y + Math.sin(a) * near, x + Math.cos(a - w) * far, y + Math.sin(a - w) * far, x + Math.cos(a + w) * far, y + Math.sin(a + w) * far);
    }
    effects.flying.push({ life: 0.4, total: 0.4, tick: (t) => g.setAlpha(t * t), end: () => g.destroy() });
  }

  // --- La parade --------------------------------------------------------------------------

  /** Tout se fige : la nuit derrière eux, des traits d'or, et l'étoile au bout du bras d'Eon. Plus la série monte, plus c'est fort. */
  counter(x, y, dir, chain = 1) {
    const { scene, effects, bright } = this, big = Math.min(chain, 6), at = x + dir * 12;
    const night = scene.add.rectangle(-8, -8, view.width + 16, view.height + 16, NIGHT).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.player - 4).setAlpha(0.72);
    const size = bright ? 2.3 + big * 0.12 : 1.5;
    const star = scene.add.image(at, y, 'gleam').setDepth(DEPTH.glow + 1).setBlendMode(Phaser.BlendModes.ADD);
    effects.flying.push({ life: 0.3, total: 0.3, tick: (t) => { night.setAlpha(0.72 * t); star.setAlpha(Math.min(1, t * 1.6)).setScale(size * (0.35 + 0.65 * t), size * (0.1 + 0.9 * t * t)).setAngle(dir * 14 * t); }, end: () => { night.destroy(); star.destroy(); } });
    star.setScale(size).setAngle(dir * 14);
    this.#rays(at, y, 0xffc45a);
    effects.spell('eclat', at, y, 'or', { scale: 0.9 + big * 0.06 });
    effects.ring(at, y, 'glow-warm', 2.2 + big * 0.25);
    effects.burst(at, y, [0xffffff, 0xfff0c8, 0xffc45a, 0xef7d31], 16 + big * 3, dir);
    effects.hold(0.17 + big * 0.012);
    effects.slow(0.3, 0.3);
    effects.shake(4 + big * 0.4, 0.24);
  }

  // --- Le dernier coup --------------------------------------------------------------------

  /** Deux silhouettes, une entaille, plus un bruit. Puis le temps repart, lentement. */
  lastBlow(boss, dir = 1) {
    const { scene, effects, bright } = this, { player } = scene, { x, y } = boss.heart;
    bus.emit('outcry', null);
    audio.music(null, { fade: 0.03 });
    audio.play('crit', { rate: 0.7 });
    audio.play('fracas');
    this.shade?.end();
    effects.shake(9, 0.5);
    const back = scene.add.rectangle(-8, -8, view.width + 16, view.height + 16, bright ? BONE : BLOOD).setOrigin(0).setScrollFactor(0).setDepth(FRONT);
    const shape = (o) => scene.add.image(o.x, o.y, o.texture.key, o.frame.name).setOrigin(o.originX, o.originY).setFlip(o.flipX, o.flipY).setScale(o.scaleX, o.scaleY).setRotation(o.rotation).setDepth(FRONT + 1).setTint(NIGHT).setTintMode(Phaser.TintModes.FILL);
    const shapes = [boss, player.figure].map(shape), cut = scene.add.graphics().setDepth(FRONT + 2);
    // L'entaille traverse tout l'écran, et passe par lui.
    const a = -0.32 * dir, c = Math.cos(a), s = Math.sin(a), far = view.width * 1.2;
    const sliver = (color, w) => cut.fillStyle(color).fillPoints([[-far, 0], [0, -w], [far, 0], [0, w]].map(([u, v]) => new Phaser.Math.Vector2(x + u * c - v * s, y + u * s + v * c)), true);
    sliver(0xc1283f, 15); sliver(0xffffff, 7);
    effects.hold(0.46);
    effects.slow(1.1, 0.22);
    // Le temps est arrêté : la première image d'après, les silhouettes tombent et tout éclate.
    let waiting = true;
    effects.flying.push({ life: 0.2, total: 0.2, tick: (t) => {
      back.setAlpha(t * 0.9); cut.setAlpha(t);
      if (!waiting) return;
      waiting = false;
      for (const o of shapes) o.destroy();
      scene.time.delayedCall(0, () => this.#shatter(boss, x, y));
    }, end: () => { back.destroy(); cut.destroy(); } });
    scene.lighting.flash(x, y, { hue: HUE.or, radius: 320, power: 1.8, life: 1.2 });
  }

  #shatter(boss, x, y) {
    const { effects } = this;
    effects.ring(x, y, 'glow-warm', 14);
    effects.burst(x, y, boss.stats.ichor, 60);
    effects.release(x, y, boss.stats.ichor, 60, 50);
    effects.spell('sceau', x, y, 'or', { scale: 3.4 });
    effects.charm(boss, { scale: 3.8, tint: 'os' });
    effects.shake(6, 0.7);
    this.#rays(x, y, boss.stats.ichor[0]);
  }
}
