// Transforme la description d'une salle en grille de tuiles.
export const EMPTY = -1;
export const SOLID = 0;
export const PLATFORM = 1;
/** Schiste : ferme sous les pieds, mais on y nage avec la Plongée. */
export const SLAG = 2;

const noise = (x, seed) => {
  const at = (i) => { let n = (Math.imul(i, 374761393) + Math.imul(seed | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
  return at(i) * (1 - t) + at(i + 1) * t;
};

export class RoomGrid {
  constructor(room) {
    if (room.rows) { this.#given(room); return; }      // salle retournée : la grille est déjà faite
    this.width = room.width;
    this.height = room.height;
    this.rows = Array.from({ length: room.height }, () => new Array(room.width).fill(SOLID));
    this.platforms = [];
    for (const [op, x, y, w, h = 1] of room.terrain) {
      if (op === 'plat') this.platforms.push({ x, y, w });
      if (op === 'cave') { this.#cave(x, y, w, h); continue; }
      const value = { carve: EMPTY, fill: SOLID, plat: PLATFORM, slag: SLAG }[op];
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

  #given({ rows, slabs, width, height }) { this.width = width; this.height = height; this.rows = rows; this.platforms = slabs; }

  at(x, y) { return this.rows[y]?.[x] ?? SOLID; }
  /** Ferme pour tout ce qui marche. */
  solid(x, y) { const t = this.at(x, y); return t === SOLID || t === SLAG; }
  /** De la vraie pierre : même la Plongée n'y passe pas. */
  stone(x, y) { return this.at(x, y) === SOLID; }
  loose(x, y) { return this.at(x, y) === SLAG; }
}

/** Y a-t-il où se tenir debout pour se servir de ce qui est posé en (x, floor) ? Mêmes distances que systems/Guide.js, en tuiles. */
export function footing(grid, x, floor, reach) {
  for (let dx = -reach; dx <= reach; dx += 0.1) {
    const c = Math.floor(x + dx);
    for (let y = Math.floor(floor - 2); y <= floor + 2; y++) if (grid.at(c, y) !== EMPTY && !grid.solid(c, y - 1) && Math.abs(y - floor) * 16 < 26) return true;
  }
  return false;
}

/**
 * Ferme le bord du monde partout où il n'y a pas de sortie. À l'Envers, aucune porte ne mène
 * nulle part : sans ça, on marcherait dans l'embrasure et l'on tomberait de la carte.
 */
export function fence(grid, { exits = [] }) {
  const { width, height, rows } = grid, way = (x, y) => exits.some((e) => x >= e.x - 1 && x <= e.x + e.w && y >= e.y - 1 && y <= e.y + e.h);
  const shut = (x, y) => { if (rows[y][x] !== SOLID && !way(x, y)) rows[y][x] = SOLID; };
  for (let y = 0; y < height; y++) { shut(0, y); shut(width - 1, y); }
  for (let x = 0; x < width; x++) { shut(x, 0); shut(x, height - 1); }
  return grid;
}
