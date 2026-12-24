import { DEPTH } from '../config/constants.js';
import { RUINES } from '../art/palette.js';
import { platform } from '../art/props.js';
import { Backdrop } from '../world/Backdrop.js';
import { Lighting } from '../world/Lighting.js';
import { settings } from '../core/settings.js';

/** Décor vivant de l'écran-titre : Eon veille au-dessus de la cité noyée. */
export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    if (!this.textures.exists('title-ledge')) this.textures.addCanvas('title-ledge', platform(RUINES, 9));
    this.#compose();
    const onResize = () => this.scene.restart();
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => this.scale.off('resize', onResize));
  }

  #compose() {
    const { width: w, height: h } = this.scale;
    const portrait = w < h;
    const x = Math.round(w * (portrait ? 0.5 : 0.71));
    const y = Math.round(h * (portrait ? 0.56 : 0.71));
    this.backdrop = new Backdrop(this, RUINES, h);
    this.lighting = new Lighting(this, { alpha: 0.5 });
    this.lighting.setEnabled(settings.get('effects') === 'full');

    // Corniche : une dalle sur une colonne qui plonge dans la brume.
    this.add.image(x + 6, y + 10, this.#pillar(h - y + 20)).setOrigin(0.5, 0).setDepth(DEPTH.props);
    this.add.image(x, y, 'title-ledge').setOrigin(0.5, 0).setDepth(DEPTH.terrain);
    this.add.image(x + 44, y + 1, 'tuft-1').setOrigin(0.5, 1).setDepth(DEPTH.propsFront);
    this.add.image(x - 58, y + 1, 'tuft-2').setOrigin(0.5, 1).setDepth(DEPTH.propsFront);
    this.add.image(x - 34, y + 8, 'vines-1').setOrigin(0.5, 0).setDepth(DEPTH.propsFront);
    this.add.image(x + 52, y + 8, 'vines-3').setOrigin(0.5, 0).setDepth(DEPTH.propsFront);

    this.add.image(x + 30, y + 1, 'lantern').setOrigin(0.5, 1).setDepth(DEPTH.props);
    this.add.sprite(x + 30, y - 21, 'flame').setOrigin(0.5, 1).setDepth(DEPTH.props + 1).play('flame-burn');
    this.add.image(x + 30, y - 30, 'glow-cyan').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.7);
    this.add.sprite(x - 14, y + 2, 'eon').setOrigin(0.5, 1).setDepth(DEPTH.player).setFlipX(!portrait).play('eon-idle');
    this.lighting.add({ x: x + 30, y: y - 30, radius: 170, flicker: 0.05 });
    this.lighting.add({ x: w * 0.6, y: h * 0.3, radius: Math.max(w, h) * 0.55, power: 0.75 });

    const beam = this.add.image(x - 30, -20, 'beam').setOrigin(0.5, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.beams);
    beam.setDisplaySize(beam.width * 1.2, h * 1.05).setAlpha(0.9);
    this.tweens.add({ targets: beam, alpha: 0.5, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    this.add.image(portrait ? 10 : w * 0.12, h + 8, 'foreground-1').setOrigin(0.5, 1).setScale(2).setDepth(DEPTH.foreground);
    this.add.image(w - 10, h + 14, 'foreground-2').setOrigin(0.5, 1).setScale(2).setDepth(DEPTH.foreground);

    this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: w }, y: { min: 0, max: h }, lifespan: 7000, frequency: 110,
      speedY: { min: -9, max: -2 }, speedX: { min: -4, max: 7 },
      alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.75 }, tint: [0x8fd8d0, 0xd9fff6, 0x5fa6b0], advance: 6000,
    }).setDepth(DEPTH.glow);
    this.add.particles(x + 30, y - 30, 'dot', {
      lifespan: 1600, frequency: 260, speedY: { min: -26, max: -12 }, speedX: { min: -7, max: 7 }, alpha: { start: 1, end: 0 }, tint: 0xb6f5ee,
    }).setDepth(DEPTH.glow);
  }

  #pillar(height) {
    const key = `title-pillar-${height}`;
    if (!this.textures.exists(key)) {
      const g = this.make.graphics({ add: false });
      const tones = [0x0f1c2a, 0x192c3d, 0x274456, 0x274456, 0x192c3d, 0x0f1c2a, 0x08101a];
      tones.forEach((c, i) => g.fillStyle(c).fillRect(i * 6, 0, 6, height));
      g.fillStyle(0x08101a);
      for (let y = 22; y < height; y += 34) g.fillRect(0, y, 42, 2);
      g.generateTexture(key, 42, height);
      g.destroy();
    }
    return key;
  }

  update(time) {
    this.backdrop.update(time, time * 0.006, 0);
    this.lighting.update(time, 0, 0);
  }
}
