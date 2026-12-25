import { DEPTH } from '../data/constants.js';

const TAU = Math.PI * 2;
/** Ce qui tourne autour de l'auréole. Chaque sorte rend des points { x, y, color, size, front }. */
const KINDS = {
  etoiles: (t) => [0, 1, 2].flatMap((i) => { const a = t * (1.6 + i * 0.3) + i * 2.1, x = Math.cos(a) * (13 + i), y = Math.sin(a) * 4.5 - i; return [{ x, y, color: 0xffffff, size: 2, front: Math.sin(a) > 0 }, { x: Math.cos(a - 0.25) * (13 + i), y: Math.sin(a - 0.25) * 4.5 - i, color: 0x90b8f8, size: 1, front: Math.sin(a) > 0 }]; }),
  lucioles: (t) => [0, 1, 2, 3].map((i) => ({ x: Math.sin(t * (0.9 + i * 0.23) + i * 2) * 15, y: Math.sin(t * (1.3 + i * 0.17) + i) * 9 - 3, color: Math.sin(t * 3 + i * 1.7) > -0.2 ? 0xf0ffa0 : 0x6c8c34, size: i % 2 ? 1 : 2, front: i % 2 === 0 })),
  petales: (t) => [0, 1, 2, 3, 4].map((i) => { const u = (t * 0.35 + i / 5) % 1; return { x: Math.sin(t * 1.4 + i * 2.4) * 7 + (i - 2) * 4, y: -11 + u * 34, color: i % 2 ? 0xf49cac : 0xffd8dc, size: u > 0.9 ? 1 : 2, front: i % 2 === 0 }; }),
  flammes: (t) => Array.from({ length: 9 }, (_, i) => { const u = (t * 1.7 + i * 0.371) % 1, a = (i / 9) * TAU; return { x: Math.cos(a) * 9, y: Math.sin(a) * 9 - u * 9 - 2, color: u < 0.3 ? 0xfff0a0 : u < 0.65 ? 0xff9828 : 0xd04414, size: u < 0.6 ? 2 : 1, front: Math.sin(a) > 0.3 }; }),
  fumee: (t) => Array.from({ length: 6 }, (_, i) => { const u = (t * 0.6 + i / 6) % 1; return { x: Math.cos(i * 2.1) * 9 + Math.sin(t * 2 + i) * 2, y: -6 - u * 16, color: u < 0.3 ? 0xff9040 : 0x2c2038, size: 2, front: false }; }),
  prisme: (t) => Array.from({ length: 10 }, (_, i) => { const a = t * 1.1 + (i / 10) * TAU; return { x: Math.cos(a) * 15, y: Math.sin(a) * 15, color: [0xf05878, 0xf8a848, 0xf8f080, 0x70f0b0, 0x70b8ff][i % 5], size: i % 2 ? 1 : 2, front: i % 3 === 0 }; }),
};

/** Une ronde de petites lumières autour de la tête, moitié devant, moitié derrière. */
export class Aura {
  constructor(scene) {
    this.back = scene.add.graphics().setDepth(DEPTH.player - 1);
    this.front = scene.add.graphics().setDepth(DEPTH.player + 1);
    this.kind = null;
    this.x = 0; this.y = 0;
  }

  wear(kind) { this.kind = KINDS[kind] ?? null; for (const g of [this.back, this.front]) g.clear(); }
  setVisible(on) { for (const g of [this.back, this.front]) g.setVisible(on); }
  setAlpha(a) { for (const g of [this.back, this.front]) g.setAlpha(a); }

  update(time, x, y) {
    if (!this.kind) return;
    const px = Math.round(x), py = Math.round(y);
    for (const g of [this.back, this.front]) g.clear().setPosition(x - px, y - py);
    for (const d of this.kind(time * 0.001)) (d.front ? this.front : this.back).fillStyle(d.color).fillRect(px + Math.round(d.x), py + Math.round(d.y), d.size, d.size);
  }
}
