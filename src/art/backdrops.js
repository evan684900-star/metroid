// Plans lointains (parallaxe), du ciel de caverne aux colonnes proches.
import { paint, canvas, hash, wave, shade, rng, css } from './pixels.js';

export const FAR_HEIGHT = 300;

export function sky(p, w, h) {
  return paint(w, h, (x, y) => {
    const dx = (x - w * 0.62) / (w * 0.75);
    const dy = (y - h * 0.36) / (h * 0.62);
    const glow = Math.exp(-(dx * dx + dy * dy) * 2.6);
    return shade(p.sky, glow * 0.86 + (wave(x + y * 2, 60, 3) - 0.5) * 0.07, x, y);
  });
}

const box = (x, y, cx, half, top) => Math.abs(x - cx) < half && y > top;
const spire = (x, y, cx, half, top, tip) => y > tip && y <= top && Math.abs(x - cx) < (half * (y - tip)) / (top - tip);

/** Cité lointaine : tours, flèches et viaducs noyés dans la brume. */
export function farCity(p) {
  const W = 720, H = FAR_HEIGHT;
  const r = rng(12);
  const towers = Array.from({ length: 15 }, (_, i) => ({
    cx: 24 + i * 48 + (r() - 0.5) * 22, half: 7 + r() * 13, top: 90 + r() * 110, tip: 26 + r() * 40, broken: r() > 0.62,
  }));
  return paint(W, H, (x, y) => {
    let inside = false;
    let lit = false;
    for (const t of towers) {
      const cut = t.broken ? wave(x, 5, t.cx | 0) * 16 : 0;
      if (box(x, y, t.cx, t.half, t.top + cut) || (!t.broken && spire(x, y, t.cx, t.half + 2, t.top, t.top - t.tip)) || box(x, y, t.cx, t.half + 3, t.top + 62)) {
        inside = true;
        const wx = Math.abs(x - t.cx);
        lit ||= wx < 2 && (y - t.top | 0) % 24 > 8 && (y - t.top | 0) % 24 < 17 && y > t.top + 6 && y < t.top + 80 && hash(t.cx | 0, (y - t.top) / 24 | 0, 2) > 0.55;
      }
    }
    // Viaduc.
    const span = ((x % 60) + 60) % 60 - 30;
    if (y > 214 && y < 224) inside = true;
    if (y >= 224 && !(span * span + (y - 252) ** 2 < 23 ** 2 || (Math.abs(span) < 23 && y > 252))) inside = true;
    if (!inside) return -1;
    if (lit) return 0x3b7378;
    return shade([p.far, 0x173743, p.mid], (y - 120) / 190, x, y);
  });
}

/** Rangée d'arcs brisés, de statues colossales et de murs. */
export function midRuins(p) {
  const W = 800, H = FAR_HEIGHT;
  return paint(W, H, (x, y) => {
    const cell = Math.floor(x / 100);
    const u = (x % 100) - 50;
    const kind = [0, 1, 0, 2, 0, 0, 1, 3][cell];
    const ground = 262 + wave(x, 30, 4) * 14;
    let inside = y > ground;
    if (kind === 0 || kind === 2) {
      const top = kind === 2 ? 128 + wave(x, 11, 6) * 50 : 96 + wave(x, 9, 7) * 9;
      const hole = y > 176 ? Math.abs(u) < 27 : (Math.abs(u) + 16) ** 2 + (176 - y) ** 2 < 43 ** 2;
      inside ||= y > top && Math.abs(u) < 47 && !hole;
      inside ||= Math.abs(Math.abs(u) - 40) < 7 && y > top - 14;
    } else if (kind === 1) {
      inside ||= Math.abs(u) < 12 && y > 60 + wave(x, 4, 8) * 14;
      inside ||= Math.abs(u) < 17 && ((y > 76 && y < 84) || y > 246);
    } else {
      // Colosse sans visage.
      const hood = (u / 21) ** 2 + ((y - 92) / 27) ** 2 < 1;
      const face = ((u - 3) / 11) ** 2 + ((y - 98) / 15) ** 2 < 1;
      const body = y > 106 && Math.abs(u) < 26 + Math.min(1, (y - 106) / 40) * 16;
      if (face) return 0x08161f;
      inside ||= hood || body;
    }
    if (!inside) return -1;
    return shade([p.mid, 0x0e2632, p.near], (y - 90) / 190, x, y);
  });
}

/** Piliers proches, répétés à la verticale comme à l'horizontale. */
export function nearPillars(p) {
  const W = 640, H = 128;
  const pillars = [[90, 20], [330, 13], [372, 13], [560, 24]];
  return paint(W, H, (x, y) => {
    for (const [cx, half] of pillars) {
      const wide = y < 14 ? half + 6 : y < 20 ? half + 3 : half;
      const dx = x - cx;
      if (Math.abs(dx) > wide || (hash(x >> 1, y >> 1, 9) < 0.12 && Math.abs(dx) > wide - 2)) continue;
      return shade([0x050d15, 0x081722, 0x0c212d], 0.55 - (dx / wide) * 0.4 - (y % 32 === 0 ? 0.35 : 0), x, y);
    }
    if ((x === 214 || x === 470) && y % 7 !== 0) return 0x0a1c26;
    if ((x === 213 || x === 215 || x === 469 || x === 471) && y % 14 > 2 && y % 14 < 7) return 0x0a1c26;
    return -1;
  });
}

/** Silhouettes noires de premier plan, floues par leur simplicité. */
export function foreground(p, seed) {
  const c = canvas(150, 60);
  const ctx = c.getContext('2d');
  const r = rng(seed + 90);
  ctx.fillStyle = css(p.void);
  for (let x = 0; x < 150; x++) {
    const h = Math.sin((x / 150) * Math.PI) * (16 + wave(x, 17, seed) * 16);
    ctx.fillRect(x, 60 - h, 1, h);
  }
  for (let i = 0; i < 16; i++) {
    const x0 = 22 + r() * 106;
    const h = 14 + r() * 26;
    const bend = (r() - 0.5) * 16;
    for (let k = 0; k < h; k++) ctx.fillRect(Math.round(x0 + bend * (k / h) ** 2), 48 - k, k > h * 0.6 ? 1 : 2, 1);
  }
  return c;
}
