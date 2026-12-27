// Dame Mitaine, les grelots, les talismans, la garde-robe, les nouvelles armes et les voyages.
import { calm, check, game, landed, openGame, resume, saved, scene, shot, waitState } from '../robot.mjs';

const FLAME = { lanterns: ['vestibule'], abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'] };
const EVERY = ['epee', 'spectrale', 'lance', 'faux', 'ciseaux', 'marteau', 'plume', 'ombrelle', 'rivelaine', 'encensoir', 'cadran', 'archet'];
const EIGHT = ['epee', 'spectrale', 'lance', 'faux', 'ciseaux', 'marteau', 'plume', 'ombrelle'];
const purse = (page) => page.evaluate(async () => netherion.save.data.grelots);
const data = (page) => page.evaluate(async () => netherion.save.data);
const at = (page) => page.evaluate(() => netherion.ui.current);

/** Achète comme un joueur : l'étal, l'article, puis le bouton. */
async function buy(page, stall, key) {
  await page.evaluate((s) => netherion.ui.shop.visit(s), stall);
  await page.locator(`[data-good="${key}"]`).first().click();
  await page.locator('[data-screen=shop] .act').click();
  await page.waitForTimeout(120);
}

export default {
// Une vraie visite : parler, acheter, porter, ressortir habillé.
async boutique() {
  const page = await resume(game('reliquaire', 31.6, 40, { ...FLAME, grelots: 1500, bosses: ['gardien', 'reine'] }));
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(400);
  const talking = await page.evaluate(() => netherion.ui.cinema || !!document.querySelector('.talk:not([hidden])'));
  for (let i = 0; i < 60 && await at(page) !== 'shop'; i++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(180); }
  check('Dame Mitaine parle, puis ouvre son étal', talking && await at(page) === 'shop');
  const goods = await page.evaluate(() => { const { shop } = netherion.ui; return Object.fromEntries([...shop.tabs.keys()].map((id) => { shop.visit(id); return [id, shop.shelf.querySelectorAll('[data-good]').length]; })); });
  check('dix étals garnis, plus de cent articles', Object.keys(goods).length === 10 && Object.values(goods).every((n) => n > 0) && Object.values(goods).reduce((a, b) => a + b) > 90, JSON.stringify(goods));

  const { FINERY } = await import('../../src/data/wardrobe.js');
  check('la garde-robe compte plus de cent pièces', FINERY.length > 100, String(FINERY.length));
  await buy(page, 'coiffe', 'sorcier');
  await buy(page, 'manteau', 'dragee');
  await buy(page, 'compagnon', 'meduse');
  const { worn, owned } = await data(page);
  check('ce qu’on achète se porte aussitôt', worn.coiffe === 'sorcier' && worn.manteau === 'dragee' && owned.length === 3, JSON.stringify({ worn, owned }));
  const before = await purse(page);
  await buy(page, 'affutage', 'epee');
  check('aiguiser coûte et compte', await purse(page) < before && (await data(page)).edge.epee === 1);
  await shot(page, '60-boutique');

  await page.evaluate(async () => { netherion.save.data.grelots = 5; });
  await page.evaluate(() => netherion.ui.shop.visit('coiffe'));
  await page.locator('[data-good="chat"]').first().click();
  // En allant vers « Acheter », la souris passe sur d'autres articles : le choix ne bouge pas.
  const passes = await page.evaluate(() => [...document.querySelectorAll('[data-screen=shop] .wares button')].slice(0, 6).map((b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
  for (const [x, y] of passes) await page.mouse.move(x, y, { steps: 3 });
  const kept0 = await page.evaluate(() => document.querySelector('[data-screen=shop] .wares .chosen').dataset.good);
  check('survoler un article ne change pas le choix', kept0 === 'chat', kept0);
  await page.locator('[data-screen=shop] .act').click({ force: true, timeout: 2000 }).catch(() => {});
  check('sans grelots, pas de chapeau', await purse(page) === 5 && (await data(page)).owned.length === 3);

  await page.keyboard.press('Escape');
  await waitState(page, 'playing');
  await page.waitForTimeout(400);
  const seen = await scene(page, (s) => ({ pet: s.companion.id, petSeen: s.companion.sprite.visible }));
  check('Eon ressort suivi de sa méduse', seen.pet === 'meduse' && seen.petSeen, JSON.stringify(seen));
  await shot(page, '61-habille');
  await page.waitForTimeout(300);
  const kept = await saved(page);
  check('la tenue est sauvegardée', kept.worn.coiffe === 'sorcier' && kept.owned.length === 3, JSON.stringify(kept.worn));
},

// Toutes les armes de main (l'Arc a son propre essai, dans metiers.mjs) : chacune frappe, enchaîne, charge et blesse.
async armurerie() {
  const page = await resume(game('reliquaire', 62, 40, { ...FLAME, weapons: EVERY, belt: EIGHT.slice(4), weapon: 'ciseaux' }), { peace: false });
  const result = await page.evaluate(async (ids) => {
    const s = netherion.game.scene.getScene('Game'), { player } = s, out = {};
    out.belt = [];
    for (const n of [1, 2, 3, 4]) { await bot.tap(`Digit${n}`); await bot.until(140); out.belt.push(player.arsenal.id); }
    let log = [];
    player.on('slash', (m) => log.push(m.anim));
    const ready = async () => { for (let i = 0; i < 60 && (player.arsenal.active || !player.grounded || player.movement.busy); i++) await bot.until(30); };
    const foe = s.combat.foes.find((f) => f.kind === 'chevalier' && !f.dead) ?? s.combat.foes.find((f) => !f.dead);
    for (const f of s.combat.foes) if (f !== foe) { f.dead = true; f.setVisible(false); }
    foe.step = () => {};                                       // un mannequin d'entraînement
    for (const id of ids) {
      player.arsenal.equip(id);
      foe.hp = foe.maxHp = 9999; player.vitals.fill();
      player.placeAt(foe.x - 34, foe.y); player.face(1);
      await bot.until(150); await ready();
      log = [];
      for (let n = 0; n < 7; n++) { await bot.tap('KeyJ', 1, 40); await bot.until(90); player.x = Math.min(player.x, foe.x - 20); }
      await bot.until(500);
      const combo = 9999 - foe.hp;
      await ready(); player.placeAt(foe.x - 34, foe.y); player.face(1); await bot.until(120); await ready();
      const pin = setInterval(() => { if (Math.abs(player.x - foe.x + 34) > 6) player.body.reset(foe.x - 34, foe.y); }, 60);      // les élans le feraient passer derrière
      await bot.tap('KeyJ', 1, 1900); await bot.until(600);
      clearInterval(pin);
      out[id] = { moves: [...new Set(log)], combo: Math.round(combo), heavy: Math.round(9999 - foe.hp - combo) };
    }
    return out;
  }, EVERY);
  for (const id of EVERY) { const r = result[id]; check(`${id} : enchaîne, charge et blesse`, r.moves.includes(`${id}-1`) && r.moves.includes(`${id}-2`) && r.moves.includes(`${id}-charge`) && r.combo > 0 && r.heavy > 0, JSON.stringify(r)); }
  await shot(page, '62-armurerie');
  check('la ceinture tient quatre armes', result.belt.join() === EIGHT.slice(4).join(), result.belt.join(' '));
},

// Les talismans : la doublure a une taille, et chaque point cousu se sent.
async talismans() {
  const charms = ['coeur-de-rechange', 'gant-long', 'bougie-cire', 'enclume'];
  const page = await resume(game('reliquaire', 30, 40, { ...FLAME, charms, sewn: [] }));
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyI');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('[data-tab=charms]').click());
  const sew = async (id) => { await page.locator(`[data-screen=charms] [data-charm="${id}"]`).first().click(); await page.locator('[data-screen=charms] .act').click(); await page.waitForTimeout(120); };     // un clic montre, le bouton coud
  await sew('coeur-de-rechange');
  check('le Cœur de rechange agrandit la vie', (await data(page)).sewn.includes('coeur-de-rechange') && await scene(page, (s) => s.player.vitals.maxHp) === 140, String(await scene(page, (s) => s.player.vitals.maxHp)));
  await sew('gant-long');
  check('la doublure pleine refuse', (await data(page)).sewn.length === 1);
  await sew('coeur-de-rechange'); await sew('bougie-cire');
  check('découdre rend la place, et la vie d’avant', (await data(page)).sewn.join() === 'bougie-cire' && await scene(page, (s) => s.player.vitals.maxHp) === 100);
  await shot(page, '63-talismans');
  await page.keyboard.press('Escape');
  await waitState(page, 'playing');
  const spared = await page.evaluate(async () => { const s = netherion.game.scene.getScene('Game'); s.player.safe = 0; s.player.vitals.hp = 5; s.combat.harm(50, s.player.x + 10); await bot.until(300); return { dead: s.player.dead, hp: s.player.vitals.hp }; });
  check('la Bougie de secours évite une chute', !spared.dead && spared.hp > 0, JSON.stringify(spared));
  const second = await page.evaluate(async () => { const s = netherion.game.scene.getScene('Game'); s.player.safe = 0; s.player.vitals.hp = 5; s.combat.harm(50, s.player.x + 10); await bot.until(300); return s.player.dead; });
  check('mais une seule', second);
},

// Grelots : on les ramasse, on en laisse en tombant, on revient les chercher.
async jarres() {
  const page = await resume(game('reliquaire', 48, 40, { ...FLAME, grelots: 0 }));
  const smash = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), pot = s.breakables.list.find((p) => p.type === 'urns'), wall = s.terrain.grid.solid(Math.floor(pot.x / 16) + 2, pot.y / 16 - 1);
    const side = wall ? -1 : 1, before = pot.image.texture.key;
    s.player.placeAt(pot.x + side * 34, pot.y); s.player.face(-side); await bot.until(200);
    await bot.tap('KeyJ', 0, 40); await bot.until(260);
    const out = { before, after: pot.image.texture.key, whole: pot.whole, shards: s.breakables.flying.length, coins: s.combat.purse.coins.length };
    for (let n = 0; n < 20 && s.breakables.flying.length; n++) await bot.until(500);
    return { ...out, left: s.breakables.flying.length, again: s.breakables.strike(pot.area, new Set()), index: pot.index };
  });
  const rich = await purse(page);
  check('un coup d’épée casse la jarre, et des grelots en sortent', smash.before === 'urns' && smash.after === 'urns-casse' && !smash.whole && smash.shards > 5 && smash.coins > 0 && rich > 0 && rich < 60, JSON.stringify({ ...smash, rich }));
  check('les tessons s’effacent, et elle ne se casse qu’une fois', smash.left === 0 && !smash.again);
  const whole = () => page.evaluate((i) => netherion.game.scene.getScene('Game').breakables.list[i].whole, smash.index);
  await page.evaluate(() => netherion.game.scene.getScene('Game').scene.restart({}));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.breakables?.flying.length === 0 && s.sys.isActive() && !s.busy; }, null, { timeout: 12000 });
  await page.waitForTimeout(400);
  const kept = await whole();
  await page.evaluate(() => netherion.game.scene.getScene('Game').breakables.mend());
  check('elle reste cassée quand on revient, et le repos la répare', kept === false && await whole() === true, JSON.stringify({ kept }));
  check('le carnet compte la vaisselle', await page.evaluate(async () => (await import('/src/core/records.js')).records.count('casses')) === 1);
},

