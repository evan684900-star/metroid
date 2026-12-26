import { settings } from '../core/settings.js';

const TAU = Math.PI * 2, any = (a, b) => a + Math.random() * (b - a);
// D'où ça part, depuis les pieds (`dos` : vers l'arrière) ou depuis le dessus de la tête.
const HEM = { x: [-9, 3], y: [-9, -3] }, CLOTH = { x: [-8, 2], y: [-22, -6] }, CROWN = { x: [-5, 5], y: [-9, -4], head: true }, TOP = { x: [-1, 1], y: [-14, -13], head: true };

/**
 * `rate` : combien par seconde à l'arrêt, en marchant, en courant. `pull` : pesanteur ; `drift` : vitesse de
 * départ ; `sway` : il tombe en se balançant ; `size` : côté en pixels ; `glow` : il pâlit au lieu de disparaître d'un coup.
 */
const LOOSE = {
  braises: { from: CLOTH, rate: [2, 7, 14], colors: [0xffd08a, 0xec7a3c, 0xb4402a], pull: -40, drift: [-6, 6, -14, -4], life: 0.9 },
  spores: { from: CLOTH, rate: [1, 4, 8], colors: [0xc8dc9c, 0x7ea25e], pull: -6, drift: [-8, 8, -8, 2], life: 1.3, sway: 8 },
  craie: { from: HEM, rate: [0, 5, 11], colors: [0xffffff, 0xb4b8c8], pull: 14, drift: [-10, 4, -10, 0], life: 0.7 },
  encre: { from: HEM, rate: [0.6, 3, 6], colors: [0x1c1e2e, 0x34384e], pull: 260, drift: [-6, 6, -10, 10], life: 0.5, size: 2 },
  pollen: { from: CLOTH, rate: [1, 4, 9], colors: [0xffeaa0, 0xf0b43c], pull: -4, drift: [-8, 8, -8, 4], life: 1.1, sway: 10 },
  'pollen-mauve': { from: CLOTH, rate: [1, 4, 9], colors: [0xe4d4f8, 0xa88ed4], pull: 10, drift: [-8, 8, -8, 4], life: 1.1, sway: 10 },
  gouttes: { from: HEM, rate: [1.6, 5, 9], colors: [0xd8f4ec, 0x78b8bc], pull: 320, drift: [-4, 4, 0, 10], life: 0.45 },
  plumes: { from: CLOTH, rate: [0, 1.6, 4], colors: [0x2c6058, 0x1c3438, 0x70b498], pull: 20, drift: [-14, 4, -14, 0], life: 1.3, sway: 22, size: 2 },
  feuilles: { from: HEM, rate: [0.4, 3, 7], colors: [0xcc8a3c, 0x985420, 0xf2cc84], pull: 22, drift: [-16, 6, -20, -4], life: 1.2, sway: 20, size: 2 },
  flocons: { from: CLOTH, rate: [1.6, 5, 10], colors: [0xffffff, 0xc8e6ee], pull: 16, drift: [-10, 6, -8, 4], life: 1.2, sway: 14 },
  sucre: { from: HEM, rate: [0, 3, 7], colors: [0xffe8e4, 0xf4b0bc, 0xb480a6], pull: 180, drift: [-14, 8, -40, -10], life: 0.6 },
  murmures: { from: CLOTH, rate: [1.4, 3, 6], colors: [0xdcf4c8, 0x86b886], pull: -22, drift: [-6, 6, -8, 0], life: 1.4, sway: 26 },
  bulles: { from: CLOTH, rate: [1.2, 3, 6], colors: [0xf0ffff, 0x9cd4f8, 0xd4b8f4], pull: -30, drift: [-6, 6, -10, 0], life: 1.2, sway: 12, size: 2 },
  rouille: { from: HEM, rate: [0.4, 4, 9], colors: [0xb87046, 0x7c442a], pull: 200, drift: [-8, 4, -14, 0], life: 0.5 },
  suie: { from: CLOTH, rate: [1, 5, 10], colors: [0x2a2630, 0x18161e, 0xffb050], pull: -14, drift: [-10, 2, -8, 2], life: 1, size: 2 },
  charbon: { from: HEM, rate: [0, 4, 8], colors: [0x202630, 0x4c6072], pull: 60, drift: [-10, 4, -14, 0], life: 0.6 },
  velours: { from: HEM, rate: [0, 2, 5], colors: [0xe0586a, 0xb42a44], pull: 24, drift: [-10, 4, -8, 2], life: 0.8, sway: 10 },
  papiers: { from: HEM, rate: [0, 1.2, 3], colors: [0xf0ece0, 0xc8c4b8], pull: 24, drift: [-20, 4, -24, -8], life: 1.2, sway: 24, size: 2 },
  aube: { from: CLOTH, rate: [1.4, 4, 8], colors: [0xffe4a8, 0xf49a7c, 0xc8587e], pull: -18, drift: [-6, 6, -6, 0], life: 1.1 },
  // Ce qui s'échappe des coiffes.
  brins: { from: CROWN, rate: [0, 1.2, 4], colors: [0xe6c063, 0xfff0b4], pull: 30, drift: [-20, 0, -12, 0], life: 0.9, sway: 12 },
  corolles: { from: CROWN, rate: [0.5, 2.4, 6], colors: [0xee7c94, 0xffc8c0, 0xffffff], pull: 22, drift: [-18, 2, -12, 0], life: 1.3, sway: 20, size: 2 },
  veilleuse: { from: CROWN, rate: [1, 3, 6], colors: [0xffd060, 0xff8a2a], pull: -30, drift: [-10, 4, -10, 0], life: 0.7 },
  magie: { from: CROWN, rate: [0.8, 3, 7], colors: [0xf7c952, 0xd0a8ec, 0xffffff], pull: 26, drift: [-14, 6, -12, 0], life: 0.9 },
  cire: { from: TOP, rate: [2, 5, 9], colors: [0xffd060, 0xff8a2a, 0xfff8d8], pull: -46, drift: [-6, 6, -16, -6], life: 0.6 },
  duvet: { from: CROWN, rate: [0, 1.2, 3.4], colors: [0xdccfb6, 0xa59a92], pull: 14, drift: [-16, 4, -10, 0], life: 1.4, sway: 24, size: 2 },
  vapeur: { from: { x: [7, 9], y: [-9, -8], head: true }, rate: [4, 7, 12], colors: [0xf0f4ff, 0xb8c4d8], pull: -26, drift: [-4, 6, -14, -6], life: 0.9, sway: 10, size: 2 },
  pluie: { from: { x: [-12, 12], y: [-3, -2], head: true }, rate: [0.8, 3, 6], colors: [0x9cc4dc, 0xd8f0ff], pull: 300, drift: [-6, 2, 0, 8], life: 0.5 },
  eclats: { from: CROWN, rate: [1.4, 4, 8], colors: [0xfff3b8, 0xf7c952, 0xffffff], pull: 6, drift: [-8, 8, -10, 4], life: 0.6 },
  grelots: { from: CROWN, rate: [0, 2.4, 6], colors: [0xffe070, 0xfff8d0], pull: 120, drift: [-24, 24, -44, -16], life: 0.45 },
  terril: { from: TOP, rate: [3, 5, 9], colors: [0x8c8c98, 0x5c5c68, 0xff9040], pull: -18, drift: [-6, 3, -12, -4], life: 1.2, sway: 8, size: 2 },
  grisou: { from: TOP, rate: [3, 7, 13], colors: [0x68a0ff, 0xc8e4ff, 0x2c58d8], pull: -56, drift: [-8, 8, -18, -6], life: 0.6 },
  clarte: { from: { x: [1, 4], y: [-12, -4], head: true }, rate: [2, 4, 8], colors: [0xfff4c0, 0xffffff], pull: -4, drift: [4, 18, -4, 4], life: 0.7 },
};

