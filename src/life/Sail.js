import { snap } from '../core/viewport.js';

/** L'écharpe gonflée comme une voile, au-dessus d'Eon : dessinée pixel par pixel, à ses couleurs. */
export class Sail {
  constructor(scene, depth) { this.g = scene.add.graphics().setDepth(depth); this.open = 0; this.lean = 0; }

  update(dt, on, x, y, vx, style, time) {
    this.open += ((on ? 1 : 0) - this.open) * Math.min(1, dt * (on ? 13 : 18));
    this.lean += (Math.max(-1, Math.min(1, vx / 160)) - this.lean) * Math.min(1, dt * 7);
    const { g, open } = this;
    g.clear();
    if (open < 0.06) return;
    const [dark, mid, light] = style.colors, [odark, omid] = style.other ?? [dark, dark], half = Math.max(3, Math.round(19 * open)), tall = 11 * (0.5 + open * 0.5);
    const cx = snap(x), cy = snap(y - 17 * open);
    const dot = (c, px, py, h = 1) => g.fillStyle(c).fillRect(cx + px, Math.round(cy + py), 1, h);
    for (let i = -half; i <= half; i++) {
      const u = i / half, bow = Math.sqrt(Math.max(0, 1 - u * u)), flap = Math.sin(time * 0.02 + i * 0.5) * 0.6, slope = u * this.lean * 5;
      const top = -bow * tall + slope, under = -bow * (tall - 4.5) + 1.5 * Math.abs(Math.sin(u * 7.8)) + slope + flap, h = Math.max(2, Math.round(under - top) + 2), pane = Math.floor((u + 1) * 2.49) % 2;
      dot(pane ? omid : mid, i, top, h);
      dot(light, i, top);
      dot(pane ? odark : dark, i, top + h - 1);
    }
    // Les pans qui descendent jusqu'à ses mains.
    for (const s of [-1, 1]) for (let k = 0; k <= 8; k++) { const t = k / 8; dot(k % 3 ? mid : dark, Math.round(s * (half - 1) * (1 - t) + s * 4 * t), Math.round((s * this.lean * 5 + 1) * (1 - t) + (17 * open) * t)); }
  }

  setVisible(v) { this.g.setVisible(v); return this; }
}
