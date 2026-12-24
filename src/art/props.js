// Objets de décor. Chaque fonction renvoie un canvas prêt à devenir une texture.
import { paint, canvas, hash, wave, shade, css, rng } from './pixels.js';
import { FLAME } from './palette.js';

/** Colonne cannelée ; `broken` : sommet arraché. */
export function column(p, height, { broken = false, seed = 1 } = {}) {
  const W = 40;
  const mid = W / 2;
  return paint(W, height, (x, y) => {
    const fromBase = height - 1 - y;
    let half = 11;
    if (fromBase < 5) half = 18; else if (fromBase < 9) half = 15; else if (fromBase < 11) half = 12;
    if (!broken) {
      if (y < 5) half = 19; else if (y < 10) half = 16; else if (y < 13) half = 13;
    } else if (y < 4 + wave(x, 5, seed) * 20) return -1;
    const u = (x - mid + 0.5) / half;
    if (Math.abs(u) > 1) return -1;
    if (hash(x >> 1, y >> 1, seed) < 0.05 && Math.abs(u) > 0.8) return -1;
    let light = 0.72 - Math.abs(u + 0.35) * 0.55;
    if (half === 11 && (x + 1) % 5 === 0) light -= 0.2;
    if (fromBase % 38 === 20 && half === 11) light -= 0.35;
    if (half > 11 && (y < 13 ? y : fromBase) % 5 === 0) light += 0.12;
    if (fromBase < 40 + wave(x, 6, seed + 3) * 30 && hash(x >> 1, y >> 1, seed + 5) > 0.72) return p.moss[0];
    return shade(p.ruin, light, x, y);
  });
}

/** Grande arche en ogive avec rosace, posée au sol. */
export function arch(p, seed = 2) {
  const W = 120, H = 164, cx = 60;
  const inside = (x, y, r) => {
    const dx = Math.abs(x - cx);
    if (y > 92) return dx < r;
    const c = r * 0.62;
    return (dx + c) ** 2 + ((92 - y) * 0.92) ** 2 < (r + c) ** 2;
  };
  return paint(W, H, (x, y) => {
    if (inside(x, y, 34) || !inside(x, y, 55)) return -1;
    const frame = !inside(x, y, 38) ? 0 : 0.3;
    const edge = inside(x, y, 52) ? 0 : 0.2;
    if (x > 78 && y < 60 + wave(x, 7, seed) * 18) return -1;     // pan effondré
    const joint = y % 13 === 0 || (y > 92 && (x + (Math.floor(y / 13) % 2) * 8) % 17 === 0);
    const light = 0.42 + frame + edge - (joint ? 0.25 : 0) + (hash(x >> 3, Math.floor(y / 13), seed) - 0.5) * 0.2 - (x > cx ? 0.1 : 0);
    if (hash(x >> 1, y >> 1, seed + 1) > 0.9 && y > 104) return p.moss[0];
    return shade(p.ruin, light, x, y);
  });
}

/** Statue encapuchonnée sans visage, mains jointes. */
export function statue(p) {
  const W = 56, H = 104, cx = 28;
  return paint(W, H, (x, y) => {
    const dx = x - cx;
    const base = y > 90;
    if (base) {
      if (Math.abs(dx) > (y > 96 ? 26 : 22)) return -1;
      return shade(p.ruin, y === 91 || y === 97 ? 0.85 : 0.4 - Math.abs(dx) / 90, x, y);
    }
    const hood = (dx / 11) ** 2 + ((y - 17) / 15) ** 2 < 1;
    const half = y < 26 ? 0 : 9 + Math.min(1, (y - 26) / 14) * 7 + (y - 26) * 0.06;
    if (!hood && Math.abs(dx) > half) return -1;
    if (hood && ((dx - 1) / 6) ** 2 + ((y - 20) / 8) ** 2 < 1) return p.ruin[0];
    const hands = Math.abs(dx) < 5 && y > 44 && y < 53;
    let light = 0.62 - (dx + 14) / 60 + (hands ? 0.3 : 0);
    if (!hands && y > 30 && (x + Math.floor(y / 17)) % 6 === 0) light -= 0.2;
    if (Math.abs(Math.abs(dx) - (y - 34) * -0.5 - 9) < 1 && y > 32 && y < 52) light -= 0.25;
    if (hash(x >> 1, y >> 1, 4) > 0.93) return p.moss[0];
    return shade(p.ruin, light, x, y);
  });
}

