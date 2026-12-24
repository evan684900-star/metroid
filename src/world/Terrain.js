import { TILE, DEPTH } from '../config/constants.js';
import { paintTerrain } from '../art/terrain.js';
import { hash } from '../art/pixels.js';
import { SOLID, PLATFORM } from './RoomGrid.js';

/** Affiche le terrain peint et crée les collisions correspondantes. */
export class Terrain {
  constructor(scene, room, grid, palette) {
    this.scene = scene;
    this.grid = grid;
    this.#paint(room, palette);

    const map = scene.make.tilemap({ data: grid.rows, tileWidth: TILE, tileHeight: TILE });
    this.layer = map.createLayer(0, map.addTilesetImage('collision', 'collision-tiles', TILE, TILE), 0, 0);
    this.layer.setVisible(false).setCollision([SOLID, PLATFORM]);
    this.layer.forEachTile((tile) => {
      if (tile.index === PLATFORM) tile.setCollision(false, false, true, false);
    });

    for (const { x, y, w } of grid.platforms) {
      scene.add.image(x * TILE, y * TILE, `platform-${w}`).setOrigin(0).setDepth(DEPTH.propsFront);
    }
    this.#dress();
  }

  collideWith(sprite) {
    return this.scene.physics.add.collider(sprite, this.layer, null, (obj, tile) => {
      if (tile.index !== PLATFORM) return true;
      // Une plateforme ne porte que ce qui arrive vraiment par le dessus.
      const body = obj.body;
      return body.velocity.y >= 0 && body.prev.y + body.height <= tile.pixelY + 1;
    });
  }

  #paint(room, palette) {
    const { textures } = this.scene;
    const first = `terrain-${room.id}-0`;
    if (!textures.exists(first)) {
      const chunks = paintTerrain(this.grid, palette);
      chunks.forEach((chunk, i) => textures.addCanvas(`terrain-${room.id}-${i}`, chunk.canvas));
      Terrain.layouts.set(room.id, chunks.map(({ x, y }) => ({ x, y })));
    }
    Terrain.layouts.get(room.id).forEach(({ x, y }, i) => {
      this.scene.add.image(x, y, `terrain-${room.id}-${i}`).setOrigin(0).setDepth(DEPTH.terrain);
    });
  }

  /** Sème herbes, lianes et stalactites sur les surfaces libres. */
  #dress() {
    const { grid, scene } = this;
    for (let y = 1; y < grid.height - 1; y++) {
      for (let x = 1; x < grid.width - 1; x++) {
        if (!grid.solid(x, y)) continue;
        const r = hash(x, y, 50);
        const v = Math.floor(hash(x, y, 51) * 4);
        if (grid.at(x, y - 1) < 0 && r < 0.3) {
          scene.add.image(x * TILE + 8, y * TILE + 1, `tuft-${v}`).setOrigin(0.5, 1).setDepth(DEPTH.propsFront).setFlipX(r < 0.15);
        }
        if (grid.at(x, y + 1) < 0 && grid.at(x, y + 2) < 0) {
          const kind = r < 0.2 ? 'stalactite' : r < 0.42 ? 'vines' : null;
          if (kind) scene.add.image(x * TILE + 8, (y + 1) * TILE - 2, `${kind}-${v}`).setOrigin(0.5, 0).setDepth(kind === 'vines' ? DEPTH.propsFront : DEPTH.terrain - 1);
        }
      }
    }
  }
}
Terrain.layouts = new Map();
