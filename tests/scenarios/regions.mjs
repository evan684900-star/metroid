// Les six régions : passages, mécanismes, rencontres, carte et bestiaire.
import { ROOMS } from '../../src/data/rooms/index.js';
import { calm, check, game, landed, resume, route, saved, scene, shot } from '../robot.mjs';

const ALL = { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], vessels: { vie: 2, echo: 2 } };
const DOCKS = ['seuil', 'lac', 'royaume'];

/** Pose Eon quelque part, dans une autre salle s'il le faut. */
export async function put(page, id, x, y) {
  await scene(page, (s, [id, x, y]) => { if (s.room.id === id) { s.player.placeAt(x * 16, y * 16); s.rig.snap(); } else s.story.travel(id, { x, y }); }, [id, x, y]);
  await page.waitForTimeout(80);
  return landed(page, id);
}

/** Suit des sorties l'une après l'autre : chacune doit mener à sa jumelle, Eon debout et vivant. */
const passages = (...steps) => trajet(ALL, ...steps);
export const trajet = (more, ...steps) => async () => {
  const doors = steps.map((s) => { const [id, name] = s.split('.'); return { id, name, door: ROOMS[id].exits.find((e) => e.id === name) }; });
  const page = await resume(game(doors[0].id, ...doors[0].door.stand, more));
  for (const { id, name, door } of doors) {
    const [to, twin] = door.to, goal = ROOMS[to].exits.find((e) => e.id === twin);
    await scene(page, (s, e) => { s.player.placeAt((e.x + e.w / 2) * 16, e.h === 1 ? (e.y + (e.y === 0 ? 1.4 : 0.6)) * 16 : (e.y + e.h) * 16); }, door);
    const there = await landed(page, to), at = await scene(page, ({ player }) => ({ x: player.x / 16, y: player.y / 16, dead: player.dead }));
    check(`${ROOMS[id].name ?? id} (${name}) mène à ${ROOMS[to].name ?? to}`, there && goal.to.join() === `${id},${name}` && !at.dead && Math.abs(at.x - goal.stand[0]) < 4.5 && Math.abs(at.y - goal.stand[1]) < 1.5, JSON.stringify([there, at, goal]));
  }
};

/** Va voir chaque espèce : elle doit remarquer Eon, attaquer, broncher sous un coup et mourir. */
export const bestiaire = (...kinds) => tableau(ALL, ...kinds);
export const tableau = (more, ...kinds) => async () => {
  const home = (kind) => Object.values(ROOMS).find((r) => r.id !== 'seuil' && r.id !== 'reliquaire' && r.foes.some(([k]) => k === kind));
  const spot = (kind) => { const r = home(kind), [, x, y] = r.foes.find(([k]) => k === kind); return [r.id, x, y]; };
  const [first, x0, y0] = spot(kinds[0]);
  const page = await resume(game(first, x0, y0, more), { peace: false });
  for (const kind of kinds) {
    const [room, x, y] = spot(kind);
    if (await scene(page, (s) => s.room.id) !== room) await put(page, room, x, y);
    const seen = await page.evaluate(async (kind) => {
      const s = netherion.game.scene.getScene('Game'), grid = s.terrain.grid, foe = s.combat.foes.find((f) => f.kind === kind && !f.dead), states = new Set(), poses = new Set();
      s.combat.harm = () => { hits++; return false; }; let hits = 0;
      let aloft = null;
      const stand = () => {
        // Au-dessus de l'eau, il n'y a que les barques.
        const boat = kind === 'meduse' && s.movers.rides.reduce((a, b) => (Math.abs(a.x - foe.x) < Math.abs(b.x - foe.x) ? a : b));
        if (boat) { s.player.placeAt(boat.body.center.x, boat.body.y - 1); s.rig.snap(); return; }
        // Au même étage d'abord : en contrebas, un rebord peut le cacher.
        for (const deep of [2, 12]) for (const dx of [-64, 64, -44, 44, -28, 28]) {
          const tx = Math.floor((foe.x + dx) / 16); let ty = Math.floor(foe.y / 16 - 0.1), n = 0;
          if (grid.solid(tx, ty)) continue;
          while (n++ < deep && grid.at(tx, ty + 1) < 0) ty++;
          if (n < deep) { s.player.placeAt((tx + 0.5) * 16, (ty + 1) * 16); s.rig.snap(); return; }
        }
        // Rien où poser le pied près de lui : on tient Eon en l'air, juste dessous.
        const x = foe.x + 24, y = foe.y + 66;
        aloft = () => s.player.placeAt(x, y); aloft(); s.rig.snap();
      };
      stand();
      const start = performance.now();
      while (performance.now() - start < 9000 && !(states.has('strike') || hits)) { await new Promise(requestAnimationFrame); if (s.busy) continue; aloft?.(); states.add(foe.state); poses.add(foe.anims.currentAnim?.key); if (Math.hypot(foe.x - s.player.x, foe.y - s.player.y) > 260) stand(); }
      const hp = foe.hp; foe.buried = false;
      foe.wound(12, { dir: 1, push: 120, stagger: 99, kind: 'lame' });
      const felt = foe.hp < hp && foe.state;
      foe.wound(9999, { dir: 1, push: 120, stagger: 9 });
      const dead = foe.dead;
      for (let n = 0; n < 60 && s.combat.foes.includes(foe); n++) await bot.until(60);
      return { states: [...states], hits, felt, dead, left: s.combat.foes.includes(foe) };
    }, kind);
    if (kind === 'meche' && seen.states.includes('dead')) { check('meche se consume toute seule', !seen.left, JSON.stringify(seen)); continue; }      // elle court, elle explose : c'est son métier
    check(`${kind} attaque, bronche et disparaît`, (seen.states.includes('strike') || seen.hits > 0) && seen.felt === 'stunned' && seen.dead && !seen.left, JSON.stringify(seen));
  }
};

