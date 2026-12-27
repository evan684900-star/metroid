// La logique du Grand Mélange : pour chaque trésor et chaque gardien, les jeux de pouvoirs qui suffisent à l'atteindre.
// node tools/monde/logique.mjs  →  src/data/mix/logic.js (une vingtaine de minutes, quatre cœurs)
//
// L'explorateur dit ce qu'on atteint avec un jeu de pouvoirs donné. Plus on en a, plus on va loin :
// ce qui s'ouvre avec {onde, dash} s'ouvre donc aussi avec {onde, dash, saut}. On essaie toutes les paires,
// puis on part de tout, on retire ce qui ne sert pas, et l'on garde les plus petits jeux qui suffisent.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ROOMS } from '../../src/data/rooms/index.js';
import { KEYS, PLACES } from '../../src/data/mix/places.js';
import { explore } from './explorer.mjs';

/** Les cachettes, et les gardiens : le fil rouge a besoin de savoir lesquels sont à portée. */
const GOALS = [...PLACES.map((p) => p.id), ...Object.values(ROOMS).filter((r) => !r.past).flatMap((r) => (r.bosses ?? []).map((b) => b.id))];
const OUT = new URL('../../src/data/mix/logic.js', import.meta.url);
const list = (mask) => KEYS.filter((_, i) => mask >> i & 1);
const size = (mask) => list(mask).length;

if (process.send) {
  process.on('message', (mask) => { const { found } = explore(ROOMS, { caps: list(mask), without: KEYS }); process.send({ mask, got: [...found].filter((id) => !id.includes(' ')) }); });
} else {
  const memo = process.argv[2], known = new Map(memo && existsSync(memo) ? JSON.parse(readFileSync(memo)).map(([m, got]) => [m, new Set(got)]) : []);
  const idle = [], waiting = [], asked = new Map();
  const workers = Array.from({ length: Math.max(1, availableParallelism() - 1) }, () => fork(fileURLToPath(import.meta.url)));
  const next = () => { while (idle.length && waiting.length) { const w = idle.pop(), job = waiting.shift(); w.job = job; w.send(job.mask); } };
  for (const w of workers) { idle.push(w); w.on('message', ({ mask, got }) => { known.set(mask, new Set(got)); if (memo) writeFileSync(memo, JSON.stringify([...known].map(([m, g]) => [m, [...g]]))); console.log(known.size, waiting.length, list(mask).join(' ') || '(rien)', got.length); w.job.done(); idle.push(w); next(); }); }
  const ask = (mask) => { if (!asked.has(mask)) asked.set(mask, new Promise((done) => { waiting.push({ mask, done }); next(); })); return asked.get(mask); };
  /** Ce lieu s'atteint-il avec ces pouvoirs ? D'abord par déduction, sinon on y va voir. */
  const reaches = async (id, mask) => {
    for (;;) {
      for (const [m, got] of known) { if ((m & mask) === m && got.has(id)) return true; if ((m & mask) === mask && !got.has(id)) return false; }
      await ask(mask);
    }
  };
  const full = (1 << KEYS.length) - 1, start = Date.now(), bit = (i) => 1 << i;
  // D'abord les petits mondes : presque rien à explorer, et la plupart des cachettes s'y décident déjà.
  const small = KEYS.flatMap((_, i) => [bit(i), ...KEYS.slice(i + 1).map((_, j) => bit(i) | bit(i + 1 + j))]);
  await Promise.all([full, 0, ...small].filter((m) => !known.has(m)).map(ask));
  const lost = GOALS.filter((id) => !known.get(full).has(id));
  if (lost.length) throw new Error(`hors d'atteinte même avec tout : ${lost}`);
  /** Retire de `mask` tout ce qui ne sert pas, par paquets : un paquet qui résiste se coupe en deux. */
  const trim = async (id, mask, order) => {
    const drop = async (some) => {
      const rest = some.filter((i) => mask & bit(i));
      if (!rest.length) return;
      const less = rest.reduce((m, i) => m & ~bit(i), mask);
      if (await reaches(id, less)) { mask = less; return; }
      if (rest.length === 1) return;
      await drop(rest.slice(0, rest.length >> 1)); await drop(rest.slice(rest.length >> 1));
    };
    await drop(order);
    return mask;
  };
  // Trois ordres : garder les pouvoirs du début de l'histoire, garder ceux de la fin, et un mélange des deux.
  const story = [...KEYS.keys()], orders = [[...story].reverse(), story, [...story.filter((i) => i % 2), ...story.filter((i) => !(i % 2))]];
  const ways = new Map(GOALS.map((id) => [id, new Set([0, ...small].filter((m) => known.get(m).has(id) && !story.some((i) => m & bit(i) && known.get(m & ~bit(i)).has(id))))]));
  // Quelques cachettes à la fois : ce que l'une apprend épargne du travail à la suivante.
  const queue = orders.flatMap((order) => GOALS.map((id) => [id, order]));
  const dig = async () => { while (queue.length) { const [id, order] = queue.shift(); if (!ways.get(id).has(0)) ways.get(id).add(await trim(id, full, order)); } };
  await Promise.all(workers.map(dig));
  // Un jeu qui en contient un autre n'apprend rien.
  for (const [id, sets] of ways) ways.set(id, new Set([...sets].filter((m) => ![...sets].some((o) => o !== m && (o & m) === o))));
  for (const w of workers) w.kill();
  const lines = GOALS.map((id) => `  '${id}': [${[...ways.get(id)].sort((a, b) => size(a) - size(b) || a - b).map((m) => `'${list(m).join(' ')}'`).join(', ')}],`);
  writeFileSync(OUT, `// Écrit par tools/monde/logique.mjs : ne pas retoucher à la main.\n// Cachette ou gardien → les plus petits jeux de pouvoirs qui suffisent à l'atteindre ('' : dès le début).\nexport const WAYS = {\n${lines.join('\n')}\n};\n`);
  console.log(`${GOALS.length} lieux, ${known.size} mondes explorés, ${((Date.now() - start) / 1000).toFixed(0)} s`);
}
