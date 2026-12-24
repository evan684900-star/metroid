// Test de bout en bout : un robot joue les deux salles avec de vrais événements
// clavier, se bat, meurt, utilise chaque pouvoir, et vérifie sauvegarde et menus.
// Nécessite Playwright et Chromium (npm test).
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { AsyncLocalStorage } from 'node:async_hooks';
import { serve } from '../tools/serve.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/')('playwright'); }

const PORT = Number(process.env.PORT ?? 8137);
const SHOTS = process.env.SHOTS;
const server = await serve(PORT);
const opened = new AsyncLocalStorage();   // navigateurs ouverts par le scénario en cours
const errors = [];
let failures = 0;
const check = (name, ok, detail = '') => { if (!ok) failures++; console.log(`${ok ? '  ok ' : 'ÉCHEC'}  ${name}${ok ? '' : `  ${detail}`}`); };
const WANTED = process.argv.slice(2);   // npm test -- debut combat ... pour n'en jouer que certains

/** Une partie déjà avancée ; `more` complète ou remplace. */
const game = (room, x, y, more = {}) => ({ version: 1, playTime: 60, room, position: { x: x * 16, y: y * 16 }, weapons: ['epee'], weapon: 'epee', items: ['epee'], flags: { 'ronces-seuil': true, greatDoorOpen: true, prologueDone: true }, zones: ['ruines', 'reliquaire'], ...more });

/** `peace` : aucun ennemi, pour les parcours où seul le décor compte. */
async function openGame(options, store, { peace = true, query } = {}) {
  // Un navigateur par scénario : ils ne se volent pas les images par seconde.
  const browser = await playwright.chromium.launch();
  opened.getStore().push(browser);
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, ...options });
  if (store) await context.addInitScript((d) => localStorage.getItem('netherion:save') ?? localStorage.setItem('netherion:save', JSON.stringify(d)), store);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.stack));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await boot(page, false, query);
  await page.evaluate((on) => netherion.game.registry.set('peace', on), peace);
  return page;
}
/** Ouvre une partie et la reprend, prête à jouer. */
async function resume(store, options) {
  const page = await openGame({}, store, options);
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  await page.evaluate(() => { bot.skip = true; });
  return page;
}
const scene = (page, read, arg) => page.evaluate(([code, a]) => (new Function('s', 'a', `return (${code})(s, a)`))(netherion.game.scene.getScene('Game'), a), [read.toString(), arg]);
const calm = (page) => page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy, null, { timeout: 30000 });
// Sans carte graphique, l'image fine coûte cher : `?fin=1` l'allège, sauf dans le scénario qui la vérifie.
async function boot(page, again = false, query = '?fin=1') {
  if (again) await page.reload(); else await page.goto(`http://localhost:${PORT}/${query}#debug`);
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

/** De vrais doigts : `set([id, x, y], …)` pose, déplace ou lève selon ce qui était déjà posé. */
async function thumbs(page) {
  const cdp = await page.context().newCDPSession(page), down = new Map();
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
  return {
    async set(...steps) {
      const last = new Map(steps.map((s) => [s[0], s]));
      if ([...down.keys()].some((id) => !last.has(id))) { down.clear(); await send('touchEnd', []); }
      for (const s of steps) { const known = down.has(s[0]); down.set(s[0], s); await send(known ? 'touchMove' : 'touchStart', [...down.values()]); }
    },
  };
}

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
    // Saut acrobatique : `double` et `dash` donnent l'abscisse où les déclencher (`double: true` = au sommet) ; `late` : monte droit avant d'aller vers `x`.
    leap: (x, y, { run = true, from, double, dash, late } = {}) => {
      let stage = 0, dashed = false, doubled = false, held = 0;
      return loop((t) => {
        const p = scene().player, dx = x * 16 - p.x, way = Math.sign(x - (from ?? p.x / 16));
        const past = (at) => (p.x / 16 - at) * way >= 0;
        key('ShiftLeft', !!run && !dashed);
        if (stage === 0) {
          if (from !== undefined && !past(from)) { steer(from * 16 - p.x + way * 30, 1); return; }
          if (p.grounded) { key('Space', true); stage = 1; }
          return;
        }
        if (stage === 1 && !p.grounded) stage = 2;
        if (p.movement.state === 'hang') { key('KeyW', true); return; }
        key('KeyW', false);
        if (!p.phasing) steer(late && !doubled ? 0 : dx, 4);
        if (dash !== undefined && !dashed && past(dash)) { dashed = true; key('KeyL', true); }
        if (double !== undefined && !doubled && stage === 2 && (double === true ? p.body.velocity.y > -20 : past(double) && p.body.velocity.y > -60)) { if (held === 0) { key('Space', false); held = 1; return; } key('Space', true); doubled = true; }
        if (stage === 2 && p.grounded && t > 200) return Math.abs(p.y / 16 - y) < 0.15;
      }, 7000);
    },
    // Tape une touche, tourné du bon côté.
    tap: (code, dir, hold = 60) => new Promise((done) => {
      if (dir) scene().player.face(dir);
      key(code, true);
      setTimeout(() => { key(code, false); setTimeout(() => done(true), 60); }, hold);
    }),
    // Se laisse tomber jusqu'à la ligne y.
    drop: (y) => { let sent = 0; return loop((t) => { const p = scene().player; if (p.grounded && Math.abs(p.y / 16 - y) < 0.15) return true; if (p.grounded && t - sent > 300) { sent = t; key('KeyS', true); } else key('KeyS', false); }, 5000); },
    until: (ms) => new Promise((done) => setTimeout(() => done(true), ms)),
  };
}

