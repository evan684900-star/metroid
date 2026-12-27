// Le Seuil : menus, cinématiques, épée, lanternes, Grande Porte et trésors cachés.
import { boot, calm, check, game, info, landed, openGame, resume, route, saved, scene, shot, waitState } from '../robot.mjs';

export default {
// Menus, déplacements, gouffre.
async debut() {
  const page = await openGame();
  await shot(page, '01-titre');
  await page.keyboard.press('Enter');
  check('« Continuer » est désactivé sans sauvegarde', await page.locator('[data-continue]').isDisabled());
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');      // après le Puits
  await page.keyboard.press('Enter');
  check('les options s’ouvrent au clavier', await page.locator('[data-screen=options]').isVisible());
  await page.keyboard.press('KeyE'); await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  check('le volume se règle et se conserve', (await page.evaluate(() => JSON.parse(localStorage.getItem('netherion:settings')).music)) === 60);
  await shot(page, '02-options');
  await page.keyboard.press('Escape');
  await page.locator('[data-action=newGame]').click();
  check('on choisit sa partie', await page.locator('[data-screen=mode]').isVisible());
  await page.locator('[data-mode=histoire]').click();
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
  const left = await info(page);
  await page.locator('[data-screen=pause] [data-action=quit]').click();
  await waitState(page, 'menu');
  await page.locator('[data-action=newGame]').click();
  check('« Nouvelle partie » demande où', await page.locator('[data-screen=slots]').isVisible());
  await page.locator('[data-slot="1"]').click();
  check('et confirmation avant d’écraser', await page.locator('[data-screen=confirm]').isVisible());
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await boot(page, true);
  await page.keyboard.press('Enter');
  await shot(page, '07-continuer');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  await page.waitForTimeout(500);
  const resumed = await info(page);
  check('« Continuer » reprend là où l’on était après rechargement', Math.hypot(resumed.x - left.x, resumed.y - left.y) < 2, JSON.stringify([left, resumed]));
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
  await landed(page, 'reliquaire');
  await page.waitForTimeout(900);
  await shot(page, '11-reliquaire');
  const there = await saved(page), at = await info(page);
  check('la porte mène au Reliquaire', there.room === 'reliquaire' && there.zones.includes('reliquaire') && at.x > 17 && at.x < 20 && at.y === 40, JSON.stringify([there, at]));
  await page.evaluate(() => { bot.go(10); });
  await landed(page, 'seuil');
  check('et on peut revenir au Seuil', (await saved(page)).room === 'seuil' && (await info(page)).x > 180, JSON.stringify(await info(page)));

  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(500);
  check('l’image remplit la fenêtre', await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return r.width >= innerWidth && r.height >= innerHeight && r.width < innerWidth + 8; }));
},

// Les trésors du Seuil réclament des pouvoirs trouvés plus loin.
async secrets() {
  const page = await resume(game('seuil', 76, 34, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['nef', 'galerie', 'lac'] }));
  check('Vision : la cellule murée', await scene(page, (s) => { s.player.placeAt(43 * 16, 19 * 16); return true; }) && await route(page, [['until', 300], ['go', 41.6], ['tap', 'KeyQ', -1], ['until', 350], ['go', 34], ['tap', 'KeyE']]));
  await page.waitForTimeout(200); await calm(page);
  check('Griffe : la niche sous la porte', await page.evaluate(() => { netherion.game.scene.getScene('Game').player.placeAt(173 * 16, 37 * 16); return true; }) && await route(page, [['tap', 'KeyC', -1]]));
  const data = await saved(page);
  check('l’éclat d’Echo est à lui', data.vessels.echo === 1, JSON.stringify(data.vessels));
},
};
