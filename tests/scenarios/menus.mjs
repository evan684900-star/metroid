// Carnet, réglages, touches, manette, emplacements de sauvegarde et reprise exacte.
import { boot, calm, check, game, info, openGame, resume, route, saved, scene, shot, waitState } from '../robot.mjs';

const ALL = { abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], weapons: ['epee', 'spectrale', 'lance'], vessels: { vie: 2, echo: 1 }, lanterns: ['vestibule'] };
const at = (page) => page.evaluate(() => netherion.ui.current);
const press = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(70); } };
const focus = (page) => page.evaluate(() => document.activeElement?.innerText ?? '');
const settings = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('netherion:settings') ?? '{}'));

/** Branche une fausse manette Xbox : `hit` presse un bouton, `lean` penche un stick. */
function plug() {
  const pad = { connected: true, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  globalThis.pad = pad; navigator.getGamepads = () => [pad];
  globalThis.hit = (n, ms = 90) => new Promise((done) => { pad.buttons[n].pressed = true; setTimeout(() => { pad.buttons[n].pressed = false; setTimeout(done, 90); }, ms); });
  globalThis.lean = (axis, v, ms) => new Promise((done) => { pad.axes[axis] = v; setTimeout(() => { pad.axes[axis] = 0; setTimeout(done, 90); }, ms); });
}

export default {
// Les huit pages du carnet, au clavier.
async carnet() {
  const page = await resume(game('reliquaire', 30, 40, { ...ALL, bosses: ['gardien'], items: ['epee', 'o-masque'], docks: ['seuil'] }));
  await page.waitForTimeout(400);
  await press(page, 'KeyI');
  check('I ouvre le carnet et fige le jeu', await at(page) === 'quests' && await page.evaluate(() => netherion.flow.state === 'paused'));
  const quests = await page.locator('[data-screen=quests]').innerText();
  check('le journal liste les quêtes et leur avancement', quests.includes('Le Grand Silence') && quests.includes('Le cadran brisé') && /1 sur 4/.test(quests), quests.slice(0, 200));
  await press(page, 'ArrowDown');
  check('descendre change la page de droite', (await page.locator('[data-screen=quests] .page strong').innerText()) === (await focus(page)).split('\n')[0]);
  await press(page, 'KeyE');
  check('E tourne la page : histoire', await at(page) === 'story' && (await page.locator('[data-screen=story] .page').innerText()).includes('La corde coupée'));
  await press(page, 'KeyE');
  check('et encore : inventaire', await at(page) === 'bag' && (await page.locator('[data-screen=bag] .page').innerText()).includes('Éclat du Gardien'));
  check('les cases vides le restent', await page.locator('[data-screen=bag] .slots button:disabled').count() >= 3);
  const under = await page.evaluate(() => { const r = document.querySelector('[data-screen=bag] .shelf').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 170]; });
  await page.mouse.move(...under); await page.locator('[data-screen=bag] .slots button').first().focus();
  await press(page, 'KeyE');
  check('une souris immobile ne choisit pas à ta place', (await page.evaluate(() => document.activeElement.dataset.weapon)) === 'epee');
  const rack = await page.evaluate(() => [...document.querySelectorAll('[data-screen=arms] [data-weapon]')].map((b) => b.dataset.weapon));
  check('armes : tes trois armes sont là', await at(page) === 'arms' && ['epee', 'spectrale', 'lance'].every((id) => rack.includes(id)), rack.join(' '));
  await press(page, 'ArrowDown', 'ArrowDown', 'Enter');
  await page.waitForTimeout(500);
  const shown = await page.evaluate(() => { const c = document.querySelector('[data-screen=arms] .showcase'); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.filter((v, i) => i % 4 === 3 && v).length; });
  check('la démonstration est dessinée', shown > 600, String(shown));
  check('choisir une arme la met en main', await scene(page, (s) => s.player.arsenal.id) === 'lance');
  await shot(page, '24-armes');
  await press(page, 'KeyE');
  check('pouvoirs : tous là, avec le recueillement', await at(page) === 'powers' && await page.locator('[data-screen=powers] .rack button:not(:disabled)').count() === 6);
  await press(page, 'KeyE');
  check('talismans', await at(page) === 'charms');
  await press(page, 'KeyE');
  check('garde-robe', await at(page) === 'wardrobe');
  await press(page, 'KeyE', 'KeyE', 'KeyE', 'KeyE');
  check('le carnet fait le tour', await at(page) === 'map');
  await press(page, 'KeyQ');
  check('A revient en arrière', await at(page) === 'feats');
  await press(page, 'KeyI');
  check('I le referme', await at(page) === null && await page.evaluate(() => netherion.flow.state === 'playing'));

  // L'histoire s'annonce d'abord ; une quête d'à-côté, tout bas, et seulement quand elle commence ou finit.
  await page.waitForFunction(() => !document.querySelector('.news.show'), null, { timeout: 40000 });
  await page.waitForTimeout(6000);
  await page.evaluate(() => { globalThis.news = []; const line = document.querySelector('.news'); new MutationObserver(() => { const t = line.innerText.replace(/\s+/g, ' '); if (news.at(-1)?.[0] !== t) news.push([t, line.classList.contains('minor')]); }).observe(line, { childList: true, subtree: true, attributes: true }); const { data } = netherion.save; data.bosses.push('reine'); data.talks.push('scribe-1', 'lu-masque', 'enfant-1'); });
  await page.waitForFunction(() => news.some(([t]) => t.includes('sans prénom')), null, { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(3500);
  const told = await page.evaluate(() => news), at2 = (w) => told.findIndex(([t]) => t.includes(w));
  check('l’histoire s’annonce, puis l’à-côté', at2('La place vide') >= 0 && at2('sans prénom') > at2('La place vide') && told[at2('sans prénom')][1], JSON.stringify(told));
  check('une étape d’à-côté ne dérange personne', at2('Six objets') < 0, JSON.stringify(told));
},

// Réglages : chacun change vraiment quelque chose.
async reglages() {
  const page = await resume(game('reliquaire', 30, 40, ALL));
  await press(page, 'Escape');
  await page.locator('[data-screen=pause] [data-open=options]').click();
  await page.waitForTimeout(200);
  await press(page, 'ArrowRight');
  check('la flèche change la difficulté', ['balade', 'abime'].includes((await settings(page)).difficulty));
  await press(page, 'ArrowLeft');
  check('et l’autre flèche la remet', (await settings(page)).difficulty === 'aventure');
  await page.locator('[data-row=text]').click();
  check('le texte grandit', await page.evaluate(() => document.documentElement.dataset.text === 'grand' && parseFloat(getComputedStyle(document.body).fontSize) > 20));
  await press(page, 'KeyE');
  await page.locator('[data-row=volume]').fill('40');
  check('le volume général se retient', (await settings(page)).volume === 40);
  await press(page, 'KeyE');
  for (const row of ['effects', 'shake', 'fps']) await page.locator(`[data-row=${row}]`).click();
  for (let i = 0; i < 2; i++) { await page.locator('[data-row=particles]').click(); }
  await page.locator('[data-row=bright]').fill('130');
  await page.waitForTimeout(700);
  await shot(page, '25-options-image');
  const now = await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); return { dark: s.lighting.enabled, dust: s.weather.shown, bright: getComputedStyle(document.querySelector('#game')).filter, fps: document.querySelector('.fps').innerText }; });
  check('lumières, particules, luminosité et compteur obéissent', !now.dust && now.bright === 'brightness(1.3)' && /\d+ i\/s/.test(now.fps), JSON.stringify(now));
  await page.locator('[data-screen=options] [data-back]').click();
  await press(page, 'Escape');
  await waitState(page, 'playing');
  const shaken = await scene(page, (s) => { s.effects.shake(10, 0.5); const soft = s.rig.shakeForce; s.effects.sparks.emitParticleAt(s.player.x, s.player.y, 20); return { soft, sparks: s.effects.sparks.getAliveParticleCount() }; });
  check('secousses adoucies, étincelles coupées', shaken.soft === 4 && shaken.sparks === 0, JSON.stringify(shaken));
},

