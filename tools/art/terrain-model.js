// Peint une salle entière : sols, murs, plafonds, et les murs du fond avec
// leurs fenêtres. On construit un relief (hauteur de chaque pierre), on
// l'éclaire, puis on le pose en aplats de couleur.
import { RAMPS } from './ramps.js';
import { vnoise } from './sculpt.js';

const T = 16;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y = 0, s = 0) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const fbm = (x, y, s) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 3) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 7) * 0.15;

/** Distance euclidienne approchée au plus proche pixel valant `target`, plafonnée. */
function distance(map, W, H, target, cap = 90) {
  const d = new Float32Array(W * H);
  const D = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = map[i] === target ? 0 : cap;
  const pass = (y0, y1, dy, x0, x1, dx) => {
    for (let y = y0; y !== y1; y += dy) for (let x = x0; x !== x1; x += dx) {
      const i = y * W + x; let v = d[i]; if (!v) continue;
      const px = x - dx, py = y - dy, okx = px >= 0 && px < W, oky = py >= 0 && py < H;
      if (okx) v = Math.min(v, d[i - dx] + 1);
      if (oky) { v = Math.min(v, d[i - dy * W] + 1); if (okx) v = Math.min(v, d[i - dy * W - dx] + D); if (x + dx >= 0 && x + dx < W) v = Math.min(v, d[i - dy * W + dx] + D); }
      d[i] = v;
    }
  };
  pass(0, H, 1, 0, W, 1); pass(H - 1, -1, -1, W - 1, -1, -1); pass(0, H, 1, W - 1, -1, -1); pass(H - 1, -1, -1, 0, W, 1);
  return d;
}

/** Appareillage : assises de hauteurs variées, pierres de largeurs variées. */
function courses(H, W, seed, [hMin, hMax], [wMin, wMax]) {
  const rowOf = new Int16Array(H + 64), rowY = [], rowH = [], cuts = [];
  for (let y = 0, r = 0; y < H + 40; r++) {
    const h = Math.round(hMin + hash(r, 1, seed) * (hMax - hMin));
    rowY.push(y); rowH.push(h);
    for (let k = 0; k < h && y + k < rowOf.length; k++) rowOf[y + k] = r;
    const c = new Int16Array(W + 80); let x = 0, i = 0;
    while (x < W + 40) { const w = Math.round(wMin + hash(i, r, seed + 2) ** 1.3 * (wMax - wMin)); for (let k = 0; k < w && x + k < c.length; k++) c[x + k] = x; c[x] = x; x += w; i++; }
    cuts.push(c); y += h;
  }
  return (x, y) => {
    const r = rowOf[y], c = cuts[r], x0 = c[x]; let x1 = x; while (x1 < c.length - 1 && c[x1] === x0) x1++;
    return { r, id: x0, dx0: x - x0, dx1: x1 - 1 - x, dy0: y - rowY[r], dy1: rowY[r] + rowH[r] - 1 - y, w: x1 - x0, h: rowH[r] };
  };
}

function shade(height, W, H, { lightAt, matAt, tones, seed, rough = 0.6 }) {
  const px = new Uint32Array(W * H);
  const tone = new Int8Array(W * H).fill(-1), mats = new Uint8Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const m = matAt(i, x, y); if (!m) continue;
    const h = height[i];
    const gx = (x < W - 1 && matAt(i + 1, x + 1, y) ? height[i + 1] : h) - (x && matAt(i - 1, x - 1, y) ? height[i - 1] : h);
    const gy = (y < H - 1 && matAt(i + W, x, y + 1) ? height[i + W] : h) - (y && matAt(i - W, x, y - 1) ? height[i - W] : h);
    // Lumière venant du haut à gauche.
    const nx = -gx, ny = -gy, nz = 2.2, len = Math.hypot(nx, ny, nz);
    const dif = Math.max(0, (nx * -0.5 + ny * -0.72 + nz * 0.52) / len);
    const L = lightAt(i, x, y, dif);
    const n = (vnoise(x / 2.6, y / 2.6, seed) * 0.6 + vnoise(x / 6.5, y / 6.5, seed + 9) * 0.4 - 0.5) * rough;
    const N = RAMPS[m].colors.length;
    mats[i] = m; tone[i] = clamp(Math.floor(L * (N - 0.2) + n), 0, N - 1);
  }
  // Nettoyage des pixels orphelins, puis couleurs.
  const out = tone.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (tone[i] < 0) continue;
    const a = tone[i - 1], b = tone[i + 1], c = tone[i - W], d = tone[i + W];
    if (a === b && b === c && c === d && a >= 0 && mats[i - 1] === mats[i]) out[i] = a;
    else if (tone[i] !== a && tone[i] !== b && tone[i] !== c && tone[i] !== d && a >= 0 && mats[i - 1] === mats[i]) out[i] = Math.round((tone[i] + a) / 2);
  }
  for (let i = 0; i < px.length; i++) {
    if (tone[i] < 0) continue;
    const c = (tones?.[mats[i]] ?? RAMPS[mats[i]].colors)[out[i]];
    px[i] = (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0;
  }
  return px;
}

