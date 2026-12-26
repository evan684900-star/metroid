// Le bouton « Télécharger » du site, et ce que la version PC a de plus.
import { calm, check, game, openGame, scene, shot, waitState } from '../robot.mjs';
import { DOWNLOADS, RELEASES } from '../../src/data/releases.js';

export default {
async telecharger() {
  const page = await openGame({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36' });
  await page.keyboard.press('Enter');
  await page.locator('[data-open=download]').click();
  await page.locator('[data-screen=download]').waitFor({ timeout: 5000 });
  await shot(page, '62-telecharger');
  const links = await page.$$eval('[data-screen=download] [data-get]', (all) => all.map((a) => [a.dataset.get, a.href, a.target, a.rel]));
  check('le site propose la version PC', links.some(([id, href]) => id === 'windows' && href === DOWNLOADS.windows) && links.some(([id, href]) => id === 'linux' && href === DOWNLOADS.linux), JSON.stringify(links));
  check('les liens passent par le site, sans citer le dépôt', links.every(([id, href, target, rel]) => href === `https://netherion.vercel.app/telecharger/${id}` && target === '_blank' && rel === 'noopener'), JSON.stringify(links));
  check('Windows est prévenu que le jeu n’est pas signé', (await page.locator('[data-screen=download] .note').textContent()).includes('Exécuter quand même'));
  check('le site garde son éclairage léger', await page.evaluate(() => netherion.game.scene.getScene('Title').lighting.rich === false));
  await page.keyboard.press('Escape');
  check('Échap revient au menu', await page.locator('[data-open=download]').isVisible());
},

async lumiere() {
  const page = await openGame({}, null, { pc: game('reliquaire', 50, 40), peace: false });
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  check('l’application ne propose pas de se télécharger', !(await page.locator('[data-open=download]').isVisible()));
  await page.evaluate(() => { netherion.pace.done = true; document.querySelector('[data-continue]').click(); });
  await waitState(page, 'playing'); await calm(page); await page.waitForTimeout(400);
  const seen = () => scene(page, (s) => ({ rich: s.lighting.rich, lamps: s.lighting.screen.counts?.lamps, bodies: s.lighting.screen.counts?.bodies, flame: s.children.list.filter((o) => /halo/.test(o.texture?.key ?? '')).length }));
  const full = await seen();
  check('l’éclairage vivant a ses lampes et ses ombres', full.rich && full.lamps > 0 && full.bodies > 0 && full.flame > 0, JSON.stringify(full));
  await shot(page, '63-pc-lumiere');

  // Des machines imaginaires : `cost` donne la durée d'une image selon ce qui est allumé. On note chaque changement.
  const machine = (cost) => page.evaluate((code) => {
    const { pace } = netherion, cost = new Function('halo', 'light', `return ${code}`), steps = [];
    pace.blur(false); pace.flatten(false); pace.choose(); Object.assign(pace, { average: 16.7, rest: 0 });
    for (let i = 0, last = '11'; i < 1500; i++) {
      pace.watch(cost(!pace.dull, !pace.flat));
      const now = `${+!pace.dull}${+!pace.flat}`;
      if (now !== last) steps.push(last = now);
    }
    return steps.join(' ');
  }, cost);
  const fast = await machine('16'), slow = await machine('halo ? 45 : light ? 30 : 15'), odd = await machine('light ? 45 : 15');
  check('fluide, rien ne bouge', fast === '', fast);
  check('à la peine, les halos partent les premiers, puis l’éclairage vivant', slow === '01 00', slow);
  await page.waitForTimeout(300);
  check('un effet retiré pour rien revient, et on essaie le suivant', odd === '01 11 10', odd);
  check('le jeu continue avec le voile simple', !(await seen()).rich);

  // Ce qui a aidé est retenu au lancement suivant.
  await machine('halo ? 45 : 15');
  await page.evaluate(() => { netherion.pace.done = true; });
  await page.reload(); await waitState(page, 'title');
  check('au lancement suivant, le jeu s’en souvient', await page.evaluate(() => netherion.pace.dull && !netherion.pace.flat));
},
};