/** Ce qui reste cousu dessus : des points fixes qui s'allument à leur heure, plus vite quand il court. */
const SEWN = {
  constellation: { dots: [[-6, -20], [-2, -17], [-7, -14], [-4, -10], [0, -12], [-8, -8], [-1, -6]], colors: [0xffffff, 0x9cd4ff, 0xe8ecff], beat: 1.4, keep: 0.45 },
  'fils-or': { dots: [[-1, -23], [-3, -18], [-6, -12], [-2, -9], [-8, -6]], colors: [0xffffff, 0xfffbc8], beat: 2.2, keep: 0.72 },
};

const RING = 9;
/**
 * Une pièce de la tenue qui vit : elle sème des points derrière Eon, en fait briller sur l'étoffe, ou fait
 * courir un reflet sur l'auréole. Tout est peint au pixel, sans une image de plus à charger.
 */
export class Shed {
  constructor(scene, depth) {
    this.g = scene.add.graphics().setDepth(depth);
    this.bits = []; this.owed = 0; this.clock = 0; this.kind = null; this.full = false;
  }

  wear(kind, tint = 0xffffff) { this.kind = kind ?? null; this.tint = tint; this.loose = LOOSE[kind]; this.sewn = SEWN[kind]; this.bits.length = 0; this.g.clear(); return this; }
  setVisible(on) { this.g.setVisible(on); if (!on) this.bits.length = 0; return this; }
  setAlpha(a) { this.g.setAlpha(a); return this; }
  setDepth(d) { this.g.setDepth(d); return this; }

