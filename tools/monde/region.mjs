// Essaie une région toute seule, sans refaire le monde :
//   node tools/monde/region.mjs fosse arme,dash,saut,griffe,vision,onde,essor,suspens,braise,double,heure [sans] [départ x,y]
// Dit ce qu'on atteint, ce qui manque, et d'où l'on ne revient pas.
import { ROOMS } from '../../src/data/rooms/index.js';
import { explore, traps } from './explorer.mjs';

const ALL = ['arme', 'dash', 'saut', 'griffe', 'vision', 'onde', 'essor', 'suspens', 'braise', 'double', 'heure', 'fosse'];
const [ids, caps, without = '', at] = process.argv.slice(2), names = ids.split(','), id = names[0];
const have = !caps || caps === '-' ? ALL : caps[0] === '+' ? [...ALL, ...caps.slice(1).split(',')] : caps.split(',');
const room = ROOMS[id], spawn = at ? { x: +at.split(',')[0], y: +at.split(',')[1] } : room.spawn;
// Les sorties vers les salles qu'on n'essaie pas sont comptées, mais on ne les suit pas.
const few = Object.fromEntries(names.map((n) => { const r = n === id ? { ...ROOMS[n], spawn } : ROOMS[n]; return [n, r]; }));
const stub = { spawn: { x: 3, y: 6 }, width: 8, height: 8, terrain: [['carve', 1, 1, 6, 5]], walls: [], foes: [], exits: { find: () => ({ stand: [3, 6] }), [Symbol.iterator]: function* () {} } };
const world = new Proxy(few, { get: (t, k) => t[k] ?? { ...stub, id: k } });
const stuck = new Map(), start = Date.now();
const { found, reached, have: got } = explore(world, { start: id, caps: have, without: without.split(',').filter(Boolean), visited: (r, seen, now) => { if (few[r.id] && !r.upside) stuck.set(r.id, traps(r, seen, now)); } });
for (const n of names) {
  const r = ROOMS[n], want = [...(r.relics ?? []).map((x) => x.id), ...(r.lanterns ?? []).map((l) => `lanterne ${l.id}`), ...(r.inscriptions ?? []).map((l) => `stèle ${l.id}`), ...(r.exits ?? []).map((e) => `sortie ${n}.${e.id}`), ...(r.bosses ?? []).map((b) => b.id), ...(r.people ?? []).map((p) => `${p.who} ${n}`), ...(r.barriers ?? []).filter((b) => b.type === 'sonnette').map((b) => b.id), ...(r.envers?.relics ?? []).map((x) => x.id)];
  const missing = want.filter((w) => !found.has(w)), t = stuck.get(n) ?? [];
  console.log(`${n} : ${want.length - missing.length}/${want.length} atteints${missing.length ? `, manque ${missing.join(', ')}` : ''}${t.length ? ` ; piégé en ${t.slice(0, 8).map((q) => `${q.x},${q.y}`).join(' ')} (${t.length})` : ''} ; appuis ${reached.get(n)?.nodes.size ?? 0}`);
}
console.log('pouvoirs gagnés :', [...got].filter((c) => !have.includes(c)).join(', ') || 'aucun', `; ${((Date.now() - start) / 1000).toFixed(1)} s`);
