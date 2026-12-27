// Le monde se tient-il ? node tests/world.mjs
// Chaque question part dans son propre processus : tout est vérifié en une vingtaine de secondes.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOMS } from '../src/data/rooms/index.js';
import { ART } from '../src/art/manifest.js';
import { RoomGrid } from '../src/world/RoomGrid.js';
import { explore, traps } from '../tools/monde/explorer.mjs';
import { deal } from '../src/data/mix/shuffle.js';
import { PLACES } from '../src/data/mix/places.js';
import { prize } from '../src/data/mix/prizes.js';

/** Le royaume tel que cette graine le mélange, lu par l'explorateur et non par la logique du tirage. */
const mixed = (seed) => {
  const { table } = deal(seed), hidden = new Set(PLACES.map((p) => p.id));
  const swap = (r) => { if (!hidden.has(r.id)) return r; const { power, weapon } = prize(table[r.id]); return { ...r, power, weapon }; };
  return Object.fromEntries(Object.entries(ROOMS).map(([id, room]) => [id, { ...room, relics: room.relics?.map(swap), ...(room.envers ? { envers: { ...room.envers, relics: room.envers.relics?.map(swap) } } : {}) }]));
};

const everything = () => {
  const all = [];
  for (const [id, room] of Object.entries(ROOMS)) {
    for (const r of [...(room.relics ?? []), ...(room.envers?.relics ?? [])]) all.push(r.id);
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
  // Les gestes de la 4.8 : ils ouvrent des cachettes, jamais la route.
  glas: { shut: ['rivelaine', 'cadran', 't-battant'], open: ['coeur', 'hier', 'arc'] },
  ricochet: { shut: ['arc', 'encensoir', 'archet', 't-bocal'], open: ['coeur', 'hier', 'rivelaine'] },
  // La treizième heure : avant le Cœur, tout l'acte II reste derrière ses portes peintes.
  heure: { shut: ['essor', 'suspens', 'braise', 'double', 'nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier', 'v-seuil-1'], open: ['coeur', 'faux', 'vie-8', 'echo-10'] },
  essor: { shut: ['v-reliquaire-2', 'v-cathedrale-1', 'v-mines-2'], open: ['horloger', 'allumeur', 'maitre-fil'] },
  suspens: { shut: ['horloger', 'hier', 'v-seuil-2', 'v-foret-2', 'v-mines-1', 'v-royaume-2', 'v-coeur-2', 'sortie vents.rouage'], open: ['nourrice', 'allumeur', 'maitre-fil'] },
  braise: { shut: ['allumeur', 'maitre-fil', 'hier', 'v-seuil-1', 'v-foret-1', 'v-lac-1', 'v-royaume-1'], open: ['nourrice', 'horloger'] },
  double: { shut: ['maitre-fil', 'hier', 'v-reliquaire-1', 'v-cathedrale-2', 'v-lac-2', 'v-coeur-1'], open: ['nourrice', 'horloger', 'allumeur'] },
  // Là-haut : chaque pouvoir ouvre la région d'après. Puis la chanson entière, et les treize lampes.
  fosse: { shut: ['filin', 'plongee', 'autrefois', 'canari', 'envers', 'grand-silence'], open: ['hier', 'coeur'] },
  filin: { shut: ['porion', 'plongee', 'terril', 'colere'], open: ['hier'] },
  plongee: { shut: ['terril', 'autrefois', 'colere', 'lampe-2', 'lampe-4', 'lampe-6', 'lampe-11', 'lampe-12'], open: ['porion'] },
  autrefois: { shut: ['compagnie', 'colere', 'canari'], open: ['terril'] },
  mure: { shut: ['canari', 'grisou', 'envers', 'grand-silence'], open: ['colere'] },
  canari: { shut: ['grisou', 'mains', 'grand-silence', 'lampe-1', 'lampe-3', 'lampe-5', 'lampe-9'], open: ['colere', 'lampe-4'] },
  envers: { shut: ['mains', 'grand-silence', 'lampe-7', 'lampe-8', 'lampe-10', 'lampe-13'], open: ['grisou', 'lampe-1'] },
};

const QUESTIONS = {
  'tout ce qu’on pose a une image'() {
    const missing = new Set(), drawn = (style, w) => ART.props[`platform-${style}-${w}-0`] || ART.props[`platform-${w}-0`];
    for (const room of Object.values(ROOMS)) {
      for (const [op, x, y, w] of room.terrain) if (op === 'plat' && !drawn(room.theme?.style, w)) missing.add(`${room.id}, plateforme de ${w} en ${x},${y}`);
      for (const [type] of room.props) if (!['chain', 'banner', 'column'].includes(type) && !ART.props[type]) missing.add(`${room.id}, ${type}`);
      for (const type of [room.scatter?.floor, room.scatter?.hang].flatMap((t) => Object.keys(t ?? {}))) if (!ART.props[type]) missing.add(`${room.id}, ${type}`);
      for (const who of [...room.foes.map(([k]) => k), ...(room.bosses ?? []).map((b) => b.id), ...(room.people ?? []).map((p) => p.who)]) if (who !== 'reflet' && !ART.foes[who]) missing.add(`${room.id}, ${who}`);
    }
    return [...missing];
  },
  'tout est accessible'() {
    const { found } = explore(ROOMS), missing = everything().filter((id) => !found.has(id));
    return missing.length ? [`hors d'atteinte : ${missing.join(', ')}`] : [];
  },
  'personne n’apparaît dans la pierre'() {
    const wrong = [];
    for (const room of Object.values(ROOMS)) {
      const grid = new RoomGrid(room);
      const stands = (what, x, y) => { const tx = Math.floor(x), ty = Math.floor(y); if (grid.at(tx, ty) < 0 || grid.solid(tx, ty - 1) || grid.solid(tx, ty - 2)) wrong.push(`${room.id}, ${what} : ${x},${y}`); };
      stands('départ', room.spawn.x, room.spawn.y);
      for (const e of room.exits ?? []) stands(`sortie ${e.id}`, ...e.stand);
      for (const l of room.lanterns ?? []) stands(`lanterne ${l.id}`, l.x - 21 / 16, l.y);
      for (const p of room.people ?? []) if (p.dock) stands(`quai ${p.dock}`, p.x - 2.4, p.y);
      for (const other of Object.values(ROOMS)) if (other.door?.to === room.id) stands(`porte de ${other.id}`, other.door.at.x, other.door.at.y);
      for (const [type, x, y] of room.foes) if (type === 'renverse' && grid.solid(Math.floor(x), Math.floor(y) - 1) && !grid.solid(Math.floor(x), Math.floor(y))) continue;      // pendu au plafond
      else if ((type === 'squale' ? !grid.loose(Math.floor(x), Math.floor(y) - 1) && grid.solid(Math.floor(x), Math.floor(y) - 1) : grid.solid(Math.floor(x), Math.floor(y) - 1))) wrong.push(`${room.id}, ${type} : ${x},${y}`);
    }
    return wrong;
  },
  'personne ne campe près d’une lanterne'() {
    // C'est là qu'on revient à soi : neuf cases de répit, au même étage.
    return Object.values(ROOMS).flatMap((room) => (room.foes ?? []).flatMap(([type, x, y]) => (room.lanterns ?? [])
      .filter((l) => Math.abs(x - l.x) < 9 && Math.abs(y - l.y) <= 3).map((l) => `${room.id}, ${type} (${x},${y}) à ${Math.abs(x - l.x).toFixed(1)} cases de la lanterne ${l.id}`)));
  },
  'pas de petit trou dans les murs du fond'() {
    // Un grand vide est un ciel ; un petit vide au milieu d'un mur est un oubli. `sky` : ceux qu'on a voulus.
    const holes = [];
    for (const room of Object.values(ROOMS)) {
      const grid = new RoomGrid(room), seen = new Set(), key = (x, y) => y * grid.width + x;
      const open = (x, y) => x >= 0 && y >= 0 && x < grid.width && y < grid.height && grid.at(x, y) < 0 && !(room.walls ?? []).some((w) => x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h);
      for (let y = 0; y < grid.height; y++) for (let x = 0; x < grid.width; x++) {
        if (seen.has(key(x, y)) || !open(x, y)) continue;
        const todo = [[x, y]], cells = []; seen.add(key(x, y));
        while (todo.length) { const [i, j] = todo.pop(); cells.push([i, j]); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (open(a, b) && !seen.has(key(a, b))) { seen.add(key(a, b)); todo.push([a, b]); } }
        const [cx, cy] = cells[cells.length >> 1];
        if (cells.length > 1 && cells.length <= 90 && !(room.sky ?? []).some(([sx, sy, sw, sh]) => cx >= sx && cx < sx + sw && cy >= sy && cy < sy + sh)) holes.push(`${room.id} : ${cells.length} cases vers ${cx},${cy}`);
      }
    }
    return holes;
  },
  'on ne reste jamais coincé'() {
    const stuck = new Set();
    explore(ROOMS, { visited: (room, seen, have) => { if (!have.has('arme')) return; const t = traps(room, seen, have); if (t.length) stuck.add(`${room.id} avec [${[...have]}] : ${t.slice(0, 6).map((n) => `${n.x},${n.y}`).join(' ')}${t.length > 6 ? ` … (${t.length})` : ''}`); } });
    return [...stuck];
  },
  ...Object.fromEntries(['tisane bancale 42', 'moufle têtue 17', 'girouette fêlée 88'].map((seed) => [`mélange « ${seed} » : tout est accessible`, () => {
    const { found } = explore(mixed(seed)), missing = everything().filter((id) => !found.has(id));
    return missing.length ? [`hors d'atteinte : ${missing.join(', ')}`] : [];
  }])),
  ...Object.fromEntries(Object.entries(LOCKS).map(([power, { shut, open }]) => [`sans ${power}`, () => {
    // Les pouvoirs de l'acte II se jugent sans ceux de l'acte III, qui servent de raccourcis plus tard.
    const { found } = explore(ROOMS, { without: ['essor', 'suspens', 'braise', 'double'].includes(power) ? [power, 'fosse'] : ['glas', 'ricochet'].includes(power) ? [power, 'envers'] : [power] });
    return [...shut.filter((id) => found.has(id)).map((id) => `${id} devrait être fermé`), ...open.filter((id) => !found.has(id)).map((id) => `${id} devrait être ouvert`)];
  }])),
};

if (process.send) {
  process.on('message', (name) => { process.send(QUESTIONS[name]()); process.disconnect(); });
} else {
  // node tests/world.mjs [mot…] : seulement les questions qui contiennent un de ces mots
  const words = process.argv.slice(2), names = Object.keys(QUESTIONS).filter((n) => !words.length || words.some((w) => n.includes(w))), start = Date.now(); let bad = 0;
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