  /** `feet` et `head` : points du monde ; `side` : son regard ; `pace` : son allure ; `slide` : le décor défile sous lui (l'aperçu). */
  update(dt, feet, head, side, pace, slide = 0) {
    if (!this.kind) return;
    this.clock += dt * (1 + pace / 90);
    this.full = true;
    const { g } = this;
    g.clear();
    if (this.kind === 'tour') this.#ring(head, side, pace);
    else if (this.sewn) this.#stitches(feet, side);
    else this.#spill(dt, feet, head, side, pace, slide);
  }

  #spill(dt, feet, head, side, pace, slide) {
    const { loose: k, g } = this, { from } = k, some = settings.is('particles', 'aucune') ? 0 : settings.is('particles', 'moins') ? 0.4 : 1;
    this.owed = Math.min(3, this.owed + dt * k.rate[pace > 130 ? 2 : pace > 30 ? 1 : 0] * some);
    for (; this.owed >= 1; this.owed--) {
      const at = from.head ? head : feet, [a, b, c, d] = k.drift;
      this.bits.push({ x: at.x + any(...from.x) * side, y: at.y + any(...from.y), vx: any(a, b) * side, vy: any(c, d), t: 0, life: k.life * any(0.7, 1.2), color: k.colors[Math.floor(Math.random() * k.colors.length)], size: k.size ?? 1, turn: any(0, TAU) });
    }
    let kept = 0;
    for (const p of this.bits) {
      if ((p.t += dt) > p.life) continue;
      p.vy += k.pull * dt;
      p.x += (p.vx + (k.sway ? Math.cos(p.t * 5 + p.turn) * k.sway : 0) - slide) * dt; p.y += p.vy * dt;
      // Il rapetisse avant de s'éteindre : au pixel, c'est plus net qu'un fondu.
      const size = p.t > p.life * 0.65 ? 1 : p.size;
      if (p.t < p.life * 0.85 || Math.floor(p.t * 30) % 2) g.fillStyle(p.color).fillRect(Math.round(p.x), Math.round(p.y), size, size);
      this.bits[kept++] = p;
    }
    this.bits.length = kept;
  }

  #stitches({ x, y }, side) {
    const { dots, colors, beat, keep } = this.sewn;
    dots.forEach(([dx, dy], i) => {
      const s = Math.sin(this.clock * beat + i * 2.4);
      if (s < keep) return;
      const px = Math.round(x) + dx * side, py = Math.round(y) + dy;
      this.g.fillStyle(colors[i % colors.length]).fillRect(px, py, 1, 1);
      if (s > 0.96) this.g.fillRect(px - 1, py, 3, 1).fillRect(px, py - 1, 1, 3);
    });
  }

  /** Un reflet fait le tour du métal, plus vite quand il court, et laisse une petite traîne. */
  #ring({ x, y }, side, pace) {
    for (let i = 0; i < 4; i++) {
      const a = this.clock * 2.2 - i * 0.2, px = Math.round(x + Math.cos(a) * RING * side), py = Math.round(y + Math.sin(a) * RING), big = i === 0 && pace > 130;
      this.g.fillStyle(i < 2 ? 0xffffff : this.tint).fillRect(px, py, 1, 1);
      if (big) this.g.fillRect(px - 1, py, 3, 1).fillRect(px, py - 1, 1, 3);
    }
  }
}
