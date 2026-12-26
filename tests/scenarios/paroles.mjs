// Ce qu'on se dit : le prénom du joueur, les gestes d'Eon. Et deux règles de combat : la lame se repose, le retour protège.
import { ROOMS } from '../../src/data/rooms/index.js';
import { REPLIES } from '../../src/data/replies.js';
import { calm, check, game, openGame, playwright, resume, saved, scene, shot, waitState } from '../robot.mjs';
import { upstairs } from './saga.mjs';

const CHILD = ROOMS.seuil.people.find((p) => p.who === 'enfant');
const start = (more = {}) => game('seuil', CHILD.x + 1.4, CHILD.y, more);
const naming = (page) => page.locator('.talk.naming input').waitFor({ state: 'visible', timeout: 15000 });
/** Tourne les pages jusqu'à la prochaine décision, ou la fin. */
async function pages(page, key = 'Enter') {
  for (let n = 0; n < 60; n++) {
    if (await page.locator('.talk nav button, .talk nav input').count()) return true;
    if (n > 3 && !(await page.locator('.talk').isVisible())) return false;
    await page.keyboard.press(key); await page.waitForTimeout(110);
  }
  return false;
}
const say = async (page) => (await page.locator('.talk p').innerText()).replace(/\u00a0/g, ' ');
const written = (page) => page.waitForFunction(() => document.querySelector('.talk').classList.contains('done'), null, { timeout: 9000 }).catch(() => {});

export default {
// « C'est quoi, son prénom ? » : on tape, il l'emprunte, et la partie le retient.
async prenom() {
  const page = await resume(start());
  await page.evaluate(() => { bot.skip = false; });
  await page.waitForTimeout(400);
  await page.keyboard.press('KeyE');
  await page.locator('.talk').waitFor({ state: 'visible' });
  check('l’Enfant finit par demander un prénom', await pages(page, 'KeyE') && await page.locator('.talk input').count() === 1);
  await naming(page);
  const x = await scene(page, (s) => s.player.x);
  await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  check('Entrée sans rien écrire ne décide pas à sa place', await page.locator('.talk input').count() === 1);
  await page.locator('.talk input').focus();
  await page.keyboard.type('Zoé <b>dE</b> la 4e; rue des Embruns', { delay: 15 });
  await shot(page, 'p-prenom');
  await page.waitForTimeout(300);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300); await written(page);
  const { name } = await saved(page), heard = await say(page);
  check('le prénom est nettoyé et gardé', name && name.length <= 16 && /^Zoé/.test(name) && !/[<>;/]/.test(name), JSON.stringify(name));
  check('il le répète', heard.includes(name), heard);
  check('écrire n’a pas fait bouger Eon', Math.abs(await scene(page, (s) => s.player.x) - x) < 2);
  await pages(page);
  await page.waitForTimeout(350);
  await shot(page, 'p-preter');
  await page.keyboard.press('Enter'); await page.waitForTimeout(250); await written(page);
  check('le prêter le fait rire', (await say(page)).includes(`${name} ! À table !`), await say(page));
  await pages(page); await calm(page);
  // Plus tard : il ne le redemande pas, et il s'en sert.
  await page.keyboard.press('KeyE'); await page.locator('.talk').waitFor({ state: 'visible' });
  let all = '';
  for (let n = 0; n < 30 && await page.locator('.talk').isVisible(); n++) { all += await say(page); await page.keyboard.press('Enter'); await page.waitForTimeout(120); }
  check('il s’entraîne à le dire', all.includes(name) && !/C’est quoi, son prénom/.test(all), all);
  await calm(page);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.locator('[data-screen=pause] [data-action=quit]').click(); await waitState(page, 'menu');
  await page.locator('[data-load]').click(); await page.waitForTimeout(400);
  check('la partie porte le prénom', (await page.locator('.party').first().innerText()).toLowerCase().includes(name.toLowerCase()), await page.locator('.party').first().innerText());
},