export function stalactite(p, seed) {
  const h = 18 + Math.floor(hash(seed, 1) * 34);
  const w = 14 + Math.floor(hash(seed, 2) * 12);
  return paint(w, h, (x, y) => {
    const half = (w / 2) * (1 - y / h) ** 0.8 * (0.75 + 0.35 * hash(y >> 2, 0, seed));
    const u = (x - w / 2 + 0.5) / Math.max(0.6, half);
    if (Math.abs(u) > 1) return -1;
    return shade(p.stone, 0.55 - u * 0.25 - (y < 5 ? 0.2 : 0), x, y);
  });
}

export function chain(p, height) {
  return paint(5, height, (x, y) => {
    const k = y % 8;
    const flat = Math.floor(y / 8) % 2;
    if (flat) return x === 2 && k < 7 ? p.stone[4] : -1;
    const ring = (x === 1 || x === 3) ? k > 0 && k < 7 : x === 2 && (k === 0 || k === 7);
    return ring ? p.stone[x === 1 ? 5 : 3] : -1;
  });
}

/** Lianes d'algues qui pendent. */
export function vines(p, seed) {
  const c = canvas(30, 58);
  const ctx = c.getContext('2d');
  const r = rng(seed);
  for (let i = 0; i < 6; i++) {
    let x = 3 + r() * 24;
    const length = 14 + r() * 42;
    for (let y = 0; y < length; y++) {
      x += Math.sin(y * 0.22 + i) * 0.28;
      ctx.fillStyle = css(p.moss[y > length - 5 ? 2 : i % 2]);
      ctx.fillRect(Math.round(x), y, 1, 1);
      if (y % 5 === i % 5) ctx.fillRect(Math.round(x) + (y % 2 ? 1 : -2), y, 2, 1);
    }
  }
  return c;
}

/** Herbes pâles et corail mort. */
export function tuft(p, seed) {
  const c = canvas(22, 16);
  const ctx = c.getContext('2d');
  const r = rng(seed + 40);
  for (let i = 0; i < 9; i++) {
    const x0 = 3 + r() * 16;
    const h = 4 + r() * 11;
    const bend = (r() - 0.5) * 0.7;
    for (let y = 0; y < h; y++) {
      ctx.fillStyle = css(p.moss[y > h - 2 ? 3 : y > h * 0.5 ? 2 : 1]);
      ctx.fillRect(Math.round(x0 + bend * y * (y / h)), 15 - y, 1, 1);
    }
  }
  return c;
}

export function rubble(p, seed) {
  return paint(34, 14, (x, y) => {
    for (let k = 0; k < 5; k++) {
      const cx = 4 + hash(k, 1, seed) * 26;
      const size = 3 + hash(k, 2, seed) * 5;
      const dx = Math.abs(x - cx), dy = 14 - y;
      if (dx < size && dy <= size * 1.3 && dx + dy < size * 1.9) return shade(p.stone, 0.4 + dy / 26 - (x - cx) * 0.03, x, y);
    }
    return -1;
  });
}

export function platform(p, tiles) {
  const w = tiles * 16;
  return paint(w, 14, (x, y) => {
    const edge = Math.min(x, w - 1 - x);
    if (y < 6) {
      if (y > 3 && hash(x >> 1, y, 31) < 0.28) return -1;
      const moss = wave(x, 9, tiles) * 3 - 0.8;
      if (y < moss) return p.moss[y ? 1 : 2];
      if (x % 16 === 0) return p.stone[2];
      return p.stone[[6, 5, 4, 3, 2, 1][y]];
    }
    const bracket = edge > 3 && edge < 10 && y - 6 < edge - 3;
    if (bracket) return p.stone[2];
    return y < 6 + wave(x, 4, tiles + 7) * 7 - 2 && hash(x, 0, 32) > 0.55 ? p.moss[1] : -1;
  });
}

export function lantern(p) {
  return paint(28, 44, (x, y) => {
    const dx = Math.abs(x - 13.5);
    if (y > 39) return dx < 9 - (43 - y) ? shade(p.stone, 0.6 - (x - 9) * 0.03, x, y) : -1;
    if (y > 24) return dx < 2.5 + (y > 36 ? 2 : 0) ? p.stone[x < 13 ? 5 : 3] : -1;
    if (y > 21) return dx < 9 ? p.stone[y === 22 ? 6 : 4] : -1;         // coupe
    if (y > 7) return dx > 6.4 && dx < 8 && y > 9 ? p.stone[x < 13 ? 5 : 4] : -1; // montants
    if (y > 4) return dx < 10 - (7 - y) ? p.stone[y === 5 ? 6 : 4] : -1;
    return dx < 5 - (4 - y) * 1.3 ? p.stone[5] : -1;
  });
}