async function route(page, steps) {
  for (const [move, ...args] of steps) {
    const ok = await page.evaluate(([m, a]) => bot[m](...a), [move, args]);
    if (!ok) { check(`${move} ${JSON.stringify(args)}`, false, JSON.stringify(await info(page))); await shot(page, 'echec'); return false; }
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

},

// L'épée dans la pierre, puis les ronces et le premier gouffre.
async epee() {
  const page = await resume(game('seuil', 20, 34, { weapons: [], weapon: '', items: [], flags: {} }));
  check('les ronces arrêtent Eon sans arme', !(await page.evaluate(() => bot.go(40))) && (await info(page)).x < 37);
  await route(page, [['go', 29.6], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('l’épée ancienne est en main', (await saved(page)).weapon === 'epee' && await scene(page, (s) => !!s.player.arsenal.weapon));
  check('elle se voit, même sans frapper', await scene(page, (s) => s.player.figure.visible && s.player.figure.texture.key === 'eon-epee' && !s.player.visible));
  check('trois coups ouvrent les ronces', await route(page, [['go', 35.6], ['tap', 'KeyJ', 1], ['until', 380], ['tap', 'KeyJ', 1], ['until', 380], ['tap', 'KeyJ', 1], ['until', 900], ['go', 40]]));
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
  const page = await openGame({}, game('seuil', 45, 34, { flags: { 'ronces-seuil': true } }));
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
  const page = await openGame({}, game('seuil', 76, 34, { flags: { 'ronces-seuil': true }, lanterns: ['nef'] }));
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
  const after = await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); return { mix: s.rig.cine.mix, runes: s.story.door.runes.map((r) => +r.alpha.toFixed(1)), eye: s.story.door.leaf.texture.key, fade: s.cameras.main.fadeEffect.isRunning || s.cameras.main.fadeEffect.isComplete && s.cameras.main.fadeEffect.direction }; });
  check('passer la cinématique laisse la porte prête', after.mix === 0 && after.runes.every((v) => v === 1) && after.eye === 'door-leaf-half' && !after.fade, JSON.stringify(after));
},