// À la manette, lettre par lettre.
async prenomManette() {
  const page = await resume(start());
  await page.evaluate(() => {
    bot.skip = false;
    const pad = { connected: true, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    globalThis.hit = (n, ms = 70) => new Promise((done) => { pad.buttons[n].pressed = true; setTimeout(() => { pad.buttons[n].pressed = false; setTimeout(done, 70); }, ms); });
  });
  const hit = (n) => page.evaluate((n) => hit(n), n);
  await page.waitForTimeout(300);
  await hit(3);
  for (let n = 0; n < 40 && !(await page.locator('.talk input').count()); n++) await hit(0);
  await naming(page); await page.waitForTimeout(300);
  for (const n of [12, 12, 12, 15, 12, 15, 12, 12, 15, 14]) await hit(n);      // C, b, c, et une lettre de trop, effacée
  const typed = await page.locator('.talk input').inputValue();
  await shot(page, 'p-manette');
  check('la croix fait tourner les lettres', typed === 'Cbc', typed);
  check('l’aide de la manette est affichée', await page.locator('.talk .wheel').isVisible());
  await hit(0); await page.waitForTimeout(400);
  check('A valide', (await saved(page)).name === 'Cbc', JSON.stringify((await saved(page)).name));
},

// Une partie d'avant la question ; et le droit de ne rien dire.
async prenomSecret() {
  const quiet = await resume(start({ talks: ['enfant-1'] }));
  await quiet.evaluate(() => { bot.skip = false; });
  await quiet.waitForTimeout(400);
  await quiet.keyboard.press('KeyE'); await quiet.locator('.talk').waitFor({ state: 'visible' });
  check('une partie déjà commencée se voit poser la question aussi', await pages(quiet) && await quiet.locator('.talk input').count() === 1);
  await quiet.waitForTimeout(300);
  await quiet.locator('.talk button', { hasText: 'Garder le secret' }).click();
  await quiet.waitForTimeout(300); await written(quiet);
  check('on peut garder le secret', (await saved(quiet)).name === '' && /secret/.test(await say(quiet)), await say(quiet));
  await pages(quiet); await calm(quiet);
},

// Au téléphone : la question remonte, et on peut toucher la ligne pour écrire.
async prenomDoigts() {
  const page = await openGame(playwright.devices['Pixel 5 landscape'], start());
  await page.touchscreen.tap(400, 200); await page.waitForTimeout(600);
  await page.locator('[data-continue]').tap(); await waitState(page, 'playing');
  await page.evaluate(() => { bot.skip = false; }); await calm(page);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.pad button, .thumbs button, button')].find((b) => b.dataset.touch === 'interact' && b.offsetParent); globalThis.said = !!b; });
  await page.keyboard.press('KeyE'); await page.locator('.talk').waitFor({ state: 'visible' });
  for (let n = 0; n < 40 && !(await page.locator('.talk input').count()); n++) { await page.touchscreen.tap(400, 120); await page.waitForTimeout(140); }
  await naming(page);
  await page.locator('.talk input').tap(); await page.waitForTimeout(200);
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  const box = await page.locator('.talk').boundingBox();
  await shot(page, 'p-doigts');
  check('toucher la ligne ouvre le clavier', focused === 'INPUT', focused);
  check('la question laisse la place au clavier', box.y < 40 && box.height < 240, JSON.stringify(box));
  await page.keyboard.type('Lou'); await page.waitForTimeout(200);
  await page.locator('.talk button', { hasText: 'Le lui dire' }).tap(); await page.waitForTimeout(300);
  check('le prénom est gardé', (await saved(page)).name === 'Lou');
},

// Les gestes : chacun répond à une réplique qui existe, et le choix se retient.
async gestes() {
  const page = await resume(game('reliquaire', 31.6, 40, { name: 'Lou' }));
  const lost = await page.evaluate(async (ids) => { const { DIALOGUE_IDS } = await import('/src/data/dialogues.js'); return ids.filter((id) => !DIALOGUE_IDS.has(id)); }, Object.keys(REPLIES));
  check('chaque geste répond à une réplique qui existe', lost.length === 0, lost.join());
  await page.evaluate(() => { bot.skip = false; });
  const { x, y } = ROOMS.reliquaire.people.find((p) => p.who === 'scribe');
  await scene(page, (s, [x, y]) => { s.player.placeAt((x - 2) * 16, y * 16); s.rig.snap(); }, [x, y]);
  await page.waitForTimeout(500);
  await page.keyboard.press('KeyE'); await page.locator('.talk').waitFor({ state: 'visible' });
  await pages(page); await page.waitForTimeout(400);
  await shot(page, 'p-gestes');
  const offered = await page.locator('.talk nav button').allInnerTexts();
  check('Eon peut répondre par gestes', offered.join() === REPLIES['scribe-1'].map((r) => r[0]).join(), offered.join());
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(250); await written(page);
  check('et on lui réagit', (await say(page)) === REPLIES['scribe-1'][1][1], await say(page));
  await pages(page); await calm(page);
  check('le geste est retenu', (await saved(page)).said['scribe-1'] === 1);
},

// Marteler l'attaque : l'enchaînement coule, puis la lame souffle un peu.
async repos() {
  const page = await resume(game('reliquaire', 60, 40));
  const gaps = await scene(page, async (s) => {
    const { player } = s, at = []; player.placeAt(player.x, player.y);
    const see = (move) => at.push([performance.now(), move.anim]);
    player.on('slash', see);
    const t = performance.now(); let n = 0;
    while (performance.now() - t < 5000) { const code = 'KeyJ'; window.dispatchEvent(new KeyboardEvent('keydown', { code, key: 'j', bubbles: true })); await new Promise((r) => setTimeout(r, 30)); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: 'j', bubbles: true })); await new Promise((r) => setTimeout(r, 30)); n++; }
    player.off('slash', see);
    return at.slice(1).map(([t, anim], i) => [at[i][1], anim, Math.round(t - at[i][0])]);
  });
  const link = gaps.filter(([a]) => a !== 'epee-3').map((g) => g[2]), rest = gaps.filter(([a]) => a === 'epee-3').map((g) => g[2]), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  check('l’enchaînement coule, puis l’épée se repose', gaps.length > 5 && rest.length > 1 && mean(rest) > mean(link) + 180 && mean(link) < 420, JSON.stringify(gaps));
  console.log(`       coups par seconde en martelant : ${(gaps.length / (gaps.reduce((n, g) => n + g[2], 0) / 1000)).toFixed(2)} ; entre deux coups ${mean(link).toFixed(0)} ms, après le dernier ${mean(rest).toFixed(0)} ms`);
},

