// Le Reliquaire : chaque pouvoir ouvre le tronçon suivant.
import { calm, check, game, info, landed, resume, route, saved, scene, shot, waitState } from '../robot.mjs';

export default {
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

// Galerie des voiles : deux gouffres au dash, puis la sortie vers la Forêt.
async voiles() {
  const page = await resume(game('reliquaire', 91.8, 40, { abilities: ['onde', 'dash'], lanterns: ['vestibule', 'puits'] }));
  check('le voile de la galerie', await route(page, [['hop', 100, 40, true, 96], ['hop', 107, 40, true, 102], ['go', 112.6], ['tap', 'KeyL', 1], ['until', 400], ['go', 126]]));
  check('le premier gouffre se passe au dash', await route(page, [['leap', 140.6, 40, { from: 127.7, dash: 133 }]]));
  check('le deuxième aussi, à travers le voile', await route(page, [['go', 149], ['leap', 161.5, 40, { from: 151.7, dash: 153.4 }], ['go', 164]]));
  await calm(page);
  await route(page, [['go', 182], ['hop', 184, 39], ['go', 187.5], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('un souvenir se ramasse', (await saved(page)).items.includes('m-voiles'));
  await page.evaluate(() => { bot.go(205); });
  await landed(page, 'foret');
  check('au bout, la Forêt des Murmures', (await saved(page)).room === 'foret');
},

// Clocher au Double saut, cicatrice à la Griffe, masque, retour à la galerie et sortie vers la Cathédrale.
async clocher() {
  const page = await resume(game('reliquaire', 91.8, 40, { abilities: ['onde', 'dash', 'saut', 'griffe'], lanterns: ['vestibule', 'puits', 'voiles'] }));
  check('remontée du puits au Double saut', await route(page, [['go', 95.8], ['leap', 99.5, 32, { run: false, double: true, late: true }], ['leap', 92.4, 25, { from: 98.6, double: true }], ['leap', 99.4, 22, { from: 93.6 }], ['leap', 107, 19, { from: 101.6 }], ['go', 122]]));
  await calm(page);
  await route(page, [['go', 146], ['hop', 148, 18], ['go', 151], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('la Griffe ouvre la cicatrice', await route(page, [['go', 158.4], ['tap', 'KeyC', 1], ['until', 900], ['go', 171]]));
  await route(page, [['hop', 174, 17], ['go', 185], ['hop', 187, 18], ['go', 188.4], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  const { items } = await saved(page);
  check('le souvenir de la cloche et le masque', items.includes('m-cloche') && items.includes('o-masque'), items.join());
  check('le conduit retombe dans la galerie', await route(page, [['go', 197.5], ['drop', 40]]));
},

// Mur de mémoire, dalles oubliées et voile, faux, découverte du trône sans les éclats.
async trone() {
  const page = await resume(game('reliquaire', 108, 74, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['vestibule', 'puits', 'voiles', 'clocher'] }));
  check('le mur de mémoire est solide', !(await page.evaluate(() => Promise.race([bot.go(116), bot.until(2500).then(() => { bot.halt = true; return false; })]))) && (await info(page)).x < 113.1);
  await page.evaluate(() => { bot.halt = false; });
  check('la Vision le traverse', await route(page, [['tap', 'KeyQ'], ['until', 400], ['go', 119], ['go', 124]]));
  await calm(page);
  check('vision, dash et sauts franchissent le lac', await route(page, [['go', 128], ['tap', 'KeyQ'], ['until', 350], ['hop', 133.4, 73, true, 129.4], ['hop', 138.4, 72, true, 134.6], ['tap', 'KeyL', 1], ['until', 260], ['go', 143.6], ['hop', 148.4, 72, true, 144.6], ['hop', 155.4, 74, true, 149.6]]));
  await route(page, [['go', 158], ['tap', 'KeyE']]);
  await page.waitForTimeout(200); await calm(page);
  check('la Faux maudite est en main', (await saved(page)).weapon === 'faux');
  await route(page, [['go', 175], ['hop', 177, 73], ['hop', 180, 72]]);
  await page.evaluate(() => { bot.skip = false; bot.go(185); });
  await page.waitForFunction(() => document.querySelector('.subtitle.show')?.textContent.includes('trône'), null, { timeout: 12000 });
  await page.waitForTimeout(1200);
  await shot(page, '15-trone');
  await page.evaluate(() => { bot.halt = true; bot.skip = true; });
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  await calm(page);
  await page.evaluate(() => { bot.halt = false; });
  const at = await info(page);
  await route(page, [['go', 187], ['tap', 'KeyE'], ['until', 900]]);
  check('sans les quatre éclats, le trône ne bouge pas', !at.busy && (await saved(page)).flags.throneSeen && await scene(page, (s) => s.room.id === 'reliquaire' && !s.busy && s.player.alpha === 1));
},

// Les quatre éclats : le trône descend au Royaume Déchu, et remonte.
async descente() {
  const page = await resume(game('reliquaire', 184.4, 72, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], bosses: ['gardien', 'reine', 'silence', 'devoreur'], items: ['epee', 'cadran-gardien', 'cadran-reine', 'cadran-silence', 'cadran-devoreur'], flags: { prologueDone: true, greatDoorOpen: true, throneSeen: true } }));
  const ride = async (to) => {
    await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); s.player.placeAt(s.story.throne.x - 20, s.story.throne.y); });
    await route(page, [['until', 500], ['tap', 'KeyE'], ['until', 300]]);
    // Le robot passe la cinématique, puis la salle suivante s'ouvre.
    await page.evaluate(() => { bot.until(0); const watch = setInterval(() => { if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); }, 400); setTimeout(() => clearInterval(watch), 7000); });
    return landed(page, to);
  };
  check('le trône descend au Royaume Déchu', await ride('royaume'));
  await page.waitForTimeout(600);
  await shot(page, '16-royaume');
  check('et il remonte', await ride('reliquaire'));
},

// L'épreuve des serments : tous les pouvoirs à la suite, contre la montre.
async epreuve() {
  const page = await resume(game('reliquaire', 94, 53, { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], lanterns: ['vestibule', 'puits'] }));
  check('la herse retombe si l’on traîne', await route(page, [['go', 84.9], ['tap', 'KeyR', 1], ['until', 700]]) && await scene(page, (s) => s.barriers.list.find((b) => b.id === 'herse-epreuve').opened)
    && await route(page, [['until', 3000]]) && !(await scene(page, (s) => s.barriers.list.find((b) => b.id === 'herse-epreuve').opened)));
  check('épreuve : herse, épines, voile', await route(page, [['go', 84.9], ['tap', 'KeyR', 1], ['leap', 74.2, 53, { from: 81.4 }], ['go', 71.8], ['leap', 58.8, 53, { from: 71.3, dash: 67.4 }], ['go', 59]]));
  await shot(page, '17-epreuve');
  check('épreuve : dalles, cicatrice, sortie', await route(page, [['leap', 55.2, 51, { from: 58.4 }], ['leap', 51, 49, { from: 54.4, run: false }], ['tap', 'KeyC', -1], ['until', 220], ['leap', 46, 48, { run: true, double: 49 }], ['go', 44.6], ['tap', 'KeyR', -1], ['until', 1900], ['go', 40.5]]));
  const data = await saved(page);
  check('épreuve : les deux éclats', data.vessels.vie === 1 && data.vessels.echo === 1, JSON.stringify(data.vessels));
},
};