async bourse() {
  const page = await resume(game('reliquaire', 48, 40, { ...FLAME, grelots: 200 }), { peace: false });
  const won = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), foe = s.combat.foes.find((f) => f.kind === 'rampant' && !f.dead);
    s.player.vitals.fill(); s.player.placeAt(foe.x - 30, foe.y);
    foe.hp = 1; s.player.face(1); await bot.tap('KeyJ', 1, 40);
    for (let i = 0; i < 40 && !foe.dead; i++) { s.player.face(Math.sign(foe.x - s.player.x) || 1); await bot.tap('KeyJ', Math.sign(foe.x - s.player.x), 40); await bot.until(60); }
    s.player.safe = 99; await bot.until(2600);
    return { dead: foe.dead, left: s.combat.purse.coins.length };
  });
  const rich = await purse(page);
  check('un ennemi vaincu lâche des grelots, qui viennent à Eon', won.dead && rich > 200, JSON.stringify({ ...won, rich }));
  await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); s.player.safe = 0; s.player.vitals.hp = 1; s.combat.harm(50, s.player.x + 10); });
  await page.waitForTimeout(700);
  const fallen = await data(page);
  check('tomber laisse un baluchon derrière soi', fallen.bundle?.room === 'reliquaire' && fallen.bundle.amount === Math.floor(rich * 0.3), JSON.stringify(fallen.bundle));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return !s.busy && !s.player.dead; }, null, { timeout: 12000 });
  if ((await data(page)).bundle) { await page.evaluate(async () => { const { save } = netherion, s = netherion.game.scene.getScene('Game'); s.player.safe = 9; s.player.placeAt(save.data.bundle.x, save.data.bundle.y); await bot.until(700); }); }
  const back = await data(page);
  check('le reprendre rend tout', back.bundle === null && back.grelots >= rich, JSON.stringify({ grelots: back.grelots, rich }));
},