// Changer une touche, la voir échangée, puis tout rétablir.
async touches() {
  const page = await resume(game('reliquaire', 30, 40, ALL));
  await page.waitForTimeout(500);
  const open = async () => { await press(page, 'Escape'); await page.locator('[data-screen=pause] [data-open=options]').click(); await page.locator('[data-category=commandes]').click(); await page.waitForTimeout(150); };
  const about = () => page.locator('[data-screen=options] .about').innerText();
  await open();
  await page.locator('[data-bind="keys:jump:0"]').click();
  await press(page, 'KeyG');
  await page.waitForTimeout(300);
  check('la case prend la touche choisie', (await page.locator('[data-bind="keys:jump:0"]').innerText()).trim() === 'G', await about());
  await page.locator('[data-bind="keys:griffe:0"]').click(); await press(page, 'KeyQ'); await page.waitForTimeout(300);
  check('une touche déjà prise s’échange', (await page.locator('[data-bind="keys:vision:0"]').innerText()).trim() === 'C' && /Vision/.test(await about()), await about());
  await page.locator('[data-bind="keys:map:1"]').click(); await press(page, 'Escape'); await page.waitForTimeout(300);
  check('Échap annule sans quitter les options', await at(page) === 'options' && /Rien n’a changé/.test(await about()));
  await page.locator('[data-bind="keys:swap:0"]').click(); await page.mouse.click(400, 300, { button: 'right' }); await page.waitForTimeout(400);
  check('la souris aussi peut servir', await page.locator('[data-bind="keys:swap:0"] .mouse').count() === 1 && await at(page) === 'options');
  await shot(page, '26-touches');
  await press(page, 'Escape', 'Escape');
  await waitState(page, 'playing');
  const jumped = async (code) => { await scene(page, (s) => { s.hops = 0; s.player.once('jumped', () => { s.hops = 1; }); }); await press(page, code); await page.waitForTimeout(900); return scene(page, (s) => s.hops); };
  check('G saute, Espace ne saute plus', await jumped('KeyG') === 1 && await jumped('Space') === 0);
  await boot(page, true);
  await page.keyboard.press('Enter'); await page.locator('[data-continue]').click(); await waitState(page, 'playing'); await calm(page);
  check('les touches survivent au rechargement', await jumped('KeyG') === 1);
  await open();
  await page.locator('[data-screen=options] .plain').click(); await page.waitForTimeout(200);
  check('tout se rétablit d’un bouton', (await page.locator('[data-bind="keys:jump:0"]').innerText()).trim() === 'Espace' && await page.locator('[data-screen=options] .plain').isDisabled());
},

