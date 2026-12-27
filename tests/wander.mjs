// Le somnambule : un robot sans but qui appuie sur n'importe quoi, partout, très vite,
// et surveille ce qui ne devrait jamais arriver : Eon dans un mur, hors de la salle,
// coincé, figé, ou une erreur JavaScript.
//   npm run test:hasard                  toutes les régions, 4 minutes de jeu chacune
//   npm run test:hasard -- mines lac     seulement celles-ci
// `MINUTES` règle la durée simulée, `SEED` rejoue la même promenade, `WORKERS` limite les navigateurs ouverts.
import { errors, game, openGame, opened, score, server, check, waitState } from './robot.mjs';
import { ROOMS } from '../src/data/rooms/index.js';
import { availableParallelism } from 'node:os';

const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision', 'essor', 'suspens', 'braise', 'double', 'filin', 'plongee', 'autrefois', 'canari', 'envers', 'gerbe', 'glas', 'faille', 'ricochet'];
const MINUTES = Number(process.env.MINUTES ?? 4), SEED = Number(process.env.SEED ?? Date.now() % 1e6);
const wanted = process.argv.slice(2), queue = Object.keys(ROOMS).filter((id) => !wanted.length || wanted.includes(id));
console.log(`graine ${SEED}`);

/** Joue `seconds` secondes de jeu d'affilée, sans dessiner, aussi vite que la machine le permet. */
async function wander({ home, seconds, seed }) {
  const { game, flow, ui } = netherion, STEP = 1000 / 60, TILE = 16;
  const { input, save } = netherion;
  const breathe = (ms = 0) => new Promise((r) => setTimeout(r, ms));
  let state = seed;
  const dice = () => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (list) => list[Math.floor(dice() * list.length)];
  const found = [], seen = new Set(), cells = new Set(), anims = new Set();
  const report = (kind, detail) => { const key = `${kind}:${Math.round(detail.x / 4)},${Math.round(detail.y / 4)}`; if (!seen.has(key) && found.length < 14) { seen.add(key); found.push({ kind, ...detail }); } };
  const scene = () => game.scene.getScene('Game');
  const HOLD = ['left', 'right', 'up', 'down', 'run', 'jump', 'attack', 'interact'], TAP = ['jump', 'attack', 'parry', 'dodge', 'onde', 'griffe', 'vision', 'swap', 'interact', 'jump', 'jump', 'suspens', 'double', 'canari', 'bascule', 'bascule'];
  const side = (s) => (s.room.upside ? `${s.room.id} à l’envers` : s.room.id);      // la tête en bas, c'est une autre salle

  game.loop.sleep();
  game.scene.render = () => {};
  let clock = performance.now(), plan = 0, held = [], inWall = 0, busy = 0, still = 0, from = null, moves = 0, deaths = 0, rooms = new Set(), last = '';
  const drop = () => { for (const a of HOLD) input.setTouch(a, false); held = []; };
  const spots = (s) => { const { grid } = s.terrain, list = []; for (let y = 3; y < grid.height; y++) for (let x = 1; x < grid.width - 1; x++) if (grid.at(x, y) >= 0 && grid.at(x, y - 1) < 0 && grid.at(x, y - 2) < 0 && grid.at(x, y - 3) < 0) list.push([x, y]); return list; };

  for (let i = 0; i < seconds * 60; i++) {
    const s = scene();
    if (flow.state !== 'playing' || flow.moving || flow.roaming || s?.sys.settings.status !== 5 || !s.player?.body) {
      if (flow.state === 'ending') { drop(); break; }
      game.step((clock += STEP), STEP);
      await breathe(4);
      continue;
    }
    if (s.director.hangUp) { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code: 'Enter', key: 'Enter', bubbles: true, cancelable: true })); await breathe(4); }
    const { player: e } = s, { body } = e, { grid } = s.terrain;
    if (side(s) !== last) { last = side(s); rooms.add(last); s.places = spots(s); }
    if (!s.busy && --plan <= 0) {
      drop();
      plan = 12 + Math.floor(dice() * 70);
      if (++moves % 14 === 0) {                                    // ailleurs, pour ne rien oublier
        const [x, y] = pick(s.places);
        e.placeAt((x + 0.5) * TILE, y * TILE);
        e.vitals.fill();
        s.hazards.safe = { x: e.x, y: e.y, time: 0 };
        still = 0;
      }
      held = [pick(['left', 'right', 'right', 'left', 'none']), dice() < 0.55 ? 'run' : 'none', pick(['none', 'none', 'up', 'down', 'jump', 'attack', 'interact'])].filter((a) => a !== 'none');
      for (const a of held) input.setTouch(a, true);
    }
    if (!s.busy && dice() < 0.09) { const a = pick(TAP); if (!held.includes(a)) { input.setTouch(a, true); input.setTouch(a, false); } }
    game.step((clock += STEP), STEP);
    if (i % 240 === 0) await breathe(); else await null;
    if (!scene().room || side(scene()) !== last || !e.body) continue;

    const where = { room: last, x: +(e.x / TILE).toFixed(1), y: +(e.y / TILE).toFixed(1), state: e.movement.state, t: +(i / 60).toFixed(0) };
    if (![e.x, e.y, body.velocity.x, body.velocity.y, e.vitals.hp, e.vitals.echo].every(Number.isFinite)) { report('valeur impossible', { ...where, vx: String(body.velocity.x), vy: String(body.velocity.y), hp: String(e.vitals.hp), echo: String(e.vitals.echo) }); break; }
    cells.add(`${last}${Math.floor(where.x / 4)},${Math.floor(where.y / 4)}`);
    anims.add(e.anims.currentAnim?.key);
    if (e.dead) deaths++;
    if (!s.busy && (where.x < -2 || where.y < -8 || where.x > grid.width + 2 || where.y > grid.height + 6)) { report('hors de la salle', where); e.placeAt(...pick(s.places).map((v) => v * TILE)); }
    inWall = !s.busy && !e.dead && e.movement.state !== 'climb' && grid[e.movement.state === 'dive' ? 'stone' : 'solid'](Math.floor(e.x / TILE), Math.floor((e.y - 11) / TILE)) && where.x > 0 && where.x < grid.width && where.y > 1 ? inWall + 1 : 0;
    if (inWall === 8) report('dans un mur', where);
    busy = s.busy && !s.director.hangUp ? busy + 1 : 0;
    if (busy === 60 * 75) { report('cinématique sans fin', where); break; }
    // Coincé : des appuis dans tous les sens, et pas un pas de fait.
    if (s.busy || e.script || e.dead || !from || Math.hypot(e.x - from.x, e.y - from.y) > 12) { from = { x: e.x, y: e.y }; still = 0; } else if (++still === 60 * 14) report('coincé', where);
    for (const foe of s.combat.foes) if (foe.active && foe.body && !(Number.isFinite(foe.x) && Number.isFinite(foe.y))) report('ennemi perdu', { ...where, foe: foe.stats?.name ?? foe.kind });
  }
  drop();
  save.erase?.(save.slot);
  return { found, cells: cells.size, moves, rooms: [...rooms], anims: anims.size };
}