// D'une lanterne à l'autre, au clavier.
async voyages() {
  const page = await resume(game('seuil', 74.6, 34, { ...FLAME, lanterns: ['nef', 'vestibule', 'treuils'], worn: { compagnon: 'meduse' }, owned: ['compagnon:meduse'], explored: { seuil: [0, 1, 2], reliquaire: [0, 1], mines: [0, 1] }, zones: ['ruines', 'reliquaire', 'mines'] }));
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(400);
  check('près d’une lanterne, la carte propose de voyager', await page.locator('.voyage').isVisible());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check('on ne voyage pas vers soi-même', await at(page) === 'map');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(200);
  const goal = await page.evaluate(() => netherion.ui.notebook.map.port.id);
  await shot(page, '64-voyage');
  await page.keyboard.press('Enter');
  const there = await landed(page, 'mines');
  const x = await scene(page, (s) => ({ x: s.player.x / 16, alpha: s.player.alpha, pet: s.companion.sprite.alpha }));
  check('la flamme emporte Eon et son compagnon aux Mines', goal === 'treuils' && there && x.alpha === 1 && x.pet === 1, JSON.stringify({ goal, there, ...x }));
  check('et la partie est sauvée là-bas', (await saved(page)).room === 'mines');
  await scene(page, (s) => { s.player.placeAt(s.player.x + 200, s.player.y); });
  await page.waitForTimeout(500); await calm(page);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(400);
  const far = await page.evaluate(() => { const { map } = netherion.ui.notebook; return { shown: !map.button.hidden, label: map.button.textContent, port: map.port }; });
  check('loin d’une lanterne, la carte propose encore le voyage, sans rien choisir à ta place', far.shown && /Choisis/.test(far.label) && !far.port, JSON.stringify(far));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check('valider sans avoir choisi ne t’emmène nulle part', await at(page) === 'map');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(200);
  const pick = await page.evaluate(() => { const { map } = netherion.ui.notebook; return { id: map.port?.id, room: map.port?.room.id, label: map.button.textContent }; });
  await shot(page, '64-voyage-de-loin');
  await page.keyboard.press('Enter');
  const home = await landed(page, pick.room);
  const lit = await scene(page, (s) => { const l = s.story.lanterns.find((l) => l.lit && Math.abs(l.x - s.player.x) < 48); return { id: l?.id, alpha: s.player.alpha, pose: s.player.pose }; });
  check('la petite flamme d’Eon l’y ramène, d’où qu’il soit', home && lit.id === pick.id && lit.alpha === 1 && !lit.pose, JSON.stringify({ pick, home, ...lit }));
  // En plein combat, on ne file pas à l'anglaise.
  await scene(page, (s) => { Object.defineProperty(s.story, 'stranded', { get: () => 'combat' }); });
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(400);
  const held = await page.evaluate(() => { const { map } = netherion.ui.notebook; return { ports: map.ports, label: map.button.textContent, idle: map.button.classList.contains('idle') }; });
  check('en plein combat, la carte dit pourquoi elle ne bouge pas', !held.ports && /combat/.test(held.label) && held.idle, JSON.stringify(held));
},
};