// Une manette branchée : elle joue, elle navigue, et l'écran montre ses boutons.
async manette() {
  const page = await openGame({}, game('reliquaire', 30, 40, ALL));
  await page.evaluate(plug);
  const hit = (n, ms) => page.evaluate(([n, ms]) => hit(n, ms), [n, ms]);
  await hit(0); await page.waitForTimeout(400);
  check('A passe le titre', await at(page) === 'menu');
  await hit(0);
  await waitState(page, 'playing'); await page.evaluate(() => { bot.skip = true; }); await calm(page);
  const x0 = (await info(page)).x;
  await page.evaluate(() => lean(0, 0.9, 500));
  check('le stick fait marcher', (await info(page)).x > x0 + 1.5);
  await scene(page, (s) => { s.log = []; for (const e of ['jumped', 'strike']) s.player.on(e, () => s.log.push(e)); });
  await hit(0, 200); await page.waitForTimeout(700); await hit(2); await page.waitForTimeout(300);
  check('A saute, X frappe', (await scene(page, (s) => [...new Set(s.log)])).join() === 'jumped,strike', JSON.stringify(await scene(page, (s) => s.log)));
  check('l’interface montre les boutons de la manette', await page.locator('.casts kbd.button').count() >= 2);
  await hit(8); await page.waitForTimeout(200);
  check('Vue ouvre la carte', await at(page) === 'map');
  await hit(5); await page.waitForTimeout(150);
  check('RB tourne la page', await at(page) === 'quests');
  await hit(1); await page.waitForTimeout(200);
  check('B referme', await at(page) === null);
  await hit(9); await page.waitForTimeout(200); await hit(13); await hit(13); await hit(13); await hit(0); await page.waitForTimeout(200);
  check('Menu, puis les options à la croix', await at(page) === 'options');
  await hit(4); await page.waitForTimeout(150);
  check('une colonne « Manette » apparaît', await page.locator('.with-pad').count() === 1);
  await page.locator('[data-bind="pad:griffe:0"]').click(); await page.waitForTimeout(120); await hit(7); await page.waitForTimeout(400);
  check('un bouton de manette se change aussi', (await page.locator('[data-bind="pad:griffe:0"]').innerText()).trim() === 'RT' && (await page.locator('[data-bind="pad:vision:0"]').innerText()).trim() === 'LT');
  await shot(page, '27-manette');
},

