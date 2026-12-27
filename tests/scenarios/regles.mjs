// Les règles qu'on s'impose, la Nouvelle partie +, le cimetière et le Puits sans fond.
import { boot, calm, check, game, openGame, resume, saved, scene, shot, waitState } from '../robot.mjs';
import { ENCORES } from '../../src/data/treize/encores.js';

const ui = (page) => page.evaluate(() => netherion.ui.current);
const live = (page) => page.evaluate(() => structuredClone(netherion.save.data));
const rules = (more = {}) => ({ once: false, fists: false, curses: [], cycle: 0, kept: 0, ...more });
const kill = (page, by = 'rampant') => scene(page, (s, by) => { s.player.safe = 0; s.player.guard = null; s.combat.harm(9999, s.player.x + 20, { by }); }, by);
const until = (page, read, arg, timeout = 20000) => page.waitForFunction(([code, a]) => (new Function('s', 'a', `return (${code})(s, a)`))(netherion.game.scene.getScene('Game'), a), [read.toString(), arg], { timeout });
const FIVE = ['gardien', 'reine', 'devoreur', 'silence', 'coeur'];

/** Au fond du Puits, à l'étage voulu, l'arme déjà choisie. */
async function sink(depth, { more = {}, pit = {}, page } = {}) {
  page ??= await openGame({}, undefined, { peace: false });
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  await page.evaluate(async ([depth, more, pit]) => {
    const { Pit } = await import('/src/systems/Pit.js'), { save } = await import('/src/core/save.js');
    Pit.start({ once: false, fists: false, curses: [], cycle: 0, kept: 0 });
    Object.assign(save.data.pit, { seed: 'braise', depth, armed: true, ...pit });
    Object.assign(save.data, { weapons: ['epee'], weapon: 'epee', belt: ['epee'], abilities: ['onde', 'saut', 'dash'], ...more });
    save.commit();
    netherion.ui.actions.descend();
  }, [depth, more, pit]);
  await until(page, (s, depth) => s?.pit?.depth === depth && !s.busy && netherion.flow.state !== 'menu' && !netherion.flow.moving, depth);
  return page;
}
/** Vide l'étage, vague après vague, jusqu'aux cartes. */
async function clear(page, ms = 30000) {
  const from = Date.now();
  while (Date.now() - from < ms) {
    if (await page.evaluate(() => netherion.flow.state === 'choosing')) return true;
    await scene(page, (s) => { s.player.safe = 5; if (s.pit?.state === 'fight' || s.arena?.fighting) for (const f of s.combat.foes) if (!f.dead && !(f.buried && (f.tardy = (f.tardy ?? 0) + 1) < 30)) { f.buried = false; s.combat.scald(f, 99999); } }).catch(() => {});
    await page.waitForTimeout(150);
  }
  return false;
}
const cards = (page) => page.locator('[data-screen=boon] .fate');
async function pick(page, n = 0) {
  await page.waitForTimeout(700);
  const kind = await cards(page).nth(n).getAttribute('class');
  await cards(page).nth(n).click();
  await page.waitForTimeout(900);
  return kind;
}

