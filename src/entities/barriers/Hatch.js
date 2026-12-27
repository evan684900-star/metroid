import { DEPTH, TILE } from '../../data/constants.js';
import { COVERS } from '../../art/kit.js';
import { EMPTY, SOLID } from '../../world/RoomGrid.js';
import { audio } from '../../core/audio.js';
import { Barrier } from './Barrier.js';

const RUBBLE = [0x8c8c9c, 0x454658, 0x2c2d3e, 0xd4934c], CHUNKS = 6;

/** Le sol d'un étage du Puits, là où il cédera. Tant que l'étage n'est pas fini, c'est du sol. */
export class Hatch extends Barrier {
  constructor(scene, data) {
    super(scene, data);
    this.opened = false;
    const { x, y } = COVERS[data.id];
    this.cover = scene.add.image(x, y, data.id).setOrigin(0).setDepth(DEPTH.terrain + 1);
    this.#floor(SOLID);
  }

  /** Les ennemis lisent la grille : ils doivent y voir un sol, puis un trou. */
  #floor(value) {
    const { grid } = this.scene.terrain, { x, y, w, h } = this.data;
    for (let j = y - h; j < y; j++) for (let i = x; i < x + w; i++) grid.rows[j][i] = value === SOLID ? SOLID : EMPTY;
  }

  /** Il grince : dans une seconde, il n'y aura plus rien dessous. */
  creak(effects) {
    effects.shake(1.6, 0.5);
    audio.play('eboulis', { near: 0.4, rate: 0.8 });
    for (let x = this.left + 8; x < this.left + this.width; x += 14) effects.burst(x, this.top + 4, RUBBLE, 3);
  }

  give(effects) {
    if (this.opened) return;
    this.open({ forever: false });
    this.#floor(EMPTY);
    this.zone.body.enable = false;
    audio.play('dalle');
    effects.shake(5, 0.45);
    const { cover, scene } = this, { width, height } = cover, w = width / CHUNKS;
    for (let i = 0; i < CHUNKS; i++) {
      const part = scene.add.image(cover.x, cover.y, cover.texture.key).setOrigin(0).setDepth(cover.depth).setCrop(i * w, 0, w, height);
      scene.tweens.add({ targets: part, y: cover.y + 110 + Math.random() * 60, x: cover.x + (Math.random() - 0.5) * 26, alpha: 0, delay: Math.random() * 110, duration: 620, ease: 'Quad.In', onComplete: () => part.destroy() });
    }
    for (let x = this.left + 8; x < this.left + this.width; x += 12) { effects.burst(x, this.top + 6, RUBBLE, 8); effects.spell('poussiere', x, this.bottom, 'os', { scale: 0.7, power: 0 }); }
    cover.destroy();
    this.light = scene.lighting.add({ x: this.x, y: this.top + 3 * TILE, radius: 90, power: 0.7, hue: 0xf2c67c, flicker: 0.08 });
  }
}
