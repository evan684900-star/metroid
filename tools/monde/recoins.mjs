// Cherche où creuser une cachette sans rien casser : node tools/monde/recoins.mjs <salle> [w] [h]
//   côté   : la pièce s'ouvre à gauche ou à droite d'un sol où l'on se tient
//   fond   : la pièce se cache sous un sol épais
//   voûte  : un creux dans un plafond haut, loin des murs (il faut marcher dessus)
import { ROOMS } from '../../src/data/rooms/index.js';
import { RoomGrid } from '../../src/world/RoomGrid.js';

const [id, w = 9, h = 5] = process.argv.slice(2), room = ROOMS[id], W = +w, H = +h;
const grid = new RoomGrid(room), M = 1;
const solid = (x, y) => x > 0 && y > 0 && x < room.width - 1 && y < room.height - 1 && grid.solid(x, y);
const full = (x, y, a, b) => { for (let i = x; i < x + a; i++) for (let j = y; j < y + b; j++) if (!solid(i, j)) return false; return true; };
const open = (x, y, a, b) => { for (let i = x; i < x + a; i++) for (let j = y; j < y + b; j++) if (grid.solid(i, j)) return false; return true; };
const busy = [...(room.relics ?? []), ...(room.lanterns ?? []), ...(room.inscriptions ?? []), ...(room.people ?? []), ...(room.barriers ?? [])];
const calm = (x, y) => !busy.some((b) => Math.abs(b.x - x) < 6 && Math.abs(b.y - y) < 6);
const side = [], vault = [], under = [];
for (let y = 6; y < room.height - 3; y++) for (let x = 3; x < room.width - 3; x++) {
  const floor = grid.solid(x, y) && open(x, y - H, 1, H);
  if (floor && calm(x, y)) {
    if (full(x + 1, y - H - M, W + M, H + M * 2) && open(x - 5, y - 3, 5, 3)) side.push(['droite', x + 1, y]);
    if (full(x - W - M, y - H - M, W + M, H + M * 2) && open(x + 1, y - 3, 5, 3)) side.push(['gauche', x - W, y]);
  }
  if (open(x - 2, y - 4, W + 4, 4) && full(x - 1, y, W + 2, H + 6) && calm(x + W / 2, y)) under.push([x, y]);
  if (full(x, y - H - 6, W + 4, H + 6) && open(x - 6, y, W + 16, 9)) vault.push([x, y]);
}
console.log(id, 'côté', side.map(([s, x, y]) => `${s}:${x},${y}`).join(' '));
const thin = (list) => list.filter(([x, y], i) => !list.slice(0, i).some(([a, b]) => Math.abs(a - x) < 12 && Math.abs(b - y) < 4)).map(([x, y]) => `${x},${y}`).join(' ');
console.log(id, 'voûte', thin(vault));
console.log(id, 'fond', thin(under));
