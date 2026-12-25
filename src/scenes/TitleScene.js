import { DEPTH } from '../data/constants.js';
import { EON, place, columnTexture, chainTexture } from '../art/kit.js';
import { Backdrop } from '../world/Backdrop.js';
import { Lighting } from '../world/light/Lighting.js';
import { shine } from '../world/light/Halo.js';
import { Sway } from '../life/Sway.js';
import { Bird, Moths } from '../life/Critters.js';
import { Scarf } from '../life/Scarf.js';
import { settings } from '../core/settings.js';
import { view, lens } from '../core/viewport.js';
import { pace } from '../core/pace.js';
import { audio } from '../core/audio.js';
import { HUE } from '../data/hues.js';

const AFAR = { x: -9999, y: 0 };

/** Décor vivant de l'écran-titre : Eon veille au-dessus de la cité noyée. */
export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.#compose();
    audio.music('titre', { fade: 2 });
    audio.ambience({ wind: 0.8, drips: 0, fire: 0.5 });
    lens(this, () => this.scene.restart());
    shine(this);
  }

  #compose() {
    const { width: w, height: h } = view;
    const portrait = w < h;
    const x = Math.round(w * (portrait ? 0.5 : 0.74));
    const y = Math.round(h * (portrait ? 0.62 : 0.76));
    this.backdrop = new Backdrop(this, h, { near: false, drift: 0.05 });
    this.lighting = new Lighting(this, { alpha: 0.42 });
    this.lighting.setEnabled(settings.get('effects') === 'full' && !pace.dim);
    this.soft = [];

    // Une corniche en surplomb du vide, portée par une colonne.
    const pillar = Math.max(120, h - y + 40);
    this.add.image(x + 14, y + 4 + pillar, columnTexture(this, pillar, { seed: 2 })).setOrigin(0.5, 1).setDepth(DEPTH.propsBack);
    place(this, 'platform-9-1', x, y, DEPTH.terrain);
    this.lantern = { x: x + 45, y: y - 40 };
    place(this, 'lantern', x + 34, y + 1, DEPTH.props);
    this.add.sprite(this.lantern.x, this.lantern.y + 9, 'flame').setOrigin(0.5, 1).setScale(0.75).setDepth(DEPTH.props + 1).play('flame-burn');
    this.halo = this.add.image(this.lantern.x, this.lantern.y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);
    this.moths = new Moths(this, this.lantern.x, this.lantern.y - 4, 4);
    place(this, 'candles-1', x + 62, y + 1, DEPTH.props);
    this.eon = this.add.sprite(x - 18, y + 1, 'eon').setOrigin(EON.ox / EON.width, EON.oy / EON.height).setDepth(DEPTH.player).play('eon-idle');
    this.scarf = new Scarf(this, x - 18, y - 26, DEPTH.player - 1);
    this.bird = new Bird(this, x - 58, y);
    for (const [i, dx] of [[0, -46], [3, 8], [1, 52]]) this.soft.push(new Sway(this, `ivy-seuil-${i}`, x + dx, y + 7, { depth: DEPTH.terrain - 1, amp: 2 }));
    if (!portrait) {
      this.soft.push(new Sway(this, chainTexture(this, 74, 1), Math.round(w * 0.94), -8, { depth: DEPTH.props, amp: 5, speed: 0.6, strip: 6 }));
    }

    this.lighting.add({ x: this.lantern.x, y: this.lantern.y, radius: 170, flicker: 0.05 });
    this.lighting.add({ x: w * 0.62, y: h * 0.4, radius: Math.max(w, h) * 0.6, power: settings.is('light', 'vive') && this.lighting.rich ? 0.5 : 0.85, hue: HUE.lune, mist: 0.4 });
    this.lighting.casters = () => [{ x: this.eon.x, y: this.eon.y, w: 14, h: 32 }];

    place(this, 'foreground-2', portrait ? 40 : w * 0.16, h + 6, DEPTH.foreground);
    place(this, 'foreground-3', w - 50, h + 4, DEPTH.foreground);

    this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: w }, y: { min: 0, max: h }, lifespan: 7000, frequency: 100,
      speedY: { min: -9, max: -2 }, speedX: { min: -4, max: 9 },
      alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.75 }, tint: [0x8fb8c8, 0xf4e6c4, 0xffffff], advance: 6000,
    }).setDepth(DEPTH.glow);
    this.add.particles(this.lantern.x, this.lantern.y, 'dot', {
      lifespan: 1700, frequency: 200, speedY: { min: -30, max: -12 }, speedX: { min: -8, max: 8 }, alpha: { start: 1, end: 0 }, tint: [0xffc45a, 0xef7d31],
    }).setDepth(DEPTH.glow);
  }

  update(time, delta) {
    pace.watch(delta);
    const dt = Math.min(delta / 1000, 0.05);
    this.backdrop.update(time, 300, 0);
    this.lighting.update(time, 0, 0);
    this.moths.update(time);
    this.bird.update(time, dt, AFAR);
    this.halo.setScale(1 + Math.sin(time * 0.011) * 0.03 + Math.sin(time * 0.027) * 0.02);
    for (const s of this.soft) s.update(time, dt);
    const [nx, ny] = EON.necks[Number(this.eon.frame.name)];
    this.scarf.update(time, dt, { x: this.eon.x + nx - EON.ox, y: this.eon.y + ny - EON.oy }, 1);
  }
}
