import { DEPTH } from '../data/constants.js';
import { EON, place } from '../art/kit.js';
import { canvas } from '../art/pixels.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { view, glide, soften, lens } from '../core/viewport.js';
import { pace } from '../core/pace.js';
import { Backdrop } from '../world/Backdrop.js';
import { save } from '../core/save.js';
import { Director } from '../cinema/Director.js';
import { Stranger, loadStranger, watch } from '../cinema/stranger.js';

const LIGHT_GROUPS = 8;
const FALL = 16;      // seconde où la musique se brise (voir tools/audio/compose.py)

/** Cinématique d'ouverture : la dernière nuit où Nétherion a chanté. */
export class IntroScene extends Phaser.Scene {
  constructor() { super('Intro'); }

  preload() { loadStranger(this); }

  create() {
    const { width: w, height: h } = view;
    lens(this, () => this.#stretch());
    this.backdrop = new Backdrop(this, h, { near: false, city: true });
    this.pan = Math.max(0, 520 - w * 0.5);    // le Cadran entre peu à peu dans le cadre
    this.panSpeed = 8;
    this.#lights();

    // Le balcon des chanteurs, en contre-jour, juste au-dessus de la bande noire.
    const floor = Math.round(h * 0.86);
    this.balcony = [this.add.rectangle(0, floor - 6, w, h, 0x060918).setOrigin(0).setDepth(DEPTH.foreground)];
    const count = Math.max(5, Math.round(w / 44));
    this.singers = Array.from({ length: count }, (_, i) => this.add.sprite(Math.round((i + 0.5) * (w / count)) + (i % 3) * 5 - 5, floor - 25 + (i % 2) * 3, 'eon')
      .setOrigin(EON.ox / EON.width, EON.oy / EON.height).setDepth(DEPTH.foreground - 1).setTint(0x39437a).play({ key: 'eon-gaze' }).setFlipX(i > count / 2));
    this.last = this.singers[Math.floor(count / 2)];
    this.last.clearTint();
    for (let x = this.last.x - 482, i = 0; x < w + 90; x += 150, i++) this.balcony.push(place(this, 'foreground-0', x, floor, DEPTH.foreground).setFlipX(i % 2 === 1));
    this.sun = this.add.image(0, 0, 'glow-gate').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.far - 0.1).setTint(0xffb050).setScale(1.7).setAlpha(0.5);
    this.halo = this.add.image(this.last.x, this.last.y - 30, 'glow-eon').setScale(1.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.foreground).setAlpha(0);

    this.notes = this.add.particles(0, 0, 'dot2', {
      x: { min: 0, max: w }, y: h - 40, lifespan: 5200, frequency: 90, speedY: { min: -46, max: -22 }, speedX: { min: -8, max: 8 },
      alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) }, tint: [0xffc45a, 0xfff4c8, 0xef9a4a], blendMode: 'ADD',
    }).setDepth(DEPTH.foreground - 2);
    this.ash = this.add.particles(0, 0, 'dot', {
      x: { min: 0, max: w + 60 }, y: -4, lifespan: 9000, frequency: 60, speedY: { min: 14, max: 34 }, speedX: { min: -14, max: -2 }, alpha: { start: 0.8, end: 0.2 }, tint: [0xaebfc2, 0x6f7f90], emitting: false,
    }).setDepth(DEPTH.foreground - 2);
    this.flash = this.add.rectangle(0, 0, w, h, 0xfff1cf).setOrigin(0).setDepth(DEPTH.foreground + 2).setAlpha(0);
    this.dark = this.add.rectangle(0, 0, w, h, 0x04050f).setOrigin(0).setDepth(DEPTH.foreground + 1).setAlpha(1);
    this.night = this.add.rectangle(0, 0, w, h, 0x050720).setOrigin(0).setDepth(DEPTH.foreground - 3).setAlpha(0);

    this.stranger = new Stranger(this, DEPTH.foreground + 3);      // par-dessus le noir

    this.director = new Director(this);
    this.director.play((d) => this.#story(d)).then(() => this.scene.isActive() && bus.emit('intro-end'));
  }

  /** Le téléphone a tourné en pleine cinématique : le décor couvre de nouveau tout l'écran. */
  #stretch() {
    const { width: w, height: h } = view;
    this.backdrop.resize();
    for (const part of [this.balcony[0], this.flash, this.dark, this.night]) part.setSize(w, h);
    for (const light of this.lights) light.setSize(w, light.height);
  }

  /** Repère les fenêtres de la cité et les rallume par groupes. */
  #lights() {
    const source = this.textures.get('bg-far').getSourceImage(), { width: W, height: H } = source;
    if (!this.textures.exists('city-0')) {
      const read = canvas(W, H).getContext('2d', { willReadFrequently: true });
      read.drawImage(source, 0, 0);
      const px = read.getImageData(0, 0, W, H).data;
      const sheets = Array.from({ length: LIGHT_GROUPS }, () => canvas(W, H).getContext('2d'));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const o = (y * W + x) * 4;
        if (px[o + 3] && px[o] > px[o + 2] + 60) {
          const ctx = sheets[Math.floor((x * 7 + (y >> 4) * 13) / 9) % LIGHT_GROUPS];
          ctx.fillStyle = 'rgba(255,170,70,.16)'; ctx.fillRect(x - 3, y - 3, 7, 7);
          ctx.fillStyle = 'rgba(255,196,90,1)'; ctx.fillRect(x, y, 1, 1);
        }
      }
      sheets.forEach((ctx, i) => this.textures.addCanvas(`city-${i}`, ctx.canvas));
      soften(this, sheets.map((_, i) => `city-${i}`));
    }
    this.lights = Array.from({ length: LIGHT_GROUPS }, (_, i) => this.add.tileSprite(0, 0, view.width, H, `city-${i}`).setOrigin(0).setDepth(DEPTH.far + 0.2).setBlendMode(Phaser.BlendModes.ADD));
  }

  async #story(d) {
    const at = (time) => d.wait(Math.max(0, time - this.clock));
    this.clock = 0;
    audio.music('intro', { fade: 0.1 });
    audio.ambience({ wind: 0.12, drips: 0, fire: 0 });
    d.to(this.dark, { alpha: 0 }, 2.5);
    await at(1.6);
    await d.say('Autrefois, Nétherion chantait.', 3.6);
    await at(6.2);
    await d.say('Sept cités sous la terre, une seule note, tenue jour et nuit.', 4.4);
    await at(11.8);
    await d.say('Une nuit, au fond de l’abîme, quelque chose s’est mis à chanter avec elles.', 3.6);

    // La musique se brise.
    await at(FALL);
    this.flash.setAlpha(0.9);
    if (!d.skipping) this.cameras.main.shake(900, 0.012);
    this.notes.stop();
    audio.ambience({ wind: 0.9 });
    d.to(this.flash, { alpha: 0 }, 1.1, 'out');
    d.to(this.night, { alpha: 0.62 }, 5);
    this.backdrop.ruin();
    this.backdrop.layers[1].strip.setVisible(false);
    this.backdrop.layers[1].ground.setVisible(false);
    this.panSpeed = 3;
    this.sun.setVisible(false);
    for (const light of this.lights) { d.to(light, { alpha: 0 }, 0.35); await d.wait(0.36); }
    const order = this.singers.filter((s) => s !== this.last).sort((a, b) => Math.abs(b.x - this.last.x) - Math.abs(a.x - this.last.x));
    for (const s of order) { d.run(0.7, (t) => { s.setAlpha(1 - t); s.y -= t * 0.15; }); await d.wait(0.14); }
    await at(22.4);
    d.to(this.halo, { alpha: 1 }, 2);
    await d.say('On appela cela le Grand Silence.', 3.8);
    await d.to(this.dark, { alpha: 1 }, 1.1);

    // Bien plus tard : les ruines.
    for (const o of [...this.singers, ...this.balcony, this.halo, ...this.lights]) o.setVisible(false);
    this.backdrop.ruin();
    this.pan = 40;
    this.panSpeed = 10;
    this.ash.start();
    this.night.setAlpha(0.18);
    await at(28.6);
    d.to(this.dark, { alpha: 0 }, 1.8);
    await at(30);
    await d.say('Les lanternes sont mortes. Les portes ont fermé les yeux.', 4.2);
    await at(35.2);
    await d.say('Et personne n’est venu compter les années.', 3.4);
    await d.to(this.dark, { alpha: 1 }, 1.6);
    // Si. Quelqu'un les a comptées.
    audio.ambience({ wind: 0.4, drips: 0.5 });
    await watch(this.stranger, save.data.trials.cycle > 0)(d);
  }

  update(time, delta) {
    pace.watch(delta);
    const dt = Math.min(delta / 1000, 0.05);
    this.clock += dt;
    this.pan += dt * this.panSpeed;
    this.director.update(dt);
    this.stranger.update(dt);
    this.backdrop.update(time, 0, 0);
    const [far, mid] = this.backdrop.layers, { strip } = far;
    strip.tilePositionX = glide(this.pan);
    mid.strip.tilePositionX = glide(this.pan * 2.4);
    // La bande noire cache le haut de l'écran : on descend la cité d'autant.
    if (this.balcony[0].visible) { strip.y += 56; far.ground.y += 56; }
    this.sun.setPosition(600 - strip.tilePositionX, strip.y + 108);
    for (const l of this.lights) { l.tilePositionX = strip.tilePositionX; l.y = strip.y; }
  }
}