export default {
passagesOuest: passages('seuil.niche', 'mines.puits', 'reliquaire.puits', 'mines.est', 'lac.ouest', 'mines.seuil'),
passagesEst: passages('reliquaire.est', 'foret.nord', 'cathedrale.sud', 'foret.ouest', 'reliquaire.clocher', 'cathedrale.ouest'),
passagesFond: passages('foret.sud', 'lac.nord', 'foret.ouest'),
passagesAbime: passages('royaume.sud', 'coeur.nord'),

bestiaireForet: bestiaire('phalene', 'brame', 'fouisseur'),
bestiaireLac: bestiaire('noye', 'meduse', 'veilleur'),
bestiaireRoyaume: bestiaire('choriste', 'duelliste', 'reflet'),

// Nacelles, barques, champignons et balanciers.
async mecanismes() {
  const page = await resume(game('mines', 89, 25.5, ALL));
  const ride = () => scene(page, async (s) => {
    const { body } = s.movers.rides[0], { player } = s, from = { x: body.x, y: body.y }; let off = 0, frames = 0, far = 0;
    player.placeAt(body.center.x, body.y - 1);
    await bot.until(300);
    const start = performance.now();
    while (performance.now() - start < 4200) { await new Promise(requestAnimationFrame); frames++; far = Math.max(far, Math.hypot(body.x - from.x, body.y - from.y) / 16); if (!player.grounded || player.perch !== body) off++; }
    return { off, frames, far, dx: Math.abs(player.x - body.center.x) };
  });
  const lift = await ride();
  check('la nacelle porte Eon sans le secouer', lift.off < lift.frames * 0.03 && lift.far > 2 && lift.dx < 3, JSON.stringify(lift));
  await put(page, 'lac', 40, 46);
  const boat = await ride();
  check('la barque aussi', boat.off < boat.frames * 0.03 && boat.far > 2 && boat.dx < 12, JSON.stringify(boat));
  await put(page, 'foret', 72, 42);
  const top = await scene(page, async (s) => {
    const [x, y] = s.room.springs[0]; let top = y;
    s.player.placeAt(x * 16, (y - 4) * 16);
    const start = performance.now();
    while (performance.now() - start < 1700) { await new Promise(requestAnimationFrame); if (performance.now() - start > 450) top = Math.min(top, s.player.y / 16); }
    return y - top;
  });
  check(`le champignon renvoie Eon (${top.toFixed(1)} tuiles)`, top > 6);
  await put(page, 'cathedrale', 56, 50);
  const swung = await scene(page, async (s) => {
    const p = s.room.pendulums[0], { player } = s, hp = player.vitals.hp = player.vitals.maxHp ?? player.vitals.hp, start = performance.now();
    while (performance.now() - start < 6000 && player.vitals.hp >= hp) { player.body.reset(p.x * 16, (p.y + p.length + 1.2) * 16); await new Promise(requestAnimationFrame); }
    return hp - player.vitals.hp;
  });
  check('le balancier blesse', swung > 0, String(swung));
},

// Parler, traverser le lac avec le Passeur, se souvenir.
async rencontres() {
  const quay = ROOMS.lac.people.find((p) => p.who === 'passeur');
  const page = await resume(game('lac', quay.x - 1.2, quay.y, { ...ALL, docks: DOCKS, talks: [] }));
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyE');
  await page.locator('.talk').waitFor({ state: 'visible' });
  await page.waitForTimeout(500);
  await shot(page, '21-passeur');
  // Marteler la touche tourne les pages, mais ne choisit pas à sa place.
  for (let n = 0; n < 40 && !(await page.locator('.talk nav button').count()); n++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(90); }
  check('il attend d’abord un geste', !(await page.locator('.talk nav button').allInnerTexts()).includes('Rester ici'));
  await page.waitForTimeout(400); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  for (let n = 0; n < 40 && !(await page.locator('.talk nav button').count()); n++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(90); }
  const quays = await page.locator('.talk nav button').allInnerTexts();
  check('le Passeur propose ses quais', quays.length === 3 && quays[2] === 'Rester ici', quays.join());
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  check('la barque mène au Seuil', await landed(page, 'seuil'));
  check('la conversation est retenue', (await saved(page)).talks.length === 1);

  const child = Object.values(ROOMS).flatMap((r) => (r.people ?? []).map((p) => ({ ...p, room: r.id }))).find((p) => p.who === 'enfant');
  await put(page, child.room, child.x + 1.4, child.y);
  await page.evaluate(() => { bot.skip = false; });
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyE');
  for (let n = 0; n < 60 && !(await scene(page, (s) => s.story.people.some((p) => p.who === 'enfant' && p.told))); n++) { await page.keyboard.press('Enter'); await page.waitForTimeout(160); }
  await calm(page);
  await scene(page, (s) => { const p = s.story.people.find((p) => p.who === 'enfant'); s.player.placeAt(p.x + 170, p.y); });
  await page.waitForTimeout(400);
  check('l’Enfant s’efface quand on s’éloigne', await scene(page, (s) => s.story.people.find((p) => p.who === 'enfant').gone));

  const memory = ROOMS.foret.relics.find((r) => r.type === 'souvenir');
  await put(page, 'foret', memory.x, Math.ceil(memory.y) + 1);
  await page.evaluate(() => { bot.skip = true; });
  await route(page, [['until', 300], ['tap', 'KeyE'], ['until', 300], ['go', memory.x + 0.6]]);
  check('un souvenir rejoint le journal', (await saved(page)).items.includes(memory.id));
},

// La carte et le journal.
async carte() {
  const explored = Object.fromEntries(Object.values(ROOMS).filter((r) => r.id !== 'coeur').map((r) => [r.id, r.walls.map((_, i) => i).filter((i) => i % 4)]));
  const page = await resume(game('foret', 20, 19, { ...ALL, explored, zones: ['ruines', 'foret', 'mines', 'lac'], bosses: ['gardien'], items: ['epee', 'cadran-gardien', 'm-voiles'] }));
  const visible = (name) => page.locator(`[data-screen=${name}]`).isVisible();
  await page.keyboard.press('Tab'); await page.waitForTimeout(600);
  const where = await page.locator('.where').innerText();
  check('Tab ouvre la carte, qui dit où l’on est', await visible('map') && where.includes('Forêt des Murmures') && /\d+\s% exploré/.test(where), where);
  const drawn = () => page.evaluate(() => { const c = document.querySelector('.map canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i]) n++; return n; });
  const near = await drawn();
  await shot(page, '22-carte');
  await page.keyboard.press('Minus'); await page.keyboard.press('Minus'); await page.waitForTimeout(400);
  check('la carte est dessinée et se dézoome', near > 500 && await drawn() !== near, String(near));
  await page.keyboard.press('Tab'); await page.waitForTimeout(300);
  check('Tab la referme', !(await visible('map')) && await page.evaluate(() => netherion.flow.state === 'playing'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.locator('[data-screen=pause] [data-open=notebook]').click(); await page.waitForTimeout(400);
  const journal = await page.locator('[data-screen=quests]').innerText();
  check('le journal suit la quête', journal.includes('1 sur 4') && journal.includes('Le cadran brisé'), journal.slice(0, 200));
  await shot(page, '23-journal');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  check('Échap ramène à la pause', await visible('pause'));
  const kept = await scene(page, (s) => { const n = s.room.walls.findIndex((w) => 22 >= w.x && 22 < w.x + w.w && 18 >= w.y && 18 < w.y + w.h); return n; });
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await route(page, [['go', 24]]);
  check('traverser une pièce la dessine', kept < 0 || await page.evaluate(async (n) => { const { save } = netherion; return save.data.explored.foret.includes(n); }, kept), String(kept));
},
};