export default {
// Corser la partie, puis la commencer : les règles sont dans la sauvegarde.
async regles() {
  const page = await openGame({});
  await page.keyboard.press('Enter');
  await page.locator('[data-action=newGame]').click();
  await page.locator('[data-screen=mode] .spice').click();
  check('on peut corser la partie', await ui(page) === 'trials' && await page.locator('[data-rule]').count() === 9);
  for (const id of ['once', 'fidele', 'soif', 'fists']) await page.locator(`[data-rule=${id}]`).click();
  check('à mains nues, pas de Fidèle', await page.locator('[data-rule=fidele]').isDisabled() && await page.locator('[data-rule=fidele]').getAttribute('aria-checked') === 'false');
  const sum = await page.locator('[data-screen=trials] .sum').innerText();
  await shot(page, 'regles');
  await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  check('ce qui est coché se rappelle sous les cartes', /Une seule vie/.test(await page.locator('[data-screen=mode] .spice').innerText()) && /108 %/.test(sum), sum);
  await page.locator('[data-mode=histoire]').click();
  await waitState(page, 'intro');
  const { trials, weapon } = await saved(page);
  check('la partie part avec ces règles', trials.once && trials.fists && trials.curses.join() === 'soif' && weapon === '', JSON.stringify(trials));
},

// Une seule vie : la tombe, le cimetière, et la pierre qu'on recroise.
async uneVie() {
  const page = await resume(game('foret', 20, 40, { name: 'Léa', playTime: 4000, kills: 12, bosses: ['gardien'], trials: rules({ once: true }) }));
  const at = await scene(page, (s) => [s.player.x, s.player.y]);
  await kill(page);
  await waitState(page, 'ending');
  await page.waitForTimeout(600);
  const words = await page.locator('[data-screen=tomb]').innerText();
  check('la tombe dit qui, quoi, où', await ui(page) === 'tomb' && /Léa/.test(words) && /Rampant/.test(words) && /1 gardien/.test(words), words);
  await shot(page, 'tombe');
  check('la partie est effacée', await page.evaluate(() => localStorage.getItem('netherion:save')) === null);
  await page.locator('[data-screen=tomb] [data-action=yard]').click();
  check('le cimetière la garde', await page.locator('[data-screen=yard] .graves li').count() === 1);
  await page.keyboard.press('Escape');
  check('après, plus rien à continuer', await page.evaluate(() => netherion.save.last === null && !netherion.save.any));
  // Une autre partie passe par là : la pierre y est.
  await page.evaluate(async (data) => { const { save } = await import('/src/core/save.js'); save.reset(1); Object.assign(save.data, data); save.commit(); }, game('foret', 20, 40, { name: 'Noé' }));
  await page.reload(); await boot(page);
  await page.keyboard.press('Enter'); await page.locator('[data-continue]').click(); await waitState(page, 'playing');
  check('sa tombe est là où Léa est tombée', await scene(page, (s, x) => s.children.list.some((o) => o.texture?.key === 'tombe' && Math.abs(o.x - x) < 3), at[0]));
},

// Sans le vœu, tomber ne coûte que des grelots.
async vieOrdinaire() {
  const page = await resume(game('foret', 20, 40, { name: 'Léa', playTime: 4000 }));
  await kill(page);
  await page.waitForTimeout(4500);
  check('on se relève à la lanterne', await page.evaluate(() => netherion.flow.state) === 'playing' && (await saved(page)).playTime >= 4000);
},

// Poings nus : rien en main, la parade frappe pour deux.
async poings() {
  const page = await resume(game('foret', 20, 40, { trials: rules({ fists: true }), weapons: ['epee', 'lance'], weapon: 'epee' }), { peace: false });
  await calm(page);
  const start = await scene(page, (s) => ({ held: netherion.save.data.weapon, arms: !!s.player.arsenal.weapon }));
  check('rien en main, même avec des armes au râtelier', start.held === '', JSON.stringify(start));
  // La parade ne dure qu'un instant : on guette l'image où le poing part, et le coup arrive à celle-là.
  const struck = scene(page, async (s) => {
    const { parry } = s.combat, end = performance.now() + 8000;
    while (parry.open <= 0 && performance.now() < end) await new Promise(requestAnimationFrame);
    const fist = parry.open > 0;
    const foe = s.combat.foes.find((f) => !f.dead); foe.body.reset(s.player.x + 26, s.player.y); foe.noticed = true;
    const from = foe.hp; s.player.safe = 0;
    s.combat.harm(10, foe.x, { foe, by: foe.kind });
    return [from, foe.hp, fist];
  });
  await page.waitForTimeout(200);
  await page.keyboard.press('KeyJ');
  const [before, after, fist] = await struck;
  check('attaquer lève la main pour parer', fist && await scene(page, (s) => s.player.arsenal.active?.weapon ?? null) === null);
  check('un coup paré fait mal à celui qui l’a donné', after < before, `${before} -> ${after}`);
},

// La Soif : rien ne soigne. La Meute : ils viennent à deux. La Hâte et le Verre plient la difficulté.
async maledictions() {
  const plain = await resume(game('foret', 20, 40), { peace: false });
  const count = await scene(plain, (s) => s.combat.foes.length), easy = await plain.evaluate(async () => { const { settings } = await import('/src/core/settings.js'); return { ...settings.difficulty }; });
  await plain.context().browser().close();
  const page = await resume(game('foret', 20, 40, { trials: rules({ curses: ['soif', 'hate', 'verre', 'meute', 'avare'] }) }), { peace: false });
  const now = await scene(page, (s) => { s.player.vitals.hp = 30; s.combat.mend(20); return { foes: s.combat.foes.length, hp: s.player.vitals.hp }; });
  const hard = await page.evaluate(async () => { const { settings } = await import('/src/core/settings.js'); return { ...settings.difficulty }; });
  check('la Soif : on ne se soigne plus', now.hp === 30, String(now.hp));
  check('la Meute : ils sont bien plus nombreux', now.foes > count * 1.6, `${count} -> ${now.foes}`);
  check('le Verre et la Hâte se sentent', hard.harm === easy.harm * 2 && hard.breath < easy.breath && hard.wind < easy.wind);
},

// Nouvelle partie + : on garde ce qui se porte, et eux ont travaillé.
async plus() {
  const page = await openGame({}, game('foret', 20, 40, { name: 'Léa', ending: 'chanter', playTime: 41000, bosses: FIVE, weapons: ['epee', 'faux'], weapon: 'faux', belt: ['faux', 'epee'], charms: ['ressort'], sewn: ['ressort'], grelots: 700, abilities: ['onde', 'saut'], lanterns: ['clairiere'] }));
  await page.keyboard.press('Enter');
  await page.locator('[data-action=newGame]').click(); await page.waitForTimeout(200);
  await page.locator('[data-slot="2"]').click(); await page.waitForTimeout(250);
  check('un royaume fini se propose', await page.locator('[data-mode=encore-1]').isVisible());
  await shot(page, 'plus');
  await page.locator('[data-mode=encore-1]').click();
  await waitState(page, 'intro');
  const data = await live(page);
  check('les armes et les talismans suivent', data.weapons.join() === 'epee,faux' && data.weapon === 'faux' && data.sewn.includes('ressort') && data.grelots === 700 && data.name === 'Léa', JSON.stringify([data.weapons, data.sewn, data.name]));
  check('les pouvoirs, les gardiens et les lanternes, non', !data.abilities.length && !data.bosses.length && !data.lanterns.length && data.trials.cycle === 1);
  check('l’ancienne partie est intacte', (await saved(page)).ending === 'chanter');
},
async plusMonde() {
  const page = await resume(game('foret', 66, 6, { name: 'Léa', trials: rules({ cycle: 1, kept: 5 }), weapons: ['epee', 'arc'], weapon: 'epee' }), { peace: false });
  await calm(page);
  const tough = await scene(page, (s) => ({ veterans: s.combat.foes.length, hard: s.combat.foes.some((f) => f.maxHp > 0) }));
  check('la salle est peuplée', tough.veterans > 0 && tough.hard);
  const before = (await live(page)).grelots;
  await scene(page, (s) => { s.player.safe = 60; s.player.placeAt(66 * 16, 6 * 16 - 1); });
  for (let i = 0; i < 10 && !(await live(page)).items.includes('arc'); i++) { await page.keyboard.press('KeyE'); await page.waitForTimeout(250); }
  const { items, grelots, weapons } = await live(page);
  check('une arme qu’on avait déjà devient des grelots', items.includes('arc') && grelots > before && weapons.length === 2, JSON.stringify([before, grelots, weapons]));
},

// Recharger une partie du Grand Mélange ne donne plus une épée en cadeau.
async sansCadeau() {
  const page = await resume({ ...game('reliquaire', 60, 40), weapons: undefined, weapon: '', items: [], lanterns: ['nef'], mix: undefined });
  check('une vieille partie retrouve son épée', (await live(page)).weapons.includes('epee'));
  await page.context().browser().close();
  const bare = await resume(game('reliquaire', 60, 40, { weapons: [], weapon: '', belt: [], items: [] }));
  check('une partie sans arme reste sans arme', (await live(bare)).weapons.length === 0);
},

// Le Puits : du menu à l'étage 2, sans rien forcer d'autre que la vie des ennemis.
async puits() {
  const page = await openGame({}, undefined, { peace: false });
  await page.keyboard.press('Enter');
  await page.locator('[data-pit]').click(); await page.waitForTimeout(300);
  await page.locator('[data-screen=pit] [data-action=dive]').click();
  await waitState(page, 'choosing');
  check('trois armes au bord du trou', await cards(page).count() === 3 && await page.locator('.fate.arme').count() === 3);
  await pick(page, 1);
  await until(page, (s) => s.pit.state === 'fight' && netherion.flow.state === 'playing');
  const data = await live(page);
  check('l’arme choisie est en main', data.weapons.length === 1 && data.weapon === data.weapons[0]);
  check('l’étage nettoyé, trois cartes', await clear(page) && await cards(page).count() === 3);
  await pick(page);
  await until(page, (s) => s.pit?.state === 'open' && s.pit.hatch.opened && !s.busy);
  await scene(page, (s) => { s.player.body.reset(s.pit.hatch.x, (s.pit.room.hatch.y - 1) * 16); });
  await until(page, (s) => s?.pit?.depth === 2 && s.pit.state === 'fight');
  check('le sol cède, et c’est l’étage 2', (await live(page)).pit.depth === 2 && await page.locator('.floor b').innerText() === 'Étage 2');
  check('les vraies parties n’ont rien vu', await page.evaluate(() => localStorage.getItem('netherion:save')) === null);
},

// Fermer le jeu en plein étage, ou les cartes en main : on reprend là.
async puitsReprise() {
  const page = await sink(3);
  check('l’étage est gardé', (await live(page)).pit.depth === 3);
  const deal = clear(page); check('des cartes', await deal);
  await page.waitForTimeout(500);
  const names = await cards(page).locator('strong').allInnerTexts();
  await page.reload(); await boot(page);
  await page.keyboard.press('Enter');
  check('le menu le dit', /étage 3/.test(await page.locator('[data-pit]').innerText()));
  await page.locator('[data-pit]').click(); await page.locator('[data-screen=pit] [data-action=descend]').click();
  await waitState(page, 'choosing'); await page.waitForTimeout(600);
  check('les mêmes cartes attendent', (await cards(page).locator('strong').allInnerTexts()).join() === names.join(), names.join());
  for (let i = 0; i < 3 && await page.evaluate(() => netherion.flow.state === 'choosing'); i++) await pick(page);          // un étage propre en donne deux
  await until(page, (s) => ['open', 'fight'].includes(s.pit.state));
  check('et le sol cède sans refaire le combat', await scene(page, (s) => s.pit.state) === 'open');
},

// Tomber au fond : le bilan, le record, et on redescend.
async puitsFin() {
  const page = await sink(4);
  await kill(page, 'chevalier');
  await waitState(page, 'ending'); await page.waitForTimeout(500);
  const words = await page.locator('[data-screen=drowned]').innerText();
  check('le bilan dit l’étage et le coupable', await ui(page) === 'drowned' && /Étage 4/.test(words) && /Chevalier/i.test(words), words);
  await shot(page, 'puits-bilan');
  await page.locator('[data-screen=drowned] [data-action=dive]').click();
  await waitState(page, 'choosing');
  const { pit, abilities } = await live(page);
  check('on redescend du bord, les mains vides', pit.depth === 1 && !abilities.length);
  await page.reload(); await boot(page); await page.keyboard.press('Enter'); await page.locator('[data-pit]').click(); await page.waitForTimeout(300);
  check('le record est resté', /étage 4/.test(await page.locator('[data-screen=pit] .record').innerText()));
},

// Un gardien, ses deux cartes, puis la Halte et sa boutique.
async puitsGardien() {
  const page = await sink(5);
  await until(page, (s) => s.arena?.fighting && !s.busy);
  check('un gardien tous les cinq étages', ENCORES.some((e) => e.id === 'gardien') && await scene(page, (s) => s.arena.boss.maxHp > 300 && s.arena.boss.maxHp < 2500));
  check('vaincu, il donne des cartes', await clear(page));
  await pick(page);
  await waitState(page, 'choosing');
  await pick(page);
  await until(page, (s) => s?.room?.id === 'puits-halte' && !s.busy);
  await scene(page, (s) => { s.player.vitals.hp = 20; s.player.placeAt(20 * 16, 26 * 16 - 1); });
  await page.waitForTimeout(500);
  if (await scene(page, (s) => s.player.vitals.hp < 40)) await page.keyboard.press('KeyE');
  await until(page, (s) => s.player.vitals.hp > 90 && !s.busy);
  check('la lanterne de la Halte rend la vie', true);
  await scene(page, (s) => { s.player.placeAt(33 * 16, 26 * 16 - 1); });
  for (let i = 0; i < 8 && await ui(page) !== 'shop'; i++) { await page.waitForTimeout(250); await page.keyboard.press('KeyE'); }
  check('Mitaine y tient boutique', await ui(page) === 'shop');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await scene(page, (s) => { s.player.body.reset(s.pit.hatch.x, (s.pit.room.hatch.y - 1) * 16); });
  await until(page, (s) => s?.pit?.depth === 6 && s.pit.state === 'fight');
  check('et plus bas, l’étage 6', true);
},

// Les onze étages : rien ne manque à l'image, tout le monde a les pieds hors de la pierre.
async puitsEtages() {
  const page = await sink(12, { pit: { seed: 'galerie' } }), seen = [];
  for (let depth = 12; depth < 20; depth++) {
    if (depth % 5 === 0) continue;
    if (depth > 12) { await page.evaluate(async (depth) => { const { save } = await import('/src/core/save.js'); netherion.game.scene.getScene('Game').pit.over = true; Object.assign(save.data.pit, { depth, wave: 0, done: false, hands: [], halt: false }); netherion.game.scene.getScene('Game').scene.restart({}); }, depth); }
    await until(page, (s, d) => s?.pit?.depth === d && s.pit.state === 'fight' && s.combat.foes.length > 0 && !s.busy, depth, 25000);
    await scene(page, (s) => { s.player.safe = 9; });
    await page.waitForTimeout(900);
    seen.push(await scene(page, (s) => ({ room: s.room.id, blank: s.children.list.filter((o) => o.texture?.key === '__MISSING').length, stuck: s.combat.foes.filter((f) => !f.flying && !f.buried && s.terrain.grid.solid(Math.floor(f.x / 16), Math.floor((f.y - 10) / 16))).map((f) => f.kind) })));
  }
  check('aucune image manquante', seen.every((r) => !r.blank), JSON.stringify(seen));
  check('personne dans la pierre', seen.every((r) => !r.stuck.length), JSON.stringify(seen));
  check('les étages changent', new Set(seen.map((r) => r.room)).size >= 5, seen.map((r) => r.room).join());
},
};
