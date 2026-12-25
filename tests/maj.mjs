// Une vraie mise à jour, du début à la fin : une version installée en trouve une plus récente,
// la télécharge, s'installe et se relance toute seule, sans toucher aux parties.
// Sous Windows, le jeu relancé par son installateur ne reçoit pas nos réglages d'essai : il
// retrouve son vrai dossier, que l'essai utilise donc aussi (et refuse d'abîmer s'il existe).
//   node tests/maj.mjs <jeu installé> <dossier de la version suivante> <numéro attendu>
import { createRequire } from 'node:module';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const { _electron } = createRequire(import.meta.url)('playwright');
const [, , exe, next, wanted] = process.argv, win = process.platform === 'win32';
const home = win ? join(process.env.APPDATA, 'Netherion') : mkdtempSync(join(tmpdir(), 'netherion-maj-'));
if (win && existsSync(home) && process.env.CI) rmSync(home, { recursive: true, force: true });      // une machine de GitHub, jetée après l'essai
if (win && existsSync(home)) { console.log(`${home} existe déjà : cet essai ne touche pas à de vraies parties.`); process.exit(1); }
let bad = 0, sent = 0;
const check = (what, ok, seen = '') => { console.log(`  ${ok ? 'ok ' : 'RATÉ'} ${what}${ok ? '' : `  → ${seen}`}`); bad += !ok; };
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
async function until(what, seconds) { for (let i = 0; i < seconds * 4; i++) { const seen = await what(); if (seen) return seen; await wait(250); } return null; }

// Un faux GitHub, sur cette machine ; il sait n'envoyer que des morceaux de fichier.
const server = createServer((request, response) => {
  const file = join(next, decodeURIComponent(new URL(request.url, 'http://x').pathname).replace(/\.\./g, ''));
  if (!existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
  const { size } = statSync(file), part = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
  const [from, to] = part ? [Number(part[1]), part[2] ? Number(part[2]) : size - 1] : [0, size - 1];
  sent += to - from + 1;
  response.writeHead(part ? 206 : 200, { 'Content-Length': to - from + 1, 'Accept-Ranges': 'bytes', ...(part ? { 'Content-Range': `bytes ${from}-${to}/${size}` } : {}) });
  createReadStream(file, { start: from, end: to }).pipe(response);
});
await new Promise((done) => { server.listen(0, '127.0.0.1', done); });

const journal = () => { try { return readFileSync(join(home, 'journal.txt'), 'utf8'); } catch { return ''; } };
const born = () => [...journal().matchAll(/Version (\S+) lancée, processus (\d+)/g)].map(([, version, pid]) => ({ version, pid: Number(pid) }));
try {
  const game = JSON.stringify({ version: 1, playTime: 777, room: 'seuil', lanterns: ['nef'], weapons: ['epee'], items: ['epee'], weapon: 'epee' });
  mkdirSync(join(home, 'parties'), { recursive: true });
  writeFileSync(join(home, 'parties', 'save.json'), game);
  const app = await _electron.launch({ executablePath: resolve(exe), args: ['--no-sandbox', '--enable-unsafe-swiftshader'], timeout: 60000, env: { ...process.env, NODE_OPTIONS: '', ELECTRON_DISABLE_SANDBOX: '1', ...(win ? {} : { NETHERION_HOME: home }), NETHERION_WINDOW: '1', NETHERION_ADRESSE: '?fin=1#debug', NETHERION_MAJ: `http://127.0.0.1:${server.address().port}/` } });
  const page = await app.firstWindow();
  await page.waitForFunction(() => globalThis.netherion?.flow.state === 'title', null, { timeout: 60000 });
  const before = born().at(-1);
  console.log(`  version installée : ${before?.version}`);
  const ready = await until(() => page.evaluate(() => netherionPC.updates.state().step === 'prete'), 90);
  check('la nouvelle version est trouvée et téléchargée pendant qu’on joue', ready, JSON.stringify(await page.evaluate(() => netherionPC.updates.state())));
  await page.evaluate(() => netherion.ui.actions.start());
  check('le menu propose de l’installer', (await page.locator('[data-updates]').innerText()).includes(wanted));
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, '63-pc-maj.png') });
  const closed = new Promise((done) => { app.process().once('exit', () => done(true)); });
  await page.click('[data-updates]'); await page.click('[data-update]'); page.click('[data-yes]').catch(() => {});
  check('le jeu se ferme pour s’installer', await Promise.race([closed, wait(30000).then(() => false)]));
  const after = await until(() => born().find((b) => b.pid !== before.pid), 90);
  check('il revient tout seul, dans la nouvelle version', after?.version === wanted, JSON.stringify(after));
  await wait(3000);
  check('la partie n’a pas bougé', readFileSync(join(home, 'parties', 'save.json'), 'utf8') === game);
  check('et elle a été copiée avant', existsSync(join(home, 'copies')) && readdirSync(join(home, 'copies')).length > 0);
  console.log(`  téléchargé : ${(sent / 1e6).toFixed(1)} Mo`);
  if (after) try { process.kill(after.pid); } catch { /* déjà fermé */ }
} catch (e) { bad++; console.log('RATÉ', e.message.split('\n').slice(0, 3).join(' ')); }
if (bad) console.log(journal());
server.close(); await wait(1500);
try { rmSync(home, { recursive: true, force: true }); } catch { /* Windows garde parfois un fichier ouvert */ }
console.log(bad ? `${bad} raté(s)` : 'Mise à jour : tout passe.');
process.exit(bad ? 1 : 0);