// Sans jamais toucher le clavier ni la souris : parler, acheter, s'habiller, coudre, voyager, effacer.
async toutmanette() {
  const page = await openGame({}, game('reliquaire', 31.6, 40, { ...ALL, lanterns: ['vestibule', 'nef'], grelots: 3000, bosses: ['gardien', 'reine'], charms: ['enclume'] }));
  await page.evaluate(plug);
  const hit = (n, ms) => page.evaluate(([n, ms]) => hit(n, ms), [n, ms]);
  const focus = () => page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120));
  /** Marche à la croix jusqu'à ce que le choix soit sur `goal`, comme on le ferait en regardant l'écran. */
  const reach = async (goal) => {
    for (let i = 0; i < 40; i++) {
      const way = await page.evaluate((goal) => {
        const el = [...document.querySelectorAll(goal)].find((e) => e.offsetParent), on = document.activeElement;
        if (!el || el === on) return el ? 'ici' : null;
        const a = el.getBoundingClientRect(), b = on.getBoundingClientRect(), dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
        const aside = a.left >= b.right - 6 || a.right <= b.left + 6;
        return aside && (Math.abs(dx) > Math.abs(dy) || (a.top < b.bottom && a.bottom > b.top)) ? (dx > 0 ? 15 : 14) : dy > 0 ? 13 : 12;
      }, goal);
      if (way === 'ici') return true;
      if (way === null) return false;
      await hit(way, 60);
    }
    return false;
  };
  await hit(0); await page.waitForTimeout(400); await hit(0);
  await waitState(page, 'playing'); await calm(page); await page.waitForTimeout(600);
  await hit(3); await page.waitForTimeout(500);
  for (let i = 0; i < 60 && await at(page) !== 'shop'; i++) { await hit(0); await page.waitForTimeout(120); }
  check('on parle à Dame Mitaine et son étal s’ouvre', await at(page) === 'shop');
  const { purse } = await page.evaluate(async () => ({ purse: netherion.save.data.grelots }));
  await page.evaluate(() => netherion.ui.shop.visit('coiffe'));
  const bought = await reach('[data-good="chat"]'); await hit(0); await page.waitForTimeout(200);
  const after = await page.evaluate(async () => { const { data } = netherion.save; return { grelots: data.grelots, hat: data.worn.coiffe }; });
  check('on achète un chapeau', bought && after.grelots < purse && after.hat === 'chat', `${JSON.stringify([bought, after])} ${await focus()}`);
  await hit(5); await page.waitForTimeout(150);
  check('les gâchettes hautes tournent les étals', (await page.evaluate(() => netherion.ui.shop.name ?? netherion.ui.shop.stall)) !== 'coiffe');
  await hit(1); await waitState(page, 'playing');

  // Le carnet : la garde-robe et la couture.
  await hit(8); await page.waitForTimeout(300);
  for (let i = 0; i < 8 && await at(page) !== 'charms'; i++) { await hit(5); await page.waitForTimeout(120); }
  const found = await reach('[data-charm=enclume]'); await hit(0); await page.waitForTimeout(150);
  check('un talisman se coud', found && (await page.evaluate(async () => netherion.save.data.sewn)).includes('enclume'), await focus());
  await hit(1); await waitState(page, 'playing');

  // La pause, les parties, l'effacement.
  await hit(9); await page.waitForTimeout(250);
  check('on revient au menu', await reach('[data-action=quit]')); await hit(0); await waitState(page, 'menu');
  check('on ouvre ses parties', await reach('[data-load]')); await hit(0); await page.waitForTimeout(250);
  check('on trouve « Effacer »', await at(page) === 'slots' && await reach('.parties article:first-child > div button:nth-child(2)'), await focus()); await hit(0); await page.waitForTimeout(250);
  check('la question se pose', await at(page) === 'confirm' && await reach('[data-yes]')); await hit(0); await page.waitForTimeout(250);
  check('la partie est effacée', await page.evaluate(() => !localStorage.getItem('netherion:save')));
  await hit(1); await page.waitForTimeout(200);
  check('la page de la version PC s’ouvre aussi', await reach('[data-web]')); await hit(0); await page.waitForTimeout(250);
  check('et ses liens se choisissent', await at(page) === 'download' && await reach('[data-get=windows]'), await focus());
  await shot(page, '28-toutmanette');
},

