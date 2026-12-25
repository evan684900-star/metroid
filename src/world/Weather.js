import { DEPTH } from '../data/constants.js';
import { WEATHER } from '../data/weather.js';
import { view, snap } from '../core/viewport.js';
import { settings } from '../core/settings.js';

const AMOUNT = { toutes: 1, moins: 0.4, aucune: 0 };
const LOOKS = { grain: [0], spore: [1], braise: [2, 1], feuille: [3, 4, 5, 6], cendre: [7, 8], eclat: [9, 10, 11, 10], flou: [12], flocon: [1] };
const EDGE = 20, REACH = 34;
const wrap = (v, size) => ((v % size) + size) % size;
const any = (list) => list[Math.floor(Math.random() * list.length)];

/**
 * Tout ce qui flotte dans l'air. Chaque grain a sa place dans le monde : la caméra
 * passe devant, et le souffle d'Eon qui court l'écarte. Une couche = un seul dessin.
 */
export class Weather {
  constructor(scene, room) {
    this.scene = scene;
    this.full = true;
    this.layers = (WEATHER[room.id] ?? WEATHER.seuil).map((spec) => this.#layer(spec));
  }

  /** Part des grains affichés : le réglage du joueur, et la santé de sa machine. */
  get share() { return AMOUNT[settings.get('particles')] * (this.full ? 1 : 0.35); }
  get shown() { return this.layers.some((l) => l.grains.some((g) => g.bob.visible)); }

  setQuality(full) {
    this.full = full;
    for (const l of this.layers) this.#fill(l);
  }

  #layer(spec) {
    const depth = spec.glow ? DEPTH.glow : spec.plane > 1 ? DEPTH.foreground - 1 : spec.plane < 1 ? DEPTH.beams : DEPTH.terrain - 1;
    const sheet = this.scene.add.blitter(0, 0, 'air').setScrollFactor(0).setDepth(depth);
    if (spec.glow) sheet.setBlendMode(Phaser.BlendModes.ADD);
    const layer = { spec, sheet, frames: LOOKS[spec.look], grains: [] };
    this.#fill(layer);
    return layer;
  }

  /** Autant de grains que l'écran en demande ; les surnuméraires se cachent. */
  #fill({ spec, sheet, frames, grains }) {
    const wanted = Math.round(spec.many * Math.min(2.4, (view.width * view.height) / (480 * 270)) * this.share);
    while (grains.length < wanted) {
      const bob = sheet.create(0, 0, frames[0]);
      bob.tint = any(spec.tint);
      grains.push({ bob, x: Math.random() * 4000, y: Math.random() * 4000, vx: 0, vy: 0, turn: Math.random() * 100, pace: 0.6 + Math.random() * 0.8, size: bob.frame.width / 2 });
    }
    grains.forEach((g, i) => { g.bob.visible = i < wanted; });
  }

  resize() { for (const l of this.layers) this.#fill(l); }

  /** Un coup de vent soudain : dash, chute lourde, onde. */
  gust(x, y, vx, vy, radius = 70) {
    const { scrollX, scrollY } = this.scene.cameras.main;
    for (const { spec, grains } of this.layers) if (spec.plane === 1) for (const g of grains) {
      const dx = g.bob.x + g.size + scrollX - x, dy = g.bob.y + g.size + scrollY - y, near = 1 - Math.hypot(dx, dy) / radius;
      if (near > 0) { g.vx += (vx + dx * 2) * near; g.vy += (vy + dy * 2) * near; }
    }
  }

  update(dt, scrollX, scrollY, player) {
    const w = view.width + EDGE * 2, h = view.height + EDGE * 2, { x: speed, y: rise } = player.body.velocity;
    const moving = Math.hypot(speed, rise) > 90, px = player.x - scrollX, py = player.y - 18 - scrollY, calm = Math.exp(-2.6 * dt);
    for (const { spec, frames, grains } of this.layers) {
      const { plane, fall, drift, sway, alpha, pulse, spin } = spec;
      for (const g of grains) {
        const { bob } = g;
        if (!bob.visible) break;
        g.turn += dt * g.pace;
        g.x += (drift * g.pace + g.vx) * dt;
        g.y += (fall * g.pace + g.vy) * dt;
        g.vx *= calm;
        g.vy *= calm;
        const x = wrap(g.x - scrollX * plane + Math.sin(g.turn * 1.3) * sway, w) - EDGE, y = wrap(g.y - scrollY * plane, h) - EDGE;
        if (moving && plane === 1) {
          const near = 1 - Math.hypot(x - px, y - py) / REACH;
          if (near > 0) { g.vx += speed * near * dt * 7; g.vy += (rise * 0.6 - 30) * near * dt * 7; }
        }
        bob.x = snap(x - g.size);
        bob.y = snap(y - g.size);
        const breath = pulse ? (0.5 + 0.5 * Math.sin(g.turn * pulse * 2.4)) ** 2 : 0.55 + 0.45 * Math.sin(g.turn * 0.9);
        bob.alpha = alpha * breath;
        if (frames.length > 1) bob.setFrame(frames[Math.floor(g.turn * (spin ?? 4)) % frames.length]);
      }
    }
  }
}