await Promise.all(Array.from({ length: Number(process.env.WORKERS) || Math.max(1, availableParallelism() - 1) }, async () => {
  for (let id = queue.shift(); id; id = queue.shift()) {
    const browsers = [], start = Date.now(), { spawn } = ROOMS[id];
    await opened.run(browsers, async () => {
      const store = game(id, spawn.x, spawn.y, { abilities: POWERS, flags: { 'ronces-seuil': true, treize: true, eveil: true, fosse: true, mure: true }, weapons: ['epee', 'spectrale', 'lance', 'faux'], zones: Object.values(ROOMS).map((r) => r.zone), vessels: { vie: 3, echo: 3 } });
      const page = await openGame({}, store, { peace: false });
      await page.keyboard.press('Enter');
      await page.locator('[data-continue]').click();
      await waitState(page, 'playing');
      const { found, cells, moves, rooms, anims } = await page.evaluate(wander, { home: id, seconds: MINUTES * 60, seed: SEED + id.length * 7919 });
      check(`${id} : ${moves} décisions, ${cells} endroits, ${anims} animations, salles ${rooms.join(', ')}`, !found.length, `\n${found.map((f) => `         ${JSON.stringify(f)}`).join('\n')}`);
    }).catch((error) => { score.failures++; console.log(`ÉCHEC  ${id}`, error.message.split('\n').slice(0, 4).join('\n')); });
    await Promise.all(browsers.map((b) => b.close()));
    if (process.env.TIMES) console.log(`       ${id} : ${((Date.now() - start) / 1000).toFixed(0)} s`);
  }
}));
check('aucune erreur JavaScript', errors.length === 0, [...new Set(errors)].slice(0, 6).join('\n'));
server.close();
process.exit(score.failures ? 1 : 0);