function toCanvas(px, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer), W, H), 0, 0);
  return c;
}

/** `grid` : { width, height, solid(x, y) }, en tuiles. */
const palette = (tones) => tones && Object.fromEntries(Object.entries(tones).map(([k, v]) => [k, v.split(' ').map((c) => parseInt(c, 16))]));

export function paintTerrain(grid, { seed = 1, theme } = {}) {
  const tones = palette(theme?.terrain);
  const W = grid.width * T, H = grid.height * T;
  const solidT = (x, y) => grid.solid(clamp(x, 0, grid.width - 1), clamp(y, 0, grid.height - 1));
  const base = new Uint8Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) base[i] = solidT(x >> 4, y >> 4) ? 1 : 0;
  const d0 = distance(base, W, H, 0, 40);
  // Profondeur sous le sol le plus proche au-dessus, et hauteur au-dessus du plafond.
  const under = new Uint8Array(W * H).fill(255), above = new Uint8Array(W * H).fill(255);
  for (let x = 0; x < W; x++) {
    let k = 255; for (let y = 0; y < H; y++) { const i = y * W + x; if (!base[i]) k = 0; else { under[i] = k; if (k < 255) k++; } }
    k = 255; for (let y = H - 1; y >= 0; y--) { const i = y * W + x; if (!base[i]) k = 0; else { above[i] = k; if (k < 255) k++; } }
  }
  // Rive : le dessus reste plat (les pieds d'Eon s'y posent), le reste s'effrite.
  const mask = base.slice();
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    if (!base[i] || under[i] < 9) continue;
    const bite = (fbm(x / 9, y / 9, seed + 20) - 0.44) * (above[i] < 14 ? 15 : 13);
    if (d0[i] <= bite) mask[i] = 0;
  }
  // Les dalles de couronnement débordent un peu dans le vide.
  const lip = new Uint8Array(W * H);
  for (let ty = 0; ty < grid.height; ty++) for (let tx = 0; tx < grid.width; tx++) {
    if (!solidT(tx, ty) || solidT(tx, ty - 1)) continue;
    for (const s of [-1, 1]) if (!solidT(tx + s, ty) && !solidT(tx + s, ty - 1)) {
      const reach = 2 + Math.floor(hash(tx, ty, 5) * 2);
      for (let k = 1; k <= reach; k++) for (let y = 0; y < 8; y++) { const x = s > 0 ? tx * T + 15 + k : tx * T - k; if (x >= 0 && x < W) { const i = (ty * T + y) * W + x; if (!(k === reach && (y === 0 || y > 5))) { mask[i] = 1; lip[i] = 1; under[i] = y; } } }
    }
  }
  const dist = distance(mask, W, H, 0, 90);
  const wall = courses(H, W, seed, [9, 15], [13, 34]);
  const big = courses(H, W, seed + 50, [20, 30], [34, 64]);
  const cap = courses(8, W, seed + 80, [40, 40], [17, 33]);

  const height = new Float32Array(W * H), lum = new Float32Array(W * H), mat = new Uint8Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    if (!mask[i]) continue;
    const d = dist[i], u = under[i];
    let h = 0, L = 1, m = 1;
    if (u < 9) {
      // Dalle de couronnement
      const s = cap(x, 0), e = Math.min(s.dx0, s.dx1 + 1, 8 - u);
      h = 6 + Math.min(2, e) * 1.1 + hash(s.id, 3, seed) * 0.8 + fbm(x / 7, y / 7, seed + 4) * 1.6;
      if (s.dx0 === 0 && !lip[i]) h -= 3.4;
      L = 1.16 - u * 0.045 + (hash(s.id, 4, seed) - 0.5) * 0.12;
      if (u === 0) L += 0.16;
      if (u > 6) L -= 0.34;
    } else if (u < 27 && d > 5 && hash(Math.floor(x / 176), Math.floor((y - u) / 16), seed + 60) > 0.52) {
      // Frise d'arcatures aveugles sous certaines dalles
      const fx = (x % 16) - 7.5, fy = u - 9; // 0..17
      const arch = fy > 9 ? Math.abs(fx) - 5 : Math.hypot(Math.abs(fx) + 4.5, 9.5 - fy) - 9.5;
      h = arch < 0 ? 1 + Math.max(-2, arch) * -0.2 : 5 + Math.min(1.5, arch) * 1.2;
      if (fy > 15) h = 7; if (fy === 0) h = 3;
      L = arch < 0 ? 0.42 + fy * 0.012 : 0.86; h += fbm(x / 5, y / 5, seed + 5) * 1.4;
      if (hash(Math.floor(x / 16), y - u, seed + 61) > 0.82) { L -= 0.1; h -= fbm(x / 4, y / 4, seed + 62) * 5; }
    } else {
      const s = wall(x, y), e = Math.min(s.dx0, s.dx1 + 1, s.dy0, s.dy1 + 1);
      const r = hash(s.id, s.r, seed + 6);
      h = 2 + Math.min(2.4, e) * 1.25 + r * 2.4 + fbm(x / 6, y / 6, seed + 7) * 2.6;
      if (s.dx0 === 0 || s.dy0 === 0) h -= 1.6;
      const corner = Math.min(s.dx0, s.dx1) + Math.min(s.dy0, s.dy1); if (corner < 2) h -= 2;
      L = 0.98 + (r - 0.5) * 0.26;
      if (r > 0.94 && d > 8 && d < 46) { h = 0.5 + fbm(x / 4, y / 4, 9); L = 0.36; }      // pierre tombée
      // Au cœur du massif, la pierre se perd dans le noir.
      const deep = step(12, 52, d + (fbm(x / 26, y / 26, seed + 8) - 0.5) * 30);
      if (deep > 0) { const b = big(x, y), be = Math.min(b.dx0, b.dx1 + 1, b.dy0, b.dy1 + 1); const hb = 2 + Math.min(3, be) * 0.9 + fbm(x / 12, y / 12, 3) * 3; h = h * (1 - deep) + hb * deep; L *= 1 - deep * 0.80; }
    }
    // Fissures : lignes de crête d'un bruit déformé.
    const wx = x + (vnoise(x / 13, y / 13, 41) - 0.5) * 16, wy = y + (vnoise(x / 13, y / 13, 43) - 0.5) * 16;
    const cr = Math.abs(vnoise(wx / 34, wy / 34, seed + 44) - 0.5);
    if (cr < 0.012 && vnoise(x / 40, y / 40, seed + 45) > 0.5) { h -= 3; L -= 0.18; }
    // Orientation : ce qui regarde vers le bas reçoit peu de lumière.
    if (above[i] < 26 && u > 9) L *= 0.60 + 0.40 * (above[i] / 26) - (above[i] < 3 ? 0.06 : 0);
    // Coulures d'humidité
    if (u >= 9 && u < 90) { const s = vnoise(x / 4.5, y / 60, seed + 46); if (s > 0.66) L -= (s - 0.66) * 1.1 * (1 - u / 90); }
    if (d < 1.5 && u > 1) L += 0.08;
    // Mousse : manteau sur les dalles, rideaux qui pendent
    const damp = fbm(x / 62, y / 90, seed + 30);
    const reach = (damp - 0.40) * 46 + vnoise(x / 3.2, 0, seed + 31) * 9 - 2 + vnoise(x / 9, y / 50, seed + 32) * 10 - 5;
    if (u < 255 && u < reach && above[i] > 5) {
      m = 3; const clump = vnoise(x / 2.4, y / 1.7, seed + 33);
      if (u > reach * 0.55 && clump < 0.40) m = 1;
      else { h += 1.6 + clump * 4; L = 1.02 - u * 0.020 + (clump - 0.5) * 0.25 - (u > reach - 3 ? 0.12 : 0); if (u === 0) L += 0.12; }
    } else if (d < 9 && u > 40 && fbm(x / 20, y / 20, seed + 34) > 0.64 && vnoise(x / 2.5, y / 2, seed + 35) > 0.42) { m = 3; h += 2; L = 0.52; }
    height[i] = h; lum[i] = L; mat[i] = m;
  }
  const px = shade(height, W, H, {
    seed, tones, matAt: (i) => mat[i],
    lightAt: (i, x, y, dif) => { const near = 1 - step(0, 70, dist[i]) * 0.45; return clamp((0.10 + dif * 0.86) * lum[i] * near * (mat[i] === 3 ? 0.92 : 0.86)); },
  });
  // Brins d'herbe : dépassent du sol sans gêner les pieds.
  const put = (x, y, m, t) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const c = (tones?.[m] ?? RAMPS[m].colors)[clamp(t, 0, RAMPS[m].colors.length - 1)]; px[y * W + x] = (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0; };
  for (let x = 1; x < W - 1; x++) for (let y = 1; y < H; y++) {
    const i = y * W + x; if (!base[i] || base[i - W]) continue;
    const damp = fbm(x / 62, y / 90, seed + 30); if (damp < 0.44) continue;
    const n = Math.floor((vnoise(x / 5, y, seed + 36) * 5 + hash(x, y, 37) * 3 - 3.4) * (damp > 0.55 ? 1.25 : 0.8));
    for (let k = 1; k <= n; k++) put(x + (k > 3 ? (hash(x, 1, 38) > 0.5 ? 1 : -1) : 0), y - k, 3, 1 + Math.round((k / n) * 2.4) + (hash(x, 2, 39) > 0.8 ? 1 : 0));
  }
  return toCanvas(px, W, H);
}

