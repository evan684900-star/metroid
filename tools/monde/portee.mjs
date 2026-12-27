// Peut-on, debout, se servir de tout ce qui demande d'appuyer sur « Agir » ?
// (Un souvenir sans sol dessous s'attrape au vol : voir entities/props/Relic.js.)
// node tools/monde/portee.mjs : ne dit rien si tout va bien.
import { ROOMS } from '../../src/data/rooms/index.js';
import { RoomGrid, footing } from '../../src/world/RoomGrid.js';

const things = (r) => [
  ...(r.relics ?? []).filter((s) => !['eclat', 'bocal', 'jeton'].includes(s.type)).map((s) => [s.id, s.x, s.type === 'souvenir' ? s.y + 25 / 16 : s.y, s.type === 'autel' ? 34 : 28]),
  ...(r.people ?? []).filter((p) => p.who !== 'enfant').map((p) => [p.id ?? p.who, p.x, p.y, 34]), ...(r.lanterns ?? []).map((p) => [p.id, p.x, p.y, 28]),
];
let bad = 0;
for (const r of Object.values(ROOMS)) {
  const g = new RoomGrid(r);
  for (const [id, x, floor, reach] of things(r)) {
    if (!footing(g, x, floor, (reach - 2) / 16) && !(r.relics ?? []).some((s) => s.id === id && s.type === 'souvenir')) { bad++; console.log(`${r.id} : ${id} (${x}, ${floor}) est hors de portée`); }
  }
}
process.exitCode = bad ? 1 : 0;
