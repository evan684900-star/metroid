import { TILE, DEPTH } from '../data/constants.js';
import { hash } from '../art/pixels.js';
import { place, slab, overturn } from '../art/kit.js';
import { Sway } from '../life/Sway.js';
import { SOLID, PLATFORM, SLAG } from './RoomGrid.js';

/** Affiche le terrain et les murs du fond, et crée les collisions correspondantes. */
export class Terrain {
  constructor(scene, room, grid) {
    this.scene = scene;
    this.grid = grid;
    this.id = room.id;
    this.soft = [];           // lierres qui se balancent
    this.wall = scene.add.image(0, 0, `wall-${room.id}`).setOrigin(0).setDepth(DEPTH.wall).setFlipY(!!room.upside);
    this.ground = scene.add.image(0, 0, `terrain-${room.id}`).setOrigin(0).setDepth(DEPTH.terrain).setFlipY(!!room.upside);

    const map = scene.make.tilemap({ data: grid.rows, tileWidth: TILE, tileHeight: TILE });
    this.layer = map.createLayer(0, map.addTilesetImage('collision', 'collision-tiles', TILE, TILE), 0, 0);
    this.layer.setVisible(false).setCollision([SOLID, PLATFORM, SLAG]);
    this.layer.forEachTile((tile) => {
      if (tile.index === PLATFORM) tile.setCollision(false, false, true, false);
    });

    for (const { x, y, w } of grid.platforms) {
      place(scene, slab(room.theme?.style, w, (x + y) % 2), (x + w / 2) * TILE, y * TILE, DEPTH.propsFront);
    }
    this.#dress(room, /^(racine|marbre|chair|corons|ardoise)$/.test(room.theme?.style) ? 0 : 0.17, room.theme?.bare);
  }

  collideWith(sprite) {
    return this.scene.physics.add.collider(sprite, this.layer, null, (obj, tile) => {
      if (tile.index === SLAG) return !obj.diving;    // il nage dedans
      if (tile.index !== PLATFORM) return true;
      if (obj.dropping) return false;                 // bas : Eon se laisse tomber au travers
      // Une plateforme ne porte que ce qui arrive vraiment par le dessus.
      const body = obj.body;
      return body.velocity.y >= 0 && body.prev.y + body.height <= tile.pixelY + 1;
    });
  }

  /** Accroche lierres et stalactites aux plafonds libres. À l'Envers, les mêmes se dressent sur ce qui est devenu le sol. */
  #dress(room, stone, bare) {
    const { grid: real, scene } = this, up = !!room.upside, last = real.height - 1, side = up ? -1 : 1;
    const grid = up ? { width: real.width, height: real.height, at: (x, y) => real.at(x, last - y), solid: (x, y) => real.solid(x, last - y) } : real;
    for (let y = 1; y < grid.height - 1; y++) {
      for (let x = 1; x < grid.width - 1; x++) {
        if (!grid.solid(x, y) || grid.at(x, y + 1) >= 0 || grid.at(x, y + 2) >= 0 || grid.at(x, y + 3) >= 0) continue;
        const r = hash(x, y, 50), px = x * TILE + 8, py = (up ? real.height - y - 1 : y + 1) * TILE;
        if (r < stone) { const spike = place(scene, `stalactite-${Math.floor(hash(x, y, 51) * 4)}`, px, py - 7 * side, DEPTH.terrain - 1); if (up) overturn(spike); }
        else if (r < 0.36 && !bare) this.soft.push(new Sway(scene, `ivy-${room.ivy ?? this.id}-${Math.floor(hash(x, y, 52) * 5)}`, px, py - 7 * side, { up, depth: r < 0.27 ? DEPTH.propsFront : DEPTH.propsBack - 1, amp: 1.6, speed: 0.8 }));
      }
    }
  }
}