// Du lac à la Grande Porte, avec les cinématiques en entier.
async porte() {
  const page = await openGame({}, game('seuil', 125, 36, { flags: { 'ronces-seuil': true }, lanterns: ['nef', 'galerie', 'lac'] }));
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  check('sortie du lac', await route(page, [['go', 131], ['hop', 133, 37], ['go', 138], ['hop', 139.8, 38], ['hop', 142, 37], ['hop', 144, 36], ['hop', 146.5, 34]]));
  check('retour possible vers la galerie', await route(page, [['hop', 148.5, 31], ['hop', 153.5, 28, false, 149.8], ['hop', 149.5, 25, false, 152.8], ['hop', 153.5, 22, false, 149.8], ['hop', 149.5, 19, false, 152.8], ['hop', 143.5, 16, false, 147.8]]));
  check('chemin de la porte, qui s’ouvre', await route(page, [['go', 162, true], ['hop', 164.5, 32], ['go', 169.5], ['hop', 177.5, 34, true, 170.2], ['go', 179], ['hop', 181.5, 31], ['go', 190.5], ['hop', 193.5, 33], ['hop', 196.5, 32], ['go', 197]]));
  check('la porte est ouverte', (await page.evaluate(() => netherion.game.scene.getScene('Game').story.door.state)) === 'open');
  await shot(page, '10-porte');
  await page.evaluate(() => { bot.skip = true; bot.hop(199.5, 31).then(() => bot.go(205.8)); });
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.room.id === 'reliquaire' && s.player && !s.busy; }, null, { timeout: 40000 });
  await page.waitForTimeout(900);
  await shot(page, '11-reliquaire');
  const there = await saved(page), at = await info(page);
  check('la porte mène au Reliquaire', there.room === 'reliquaire' && there.zones.includes('reliquaire') && at.x > 17 && at.x < 20 && at.y === 40, JSON.stringify([there, at]));
  await page.evaluate(() => { bot.go(10); });
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.room.id === 'seuil' && s.player && !s.busy; }, null, { timeout: 15000 });
  check('et on peut revenir au Seuil', Math.abs((await info(page)).x - 200) < 1.5, JSON.stringify(await info(page)));

  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(500);
  check('l’image remplit la fenêtre', await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return r.width >= innerWidth && r.height >= innerHeight && r.width < innerWidth + 8; }));
},

// --- Le Reliquaire : chaque pouvoir ouvre le tronçon suivant ----------------------------

// Vestibule, Onde spectrale, herse, lanterne du puits.
async onde() {
  const page = await resume(game('reliquaire', 17.5, 40));
  check('Reliquaire : jusqu’à l’autel de l’Onde', await route(page, [['go', 19], ['hop', 21, 39], ['hop', 23, 38], ['go', 24], ['go', 72.5], ['hop', 74.8, 39], ['hop', 77.5, 38], ['go', 78], ['tap', 'KeyE']]));
  await calm(page);
  check('l’Onde est acquise', (await saved(page)).abilities.join() === 'onde');
  check('la herse barre la route', !(await page.evaluate(() => bot.go(88))) || (await info(page)).x < 86.2);
  check('le cristal lève la herse', await route(page, [['go', 83.4], ['tap', 'KeyR', 1], ['until', 2200], ['go', 91.2]]));
  await calm(page);
  const data = await saved(page);
  check('la herse reste ouverte, la lanterne du puits aussi', data.flags['herse-gisants'] && data.lanterns.includes('puits'), JSON.stringify(data));
},

