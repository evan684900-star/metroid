import { DEPTH } from '../data/constants.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { view, lens } from '../core/viewport.js';
import { pace } from '../core/pace.js';
import { DAY } from '../cinema/saga.js';
import { Director } from '../cinema/Director.js';
import { Stranger, loadStranger, unmask } from '../cinema/stranger.js';

const NIGHT = 0x04050f;

/** Tout à la fin, par-dessus la partie : le cadre de l'ouverture, et le jour qui y entre. */
export class CodaScene extends Phaser.Scene {
  constructor() { super('Coda'); }

  preload() { loadStranger(this); }

  create() {
    lens(this, () => this.#fit());
    const layer = (color, depth) => this.add.rectangle(0, 0, 1, 1, color).setOrigin(0).setDepth(depth), glow = (key, depth, tint) => this.add.image(0, 0, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth).setTint(tint).setAlpha(0);
    this.night = layer(NIGHT, DEPTH.sky);
    this.morning = layer(0x8a5a5e, DEPTH.sky + 0.1).setAlpha(0);
    this.sun = glow('glow-gate', DEPTH.sky + 0.2, 0xffc070);
    this.band = glow('light', DEPTH.sky + 0.15, 0xffa860);
    this.white = layer(Phaser.Display.Color.GetColor(...DAY), DEPTH.foreground).setAlpha(1);
    this.dust = this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: 900 }, y: { min: 0, max: 500 }, lifespan: 7000, frequency: 160, speedY: { min: -9, max: -3 }, speedX: { min: -5, max: 5 },
      alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.7 }, tint: [0xffe2b0, 0xfff4c8, 0xaebfc2], blendMode: 'ADD',
    }).setDepth(DEPTH.player + 1);
    this.stranger = new Stranger(this, DEPTH.player);
    this.light = 0;
    this.#fit();
    audio.ambience({ wind: 0.35, drips: 0, fire: 0 });
    this.director = new Director(this);
    this.director.play(async (d) => {
      this.white.setFillStyle(NIGHT).setAlpha(1);
      d.to(this.white, { alpha: 0 }, 1.2);
      await unmask(this.stranger, (t) => { this.light = t; })(d);
      this.white.setFillStyle(Phaser.Display.Color.GetColor(...DAY));
      await d.to(this.white, { alpha: 1 }, 3.2);
    }).then(() => this.scene.isActive() && bus.emit('coda-end'));
  }

  #fit() { for (const part of [this.night, this.morning, this.white]) part.setSize(view.width, view.height); }

  update(time, delta) {
    pace.watch(delta);
    const dt = Math.min(delta / 1000, 0.05), { width: w, height: h } = view, t = this.light;
    this.director.update(dt);
    this.stranger.update(dt);
    this.morning.setAlpha(t * 0.9);
    this.band.setPosition(w / 2, h * 0.9).setScale(w / 150, 1.5 + t).setAlpha(t * 0.55);
    this.sun.setPosition(w * 0.76, h * (0.95 - 0.5 * t)).setScale(1.1 + t * 0.7).setAlpha(Math.min(0.8, t * 1.4));
  }
}

/** Joue l'épilogue par-dessus `scene`, et rend la main quand il est fini. */
export function epilogue(scene) {
  return new Promise((done) => {
    const off = bus.on('coda-end', () => { off(); scene.scene.stop('Coda'); done(); });
    scene.scene.launch('Coda');
    scene.scene.bringToTop('Coda');
  });
}