export function flameSheet(frames = 6) {
  const w = 12, h = 16;
  const sheet = canvas(w * frames, h);
  const ctx = sheet.getContext('2d');
  for (let f = 0; f < frames; f++) {
    const a = (f / frames) * Math.PI * 2;
    ctx.drawImage(paint(w, h, (x, y) => {
      const t = (h - y) / h;
      const cx = 5.5 + Math.sin(a + t * 4) * 1.7 * t;
      const half = Math.sin(Math.min(1, t * 1.5 + 0.12) * Math.PI * 0.62) * 5 * (1 - t * 0.82) * (0.92 + 0.12 * Math.sin(a * 2));
      const u = Math.abs(x - cx) / Math.max(0.1, half);
      if (u > 1) return -1;
      return FLAME[u < 0.35 && t < 0.55 ? 3 : u < 0.65 && t < 0.75 ? 2 : 1];
    }), f * w, 0);
  }
  return sheet;
}

export function stele(p) {
  return paint(26, 34, (x, y) => {
    const dx = Math.abs(x - 12.5);
    if (y > 29) return dx < 12 ? shade(p.stone, 0.55, x, y) : -1;
    if (y < 8 && dx ** 2 / 90 + (8 - y) ** 2 / 60 > 1) return -1;
    if (dx > 9.5) return -1;
    const glyph = y > 8 && y < 26 && dx < 6 && y % 4 !== 0 && hash(x >> 1, y >> 2, 71) > 0.5;
    return glyph ? 0x7fd3cf : shade(p.stone, 0.62 - (x - 5) * 0.022, x, y);
  });
}

export const DOOR = { width: 144, height: 186, open: 38, runes: [[-34, 34], [0, 20], [34, 34]] };

/** Encadrement de la Grande Porte (l'ouverture est transparente). */
export function doorFrame(p) {
  const { width: W, height: H, open } = DOOR;
  const cx = W / 2;
  const gate = (x, y, r) => {
    const dx = Math.abs(x - cx + 0.5);
    return y > 82 ? dx < r : (dx + r * 0.4) ** 2 + (82 - y) ** 2 < (r * 1.4) ** 2;
  };
  return paint(W, H, (x, y) => {
    if (gate(x, y, open)) return -1;
    const pillar = Math.abs(x - cx + 0.5) > 52;
    if (!gate(x, y, 60) && !(pillar && y > 50)) return -1;
    const rune = DOOR.runes.some(([rx, ry]) => (x - cx - rx) ** 2 + (y - ry) ** 2 < 30);
    if (rune) return p.stone[1];
    const ring = gate(x, y, open + 4);
    const joint = y > 82 ? y % 15 === 0 : (Math.floor(Math.atan2(82 - y, x - cx) * 9) & 1) && ring;
    let light = 0.4 + (ring ? 0.32 : 0) - (joint ? 0.2 : 0) - (x > cx ? 0.08 : 0);
    if (pillar) light = 0.62 - Math.abs(((x > cx ? x - 126 : x - 10) + 2) / 26) - (y % 26 === 0 ? 0.2 : 0);
    if (hash(x >> 1, y >> 1, 81) > 0.93 && y > 110) return p.moss[1];
    return shade(p.stone, light, x, y);
  });
}

/** Vantail : un œil clos gravé dans la pierre. */
export function doorLeaf(p) {
  const W = DOOR.open * 2, H = 156, cx = W / 2, ey = 66;
  return paint(W, H, (x, y) => {
    const dx = x - cx + 0.5;
    if (y < 52 && (Math.abs(dx) + 15) ** 2 + (52 - y) ** 2 > 53 ** 2) return -1;
    const lid = Math.sqrt(Math.max(0, 1 - (dx / 30) ** 2));
    const lower = ey + lid * 11;
    const upper = ey - lid * 15;
    const inEye = Math.abs(dx) < 30 && y > upper && y < lower;
    let light = 0.34 + (hash(Math.floor(y / 26), 0, 90) - 0.5) * 0.12;
    if (Math.abs(dx) < 1 && !inEye) light = 0.05;
    if (y % 26 === 0 && !inEye) light -= 0.18;
    if (inEye) {
      light = 0.42 + (y - upper) / 70;
      if (lower - y < 2.2) light = 0.05;
      if (y - upper < 1.6) light = 0.9;
    }
    // Cils et larmes gravées.
    if (Math.abs(dx) < 27 && y >= lower && y < lower + 7 && Math.floor(x + dx * 0.12 * (y - lower)) % 7 === 0) light = 0.06;
    if (Math.abs(Math.abs(dx) - 12) < 1 && y > lower + 8 && y < lower + 46) light = 0.08;
    return shade(p.stone, light, x, y);
  });
}
