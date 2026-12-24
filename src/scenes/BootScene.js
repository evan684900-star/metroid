import { EON, SHEETS, IMAGES, sliceProps, ivy } from '../art/kit.js';
import { SPRITE_OVERRIDES } from '../art/overrides.js';
import * as fx from '../art/fx.js';
import { canvas } from '../art/pixels.js';
import { bus } from '../core/bus.js';

/** Charge les images, prépare textures et animations, puis prévient l'interface. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.on('loaderror', (file) => console.warn(`Image introuvable : ${file.src}`));
    this.load.on('progress', (ratio) => bus.emit('loading', ratio * 0.8));
    for (const [key, { file, frame }] of Object.entries(SPRITE_OVERRIDES)) {
      if (frame) this.load.spritesheet(key, file, { frameWidth: frame[0], frameHeight: frame[1] });
      else this.load.image(key, file);
    }
    this.load.image('sheet-props', SHEETS.props);
    if (!SPRITE_OVERRIDES.eon) this.load.spritesheet('eon', SHEETS.eon, { frameWidth: EON.width, frameHeight: EON.height });
    for (const key of IMAGES) if (!SPRITE_OVERRIDES[key]) this.load.image(key, `assets/art/${key}.png`);
  }

  create() {
    const add = (key, source, frame) => {
      if (this.textures.exists(key)) return;
      if (frame) this.textures.addSpriteSheet(key, source, { frameWidth: frame[0], frameHeight: frame[1] });
      else this.textures.addCanvas(key, source);
    };
    for (const [key, source] of sliceProps(this.textures.get('sheet-props').getSourceImage())) add(key, source);
    for (let i = 0; i < 5; i++) add(`ivy-${i}`, ivy(i + 1));
    add('ghost', fx.ghostSheet(this.textures.get('eon').getSourceImage(), EON.height), [EON.width, EON.height]);
    add('collision-tiles', canvas(32, 16));
    add('flame', fx.flameSheet(), [fx.FLAME.width, fx.FLAME.height]);
    add('bird', fx.birdSheet(), [9, 8]);
    add('moth', fx.mothSheet(), [3, 3]);
    add('fog', fx.fog(0x5f93a8));
    add('beam', fx.beam());
    add('water', fx.water(false));
    add('glint', fx.water(true));
    add('light', fx.radial(256, 0xffffff, [[0, 1], [0.35, 0.85], [0.7, 0.3], [1, 0]]));
    add('glow-warm', fx.radial(220, 0xff9a3d, [[0, 0.62], [0.1, 0.36], [0.4, 0.12], [1, 0]]));
    add('glow-eon', fx.radial(110, 0xffd9a0, [[0, 0.2], [0.4, 0.07], [1, 0]]));
    add('glow-cold', fx.radial(120, 0x7fe3d8, [[0, 0.4], [0.3, 0.13], [1, 0]]));
    add('glow-rune', fx.radial(38, 0xffc45a, [[0, 1], [0.2, 0.9], [0.36, 0.4], [1, 0]]));
    add('glow-gate', fx.radial(240, 0xffe2b0, [[0, 0.95], [0.3, 0.6], [0.7, 0.14], [1, 0]]));
    add('dot', fx.dot(1));
    add('dot2', fx.dot(2));
    this.#animations();
    bus.emit('loading', 1);
    bus.emit('ready');
  }

  #animations() {
    const make = (key, sheet, start, end, frameRate, repeat = -1) =>
      this.anims.create({ key, frameRate, repeat, frames: this.anims.generateFrameNumbers(sheet, { start, end }) });
    for (const [name, a] of Object.entries(EON.anims)) make(`eon-${name}`, 'eon', a.start, a.start + a.count - 1, a.fps, a.loop ? -1 : 0);
    for (const name of ['idle', 'gaze']) { const a = EON.anims[name]; make(`ghost-${name}`, 'ghost', a.start, a.start + a.count - 1, a.fps); }
    make('flame-burn', 'flame', 0, fx.FLAME.frames - 1, 14);
    make('bird-fly', 'bird', 2, 3, 11);
    make('moth-fly', 'moth', 0, 1, 16);
  }
}