/** Murs du fond. `walls` : [{ x, y, w, h, windows: [[x, y, largeur, hauteur]], ruin }], en tuiles. */
export function paintWalls(grid, walls, { seed = 5, theme } = {}) {
  const W = grid.width * T, H = grid.height * T;
  const mask = new Uint8Array(W * H), frame = new Float32Array(W * H).fill(99), rect = new Uint8Array(W * H);
  walls.forEach((w, n) => {
    const x0 = w.x * T, y0 = w.y * T, x1 = x0 + w.w * T, y1 = y0 + w.h * T;
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
      const i = y * W + x; let open = 99;
      for (const [wx, wy, ww, wh] of w.windows ?? []) {
        const hw = ww * T / 2, cx = (wx + ww / 2) * T - 0.5, spring = wy * T + hw * 1.35, bottom = (wy + wh) * T;
        const ax = Math.abs(x - cx), c = hw * 0.7;
        let s = y > spring ? ax - hw : Math.hypot(ax + c, spring - y) - (hw + c);
        s = Math.max(s, y - bottom);
        // Meneaux et rose
        if (s < 0 && ww >= 3) { const mull = Math.min(Math.abs(ax) - 1.5, Math.abs(Math.hypot(ax, y - spring + hw * 0.25) - hw * 0.42) - 1.5); const gone = vnoise(x / 15, y / 15, seed + n * 7 + wx) > 0.56; if (!gone && y > spring && ax < 1.6) s = 1; if (!gone && y <= spring + hw * 0.2 && mull < 0) s = 1; if (!gone && y > spring && (y - spring | 0) % 44 < 2) s = 1; }
        open = Math.min(open, s);
      }
      let ok = open > 0;
      if (w.ruin) { const edge = w.ruin * T + (fbm(x / 34, 1, seed + n) - 0.5) * 150 + (fbm(x / 7, y / 7, seed + n + 3) - 0.5) * 26; if (y - y0 < edge) ok = false; }
      if (w.fade) { const e = Math.min(x - x0, x1 - 1 - x); if (e < 30 + (fbm(y / 20, 2, seed + n) - 0.5) * 70) ok = ok && e > 14 + (fbm(y / 9, x / 9, seed) - 0.5) * 50; }
      if (ok) { mask[i] = 1; frame[i] = open; rect[i] = n + 1; }
    }
  });
  const dist = distance(mask, W, H, 0, 60);
  const wall = courses(H, W, seed, [14, 22], [24, 52]);
  const height = new Float32Array(W * H), lum = new Float32Array(W * H), mat = new Uint8Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    if (!mask[i]) continue;
    const s = wall(x, y), e = Math.min(s.dx0, s.dx1 + 1, s.dy0, s.dy1 + 1), r = hash(s.id, s.r, seed + 6), f = frame[i];
    let h = 2 + Math.min(1.6, e) * 0.9 + r * 1.2 + fbm(x / 9, y / 9, seed) * 2, L = 0.66 + (r - 0.5) * 0.16, m = 2;
    if (f < 9) { h = 5 + Math.abs(f - 4.5) * -0.7 + (f < 2 ? 2.4 : 0); L = 0.92 - f * 0.02; if ((y + (x >> 5)) % 15 === 0 && f > 1) h -= 2; }
    else if (f < 11) L -= 0.24;
    // Pilastre toutes les dix tuiles
    const px = Math.abs(((x + 80) % 160) - 80); if (px < 9 && f > 12) { h = 6 + Math.sqrt(Math.max(0, 81 - px * px)) * 0.55; L = 0.82; if (y % 58 < 2) h -= 3; } else if (px < 12 && f > 12) L -= 0.2;
    if (r > 0.95 && f > 12) { L = 0.26; h = 0; }
    const wx = x + (vnoise(x / 13, y / 13, 41) - 0.5) * 20, cr = Math.abs(vnoise(wx / 44, y / 44, seed + 44) - 0.5); if (cr < 0.010) { h -= 3; L -= 0.2; }
    const wet = vnoise(x / 6, y / 90, seed + 46); if (wet > 0.6) L -= (wet - 0.6) * 0.7;
    if (dist[i] < 3) L += 0.12;
    if (fbm(x / 30, y / 40, seed + 30) + (f < 11 ? 0.05 : 0) > 0.63 && vnoise(x / 2.8, y / 2.2, seed + 33) > 0.45) { m = 3; L = 0.40; h += 2; }
    height[i] = h; lum[i] = L; mat[i] = m;
  }
  const dark = palette(theme?.wall) ?? { 3: [0x070d18, 0x0b1a22, 0x10282a, 0x163630, 0x1e4636, 0x28563c], 2: [0x060814, 0x0a0d20, 0x0f1530, 0x15203f, 0x1d2f50, 0x284262, 0x3a5a76] };
  return toCanvas(shade(height, W, H, { seed, tones: dark, matAt: (i) => mat[i], lightAt: (i, x, y, dif) => clamp((0.12 + dif * 0.9) * lum[i]) }), W, H);
}