// Descente du puits, crypte, Dash abyssal, premier voile et raccourci vers le vestibule.
async dash() {
  const page = await resume(game('reliquaire', 91.8, 40, { abilities: ['onde'], lanterns: ['vestibule', 'puits'], flags: { 'herse-gisants': true, prologueDone: true, greatDoorOpen: true } }));
  check('descente du puits', await route(page, [['hop', 100, 40, true, 96], ['drop', 43], ['drop', 50], ['drop', 57], ['drop', 64], ['drop', 71], ['go', 96]]));
  check('traversée de la crypte noyée', await route(page, [['go', 65], ['hop', 62, 74], ['go', 56], ['hop', 53, 74, false, 54.6], ['hop', 50.8, 73], ['go', 49.6]]));
  check('le voile arrête Eon sans le Dash', await scene(page, (s) => s.barriers.list.find((b) => b.id === 'voile-crypte').blocks(s.player)));
  await route(page, [['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('le Dash traverse le voile', await route(page, [['go', 44], ['tap', 'KeyL', -1], ['until', 500]]) && (await info(page)).x < 40, JSON.stringify(await info(page)));
  check('le conduit remonte au vestibule', await route(page, [['go', 39], ['hop', 36, 71], ['hop', 38.6, 68], ['hop', 36, 65], ['hop', 38.6, 62], ['hop', 36, 59], ['hop', 38.6, 56], ['hop', 36, 53], ['hop', 38.6, 50], ['hop', 36, 47], ['hop', 38.6, 44], ['hop', 37, 40]]));
},

// Galerie des voiles : deux gouffres au dash, le Double saut, la lance.
async saut() {
  const page = await resume(game('reliquaire', 91.8, 40, { abilities: ['onde', 'dash'], lanterns: ['vestibule', 'puits'] }));
  check('le voile de la galerie', await route(page, [['hop', 100, 40, true, 96], ['hop', 107, 40, true, 102], ['go', 112.6], ['tap', 'KeyL', 1], ['until', 400], ['go', 126]]));
  check('le premier gouffre se passe au dash', await route(page, [['leap', 140.6, 40, { from: 127.7, dash: 133 }]]));
  check('le deuxième aussi, à travers le voile', await route(page, [['go', 149], ['leap', 161.5, 40, { from: 151.7, dash: 153.4 }], ['go', 164]]));
  await calm(page);
  await route(page, [['go', 182], ['hop', 184, 39], ['go', 186.6], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('Double saut acquis', (await saved(page)).abilities.includes('saut'));
  check('le Double saut et l’accroche mènent à la lance', await route(page, [['go', 181], ['go', 169.6], ['leap', 172, 32, { run: false, double: true, late: true }], ['go', 174], ['tap', 'KeyE']]));
  await page.waitForTimeout(200); await calm(page);
  check('la Lance abyssale est en main', (await saved(page)).weapon === 'lance');
},

// Clocher, Griffe, cicatrice, Vision, retour à la galerie.
async griffe() {
  const page = await resume(game('reliquaire', 91.8, 40, { abilities: ['onde', 'dash', 'saut'], lanterns: ['vestibule', 'puits', 'voiles'] }));
  check('remontée du puits au Double saut', await route(page, [['go', 95.8], ['leap', 99.5, 32, { run: false, double: true, late: true }], ['leap', 92.4, 25, { from: 98.6, double: true }], ['leap', 99.4, 22, { from: 93.6 }], ['leap', 107, 19, { from: 101.6 }], ['go', 122]]));
  await calm(page);
  await route(page, [['go', 146], ['hop', 148, 18], ['go', 150], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('la Griffe ouvre la cicatrice', await route(page, [['go', 158.4], ['tap', 'KeyF', 1], ['until', 900], ['go', 171]]));
  await route(page, [['hop', 174, 17], ['go', 185], ['hop', 187, 18], ['go', 189.4], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('Vision acquise', (await saved(page)).abilities.join() === 'onde,dash,saut,griffe,vision');
  check('le conduit retombe dans la galerie', await route(page, [['go', 197.5], ['drop', 40]]));
},

// Mur de mémoire, dalles oubliées et voile, faux, trône, fin du chapitre.
async trone() {
  const page = await resume(game('reliquaire', 108, 74, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['vestibule', 'puits', 'voiles', 'clocher'] }));
  check('le mur de mémoire est solide', !(await page.evaluate(() => Promise.race([bot.go(116), bot.until(2500).then(() => { bot.halt = true; return false; })]))) && (await info(page)).x < 113.1);
  await page.evaluate(() => { bot.halt = false; });
  check('la Vision le traverse', await route(page, [['tap', 'KeyC'], ['until', 400], ['go', 119], ['go', 124]]));
  await calm(page);
  check('vision, dash et sauts franchissent le lac', await route(page, [['go', 128], ['tap', 'KeyC'], ['until', 350], ['hop', 133.4, 73, true, 129.4], ['hop', 138.4, 72, true, 134.6], ['tap', 'KeyL', 1], ['until', 260], ['go', 143.6], ['hop', 148.4, 72, true, 144.6], ['hop', 155.4, 74, true, 149.6]]));
  await route(page, [['go', 158], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('la Faux maudite est en main', (await saved(page)).weapon === 'faux');
  await route(page, [['go', 175], ['hop', 177, 73], ['hop', 180, 72]]);
  await page.evaluate(() => { bot.skip = false; bot.go(185); });
  await page.waitForFunction(() => document.querySelector('.subtitle.show')?.textContent.includes('trône'), null, { timeout: 12000 });
  await page.waitForTimeout(1200);
  await shot(page, '15-trone');
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  await waitState(page, 'ending');
  await page.waitForTimeout(700);
  await shot(page, '16-fin');
  await page.evaluate(() => { bot.halt = true; });
  await page.locator('[data-action=keepExploring]').click();
  await waitState(page, 'playing');
  const free = await scene(page, ({ player, busy }) => ({ x: player.x / 16, alpha: player.alpha, script: player.script, busy }));
  check('l’exploration continue après la fin', free.alpha === 1 && !free.script && !free.busy, JSON.stringify(free));
},

// L'épreuve des serments : tous les pouvoirs à la suite, contre la montre.
async epreuve() {
  const page = await resume(game('reliquaire', 94, 53, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['vestibule', 'puits'] }));
  check('la herse retombe si l’on traîne', await route(page, [['go', 84.9], ['tap', 'KeyR', 1], ['until', 700]]) && await scene(page, (s) => s.barriers.list.find((b) => b.id === 'herse-epreuve').opened)
    && await route(page, [['until', 3000]]) && !(await scene(page, (s) => s.barriers.list.find((b) => b.id === 'herse-epreuve').opened)));
  check('épreuve : herse, épines, voile', await route(page, [['go', 84.9], ['tap', 'KeyR', 1], ['leap', 74.2, 53, { from: 81.4 }], ['go', 71.8, true], ['leap', 58.8, 53, { from: 71.3, dash: 67.4 }]]));
  await shot(page, '17-epreuve');
  check('épreuve : dalles, cicatrice, sortie', await route(page, [['leap', 55.2, 51, { from: 58.4 }], ['leap', 51, 49, { from: 54.4, run: false }], ['tap', 'KeyF', -1], ['until', 220], ['leap', 46, 48, { run: true, double: 49 }], ['go', 44.6], ['tap', 'KeyR', -1], ['until', 1900], ['go', 40.5]]));
  const data = await saved(page);
  check('épreuve : les deux éclats', data.vessels.vie === 1 && data.vessels.echo === 1, JSON.stringify(data.vessels));
},

// Rebords, murs, plateformes et esquive.
async agilite() {
  const page = await resume(game('seuil', 45, 34, { flags: { 'ronces-seuil': true } }));
  const states = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), seen = new Set();
    const spy = setInterval(() => seen.add(s.player.movement.state) && seen.add(s.player.anims.currentAnim.key), 8);
    await bot.go(49.6 - 3); await bot.tap('KeyL', -1); await bot.until(500);
    // Le parement du gouffre : tomber dedans en longeant le mur, glisser puis ressauter.
    s.player.placeAt(66.6 * 16, 35 * 16);
    await bot.tap('KeyD', 1, 260); await bot.until(300);
    clearInterval(spy);
    return [...seen];
  });
  check('esquive et glissade murale', ['dodge', 'eon-dodge', 'eon-wall'].every((k) => states.includes(k)), states.join(' '));
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').busy, null, { timeout: 6000 }).catch(() => {});   // il finit dans l'eau
  await calm(page);
  const grab = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), seen = new Set();
    s.player.placeAt(68.6 * 16, 34 * 16);
    const spy = setInterval(() => seen.add(s.player.movement.state), 8);
    s.player.placeAt(69.4 * 16, 32.4 * 16); s.player.face(1);
    await bot.tap('KeyD', 1, 900); await bot.until(300);
    clearInterval(spy);
    return { seen: [...seen], x: s.player.x / 16, y: s.player.y / 16 };
  });
  check('Eon s’accroche au rebord et se hisse', grab.seen.includes('hang') && grab.seen.includes('climb') && Math.abs(grab.y - 31) < 0.1, JSON.stringify(grab));
  check('Bas traverse une plateforme', await page.evaluate(async () => { const s = netherion.game.scene.getScene('Game'); s.player.placeAt(60.5 * 16, 29 * 16); await bot.until(200); return bot.drop(34); }));
},

// Chaque arme : enchaînement et coup chargé.
async armes() {
  const page = await resume(game('reliquaire', 62, 40, { weapons: ['epee', 'spectrale', 'lance', 'faux'], lanterns: ['vestibule'] }));
  const moves = await page.evaluate(async () => {
    const { player } = netherion.game.scene.getScene('Game'), out = {};
    let log = [];
    player.on('slash', (move) => log.push(move.anim));
    for (const [i, id] of ['epee', 'spectrale', 'lance', 'faux'].entries()) {
      await bot.tap(`Digit${i + 1}`); await bot.until(60);
      log = [];
      for (let n = 0; n < 9; n++) { await bot.tap('KeyJ', 1 - 2 * (i % 2), 40); await bot.until(110); }
      await bot.until(700);
      await bot.tap('KeyJ', 1 - 2 * (i % 2), 1100); await bot.until(600);
      out[id] = [...new Set(log)];
    }
    return out;
  });
  check('chaque arme a son enchaînement et son coup chargé', ['epee', 'spectrale', 'lance', 'faux'].every((id) => [...(id === 'faux' ? '12' : id === 'spectrale' ? '1234' : '123'), 'charge'].every((n) => moves[id].includes(`${id}-${n}`))), JSON.stringify(moves));

},

// Le combat : ennemis, blessures, chute et renaissance.
async combat() {
  const page = await resume(game('reliquaire', 48, 40, { abilities: ['onde', 'griffe'], lanterns: ['vestibule'] }), { peace: false });
  const fight = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    await bot.tap('Digit1');
    const foe = s.combat.foes.find((f) => f.kind === 'rampant' && Math.abs(f.x / 16 - 54) < 9), start = performance.now(), hp = foe.hp;
    let hurt = false;
    s.player.vitals.fill();
    while (!foe.dead && performance.now() - start < 15000) {
      const dx = foe.x - s.player.x;
      if (Math.abs(dx) > 40) await bot.tap(dx > 0 ? 'KeyD' : 'KeyA', 0, 60); else await bot.tap('KeyJ', Math.sign(dx), 40);
      if (foe.hp < hp) hurt = true;
    }
    return { hurt, dead: foe.dead, echo: s.player.vitals.echo };
  });
  check('un Rampant se bat et tombe', fight.hurt && fight.dead && fight.echo > 60, JSON.stringify(fight));

  const dodge = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    while (s.player.movement.busy || !s.player.grounded || s.player.arsenal.active) await bot.until(30);
    await bot.until(400);
    s.player.safe = 0; s.player.vitals.fill();
    bot.tap('KeyL', -1, 30);
    for (let n = 0; n < 200 && s.player.movement.state !== 'dodge'; n++) await bot.until(5);
    const touched = s.combat.harm(20, s.player.x + 10);
    return { touched, sure: s.combat.sure, hp: s.player.vitals.hp };
  });
  check('l’esquive parfaite évite le coup et promet un critique', !dodge.touched && dodge.sure && dodge.hp === 100, JSON.stringify(dodge));

  const magic = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    await bot.until(700);
    const { vitals } = s.player, spend = vitals.spend.bind(vitals);
    let paid = 0;
    vitals.spend = (n) => { const ok = spend(n); if (ok) paid += n; return ok; };
    vitals.echo = 100;
    await bot.tap('KeyR', 1); await bot.until(420);
    const afterWave = paid;
    await bot.tap('KeyF', 1); await bot.until(600);
    const afterClaw = paid;
    s.player.vitals.hp = 40; s.player.safe = 9;
    await bot.tap('KeyE', 1, 1100);
    return { afterWave, afterClaw, paid, hp: s.player.vitals.hp };
  });
  check('Onde, Griffe et recueillement dépensent l’Echo', magic.afterWave === 15 && magic.afterClaw === 35 && magic.paid >= 65 && magic.hp > 40, JSON.stringify(magic));

  // Sans barre de vie, c'est l'ennemi lui-même qui dit où il en est.
  const worn = await page.evaluate(() => {
    const s = netherion.game.scene.getScene('Game'), k = s.combat.foes.find((f) => f.kind === 'chevalier' && !f.dead);
    k.hp = k.maxHp; k.wear = 0;                      // l'Onde l'a peut-être déjà entamé
    const tints = [k.wear];
    for (const part of [0.45, 0.45]) { k.wound(k.maxHp * part, { dir: 1, push: 0, stagger: 0 }); k.step(0.2, s.player); tints.push(k.wear, k.tintTopLeft); }
    const seen = { tints, lit: k.light?.power };
    k.hp = k.maxHp; k.wear = 0; k.light.power = 0;
    return seen;
  });
  check('un ennemi blessé se voit sur lui', worn.tints[0] === 0 && worn.tints[1] === 0 && worn.tints[3] === 2 && worn.tints[2] !== worn.tints[4] && worn.lit > 0, JSON.stringify(worn));

  // Eon attend, les bras ballants, devant le chevalier.
  await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'), k = s.combat.foes.find((f) => f.kind === 'chevalier' && !f.dead); s.player.safe = 0; s.player.vitals.hp = 30; s.player.placeAt(k.x - 44, k.y); });
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.dead, null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot(page, '18-chute');
  check('le chevalier frappe et Eon tombe', await scene(page, (s) => s.player.dead));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return !s.busy && !s.player.dead; }, null, { timeout: 12000 });
  const risen = await scene(page, (s) => ({ x: s.player.x / 16, hp: s.player.vitals.hp, foes: s.combat.foes.length, room: s.room.foes.length }));
  check('il renaît au dernier point sûr, les ennemis aussi', Math.abs(risen.x - 48) < 0.5 && risen.hp === 100 && risen.foes === risen.room && (await saved(page)).deaths === 1, JSON.stringify(risen));
},

