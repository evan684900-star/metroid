// Dessine une salle en caractères, avec ce qu'on y atteint :
//   node tools/monde/plan.mjs corons,corons-jadis +filin,plongee [x0,y0,x1,y1] [salle à dessiner]
// # pierre, % schiste, = plateforme, . appui atteint, o corde ou paroi, B barrière fermée, lettres : ce qu'on y trouve
import { ROOMS } from '../../src/data/rooms/index.js';
import { explore } from './explorer.mjs';

const ALL = ['arme', 'dash', 'saut', 'griffe', 'vision', 'onde', 'essor', 'suspens', 'braise', 'double', 'heure', 'fosse'];
const [ids, caps, box, show] = process.argv.slice(2), names = ids.split(','), id = names[0], which = show ?? id;
const have = !caps || caps === '-' ? ALL : caps[0] === '+' ? [...ALL, ...caps.slice(1).split(',')] : caps.split(',');
const stub = { spawn: { x: 3, y: 6 }, width: 8, height: 8, terrain: [['carve', 1, 1, 6, 5]], walls: [], foes: [], exits: { find: () => ({ stand: [3, 6] }), [Symbol.iterator]: function* () {} } };
const world = new Proxy(Object.fromEntries(names.map((n) => [n, ROOMS[n]])), { get: (t, k) => t[k] ?? { ...stub, id: k } });
const { reached, found } = explore(world, { start: id, caps: have, without: [] });
const got = reached.get(which);
const room = ROOMS[which.replace('*', '')], place = got?.place, [x0, y0, x1, y1] = (box && box !== '-' ? box : `0,0,${room.width},${room.height}`).split(',').map(Number);
if (!place) { console.log('jamais atteinte'); process.exit(); }
const marks = new Map(), up = which.endsWith('*'), mark = (x, y, c) => marks.set(`${Math.floor(x)},${Math.floor(y)}`, c);
const src = up ? { ...room, relics: [], lanterns: [], people: [], exits: [], bosses: [], ...room.envers } : room;
for (const r of src.relics ?? []) mark(r.x, r.y - 0.5, found.has(r.id) ? '+' : '?');
for (const r of src.lanterns ?? []) mark(r.x, r.y - 1, found.has(`lanterne ${r.id}`) ? 'L' : 'l');
for (const r of src.people ?? []) mark(r.x, r.y - 1, 'P');
for (const r of src.bosses ?? []) mark(r.x, r.y - 1, 'X');
for (const r of src.rings ?? []) mark(Array.isArray(r) ? r[0] : r.x, Array.isArray(r) ? r[1] : r.y, 'O');
const stands = new Map([...got.nodes.values()].map((n) => [`${n.x},${n.kind === 's' ? n.y - 1 : n.y}`, n.kind === 's' ? '.' : 'o']));
const shut = (x, y) => place.shut.some((b) => x >= b.x && x < b.x + b.w && y >= b.y - b.h && y < b.y);
for (let y = y0; y < Math.min(y1, place.h); y++) {
  let line = '';
  for (let x = x0; x < Math.min(x1, place.w); x++) {
    const t = place.at(x, y), k = `${x},${y}`;
    line += marks.get(k) ?? (shut(x, y) ? 'B' : t === 0 ? '#' : t === 1 ? '=' : t === 2 ? '%' : place.deadly.has(y * place.w + x) ? '~' : stands.get(k) ?? ' ');
  }
  console.log(String(y).padStart(3), line);
}
