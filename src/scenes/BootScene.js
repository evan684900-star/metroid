import { RUINES as P, FLAME } from '../art/palette.js';
import { EON_ANIMS, EON_FRAME, drawEonSheet } from '../art/eon.js';
import { SPRITE_OVERRIDES } from '../art/overrides.js';
import * as props from '../art/props.js';
import * as back from '../art/backdrops.js';
import * as fx from '../art/fx.js';
import { canvas } from '../art/pixels.js';
import { bus } from '../core/bus.js';
import { seuil } from '../world/rooms/seuil.js';

/** Fabrique toutes les textures et animations, une par une, puis prévient l'interface. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.on('loaderror', (file) => console.warn(`Image introuvable : ${file.src} — le modèle d'origine est utilisé.`));
    for (const [key, { file, frame }] of Object.entries(SPRITE_OVERRIDES)) {
      if (frame) this.load.spritesheet(key, file, { frameWidth: frame[0], frameHeight: frame[1] });
      else this.load.image(key, file);
    }
  }

  create() {
    const jobs = this.#recipes();
    let done = 0;
    const work = () => {
      const start = performance.now();
      while (done < jobs.length && performance.now() - start < 12) {
        const [key, make, frame] = jobs[done++];
        if (this.textures.exists(key)) continue;
        if (frame) this.textures.addSpriteSheet(key, make(), { frameWidth: frame[0], frameHeight: frame[1] });
        else this.textures.addCanvas(key, make());
      }
      bus.emit('loading', done / jobs.length);
      if (done < jobs.length) { this.time.delayedCall(0, work); return; }
      this.#animations();
      bus.emit('ready');
    };
    work();
  }

  #recipes() {
    const list = [
      ['eon', drawEonSheet, [EON_FRAME, EON_FRAME]],
      ['flame', () => props.flameSheet(6), [12, 16]],
      ['collision-tiles', () => canvas(32, 16)],
      ['bg-sky', () => back.sky(P, 480, 270)],
      ['bg-far', () => back.farCity(P)],
      ['bg-mid', () => back.midRuins(P)],
      ['bg-near', () => back.nearPillars(P)],
      ['fog', () => fx.fog(P)],
      ['beam', () => fx.beam()],
      ['light', () => fx.radial(256, 0xffffff, [[0, 1], [0.35, 0.85], [0.7, 0.3], [1, 0]])],
      ['glow-cyan', () => fx.radial(180, FLAME[1], [[0, 0.55], [0.12, 0.34], [0.45, 0.1], [1, 0]])],
      ['glow-eon', () => fx.radial(90, 0x8fb5ff, [[0, 0.2], [0.5, 0.06], [1, 0]])],
      ['glow-rune', () => fx.radial(34, FLAME[2], [[0, 1], [0.2, 0.9], [0.32, 0.35], [1, 0]])],
      ['glow-gate', () => fx.radial(150, 0xffe2b0, [[0, 0.95], [0.3, 0.6], [0.7, 0.14], [1, 0]])],
      ['dot', () => fx.dot(1)],
      ['dot2', () => fx.dot(2)],
      ['ripple-0', () => fx.ripple(P, 1)],
      ['ripple-1', () => fx.ripple(P, 4)],
      ['arch', () => props.arch(P)],
      ['statue', () => props.statue(P)],
      ['rubble', () => props.rubble(P, 3)],
      ['lantern', () => props.lantern(P)],
      ['stele', () => props.stele(P)],
      ['door-frame', () => props.doorFrame(P)],
      ['door-leaf', () => props.doorLeaf(P)],
    ];
    for (let i = 0; i < 4; i++) {
      list.push(
        [`tuft-${i}`, () => props.tuft(P, i)],
        [`vines-${i}`, () => props.vines(P, i)],
        [`stalactite-${i}`, () => props.stalactite(P, i)],
        [`foreground-${i}`, () => back.foreground(P, i)],
      );
    }
    const widths = new Set([4, ...seuil.terrain.filter(([op]) => op === 'plat').map(([, , , w]) => w)]);
    for (const w of widths) list.push([`platform-${w}`, () => props.platform(P, w)]);
    return list;
  }

  #animations() {
    let start = 0;
    for (const [name, { fps, loop, poses }] of Object.entries(EON_ANIMS)) {
      this.anims.create({
        key: `eon-${name}`, frameRate: fps, repeat: loop ? -1 : 0,
        frames: this.anims.generateFrameNumbers('eon', { start, end: start + poses.length - 1 }),
      });
      start += poses.length;
    }
    this.anims.create({ key: 'flame-burn', frameRate: 10, repeat: -1, frames: this.anims.generateFrameNumbers('flame') });
  }
}
