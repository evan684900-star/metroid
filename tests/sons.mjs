// Chaque bruitage demandé par le code existe, et chaque musique demandée par une salle ou un boss a son fichier.
//   node tests/sons.mjs
import fs from 'node:fs';
import path from 'node:path';
import { SOUNDS } from '../src/core/sounds.js';
import { LATE_SOUNDS } from '../src/core/sounds-heures.js';
import { DEEP_SOUNDS } from '../src/core/sounds-profondeurs.js';
import { WATCH_SOUNDS } from '../src/core/sounds-guet.js';
import { PARRY_SOUNDS } from '../src/core/sounds-parade.js';
import { WRECK_SOUNDS } from '../src/core/sounds-casse.js';
import { ARM_SOUNDS } from '../src/core/sounds-armes.js';
import { ROOMS } from '../src/data/rooms/index.js';

const root = new URL('..', import.meta.url).pathname, all = { ...SOUNDS, ...LATE_SOUNDS, ...DEEP_SOUNDS, ...WATCH_SOUNDS, ...PARRY_SOUNDS, ...WRECK_SOUNDS, ...ARM_SOUNDS };
const files = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter((f) => f.endsWith('.js') && !/sounds|manifest/.test(f));
const src = files.map((f) => fs.readFileSync(path.join(root, 'src', f), 'utf8')).join('\n');
const asked = new Set();
for (const re of [/(?:\bsound|audio\.play)\('([a-z-]+)'/g, /\b(?:sound|hurtSound|deathSound): '([a-z-]+)'/g, /sound: i \? (?:null|'[a-z-]+') : '([a-z-]+)'/g, /(?:\bsound|audio\.play)\([^()'`]*\? '([a-z-]+)' : '[a-z-]+'/g, /(?:\bsound|audio\.play)\([^()'`]*\? '[a-z-]+' : '([a-z-]+)'/g]) {
  for (const found of src.matchAll(re)) asked.add(found[1]);
}
for (const room of Object.values(ROOMS)) if (room.steps) asked.add(`step-${room.steps}`);
for (const [, who] of src.matchAll(/\bwho: '([a-z-]+)'/g)) asked.add(`parle-${who}`);
const missing = [...asked].filter((name) => !all[name]);
const tracks = new Set([...Object.values(ROOMS).map((r) => r.music), ...[...src.matchAll(/(?:music|battle): '([a-z0-9-]+)'/g)].map((m) => m[1])].filter(Boolean));
const silent = [...tracks].filter((name) => !fs.existsSync(path.join(root, 'assets/audio', `${name}.mp3`)));
console.log(`${asked.size} bruitages demandés, ${Object.keys(all).length} disponibles, ${tracks.size} musiques`);
if (missing.length) console.log('  bruitages absents :', missing.join(' '));
if (silent.length) console.log('  musiques absentes :', silent.join(' '));
const unused = [...Object.keys(LATE_SOUNDS), ...Object.keys(DEEP_SOUNDS), ...Object.keys(WATCH_SOUNDS), ...Object.keys(PARRY_SOUNDS), ...Object.keys(WRECK_SOUNDS), ...Object.keys(ARM_SOUNDS)].filter((name) => !asked.has(name) && !src.includes(`'${name}'`));
if (unused.length) console.log('  jamais joués :', unused.join(' '));
process.exit(missing.length || silent.length ? 1 : 0);
