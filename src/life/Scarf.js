import { piece } from '../data/wardrobe.js';

const COUNT = 9, LENGTH = 3.1;
const num = (list) => list.map((c) => (typeof c === 'string' ? parseInt(c, 16) : c));
const RAINBOW = [['7a1430', 'c13a3f', 'f07a60'], ['8a4a10', 'e08a30', 'ffc870'], ['8a7010', 'e8cc40', 'fff4a0'], ['1c6030', '48b058', 'a0f090'], ['1c4a90', '4090e0', 'a0d8ff'], ['4a2080', '8a50d0', 'd0a0ff']].map(num);
const LAMPS = [0xffe070, 0xff6050, 0x70e0ff, 0xb0ff80];
const lerp = (a, b, t) => [16, 8, 0].reduce((n, k) => n | (Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k), 0);

/**
 * Les motifs : pour chaque point de l'écharpe (`k` : rang depuis le cou, `tail` : de 0
 * au cou à 1 au bout), les trois couleurs à poser : ombre, corps, lumière.
 */
const PATTERNS = {
  rayures: (st, k) => (Math.floor(k / 3) % 2 ? st.other : st.colors),
  damier: (st, k) => (Math.floor(k / 2) % 2 ? [st.other[1], st.colors[1], st.other[1]] : [st.colors[1], st.other[1], st.colors[2]]),
  arc: (st, k, tail, time) => RAINBOW[Math.floor(k / 4 + time * 1.5) % RAINBOW.length],
  feu: (st, k, tail, time) => { const f = 0.5 + 0.5 * Math.sin(time * 9 - k * 0.8); return tail > 0.75 ? [0x2c0c10, lerp(0x5c1410, 0xd84818, f), lerp(0xd84818, 0xffc848, f)] : [st.colors[0], lerp(st.colors[1], 0xff8030, f), st.colors[2]]; },
};

/** L'écharpe d'Eon : une petite corde simulée, dessinée pixel par pixel. */
export class Scarf {
  constructor(scene, x, y, depth) {
    this.life = 1;             // elle raccourcit avec la vie d'Eon
    this.shown = 1;
    this.g = scene.add.graphics().setDepth(depth);
    this.points = Array.from({ length: COUNT }, (_, i) => ({ x: x - i * 2, y: y + i, px: x - i * 2, py: y + i }));
    this.wear({});
  }

  /** Change d'écharpe : `worn` est la tenue d'Eon. */
  wear(worn) {
    const { colors, other, length = 1, pattern, thin, glow } = piece(worn, 'echarpe');
    this.style = { colors: num(colors), other: other && num(other), length, pattern, thin, glow };
    this.link = LENGTH * length;
    return this;
  }

  reset(x, y) { this.points.forEach((p, i) => { p.x = p.px = x - i * 2; p.y = p.py = y + i; }); }

  update(time, dt, anchor, facing) {
    const { points, link } = this;
    const step = Math.min(dt, 1 / 30), t = time * 0.001, ripple = this.style.pattern === 'algue' ? 2.4 : 1;
    const breeze = Math.sin(t * 1.3) * 26 + Math.sin(t * 3.1 + 1) * 16;
    points[0].x = anchor.x; points[0].y = anchor.y;
    for (let i = 1; i < COUNT; i++) {
      const p = points[i], vx = (p.x - p.px) * 0.90, vy = (p.y - p.py) * 0.90;
      p.px = p.x; p.py = p.y;
      p.x += vx + (breeze - facing * 46) * (i / COUNT) * step * step * 7;
      p.y += vy + (190 / Math.sqrt(this.style.length) + Math.sin(t * 6 - i * 0.9) * 120 * ripple) * step * step;
    }
    for (let k = 0; k < 5; k++) for (let i = 1; i < COUNT; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, f = (d - link) / d;
      if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; b.x -= dx * f * 0.5; b.y -= dy * f * 0.5; }
    }
    this.shown += (this.life - this.shown) * Math.min(1, step * 5);
    this.clock = t;
    this.#draw();
  }

  #draw() {
    const { g, points, style } = this, { pattern, thin } = style, time = this.clock ?? 0;
    // La grille de l'écharpe suit celle d'Eon : le nœud ne tremble jamais sur son cou.
    const ox = points[0].x - Math.round(points[0].x), oy = points[0].y - Math.round(points[0].y);
    g.clear().setPosition(ox, oy);
    const done = new Set(), per = Math.max(4, Math.ceil(this.link * 1.3));
    const total = Math.round((COUNT - 1) * per * (0.3 + 0.7 * this.shown)), paint = PATTERNS[pattern];
    const at = (k) => { const i = Math.min(COUNT - 2, Math.floor(k / per)), f = k / per - i, a = points[i], b = points[i + 1]; return [Math.round(a.x + (b.x - a.x) * f - ox), Math.round(a.y + (b.y - a.y) * f - oy)]; };
    const dot = (c, x, y, w = 1, h = 1) => g.fillStyle(c).fillRect(x, y, w, h);
    for (let k = total; k >= 0; k--) {
      const [x, y] = at(k), id = x * 8192 + y;
      if (done.has(id)) continue;
      done.add(id);
      const tail = k / total, wide = thin || tail > 0.86 ? 1 : tail > 0.15 ? 3 : 2, step = (k * 4) / per;
      if (pattern === 'fantome' && tail > 0.25 && (x + y + Math.floor(time * 6)) % 3 < tail * 2.2) continue;
      const [dark, mid, light] = paint ? paint(style, step, tail, time) : style.colors;
      dot(dark, x, y + wide - 1);
      if (wide > 1) dot(mid, x, y, 1, wide - 1);
      dot(tail > 0.8 && !paint ? mid : light, x, y - (wide > 2 ? 1 : 0));
      if (pattern === 'double' && tail > 0.3) { const drop = Math.round((tail - 0.3) * 9); dot(dark, x, y + wide + drop); dot(mid, x, y + wide + drop - 1); }
      if (pattern === 'etoiles' && (k * 7 + 3) % 11 === 0) dot(Math.sin(time * 4 + k) > 0 ? 0xffffff : 0x9cb0ff, x, y);
      if (pattern === 'algue' && k % 5 === 2 && tail > 0.2) { dot(mid, x, y + wide, 1, 2); dot(light, x, y - 2); }
    }
    if (pattern === 'franges') for (let k = Math.round(total * 0.3); k <= total; k += 3) { const [x, y] = at(k); dot(style.colors[1], x, y + 2, 1, 2 + (k % 2)); dot(style.colors[2], x, y + 4 + (k % 2)); }
    if (pattern === 'guirlande') for (let k = 4, n = 0; k <= total; k += 5, n++) { const [x, y] = at(k), on = Math.floor(time * 3 + n) % 3 > 0; dot(on ? LAMPS[n % 4] : 0x4a4038, x, y + 2, 1, 2); if (on) dot(0xffffff, x, y + 2); }
  }

  setVisible(v) { this.g.setVisible(v); return this; }
  setAlpha(v) { this.g.setAlpha(v); return this; }
  setDepth(d) { this.g.setDepth(d); return this; }
}
