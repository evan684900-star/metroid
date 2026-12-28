// Le jeu dans la poche : posé sur l'écran d'accueil, puis privé de réseau. On prépare le jeu tel
// qu'il part chez les joueurs, on le range, on éteint vraiment le serveur, et on joue.
//   node tests/poche.mjs
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { site } from '../tools/site.mjs';

const out = mkdtempSync(join(tmpdir(), 'netherion-poche-'));
await site(out, { atelier: true });
process.env.JEU = out;
const { serve } = await import('../tools/serve.mjs');
let playwright; try { playwright = createRequire(import.meta.url)('playwright'); } catch { playwright = createRequire('/')('playwright'); }

const PORT = Number(process.env.PORT ?? 8290), HERE = `http://localhost:${PORT}/?fin=1#debug`, SHOTS = process.env.SHOTS;
let server = await serve(PORT), bad = 0;
const check = (what, ok, seen = '') => { console.log(`  ${ok ? 'ok ' : 'RATÉ'} ${what}${ok ? '' : `  → ${JSON.stringify(seen)}`}`); bad += !ok; };
const off = () => new Promise((done) => { server.close(done); server.closeAllConnections(); });
const on = async () => { server = await serve(PORT); };
const browser = await playwright.chromium.launch(), errors = [];

/** Un iPhone. `icon` : ouvert depuis l'écran d'accueil, comme Safari l'annonce. */
async function phone(icon, kept = {}) {
  const context = await browser.newContext({ ...playwright.devices['iPhone 13 landscape'], serviceWorkers: 'allow' });
  await context.addInitScript(([yes, all]) => {
    if (yes) Object.defineProperty(navigator, 'standalone', { value: true });
    for (const [k, v] of Object.entries(all)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v));
  }, [icon, kept]);
  return context;
}
async function open(context) {
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(HERE);
  await page.waitForFunction(() => globalThis.netherion?.flow.state === 'title' && !netherion.flow.moving && !netherion.ui.locked, null, { timeout: 40000 });
  return page;
}
const step = (page) => page.evaluate(() => netherion.offline.state.step);
const until = (page, want) => page.waitForFunction((s) => netherion.offline.state.step === s, want, { timeout: 60000 }).then(() => true, () => false);
const shelf = (page) => page.evaluate(async () => (await (await caches.open('netherion')).keys()).filter((r) => r.url.includes('/rangement/f/')).length);
const menu = async (page) => { await page.waitForTimeout(500); await page.touchscreen.tap(300, 200); await page.waitForFunction(() => netherion.flow.state === 'menu' && !netherion.flow.moving && !netherion.ui.locked, null, { timeout: 15000 }); await page.waitForTimeout(400); };
const seen = (page, what) => page.locator(what).filter({ visible: true }).count().then((n) => n > 0);
const shot = (page, name) => SHOTS && page.screenshot({ path: join(SHOTS, `${name}.png`) });
const list = () => JSON.parse(readFileSync(join(out, 'rangement.json'), 'utf8'));
/** Une nouvelle version du site : un seul fichier change. */
function publish(honest = true) {
  const all = list(), file = join(out, 'jeu.js');
  appendFileSync(file, `\nglobalThis.neuve = (globalThis.neuve ?? 0) + ${honest ? 1 : 5};`);
  const body = readFileSync(file), row = all.files.find(([path]) => path === 'jeu.js');
  row[1] = honest ? createHash('sha256').update(body).digest('hex') : '0'.repeat(64); row[2] = body.length; all.id = honest ? row[1].slice(0, 16) : 'menteuse';
  writeFileSync(join(out, 'rangement.json'), JSON.stringify(all));
}