// Les trésors du Seuil réclament des pouvoirs trouvés plus loin.
async secrets() {
  const page = await resume(game('seuil', 76, 34, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['nef', 'galerie', 'lac'] }));
  check('Vision : la cellule murée', await scene(page, (s) => { s.player.placeAt(43 * 16, 19 * 16); return true; }) && await route(page, [['until', 300], ['go', 41.6], ['tap', 'KeyC', -1], ['until', 350], ['go', 34], ['tap', 'KeyE']]));
  await page.waitForTimeout(200); await calm(page);
  check('Griffe : la niche sous la porte', await page.evaluate(() => { netherion.game.scene.getScene('Game').player.placeAt(173 * 16, 37 * 16); return true; }) && await route(page, [['tap', 'KeyF', -1]]));
  const data = await saved(page);
  check('l’éclat d’Echo est à lui', data.vessels.echo === 1, JSON.stringify(data.vessels));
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
  await phone.locator('[data-pads]').tap();
  await shot(phone, '20-mobile-options');
  check('les options montrent les boutons du téléphone', await phone.evaluate(() => document.querySelectorAll('.keys .mini').length > 8 && !document.querySelector('.keys kbd') && document.querySelector('div.touch').classList.contains('grands')));
},
};

// Assez de scénarios à la fois pour occuper la machine, pas assez pour ralentir le jeu.
const queue = Object.entries(scenarios).filter(([n]) => !WANTED.length || WANTED.includes(n));
await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, play] = next;
    const browsers = [];
    try { await opened.run(browsers, play); } catch (error) { failures++; console.log(`ÉCHEC  scénario « ${name} »`, error.stack); }
    await Promise.all(browsers.map((b) => b.close()));   // sinon les parties finies ralentissent les suivantes
  }
}));
check('aucune erreur JavaScript', errors.length === 0, errors.join('\n'));
server.close();
console.log(failures ? `\n${failures} problème(s).` : '\nTout fonctionne.');
process.exit(failures ? 1 : 0);
