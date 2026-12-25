import { TILE, DEPTH } from '../data/constants.js';

/**
 * Les courants d'air. Chacun remplit un rectangle : { x, y, w, h, lift, side, gust }.
 * `lift` : vitesse à laquelle il porte une écharpe gonflée ; `side` : poussée de côté ;
 * `gust` : [souffle, repos] en secondes, pour les vents qui se reprennent.
 */
export class Winds {
  constructor(scene, list = []) {
    this.scene = scene;
    this.clock = 0;
    this.list = list.map((d, i) => this.#stream({ phase: i * 0.7, ...d }));
  }

  #stream({ x, y, w, h, side = 0, lift = 0, gust, phase = 0, left = Infinity }) {
    const area = new Phaser.Geom.Rectangle(x * TILE, y * TILE, w * TILE, h * TILE), n = Math.min(26, Math.round(w * h / 9) + 5);
    const threads = Array.from({ length: n }, () => ({ x: area.x + Math.random() * area.width, y: area.y + Math.random() * area.height, pace: 0.7 + Math.random() * 0.7, long: 7 + Math.random() * 16 }));
    return { area, side, lift, gust, phase, left, power: left < Infinity ? 0 : 1, threads, g: this.scene.add.graphics().setDepth(DEPTH.propsFront) };
  }

  /** Un souffle passager, en pixels : le cri d'une girouette, la colère d'une nourrice. Rend le courant, qu'on peut déplacer. */
  puff({ x, y, w, h, side = 0, lift = 0 }, seconds) {
    const stream = this.#stream({ x: x / TILE, y: y / TILE, w: w / TILE, h: h / TILE, side, lift, left: seconds });
    this.list.push(stream);
    return stream;
  }

  /** Ce qui souffle à cet endroit : { lift, side }. */
  at(x, y) {
    let lift = 0, side = 0;
    for (const w of this.list) if (w.power > 0.3 && w.area.contains(x, y)) { lift = Math.max(lift, w.lift * w.power); side += w.side * w.power; }
    return { lift, side };
  }

  update(dt, player) {
    this.clock += dt;
    const { scrollX, scrollY, width, height } = this.scene.cameras.main;
    this.list = this.list.filter((w) => {
      if (w.left === Infinity) return true;
      w.left -= dt;
      w.power += ((w.left > 0 ? 1 : 0) - w.power) * Math.min(1, dt * 9);
      if (w.left > -0.4) return true;
      w.g.destroy();
      return false;
    });
    for (const w of this.list) {
      if (w.gust) { const [on, off] = w.gust, t = (this.clock + w.phase) % (on + off); w.power += ((t < on ? 1 : 0) - w.power) * Math.min(1, dt * 5); }
      const { area, g, threads } = w, seen = area.x < scrollX + width && area.right > scrollX && area.y < scrollY + height && area.bottom > scrollY;
      g.clear();
      if (!seen) continue;
      const up = w.lift ? 1 : 0, way = Math.sign(w.side), speed = Math.max(w.lift, Math.abs(w.side)) * 0.9;
      for (const s of threads) {
        if (up) { s.y -= speed * s.pace * w.power * dt; if (s.y < area.y) { s.y = area.bottom; s.x = area.x + Math.random() * area.width; } }
        else { s.x += way * speed * s.pace * w.power * dt; if (s.x < area.x || s.x > area.right) { s.x = way > 0 ? area.x : area.right; s.y = area.y + Math.random() * area.height; } }
        const edge = up ? Math.min(1, (s.y - area.y) / 40, (area.bottom - s.y) / 24) : Math.min(1, (s.x - area.x) / 30, (area.right - s.x) / 30);
        g.fillStyle(0xe8f4ff, Math.max(0, 0.34 * w.power * edge * s.pace));
        const long = Math.round(s.long * (0.4 + w.power)), x = Math.round(s.x), y = Math.round(s.y);
        // Un fil de vent n'est jamais droit : il se décale d'un pixel à mi-course.
        if (up) { g.fillRect(x, y, 1, long >> 1); g.fillRect(x + (s.pace > 1 ? 1 : -1), y + (long >> 1), 1, long >> 1); } else { g.fillRect(x, y, long, 1); g.fillRect(x + (way > 0 ? -long >> 1 : long), y + 1, long >> 1, 1); }
      }
    }
    player.wind = this.at(player.x, player.y - 16);
  }
}
