// Téléphone, tablette et fluidité.
import { playwright, calm, check, game, info, openGame, scene, shot, thumbs, waitState } from '../robot.mjs';

export default {
// Téléphone.
async mobile() {
  const phone = await openGame({ ...playwright.devices['iPhone 13 landscape'], defaultBrowserType: undefined });
  await shot(phone, '12-mobile-titre');
  await phone.touchscreen.tap(200, 200);
  await phone.locator('[data-action=newGame]').tap();
  await phone.locator('[data-mode=histoire]').tap();
  await waitState(phone, 'intro');
  await phone.waitForTimeout(1500);
  await shot(phone, '14-mobile-ouverture');
  await phone.touchscreen.tap(300, 200); await phone.touchscreen.tap(300, 200);
  await waitState(phone, 'playing');
  await phone.waitForFunction(() => netherion.ui.cinema);
  await phone.waitForTimeout(400);
  await phone.touchscreen.tap(300, 200); await phone.touchscreen.tap(300, 200);
  await phone.waitForFunction(() => !netherion.game.scene.getScene('Game').busy);
  const fingers = await thumbs(phone);
  const before = await info(phone);
  await fingers.set([1, 150, 250], [1, 168, 250]);
  await phone.waitForTimeout(500);
  await shot(phone, '13-mobile-jeu');
  const walk = await info(phone);
  check('le stick naît sous le pouce et fait marcher', walk.x > before.x + 1 && walk.vx > 60 && walk.vx < 100, JSON.stringify([before, walk]));
  await fingers.set([1, 215, 252]);
  await phone.waitForTimeout(350);
  const run = await info(phone);
  check('poussé à fond, il fait courir', run.vx > 130, JSON.stringify(run));
  await fingers.set([1, 168, 250]);
  const turned = await phone.waitForFunction(() => netherion.game.scene.getScene('Game').player.body.velocity.x < -60, null, { timeout: 2000 }).catch(() => null);
  check('revenir en arrière retourne Eon sans lever le pouce', !!turned, JSON.stringify(await info(phone)));
  await fingers.set();
  await phone.waitForTimeout(250);
  check('lever le pouce arrête Eon', Math.abs((await info(phone)).vx) < 5);
},

async fluide() {
  const page = await openGame({ viewport: { width: 480, height: 270 }, deviceScaleFactor: 2 }, null, { query: '' });
  check('l’image est rendue aussi finement que l’écran', await page.evaluate(() => netherion.view.zoom === 2 && netherion.view.fine === 2));
  await page.evaluate(() => netherion.game.scene.getScenes(true)[0].scene.start('Intro'));
  await page.waitForFunction(() => netherion.game.scene.getScene('Intro').clock > 3, null, { timeout: 20000 });
  // Une seconde de cinématique, image par image : le fond doit avancer à chacune.
  const seen = await page.evaluate(() => {
    const { game } = netherion, s = game.scene.getScene('Intro'), { strip } = s.backdrop.layers[0];
    for (const o of s.children.list) if (o !== strip && o !== s.dark) o.setVisible(false);
    game.loop.sleep();
    const shots = [];
    for (let i = 0, t = game.loop.time; i < 60; i++) { game.step(t += 1000 / 60, 1000 / 60); shots.push(game.canvas.toDataURL()); }
    game.loop.wake();
    return { still: shots.filter((v, i) => i && v === shots[i - 1]).length, blank: shots[0] === shots[59] };
  });
  check('en cinématique, le fond avance à chaque image', seen.still === 0 && !seen.blank, JSON.stringify(seen));

  // Appareil trop lent : l'image s'allège par paliers, et un palier inutile est annulé.
  const ladder = await page.evaluate(() => {
    const { pace, view } = netherion, seen = [], drag = (ms, n) => { for (let i = 0; i < n; i++) pace.watch(ms); seen.push([view.fine, pace.dim]); };
    Object.assign(pace, { average: 16.7, late: 0, rest: 0, undo: null, done: false });
    drag(16.7, 200); drag(40, 90); drag(30, 60); drag(30, 90); drag(30, 90);
    return { seen, canvas: [netherion.game.canvas.width, view.width * view.fine] };
  });
  check('une machine lente reçoit une image plus légère', ladder.seen[0][0] === 2 && !ladder.seen[0][1] && ladder.seen[1][1] === true && ladder.canvas[0] === ladder.canvas[1], JSON.stringify(ladder));
},

async doigts() {
  const phone = await openGame({ ...playwright.devices['iPhone 13 landscape'], defaultBrowserType: undefined }, game('reliquaire', 30, 40, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], weapons: ['epee', 'lance'], lanterns: ['vestibule'] }));
  await phone.touchscreen.tap(200, 200);
  await phone.locator('[data-continue]').tap();
  await waitState(phone, 'playing'); await calm(phone); await phone.waitForTimeout(400);
  const fingers = await thumbs(phone);
  const at = (action) => phone.evaluate((a) => { const r = document.querySelector(`.pad[data-hold=${a}]`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; }, action);
  const read = (code) => scene(phone, code);
  await read((s) => { s.seen = []; s.player.on('jumped', () => s.seen.push('saut')); s.player.on('strike', () => s.seen.push('coup')); s.player.on('dash', () => s.seen.push('dash')); });
  const jump = await at('jump'), attack = await at('attack'), dodge = await at('dodge');

  await fingers.set([2, jump.x - 20, jump.y + jump.r + 6]);
  await phone.waitForTimeout(160); await fingers.set();
  check('un appui un peu à côté compte quand même', (await read((s) => s.seen)).includes('saut'));
  await phone.waitForTimeout(1200);

  await read((s) => { s.seen.length = 0; });
  await fingers.set([2, attack.x, attack.y]); await phone.waitForTimeout(120);
  await fingers.set([2, jump.x, jump.y]); await phone.waitForTimeout(400); await fingers.set();
  check('le pouce glisse de Frapper à Sauter', await read((s) => s.seen.includes('saut') && s.seen.includes('coup')), JSON.stringify(await read((s) => s.seen)));
  await phone.waitForTimeout(1200);

  await read((s) => { s.seen.length = 0; });
  await fingers.set([1, 150, 250], [2, jump.x, jump.y]); await phone.waitForTimeout(200);
  await fingers.set([1, 215, 250]); await phone.waitForTimeout(200); await fingers.set();
  check('pousser le stick en l’air ne déclenche pas le dash', !(await read((s) => s.seen)).includes('dash'));
  await phone.waitForTimeout(900);
  await fingers.set([2, dodge.x, dodge.y]); await phone.waitForTimeout(80); await fingers.set();
  check('le bouton d’esquive, si', (await read((s) => s.seen)).includes('dash'));
  await phone.waitForTimeout(700);

  const guard = await at('parry');
  await fingers.set([2, guard.x, guard.y]); await phone.waitForTimeout(80);
  check('le bouton de parade arme le poing', await read((s) => s.player.casting?.pose === 'parry' || s.combat.parry.wait > 0)); await fingers.set();
  await phone.waitForTimeout(500);
  check('« Agir » se cache quand il ne sert pas', await phone.evaluate(() => document.querySelector('.pad[data-hold=interact]').hidden));
  await read((s) => { s.player.vitals.hp = 40; s.player.vitals.gain(100); });
  await phone.waitForTimeout(150);
  await shot(phone, '19-mobile-boutons');
  const heal = await at('interact');
  await fingers.set([2, heal.x, heal.y]); await phone.waitForTimeout(1300); await fingers.set();
  check('blessé, il apparaît et soigne', heal.r > 10 && await read((s) => s.player.vitals.hp) > 60);

  await phone.locator('.swap-button').tap(); await phone.waitForTimeout(200);
  check('toucher l’arme en change, dans la main aussi', await read((s) => s.player.arsenal.id === 'lance' && s.player.figure.texture.key === 'eon-lance'));

  await phone.locator('.pause-button').tap(); await phone.waitForTimeout(300);
  await phone.locator('[data-screen=pause] [data-open=options]').tap(); await phone.waitForTimeout(300);
  await phone.locator('[data-row=pads]').tap();
  await phone.locator('[data-category=commandes]').tap(); await phone.waitForTimeout(150);
  await shot(phone, '20-mobile-options');
  check('les options montrent les boutons du téléphone', await phone.evaluate(() => document.querySelectorAll('.keys .mini').length > 8 && !document.querySelector('.keys kbd') && document.querySelector('div.touch').classList.contains('grands')));
},
};