/** Ciel de caverne : une trouée de lumière dans la voûte, posée en grands aplats. */
export function paintSky(W = 640, H = 360) {
  const colors = [0x070a1e, 0x0a1130, 0x0e1b42, 0x152a54, 0x1d3e66, 0x295878, 0x3b7a8c, 0x5c9f9f, 0x8cc4b2, 0xc4e2c4];
  const px = new Uint32Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const wx = x + (fbm(x / 70, y / 40, 3) - 0.5) * 90, wy = y + (fbm(x / 60, y / 36, 4) - 0.5) * 60;
    const a = Math.hypot((wx - W * 0.62) / (W * 0.42), (wy - H * 0.36) / (H * 0.52));
    const shaft = Math.exp(-(((x - W * 0.62 + (y - H * 0.3) * 0.28) / (46 + y * 0.30)) ** 2)) * step(H * 0.95, H * 0.1, y) * 0.34;
    let v = Math.exp(-a * a * 1.7) * 0.60 + shaft * 0.9 + 0.05 + (fbm(x / 40, y / 13, 5) - 0.5) * 0.13;
    // Voûte rocheuse en surplomb
    const roof = 30 + fbm(x / 44, 0, 6) * 74 + (fbm(x / 9, 0, 7) - 0.5) * 34 - Math.exp(-(((x - W * 0.6) / 120) ** 2)) * 80;
    if (y < roof) v = Math.min(v * 0.42, 0.11 + (roof - y < 3 ? 0.10 : 0) + (fbm(x / 12, y / 8, 8) - 0.5) * 0.14);
    const c = colors[clamp(Math.floor(v * colors.length + (vnoise(x / 3, y / 2, 2) - 0.5) * 0.5), 0, colors.length - 1)];
    px[i] = (0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0;
  }
  return toCanvas(px, W, H);
}

/** Ce qu'il faut poser sur `open` pour obtenir `closed` : le mur de mémoire, au pixel près. */
export function difference(open, closed) {
  const W = open.width, H = open.height, read = (c) => new Uint32Array(c.getContext('2d').getImageData(0, 0, W, H).data.buffer);
  const a = read(open), b = read(closed); let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) b[i] = 0; else { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const full = toCanvas(b, W, H), c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
  c.getContext('2d').drawImage(full, -x0, -y0);
  return { canvas: c, x: x0, y: y0 };
}
