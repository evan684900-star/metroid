// Le monde se tient-il ? node tests/world.mjs
// Chaque question part dans son propre processus : tout est vérifié en une vingtaine de secondes.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOMS } from '../src/data/rooms/index.js';
import { explore, traps } from '../tools/monde/explorer.mjs';

const everything = () => {
  const all = [];
  for (const [id, room] of Object.entries(ROOMS)) {
    for (const r of room.relics ?? []) all.push(r.id);
    for (const l of room.lanterns ?? []) all.push(`lanterne ${l.id}`);
    for (const s of room.inscriptions ?? []) all.push(`stèle ${s.id}`);
    for (const e of room.exits ?? []) all.push(`sortie ${id}.${e.id}`);
    for (const b of room.bosses ?? []) all.push(b.id);
    for (const p of room.people ?? []) all.push(`${p.who} ${id}`);
  }
  return all;
};

// Ce qui doit rester hors d'atteinte sans tel pouvoir, et ce qui doit rester ouvert.
const LOCKS = {
  dash: { shut: ['gardien', 'lance', 'reine', 'devoreur', 'silence'], open: ['spectrale', 'lanterne treuils', 'stèle ordre'] },
  saut: { shut: ['silence', 'coeur'], open: ['gardien', 'griffe', 'reine'] },
  griffe: { shut: ['silence', 'coeur', 'vie-6'], open: ['gardien', 'reine', 'lance'] },
  vision: { shut: ['coeur', 'faux', 'm-bal', 'vie-7'], open: ['silence', 'reine', 'devoreur'] },
  onde: { shut: ['spectrale', 'dash', 'reine'], open: ['epee'] },
};

const QUESTIONS = {
  'tout est accessible'() {
    const { found } = explore(ROOMS), missing = everything().filter((id) => !found.has(id));
    return missing.length ? [`hors d'atteinte : ${missing.join(', ')}`] : [];
  },
  'on ne reste jamais coincé'() {
    const stuck = new Set();
    explore(ROOMS, { visited: (room, seen, have) => { if (!have.has('arme')) return; const t = traps(room, seen, have); if (t.length) stuck.add(`${room.id} avec [${[...have]}] : ${t.slice(0, 6).map((n) => `${n.x},${n.y}`).join(' ')}${t.length > 6 ? ` … (${t.length})` : ''}`); } });
    return [...stuck];
  },
  ...Object.fromEntries(Object.entries(LOCKS).map(([power, { shut, open }]) => [`sans ${power}`, () => {
    const { found } = explore(ROOMS, { without: [power] });
    return [...shut.filter((id) => found.has(id)).map((id) => `${id} devrait être fermé`), ...open.filter((id) => !found.has(id)).map((id) => `${id} devrait être ouvert`)];
  }])),
};

if (process.send) {
  process.on('message', (name) => { process.send(QUESTIONS[name]()); process.disconnect(); });
} else {
  const names = Object.keys(QUESTIONS), start = Date.now(); let bad = 0;
  const ask = (name) => new Promise((done) => {
    const child = fork(fileURLToPath(import.meta.url)); let answer = ['le calcul s’est arrêté'];
    child.on('message', (a) => { answer = a; });
    child.on('exit', () => { if (answer.length) bad++; console.log(answer.length ? `  NON ${name}\n      ${answer.join('\n      ')}` : `  ok  ${name}`); done(); });
    child.send(name);
  });
  const queue = names.slice(); const worker = async () => { while (queue.length) await ask(queue.shift()); };
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`${names.length - bad}/${names.length} en ${((Date.now() - start) / 1000).toFixed(0)} s`);
  process.exitCode = bad ? 1 : 0;
}
