// Test de bout en bout : un robot joue toute la salle avec de vrais événements
// clavier, puis vérifie sauvegarde, pause, options et reprise.
// Nécessite Playwright et Chromium (npm test).
import { createRequire } from 'node:module';
import { serve } from '../tools/serve.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/')('playwright'); }

const PORT = Number(process.env.PORT ?? 8137);
const SHOTS = process.env.SHOTS;
const server = await serve(PORT);
const browsers = [];
const errors = [];
let failures = 0;
const check = (name, ok, detail = '') => { if (!ok) failures++; console.log(`${ok ? '  ok ' : 'ÉCHEC'}  ${name}${ok ? '' : `  ${detail}`}`); };
const WANTED = process.argv.slice(2);   // npm test -- debut nef galerie porte mobile

async function openGame(options, store) {
  // Un navigateur par scénario : ils ne se volent pas les images par seconde.
  const browser = await playwright.chromium.launch();
  browsers.push(browser);
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, ...options });
  if (store) await context.addInitScript((d) => localStorage.getItem('netherion:save') ?? localStorage.setItem('netherion:save', JSON.stringify(d)), store);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.stack));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await boot(page);
  return page;
}
async function boot(page, again = false) {
  if (again) await page.reload(); else await page.goto(`http://localhost:${PORT}/#debug`);
  await waitState(page, 'title');
  await page.waitForTimeout(700);
  await page.evaluate(installBot);
}
const waitState = (page, state) => page.waitForFunction((s) => globalThis.netherion?.flow.state === s && !netherion.flow.moving && !netherion.ui.locked, state, { timeout: 15000 });
const shot = (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` });
const info = (page) => page.evaluate(() => {
  const s = netherion.game.scene.getScene('Game');
  return { x: s.player.x / 16, y: s.player.y / 16, grounded: s.player.grounded, vx: s.player.body.velocity.x, anim: s.player.anims.currentAnim.key, busy: s.busy };
});
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('netherion:save')));

function installBot() {
  const held = new Set();
  const key = (code, down) => {
    if (held.has(code) === down) return;
    down ? held.add(code) : held.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  };
  const scene = () => netherion.game.scene.getScene('Game');
  const release = () => [...held].forEach((c) => key(c, false));
  const steer = (dx, dead) => { key('KeyD', dx > dead); key('KeyA', dx < -dead); };
  // Pendant une cinématique le robot lâche tout, et la passe si on le lui demande.
  const watch = () => {
    release();
    if (!bot.skip || !netherion.ui.cinema || performance.now() < (bot.nextSkip ?? 0)) return;
    bot.nextSkip = performance.now() + 350;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
  };
  const loop = (step, limit) => new Promise((done) => {
    let start = performance.now();
    const tick = () => {
      if (bot.halt) { release(); done(true); return; }
      if (scene().busy) { start = performance.now(); watch(); requestAnimationFrame(tick); return; }
      const result = step(performance.now() - start);
      if (result !== undefined || performance.now() - start > limit) { release(); done(result ?? false); } else requestAnimationFrame(tick);
    };
    tick();
  });
  globalThis.bot = {
    go: (x, run) => loop(() => {
      const p = scene().player; const dx = x * 16 - p.x;
      key('ShiftLeft', !!run); steer(dx, 3);
      if (Math.abs(dx) <= 4) return true;
    }, 14000),
    // Saute depuis le sol et doit se poser sur la ligne y.
    hop: (x, y, run, from) => loop((t) => {
      const p = scene().player; const dx = x * 16 - p.x;
      key('ShiftLeft', !!run);
      if (from !== undefined && !bot.off) { steer(from * 16 - p.x + Math.sign(dx) * 30, 1); if ((p.x - from * 16) * Math.sign(dx) < 0) return; }
      steer(dx, 4);
      if (!bot.off && p.grounded) { key('Space', true); bot.off = 1; return; }
      if (bot.off === 1 && !p.grounded) bot.off = 2;
      if (p.body.velocity.y > 0) key('Space', false);
      if (bot.off === 2 && p.grounded) { bot.off = 0; return Math.abs(p.y / 16 - y) < 0.15; }
    }, 5000).finally(() => { bot.off = 0; }),
  };
}

async function route(page, steps) {
  for (const [move, ...args] of steps) {
    const ok = await page.evaluate(([m, a]) => bot[m](...a), [move, args]);
    if (!ok) { check(`${move} ${args.join(' ')}`, false, JSON.stringify(await info(page))); await shot(page, 'echec'); return false; }
  }
  return true;
}

const scenarios = {
// Menus, déplacements, gouffre.
async debut() {
  const page = await openGame();
  await shot(page, '01-titre');
  await page.keyboard.press('Enter');
  check('« Continuer » est désactivé sans sauvegarde', await page.locator('[data-continue]').isDisabled());
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  check('les options s’ouvrent au clavier', await page.locator('[data-screen=options]').isVisible());
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  check('le volume se règle et se conserve', (await page.evaluate(() => JSON.parse(localStorage.getItem('netherion:settings')).music)) === 60);
  await shot(page, '02-options');
  await page.keyboard.press('Escape');
  await page.locator('[data-action=newGame]').click();
  await page.waitForTimeout(900);
  await waitState(page, 'intro');
  const spoken = await page.waitForFunction(() => document.querySelector('.subtitle.show')?.textContent.length > 5, null, { timeout: 8000 }).catch(() => null);
  check('la cinématique d’ouverture parle', !!spoken);
  await shot(page, '03-ouverture');
  await page.keyboard.press('KeyK');
  check('une touche propose de passer', (await page.locator('.skip').getAttribute('class')).includes('show') && await page.evaluate(() => netherion.flow.state === 'intro'));
  await page.keyboard.press('KeyK');
  await waitState(page, 'playing');
  await page.waitForFunction(() => netherion.ui.cinema);
  check('réveil : Eon ne répond pas encore', await page.evaluate(() => netherion.game.scene.getScene('Game').busy && netherion.game.scene.getScene('Game').player.pose === 'sleep'));
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy);
  check('réveil passé : le jeu reprend la main', await page.evaluate(() => { const { player, rig } = netherion.game.scene.getScene('Game'); return !player.pose && !player.script && player.body.moves && rig.cine.mix === 0 && !netherion.ui.cinema; }));
  await page.waitForFunction(() => { const a = netherion.audio.state; return a.sounds && a.music === 'ruines'; }, null, { timeout: 15000 }).catch(() => {});
  const sound = await page.evaluate(() => netherion.audio.state);
  check(`musique, vent et bruitages chargés (décalage MP3 ${(sound.shift * 1000).toFixed(0)} ms)`, sound.music === 'ruines' && sound.sounds && sound.beds.wind > 0.3 && Math.abs(sound.shift) < 0.08, JSON.stringify(sound));

  await route(page, [['go', 17]]);
  await page.waitForTimeout(300);
  await page.keyboard.down('KeyD'); await page.waitForTimeout(420);
  const walk = await info(page);
  await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(420);
  const run = await info(page);
  await page.keyboard.up('KeyD'); await page.keyboard.up('ShiftLeft'); await page.waitForTimeout(350);
  const rest = await info(page);
  check('marche', walk.vx > 80 && walk.vx < 95 && walk.anim === 'eon-walk', JSON.stringify(walk));
  check('course avec Maj maintenu', run.vx > 140 && run.anim === 'eon-run', JSON.stringify(run));
  check('arrêt net', rest.vx === 0 && ['eon-idle', 'eon-land'].includes(rest.anim), JSON.stringify(rest));
  const apex = async (hold) => {
    const y0 = (await info(page)).y;
    return page.evaluate(async ([y0, hold]) => {
      const p = netherion.game.scene.getScene('Game').player;
      const send = (t) => window.dispatchEvent(new KeyboardEvent(t, { code: 'Space', key: ' ' }));
      let top = y0; const start = performance.now(); send('keydown');
      while (performance.now() - start < 1000) { await new Promise(requestAnimationFrame); if (performance.now() - start > hold) send('keyup'); top = Math.min(top, p.y / 16); }
      return y0 - top;
    }, [y0, hold]);
  };
  const high = await apex(600); const low = await apex(40);
  check(`saut à hauteur variable (${low.toFixed(1)} à ${high.toFixed(1)} tuiles)`, high > 3.6 && high < 4.8 && low < high * 0.65);

  await route(page, [['go', 45.5]]);
  await page.keyboard.down('KeyD');
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').busy, null, { timeout: 6000 });
  await page.keyboard.up('KeyD');
  await page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy);
  await page.waitForTimeout(500);
  const back = await info(page);
  check('une chute ramène au dernier sol sûr', back.x > 41 && back.x < 47 && back.grounded, JSON.stringify(back));

},

// Nef, passage secret, première lanterne, pause, sauvegarde et reprise.
async nef() {
  const page = await openGame({}, { version: 1, playTime: 60, room: 'seuil', position: { x: 45 * 16, y: 34 * 16 } });
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  check('stèle du haut accessible', await route(page, [['hop', 51, 34, false, 46], ['go', 52], ['hop', 54.5, 32], ['go', 57], ['hop', 60, 29], ['hop', 56, 26, false, 59.6], ['hop', 59.5, 23], ['hop', 55, 20, false, 58.6], ['hop', 47.5, 19, true, 52.8], ['go', 44]]));
  await page.waitForTimeout(800);
  check('l’inscription s’affiche', (await page.locator('.inscription').getAttribute('class')).includes('show'));
  await shot(page, '04-stele');
  check('première lanterne', await route(page, [['go', 50], ['go', 52], ['hop', 54.5, 32], ['go', 60.5], ['hop', 68.5, 34, true, 61.2], ['go', 69], ['hop', 71.5, 31], ['go', 76]]));
  await page.waitForTimeout(150);
  await page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy, null, { timeout: 20000 });
  await page.waitForTimeout(500);
  check('après la lanterne, tout est rendu au joueur', await page.evaluate(() => { const { player, fading, rig } = netherion.game.scene.getScene('Game'); return !player.pose && !player.script && !fading.ghosts.length && rig.cine.mix === 0; }));
  await shot(page, '05-lanterne');
  let data = await saved(page);
  check('la lanterne est sauvegardée', data.lanterns.join() === 'nef' && data.position.x === 76 * 16 - 21, JSON.stringify(data));

  await page.keyboard.press('Escape');
  check('la pause s’ouvre', await page.locator('[data-screen=pause]').isVisible());
  await shot(page, '06-pause');
  await page.keyboard.press('Escape');
  await waitState(page, 'playing');
  check('la pause se ferme', !(await page.locator('[data-screen=pause]').isVisible()));
  await page.keyboard.press('Escape');
  await page.locator('[data-screen=pause] [data-action=quit]').click();
  await waitState(page, 'menu');
  await page.locator('[data-action=newGame]').click();
  check('« Nouvelle partie » demande confirmation', await page.locator('[data-screen=confirm]').isVisible());
  await page.keyboard.press('Escape');
  await boot(page, true);
  await page.keyboard.press('Enter');
  await shot(page, '07-continuer');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  await page.waitForTimeout(500);
  const resumed = await info(page);
  check('« Continuer » reprend à la lanterne après rechargement', Math.abs(resumed.x - 74.7) < 0.3, JSON.stringify(resumed));
},

// Puits, galerie et lac, en passant les cinématiques.
async galerie() {
  const page = await openGame({}, { version: 1, playTime: 60, room: 'seuil', position: { x: 76 * 16, y: 34 * 16 }, lanterns: ['nef'] });
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  await page.evaluate(() => { bot.skip = true; });
  check('montée du puits', await route(page, [['go', 80], ['hop', 83.5, 31], ['hop', 88.5, 28, false, 84.8], ['hop', 84.5, 25, false, 87.8], ['hop', 88.5, 22, false, 84.8], ['hop', 84.5, 19, false, 87.8], ['hop', 89, 17, false, 85], ['hop', 94, 16, false, 90]]));
  check('deuxième lanterne', await route(page, [['go', 108], ['hop', 115, 16, true, 109], ['go', 118], ['hop', 120, 14], ['go', 124], ['hop', 132, 16, true, 125], ['go', 141]]));
  await page.waitForTimeout(900);
  await shot(page, '08-galerie');
  check('chute vers le lac', await route(page, [['go', 129]]));
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.grounded && netherion.game.scene.getScene('Game').player.y > 560);
  check('remontée sur l’îlot et troisième lanterne', await route(page, [['go', 128.5], ['hop', 125.5, 36], ['go', 122.5], ['go', 124]]));
  await page.waitForTimeout(700);
  await shot(page, '09-lac');
  const data = await saved(page);
  check('trois lanternes allumées', data.lanterns.length === 3, JSON.stringify(data.lanterns));
  const after = await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); return { mix: s.rig.cine.mix, runes: s.door.runes.map((r) => +r.alpha.toFixed(1)), eye: s.door.leaf.texture.key, fade: s.cameras.main.fadeEffect.isRunning || s.cameras.main.fadeEffect.isComplete && s.cameras.main.fadeEffect.direction }; });
  check('passer la cinématique laisse la porte prête', after.mix === 0 && after.runes.every((v) => v === 1) && after.eye === 'door-leaf-half' && !after.fade, JSON.stringify(after));
},

// Du lac à la Grande Porte, avec les cinématiques en entier.
async porte() {
  const page = await openGame({}, { version: 1, playTime: 60, room: 'seuil', position: { x: 125 * 16, y: 36 * 16 }, lanterns: ['nef', 'galerie', 'lac'] });
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  check('sortie du lac', await route(page, [['go', 131], ['hop', 133, 37], ['go', 138], ['hop', 139.8, 38], ['hop', 142, 37], ['hop', 144, 36], ['hop', 146.5, 34]]));
  check('retour possible vers la galerie', await route(page, [['hop', 148.5, 31], ['hop', 153.5, 28, false, 149.8], ['hop', 149.5, 25, false, 152.8], ['hop', 153.5, 22, false, 149.8], ['hop', 149.5, 19, false, 152.8], ['hop', 143.5, 16, false, 147.8]]));
  check('chemin de la porte, qui s’ouvre', await route(page, [['go', 162, true], ['hop', 164.5, 32], ['go', 169.5], ['hop', 177.5, 34, true, 170.2], ['go', 179], ['hop', 181.5, 31], ['go', 190.5], ['hop', 193.5, 33], ['hop', 196.5, 32], ['go', 197]]));
  check('la porte est ouverte', (await page.evaluate(() => netherion.game.scene.getScene('Game').door.state)) === 'open');
  await shot(page, '10-porte');
  await page.evaluate(() => { bot.hop(199.5, 31).then(() => bot.go(205.8)); });
  await waitState(page, 'ending');
  await page.waitForTimeout(700);
  await shot(page, '11-fin');
  await page.evaluate(() => { bot.halt = true; });
  await page.locator('[data-action=keepExploring]').click();
  await waitState(page, 'playing');
  const free = await page.evaluate(() => { const { player, busy } = netherion.game.scene.getScene('Game'); return { x: player.x / 16, alpha: player.alpha, script: player.script, busy }; });
  check('l’exploration continue après la fin', Math.abs(free.x - 200) < 0.5 && free.alpha === 1 && !free.script && !free.busy, JSON.stringify(free));

  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(500);
  check('l’image remplit la fenêtre', await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return r.width >= innerWidth && r.height >= innerHeight && r.width < innerWidth + 8; }));
},

// Téléphone.
async mobile() {
  const phone = await openGame({ ...playwright.devices['iPhone 13 landscape'], defaultBrowserType: undefined });
  await shot(phone, '12-mobile-titre');
  await phone.touchscreen.tap(200, 200);
  await phone.locator('[data-action=newGame]').tap();
  await waitState(phone, 'intro');
  await phone.waitForTimeout(1500);
  await shot(phone, '14-mobile-ouverture');
  await phone.touchscreen.tap(300, 200); await phone.touchscreen.tap(300, 200);
  await waitState(phone, 'playing');
  await phone.waitForFunction(() => netherion.ui.cinema);
  await phone.waitForTimeout(400);
  await phone.touchscreen.tap(300, 200); await phone.touchscreen.tap(300, 200);
  await phone.waitForFunction(() => !netherion.game.scene.getScene('Game').busy);
  const before = await info(phone);
  await phone.locator('[data-hold=right]').dispatchEvent('pointerdown', { pointerId: 1 }).catch(() => {});
  await phone.waitForTimeout(700);
  await shot(phone, '13-mobile-jeu');
  check('bouton tactile « droite »', (await info(phone)).x > before.x + 1, JSON.stringify([before, await info(phone)]));
},
};

await Promise.all(Object.entries(scenarios).filter(([n]) => !WANTED.length || WANTED.includes(n)).map(async ([name, play]) => {
  try { await play(); } catch (error) { failures++; console.log(`ÉCHEC  scénario « ${name} »`, error.stack); }
}));
check('aucune erreur JavaScript', errors.length === 0, errors.join('\n'));
await Promise.all(browsers.map((b) => b.close()));
server.close();
console.log(failures ? `\n${failures} problème(s).` : '\nTout fonctionne.');
process.exit(failures ? 1 : 0);
