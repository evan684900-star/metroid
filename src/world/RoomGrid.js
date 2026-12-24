// Transforme la description d'une salle en grille de tuiles.
export const EMPTY = -1;
export const SOLID = 0;
export const PLATFORM = 1;

const noise = (x, seed) => {
  const at = (i) => { let n = (Math.imul(i, 374761393) + Math.imul(seed | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
  return at(i) * (1 - t) + at(i + 1) * t;
};

export class RoomGrid {
  constructor(room) {
    this.width = room.width;
    this.height = room.height;
    this.rows = Array.from({ length: room.height }, () => new Array(room.width).fill(SOLID));
    this.platforms = [];
    for (const [op, x, y, w, h = 1] of room.terrain) {
      if (op === 'plat') this.platforms.push({ x, y, w });
      if (op === 'cave') { this.#cave(x, y, w, h); continue; }
      const value = { carve: EMPTY, fill: SOLID, plat: PLATFORM }[op];
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.rows[j][i] = value;
    }
  }

  /** Creuse une grotte : sol plat, voûte irrégulière et coins arrondis. */
  #cave(x, y, w, h) {
    for (let i = 0; i < w; i++) {
      const edge = Math.min(i, w - 1 - i), round = Math.max(0, 5 - edge) ** 1.35, rough = noise((x + i) / 3.1, y * 7 + x) * Math.min(5, h * 0.3);
      const top = Math.min(h - 4, Math.round(round + rough));
      for (let j = Math.max(0, top); j < h; j++) if (this.rows[y + j]?.[x + i] !== undefined) this.rows[y + j][x + i] = EMPTY;
    }
  }

  at(x, y) { return this.rows[y]?.[x] ?? SOLID; }
  solid(x, y) { return this.at(x, y) === SOLID; }
}