// Trois parties, l'exacte reprise, la copie d'une partie et l'effacement.
async parties() {
  const page = await resume(game('reliquaire', 30, 40, ALL));
  await page.waitForTimeout(600);
  await scene(page, (s) => { s.player.vitals.hp = 47; s.player.vitals.echo = 21; });
  check('marche jusqu’à un endroit quelconque', await route(page, [['go', 41.5]]));
  await page.waitForTimeout(900);
  const left = await info(page);
  await press(page, 'Escape');
  check('la pause promet de reprendre ici', (await page.locator('.standing').innerText()).includes('exactement ici'), await page.locator('.standing').innerText());
  await boot(page, true);                                   // onglet rechargé sans passer par le menu
  await page.keyboard.press('Enter'); await page.locator('[data-continue]').click(); await waitState(page, 'playing');
  const back = await info(page), v = await scene(page, (s) => ({ hp: s.player.vitals.hp, echo: s.player.vitals.echo }));
  check('« Continuer » reprend au même endroit, avec la même vie', Math.abs(back.x - left.x) < 0.2 && Math.abs(back.y - left.y) < 0.1 && v.hp === 47 && v.echo >= 21, JSON.stringify([left, back, v]));

  // En l'air au moment de quitter : on reprend au dernier sol ferme, pas dans le vide.
  await page.waitForTimeout(700);
  await page.keyboard.down('Space'); await page.waitForTimeout(150); await page.keyboard.up('Space');
  await press(page, 'Escape');
  const spot = (await saved(page)).spot;
  check('un saut n’est jamais sauvegardé en plein vol', Math.abs(spot.y / 16 - Math.round(spot.y / 16)) < 0.05, JSON.stringify(spot));

  // Rentrer à la lanterne : la sortie de secours.
  await page.locator('[data-action=lantern]').click(); await page.locator('[data-yes]').click();
  await page.waitForTimeout(700); await waitState(page, 'playing'); await calm(page);
  check('« Rentrer à la lanterne » ramène au point sûr', Math.abs((await info(page)).x - 30) < 0.6, JSON.stringify(await info(page)));

  await page.waitForTimeout(600);
  await press(page, 'Escape'); await page.locator('[data-screen=pause] [data-action=quit]').click(); await waitState(page, 'menu');
  await page.locator('[data-load]').click(); await page.waitForTimeout(200);
  check('trois emplacements, un occupé', await page.locator('[data-screen=slots] .party').count() === 3 && await page.locator('.empty').count() === 2);
  await shot(page, '28-parties');
  await page.getByText('Emporter', { exact: true }).click(); await page.waitForTimeout(300);
  const code = await page.locator('textarea').inputValue();
  check('la partie devient un texte', /^NETH[23]\./.test(code) && code.length < 4000, code.slice(0, 40));
  await press(page, 'Escape');
  await page.locator('.empty').nth(1).getByText('Coller une partie').click(); await page.waitForTimeout(200);
  await page.locator('textarea').fill('NETH1.nimportequoi'); await page.locator('[data-go]').click(); await page.waitForTimeout(200);
  check('un texte abîmé est refusé poliment', await at(page) === 'transfer' && /n’est pas une partie/.test(await page.locator('[data-screen=transfer] .note').innerText()));
  await page.locator('textarea').fill(code); await page.locator('[data-go]').click(); await page.waitForTimeout(300);
  check('la partie collée arrive dans le troisième emplacement', await at(page) === 'slots' && await page.locator('.empty').count() === 1);
  await page.locator('[data-slot="3"]').click(); await waitState(page, 'playing');
  check('et elle se joue', await page.evaluate(() => netherion.game.scene.getScene('Game').room.id === 'reliquaire' && JSON.parse(localStorage.getItem('netherion:last')) === 3));
  await page.waitForTimeout(500);
  await press(page, 'Escape'); await page.locator('[data-screen=pause] [data-action=quit]').click(); await waitState(page, 'menu');
  await page.locator('[data-load]').click(); await page.waitForTimeout(200);
  await page.getByText('Effacer', { exact: true }).nth(1).click(); await page.locator('[data-yes]').click(); await page.waitForTimeout(250);
  check('effacer libère l’emplacement, et lui seul', await page.locator('.empty').count() === 2 && !!(await saved(page)));
},
};
