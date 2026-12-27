// La version PC, jouée pour de vrai : fenêtre, manette seule, fichiers de sauvegarde, copie de secours.
//   xvfb-run -a node tests/pc.mjs [chemin de l'application emballée]
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hook } from './crochet.mjs';

const here = dirname(fileURLToPath(import.meta.url)), pc = join(here, '..', 'pc');
const { _electron } = createRequire(import.meta.url)('playwright');
const built = process.argv[2], home = mkdtempSync(join(tmpdir(), 'netherion-'));
let bad = 0;
const check = (what, ok, seen = '') => { console.log(`  ${ok ? 'ok ' : 'RATÉ'} ${what}${ok ? '' : `  → ${seen}`}`); bad += !ok; };

async function open() {
  const app = await _electron.launch({
    executablePath: built ?? createRequire(join(pc, 'package.json'))('electron'), args: [...(built ? [] : [pc]), '--no-sandbox', '--enable-unsafe-swiftshader'], timeout: 40000,
    env: { ...process.env, NODE_OPTIONS: '', NETHERION_HOME: home, NETHERION_WINDOW: '1', NETHERION_ADRESSE: '?fin=1' },
  });
  const page = await app.firstWindow(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const shown = await page.evaluate(() => typeof netherion);
  await hook(page);
  await page.evaluate(() => {
    netherion.pace.trust();                               // pas d'allègement automatique pendant l'essai
    const pad = { connected: true, index: 0, id: 'DualSense Wireless Controller (Vendor: 054c)', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    navigator.getGamepads = () => [pad];
    globalThis.pad = pad;
    globalThis.hit = (n, ms = 90) => new Promise((done) => { pad.buttons[n].pressed = true; setTimeout(() => { pad.buttons[n].pressed = false; setTimeout(done, 120); }, ms); });
    globalThis.lean = (axis, v, ms) => new Promise((done) => { pad.axes[axis] = v; setTimeout(() => { pad.axes[axis] = 0; setTimeout(done, 120); }, ms); });
  });
  return { app, page, errors, shown, hit: (n, ms) => page.evaluate(([n, ms]) => hit(n, ms), [n, ms]), at: () => page.evaluate(() => netherion.ui.current) };
}
const files = () => readdirSync(join(home, 'parties')).sort();

try {
  let { app, page, errors, hit, at, shown } = await open();
  if (built) {
    check('le jeu livré ne laisse aucune poignée', shown === 'undefined', shown);
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.openDevTools()); await page.waitForTimeout(500);
    check('les outils de développement ne s’ouvrent pas', !(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.isDevToolsOpened())));
  }
  check('le titre s’affiche', await at() === 'title');
  check('la page vient de l’application, pas du réseau', (await page.evaluate(() => location.protocol)) === 'jeu:');
  check('aucun accès à Node depuis le jeu', await page.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'));
  await page.waitForTimeout(700);
  await hit(0); await page.waitForTimeout(500);
  check('le menu propose de quitter', await at() === 'menu' && await page.locator('[data-leave]').isVisible());
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, '60-pc-menu.png') });
  await hit(0); await page.waitForTimeout(500);
  check('la croix ouvre le choix de la partie', await page.evaluate(() => netherion.ui.current) === 'mode');
  await hit(0); await page.waitForFunction(() => netherion.flow.state === 'intro', null, { timeout: 15000 });
  check('la croix lance une nouvelle partie', true);
  for (let i = 0; i < 40 && await page.evaluate(() => netherion.flow.state !== 'playing' || netherion.ui.cinema); i++) await hit(0, 700);
  check('on passe les cinématiques à la manette', await page.evaluate(() => netherion.flow.state === 'playing' && !netherion.ui.cinema));
  const x = () => page.evaluate(() => netherion.game.scene.getScene('Game').player.x);
  // La machine qui essaie n'a pas toujours de carte graphique : on attend un résultat, pas une durée.
  const from = await x(), top = await page.evaluate(async () => {
    let best = 0; const s = netherion.game.scene.getScene('Game'); pad.axes[0] = 1;
    for (const end = Date.now() + 8000; Date.now() < end && best < 150; await new Promise((ok) => { setTimeout(ok, 30); })) best = Math.max(best, s.player.body.velocity.x);
    pad.axes[0] = 0; return best;
  });
  check('le stick à fond fait courir', top >= 150 && (await x()) > from, `${top}`);
  await hit(9); await page.waitForTimeout(400);
  check('Options met en pause', await at() === 'pause');
  await page.evaluate(() => { netherion.ui.open('options'); netherion.ui.options.show('commandes'); });
  check('les signes PlayStation sont dessinés', await page.locator('.binds .sign').count() >= 4);
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, '62-pc-touches.png') });
  check('la partie est un vrai fichier', files().some((f) => /\.json$/.test(f)) && files().length >= 2, files().join());
  const full = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFullScreen());
  await page.evaluate(() => { netherion.ui.open('options'); netherion.ui.options.show('image'); netherion.ui.options.focus(); });
  await hit(0); await page.waitForTimeout(900);
  check('le plein écran se règle à la manette', await full() === true);
  await hit(0); await page.waitForTimeout(900);
  check('et s’enlève', await full() === false);
  check('l’éclairage de la version PC tourne', await page.evaluate(() => { const { lighting } = netherion.game.scene.getScene('Game'); return lighting.rich && lighting.screen.counts.lamps > 0 && lighting.screen.counts.bodies > 0; }));
  await page.evaluate(() => { netherion.ui.options.show('pc'); netherion.ui.options.focus(); });
  check('un onglet « Ordinateur » règle les mises à jour', await page.locator('[data-row=updates]').isVisible());
  await page.evaluate(() => netherionPC.shoot()); await page.waitForTimeout(900);
  check('F12 range une photo', (() => { try { return readdirSync(join(home, 'Netherion')).some((f) => f.endsWith('.png')); } catch { return false; } })());
  const saved = await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); return s.player.x; });
  await app.close();
  check('aucune erreur', !errors.length, errors.join(' | '));

  // Une coupure de courant au pire moment : le fichier est abîmé, la copie prend le relais.
  const slot = files().find((f) => /^save(-\d)?\.json$/.test(f));
  check('la partie a sa copie de secours', files().includes(`${slot}.bak`), files().join());
  writeFileSync(join(home, 'parties', slot), readFileSync(join(home, 'parties', slot), 'utf8').slice(0, 40));
  ({ app, page, errors, hit, at } = await open());
  await page.waitForTimeout(600); await hit(0); await page.waitForTimeout(500);
  check('la partie abîmée revient', await page.locator('[data-continue]').isEnabled());
  await hit(0); await page.waitForFunction(() => netherion.flow.state === 'playing', null, { timeout: 30000 });
  const back = await page.evaluate(() => netherion.game.scene.getScene('Game').player.x);
  check('au pire à la sauvegarde d’avant', Math.abs(back - saved) < 400, `${back} au lieu de ${saved}`);
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, '61-pc-jeu.png') });
  check('les parties ont leurs copies datées', await page.evaluate(() => netherionPC.copies('save').length > 0));
  check('un double du jeu ne se met pas à jour tout seul', await page.evaluate(() => ['absente', 'repos', 'echec', 'ajour', 'cherche'].includes(netherionPC.updates.state().step)));
  const gone = Promise.race([new Promise((done) => { app.process().once('exit', () => done(true)); }), new Promise((done) => { setTimeout(done, 8000, false); })]);
  await hit(9); await page.waitForTimeout(400);
  await page.evaluate(() => { netherion.ui.actions.leave(); document.querySelector('[data-screen=confirm] [data-yes]').focus(); });
  hit(0).catch(() => {});
  check('« Quitter » ferme le jeu', await gone);
  check('aucune erreur au retour', !errors.length, errors.join(' | '));
} catch (e) { bad++; console.log('RATÉ', e.message.split('\n')[0]); } finally { rmSync(home, { recursive: true, force: true }); }
console.log(bad ? `${bad} raté(s)` : 'Version PC : tout passe.');
process.exit(bad ? 1 : 0);