try {
  console.log('Dans Safari');
  const web = await phone(false, { 'netherion:save': { version: 1, room: 'seuil', playTime: 60 } }), tab = await open(web);
  await menu(tab);
  check('le menu propose de l’installer', await seen(tab, '[data-pocket]') && !(await seen(tab, '[data-web]')));
  await shot(tab, 'poche-menu');
  await tab.locator('[data-pocket]').tap(); await tab.waitForTimeout(500);
  check('trois gestes expliqués', (await tab.locator('.gestures li').count()) === 3 && await seen(tab, '.gestures'));
  check('on pense à emporter sa partie', await seen(tab, '.luggage'));
  await shot(tab, 'poche-gestes');
  check('la page tient à l’horizontale', await tab.locator('[data-screen=pocket] [data-back]').evaluate((b) => b.getBoundingClientRect().bottom <= innerHeight));
  check('rien n’est rangé pour un simple visiteur', await tab.evaluate(async () => !(await navigator.serviceWorker.getRegistration()) && !(await caches.keys()).length));
  await tab.locator('[data-screen=pocket] [data-action=loadGame]').tap(); await tab.waitForTimeout(500);
  await tab.getByRole('button', { name: 'Emporter' }).first().tap(); await tab.waitForTimeout(500);
  const luggage = await tab.locator('[data-screen=transfer] textarea').inputValue();
  check('la partie devient un texte à emporter', luggage.length > 40, luggage);
  await tab.keyboard.press('Escape'); await tab.waitForTimeout(400); await tab.keyboard.press('Escape'); await tab.waitForTimeout(400);
  await tab.setViewportSize({ width: 390, height: 664 }); await tab.waitForTimeout(600); await shot(tab, 'poche-gestes-debout');
  await tab.keyboard.press('Escape'); await tab.waitForTimeout(500); await shot(tab, 'poche-menu-debout');
  await web.close();

  console.log('Depuis l’icône');
  const context = await phone(true);
  let page = await open(context);
  await menu(page); await page.locator('[data-pocket]').tap(); await page.waitForTimeout(150);
  await shot(page, 'poche-range');
  check('tout se range', await until(page, 'pret'), await step(page));
  await page.waitForTimeout(400); await shot(page, 'poche-pret');
  const whole = new Set(list().files.map(([, seal]) => seal)).size;
  check('il ne manque aucun fichier', await shelf(page) === whole, [await shelf(page), whole]);

  console.log('Sans réseau');
  await off();
  await page.close(); page = await open(context);
  check('le jeu s’ouvre, serveur éteint', true);
  check('il sait que tout est là', await until(page, 'pret'), await step(page));
  const lost = await page.evaluate(async (files) => {
    const gone = [];
    for (const [path, , size] of files) { const r = await fetch(path).catch(() => null); if (!r?.ok || (await r.arrayBuffer()).byteLength !== size) gone.push(path); }
    return gone;
  }, list().files);
  check('chaque fichier répond, entier', !lost.length, lost.slice(0, 5));
  const { type, csp } = await page.evaluate(async () => { const r = await fetch('jeu.js'); return { type: r.headers.get('content-type'), csp: r.headers.get('content-security-policy') }; });
  check('avec son vrai type', /javascript/.test(type), [type, csp]);
  await menu(page);
  await page.locator('[data-load]').tap(); await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Coller une partie' }).first().tap(); await page.waitForTimeout(500);
  await page.locator('[data-screen=transfer] textarea').fill(luggage); await page.locator('[data-go]').tap(); await page.waitForTimeout(800);
  check('la partie de Safari est arrivée', await page.evaluate(() => netherion.save.any));
  await shot(page, 'poche-ramener');
  while (await page.evaluate(() => netherion.ui.current !== 'menu')) { await page.keyboard.press('Escape'); await page.waitForTimeout(500); }
  await page.locator('[data-action=newGame]').tap(); await page.waitForTimeout(900);
  await shot(page, 'poche-hors-ligne');
  check('une partie peut commencer', await page.evaluate(() => netherion.ui.current ?? netherion.flow.state) !== 'menu');

  console.log('Mises à jour');
  await on(); publish();
  await page.close(); page = await open(context);
  check('la version rangée s’ouvre d’abord', await page.evaluate(() => globalThis.neuve === undefined));
  check('la nouvelle arrive en douce', await until(page, 'neuf'), await step(page));
  await menu(page); await shot(page, 'poche-neuf');
  await off();
  await page.close(); page = await open(context);
  check('elle est là au lancement suivant, même sans réseau', await page.evaluate(() => globalThis.neuve === 1));
  await on(); await page.close(); page = await open(context);
  await page.waitForTimeout(2500);
  check('l’ancienne a laissé sa place', await shelf(page) === whole, [await shelf(page), whole]);
  publish(false);
  await page.close(); page = await open(context);
  await page.waitForFunction(() => !netherion.offline.running, null, { timeout: 60000 });
  await page.close(); page = await open(context);
  check('un fichier abîmé en route n’est jamais joué', await page.evaluate(() => globalThis.neuve === 1));
  await context.close();

  console.log('Réseau coupé en plein rangement');
  publish();
  const brave = await phone(true);
  page = await open(brave);
  await page.waitForFunction(() => netherion.offline.state.done > 0.25, null, { timeout: 30000 }).catch(() => {});
  await off();
  check('le jeu le dit', await until(page, 'coupe'), await step(page));
  const part = await shelf(page);
  check('et garde ce qui est arrivé', part > 0 && part < whole, part);
  await on();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  check('puis reprend et termine', await until(page, 'pret') && await shelf(page) === whole, [await step(page), await shelf(page)]);
  await brave.close();
  check('aucune erreur', !errors.length, errors);
} catch (error) { console.log(error); bad++; }
await browser.close(); await off(); rmSync(out, { recursive: true, force: true });
console.log(bad ? `${bad} raté(s)` : 'Le jeu tient dans la poche.');
process.exit(bad ? 1 : 0);