// Revenir à la lanterne : trois secondes où rien ne peut l'atteindre, et ça se voit.
async retour() {
  const page = await resume(game('reliquaire', 60, 40, { lanterns: ['nef'] }), { peace: false });
  await scene(page, (s) => { s.combat.harm(9999, s.player.x + 10); });
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return netherion.save.data.deaths === 1 && s.player?.body && !s.player.dead && !s.busy && s.player.guard === 'retour'; }, null, { timeout: 15000 });
  const seen = await scene(page, async (s) => {
    const { player, combat } = s, hp = player.vitals.hp, at = performance.now(); let least = 1, safe = player.safe;
    while (performance.now() - at < 2000) { combat.harm(30, player.x + 10); least = Math.min(least, player.alpha); await new Promise(requestAnimationFrame); }
    const kept = player.vitals.hp === hp;
    while (player.safe > 0) await new Promise(requestAnimationFrame);
    combat.harm(30, player.x + 10);
    return { safe, kept, least, then: player.vitals.hp < hp };
  });
  check('trois secondes où rien ne l’atteint', seen.safe > 2.4 && seen.kept, JSON.stringify(seen));
  check('ça se voit, et ça s’arrête', seen.least < 0.7 && seen.then, JSON.stringify(seen));
},

// La vraie fin, avec un prénom prêté.
async finPrenom() {
  const { racks: [rack] } = ROOMS.clocher;
  const page = await resume(game('clocher', rack.x, rack.y, upstairs('fin', { bosses: undefined, name: 'Lou', flags: { portes: true }, items: ['epee', 'aube', ...Array.from({ length: 13 }, (_, i) => `lampe-${i + 1}`)] })));
  await scene(page, (s) => { netherion.save.data.bosses = ['gardien', 'reine', 'silence', 'devoreur', 'coeur', 'hier', 'colere', 'grisou', 'mains', 'grand-silence']; });
  // Le film est long, et c'est voulu ; le robot, lui, le regarde en accéléré.
  await page.evaluate(async () => { const { Director } = await import('/src/cinema/Director.js'), { run } = Director.prototype; Director.prototype.run = function (seconds, ...rest) { return run.call(this, seconds * 0.3, ...rest); }; bot.skip = false; });
  await page.evaluate(() => { globalThis.heard = []; new MutationObserver(() => { const t = document.querySelector('.subtitle').textContent; if (t && heard.at(-1) !== t) heard.push(t); }).observe(document.querySelector('.subtitle'), { childList: true, characterData: true, subtree: true }); });
  for (let n = 0; n < 6 && !(await scene(page, (s) => s.busy)); n++) { await page.keyboard.press('KeyE', { delay: 60 }); await page.waitForTimeout(400); }
  await page.waitForFunction(() => heard.some((t) => t.includes('Lou')), null, { timeout: 110000 });
  await shot(page, 'p-fin');
  check('à la toute fin, on appelle l’Enfant par ce prénom', await page.evaluate(() => heard.some((t) => t.replace(/\u00a0/g, ' ') === '« Lou. »')));
  await page.waitForFunction(() => heard.some((t) => t.includes('Présent')), null, { timeout: 20000 });
  check('« Présent. »', true);
},
};
