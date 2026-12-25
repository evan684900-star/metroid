import { TILE } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { save } from '../core/save.js';

const inside = (w, x, y) => x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h;

/** Retient les pièces traversées : c'est elles que la carte dessine. */
export class Explorer {
  constructor(room) {
    this.room = room;
    const { data } = save;
    // Partie commencée avant la carte : on se souvient des pièces où Eon a laissé une trace.
    if (!Object.keys(data.explored).length) for (const r of Object.values(ROOMS)) {
      for (const t of [...r.lanterns.filter((l) => data.lanterns.includes(l.id)), ...(r.relics ?? []).filter((x) => data.items.includes(x.id))]) this.#mark(r, t.x, t.y - 1);
    }
    this.home = room.past ?? room.id;           // autrefois et maintenant partagent une seule carte
    this.seen = new Set(data.explored[this.home] ?? []);
  }

  #mark(room, x, y) {
    const list = save.data.explored[room.past ?? room.id] ??= [];
    room.walls.forEach((w, i) => { if (inside(w, x, y) && !list.includes(i)) list.push(i); });
  }

  update(player) {
    const x = player.x / TILE, y = player.y / TILE - 1;
    this.room.walls.forEach((w, i) => {
      if (this.seen.has(i) || !inside(w, x, y)) return;
      this.seen.add(i);
      this.#mark(this.room, x, y);
    });
  }
}
