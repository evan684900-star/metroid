// Le tricheur : il ouvre le jeu tel qu'il part chez les joueurs, colle dans la console tout
// ce qu'on trouve en deux minutes, et ne doit rien obtenir.
//   node tests/triche.mjs
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { site } from '../tools/site.mjs';
import { seal, unseal } from '../src/core/seal.js';

const out = mkdtempSync(join(tmpdir(), 'netherion-site-'));
await site(out);
process.env.JEU = out;
const { serve } = await import('../tools/serve.mjs');
let playwright; try { playwright = createRequire(import.meta.url)('playwright'); } catch { playwright = createRequire('/')('playwright'); }

const PORT = Number(process.env.PORT ?? 8190), server = await serve(PORT), browser = await playwright.chromium.launch();
let bad = 0;
const check = (what, ok, seen = '') => { console.log(`  ${ok ? 'ok ' : 'RATÉ'} ${what}${ok ? '' : `  → ${seen}`}`); bad += !ok; };
const errors = [];
const at = (page, name) => page.waitForSelector(`[data-screen=${name}]:not([hidden])`, { state: 'visible', timeout: 30000 });
async function visit(kept) {
  const context = await browser.newContext({ viewport: { width: 960, height: 540 } });
  if (kept) await context.addInitScript((all) => { for (const [k, v] of Object.entries(all)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }, kept);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${PORT}/?fin=1#debug`);
  await at(page, 'title');
  await page.waitForTimeout(600);
  return page;
}
const kept = (page, key = 'save') => page.evaluate((k) => JSON.parse(localStorage.getItem(`netherion:${k}`)), key);
const menu = async (page) => { await page.keyboard.press('Enter'); await at(page, 'menu'); await page.waitForTimeout(300); };
const rich = { version: 1, playTime: 60, room: 'seuil', lanterns: ['nef'], weapons: ['epee'], weapon: 'epee', items: ['epee'], flags: { 'ronces-seuil': true, prologueDone: true }, kills: 10 };

try {
  // --- La console -------------------------------------------------------------------------
  const page = await visit({ 'netherion:save': seal({ ...rich, grelots: 40 }) });
  check('le jeu se lance, en un seul fichier', await page.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length) === 2);
  check('rien du jeu ne traîne dans la console', await page.evaluate(() => typeof netherion === 'undefined' && typeof Phaser === 'undefined' && !Object.keys(globalThis).some((k) => /game|save|scene|player/i.test(k) && globalThis[k] !== null && typeof globalThis[k] === 'object')));
  check('on ne peut pas importer un morceau du jeu', await page.evaluate(async () => { const got = await Promise.allSettled(['./src/core/save.js', './src/data/player.js', './src/main.js'].map((p) => import(new URL(p, location.href)))); return got.every((g) => g.status === 'rejected'); }));
  errors.length = 0;                                                     // ces trois refus s'écrivent dans la console
  check('ni ouvrir celui qui reste', await page.evaluate(async () => Object.keys(await import(new URL('./jeu.js', location.href))).length === 0));
  const swaps = await page.evaluate(() => {
    const attempt = (run) => { try { run(); } catch { /* refusé tout net */ } };
    const was = [Array.prototype.includes, Math.random, performance.now, requestAnimationFrame, JSON.stringify, Function.prototype.call, Map.prototype.get, Date.now, setTimeout, Object.assign, Object.prototype.hasOwnProperty];
    attempt(() => { Array.prototype.includes = () => true; }); attempt(() => { Math.random = () => 0; }); attempt(() => { performance.now = () => 0; }); attempt(() => { Performance.prototype.now = () => 0; });
    attempt(() => { requestAnimationFrame = () => 0; }); attempt(() => { Object.defineProperty(globalThis, 'requestAnimationFrame', { value: () => 0 }); }); attempt(() => { JSON.stringify = () => '{}'; }); attempt(() => { Function.prototype.call = () => 0; });
    attempt(() => { Map.prototype.get = () => 0; }); attempt(() => { Date.now = () => 0; }); attempt(() => { setTimeout = () => 0; }); attempt(() => { Object.assign = () => 0; }); attempt(() => { Object.prototype.hasOwnProperty = () => true; });
    attempt(() => Object.defineProperty(Object.prototype, 'vitals', { set(v) { globalThis.stolen = v; }, configurable: true }));
    attempt(() => Object.defineProperty(Object.prototype, 'grelots', { get: () => 99999, configurable: true }));
    const now = [Array.prototype.includes, Math.random, performance.now, requestAnimationFrame, JSON.stringify, Function.prototype.call, Map.prototype.get, Date.now, setTimeout, Object.assign, Object.prototype.hasOwnProperty];
    return { kept: now.every((f, i) => f === was[i]), trap: 'vitals' in {} || 'grelots' in {} };
  });
  check('les outils du navigateur ne se laissent pas remplacer', swaps.kept && !swaps.trap, JSON.stringify(swaps));

  check('le jeu ne cite pas son dépôt', !['jeu.js', 'index.html', 'css/style.css'].some((f) => /github\.com|evan684900|star\/metroid/i.test(readFileSync(join(out, f), 'utf8'))));

  // --- La partie rangée ---------------------------------------------------------------------
  await menu(page);
  await page.click('[data-continue]');
  await page.waitForSelector('.hud:not([hidden])', { state: 'visible', timeout: 40000 }); await page.waitForTimeout(1500);
  await page.keyboard.press('Escape'); await at(page, 'pause'); await page.waitForTimeout(400);
  const text = await kept(page);
  check('la partie rangée est illisible', typeof text === 'string' && text.startsWith('SCEAU1.') && !/grelots|epee/.test(atob(text.slice(7).replace(/-/g, '+').replace(/_/g, '/'))));
  check('mais le jeu, lui, sait la relire', unseal(text)?.grelots === 40, JSON.stringify(unseal(text)?.grelots));
  // Depuis le titre : en pleine partie, le jeu réécrit de toute façon la sienne par-dessus.
  await page.reload(); await at(page, 'title');
  await page.evaluate(() => { const k = 'netherion:save', t = JSON.parse(localStorage.getItem(k)), i = 300; localStorage.setItem(k, JSON.stringify(t.slice(0, i) + (t[i] === 'A' ? 'B' : 'A') + t.slice(i + 1))); });
  await page.reload(); await at(page, 'title'); await page.waitForTimeout(600); await menu(page);
  await page.click('[data-load]'); await at(page, 'slots');
  await page.waitForTimeout(500);
  check('une partie touchée à la main est repérée, et son double la remplace', await page.locator('.mended').count() === 1, await page.locator('[data-screen=slots] .parties').innerText());
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, '70-sceau.png') });

  await page.evaluate(() => localStorage.setItem('netherion:save-double', localStorage.getItem('netherion:save')));
  await page.reload(); await at(page, 'title'); await page.waitForTimeout(600); await menu(page); await page.click('[data-load]'); await at(page, 'slots');
  check('sans double intact, elle est refusée sans être effacée', (await page.locator('.party').first().innerText()).includes('Sceau brisé') && await kept(page) !== null, await page.locator('[data-screen=slots] .parties').innerText());

  // --- Une fausse vieille partie ----------------------------------------------------------------
  const forged = await visit({ 'netherion:save': { ...rich, room: 'chambre', position: { x: 10, y: 10 }, grelots: 9999999, thread: 50, vessels: { vie: 500, echo: 500 }, abilities: ['onde', 'dash', 'saut', 'griffe', 'vision', 'essor', 'suspens', 'braise', 'double'], bosses: ['gardien', 'hier'], flags: { ...rich.flags, treize: true }, items: ['epee', 'lettre-a', 'aube'], charms: ['tout'], owned: ['coiffe:nimporte'] } });
  await menu(forged); await forged.click('[data-continue]');
  await forged.waitForSelector('.hud:not([hidden])', { state: 'visible', timeout: 40000 }); await forged.waitForTimeout(1500);
  await forged.keyboard.press('Escape'); await at(forged, 'pause'); await forged.waitForTimeout(400);
  const now = unseal(await kept(forged));
  check('une fausse vieille partie ne rapporte ni fortune ni pouvoirs de l’acte II', now && now.room !== 'chambre' && now.grelots < 9000 && now.vessels.vie <= 9 && !now.abilities.includes('double') && !now.flags.treize && !now.bosses.includes('hier') && !now.charms.length, JSON.stringify(now).slice(0, 400));

  // --- Le texte à emporter ------------------------------------------------------------------------
  const { page: thief, code } = await (async () => {
    const page = await visit({ 'netherion:save': seal({ ...rich, grelots: 41 }) });
    await menu(page); await page.click('[data-load]'); await at(page, 'slots');
    await page.locator('.parties article').first().getByText('Emporter').click(); await at(page, 'transfer'); await page.waitForTimeout(300);
    return { page, code: await page.locator('[data-screen=transfer] textarea').inputValue() };
  })();
  const paste = async (value) => {
    await thief.keyboard.press('Escape'); await at(thief, 'slots'); await thief.locator('.parties article').nth(1).getByText('Coller une partie').click(); await at(thief, 'transfer');
    await thief.locator('[data-screen=transfer] textarea').fill(value); await thief.locator('[data-screen=transfer] [data-go]').click(); await thief.waitForTimeout(400);
    return thief.evaluate(() => localStorage.getItem('netherion:save-2'));
  };
  const i = code.length - 40;
  check('un texte à emporter modifié est refusé', code.startsWith('NETH2.') && await paste(code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1)) === null);
  check('le vrai texte passe', unseal(JSON.parse(await paste(code)))?.grelots === 41);
  check('aucune erreur JavaScript', !errors.length, errors.join(' | '));
} catch (e) { bad++; console.log('RATÉ', e.stack.split('\n').slice(0, 4).join('\n')); }
await browser.close(); server.close(); rmSync(out, { recursive: true, force: true });
console.log(bad ? `${bad} raté(s)` : 'Le tricheur repart les mains vides.');
process.exit(bad ? 1 : 0);
