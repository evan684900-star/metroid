const RED = [0x851d35, 0xc13a3f, 0xec7150];
const COUNT = 9, LENGTH = 3.1;

/** L'écharpe d'Eon : une petite corde simulée, dessinée pixel par pixel. */
export class Scarf {
  constructor(scene, x, y, depth) {
    this.life = 1;             // elle raccourcit avec la vie d'Eon
    this.shown = 1;
    this.g = scene.add.graphics().setDepth(depth);
    this.points = Array.from({ length: COUNT }, (_, i) => ({ x: x - i * 2, y: y + i, px: x - i * 2, py: y + i }));
  }

  reset(x, y) { this.points.forEach((p, i) => { p.x = p.px = x - i * 2; p.y = p.py = y + i; }); }

  update(time, dt, anchor, facing) {
    const { points } = this;
    const step = Math.min(dt, 1 / 30), t = time * 0.001;
    const breeze = Math.sin(t * 1.3) * 26 + Math.sin(t * 3.1 + 1) * 16;
    points[0].x = anchor.x; points[0].y = anchor.y;
    for (let i = 1; i < COUNT; i++) {
      const p = points[i], vx = (p.x - p.px) * 0.90, vy = (p.y - p.py) * 0.90;
      p.px = p.x; p.py = p.y;
      p.x += vx + (breeze - facing * 46) * (i / COUNT) * step * step * 7;
      p.y += vy + (190 + Math.sin(t * 6 - i * 0.9) * 120) * step * step;
    }
    for (let k = 0; k < 5; k++) for (let i = 1; i < COUNT; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, f = (d - LENGTH) / d;
      if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; b.x -= dx * f * 0.5; b.y -= dy * f * 0.5; }
    }
    this.shown += (this.life - this.shown) * Math.min(1, step * 5);
    this.#draw();
  }

  #draw() {
    const { g, points } = this;
    // La grille de l'écharpe suit celle d'Eon : le nœud ne tremble jamais sur son cou.
    const ox = points[0].x - Math.round(points[0].x), oy = points[0].y - Math.round(points[0].y);
    g.clear().setPosition(ox, oy);
    const done = new Set();
    const total = Math.round((COUNT - 1) * 4 * (0.3 + 0.7 * this.shown));
    for (let k = total; k >= 0; k--) {
      const i = Math.min(COUNT - 2, k >> 2), f = k / 4 - i, a = points[i], b = points[i + 1];
      const x = Math.round(a.x + (b.x - a.x) * f - ox), y = Math.round(a.y + (b.y - a.y) * f - oy), id = x * 8192 + y;
      if (done.has(id)) continue;
      done.add(id);
      const tail = k / total, wide = tail > 0.86 ? 1 : tail > 0.15 ? 3 : 2;
      g.fillStyle(RED[0]).fillRect(x, y + wide - 1, 1, 1);
      if (wide > 1) g.fillStyle(RED[1]).fillRect(x, y, 1, wide - 1);
      g.fillStyle(RED[tail > 0.8 ? 1 : 2]).fillRect(x, y - (wide > 2 ? 1 : 0), 1, 1);
    }
  }

  setVisible(v) { this.g.setVisible(v); return this; }
  setAlpha(v) { this.g.setAlpha(v); return this; }
}
