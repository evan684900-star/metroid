// Transforme la description d'une salle en grille de tuiles.
export const EMPTY = -1;
export const SOLID = 0;
export const PLATFORM = 1;

export class RoomGrid {
  constructor(room) {
    this.width = room.width;
    this.height = room.height;
    this.rows = Array.from({ length: room.height }, () => new Array(room.width).fill(SOLID));
    this.platforms = [];
    for (const [op, x, y, w, h = 1] of room.terrain) {
      if (op === 'plat') this.platforms.push({ x, y, w });
      const value = { carve: EMPTY, fill: SOLID, plat: PLATFORM }[op];
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.rows[j][i] = value;
    }
  }

  at(x, y) { return this.rows[y]?.[x] ?? SOLID; }
  solid(x, y) { return this.at(x, y) === SOLID; }
}
