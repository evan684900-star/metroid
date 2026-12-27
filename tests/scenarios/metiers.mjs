// Les armes et les gestes de la 4.8 : ce que chaque arme a de particulier, le Treizième Coup, la Relève, l'Envolée,
// et les quatre pouvoirs qui tiennent dans les touches des autres. L'horloge avance à la main : rien ne dépend de la machine.
import { calm, check, game, handClock, resume, saved, scene, shot } from '../robot.mjs';

const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision', 'gerbe', 'glas', 'faille', 'ricochet'];
const FIVE = ['arc', 'rivelaine', 'encensoir', 'cadran', 'archet'];
const KNOWN = { tutored: true, paume: true, lecon: true, 'truc-envolee': true, 'truc-releve': true, 'truc-varier': true };
const J = 'KeyJ', UP = 'ArrowUp', DOWN = 'ArrowDown', HOP = 'Space';

/** Une partie au Seuil, sur du plat, et de quoi poser un mannequin. */
async function yard(more = {}, at = ['seuil', 24, 34]) {
  const page = await resume(game(...at, { abilities: POWERS, vessels: { vie: 5, echo: 5 }, ...more, flags: { 'ronces-seuil': true, greatDoorOpen: true, prologueDone: true, ...KNOWN, ...more.flags } }), { clock: true });
  await calm(page);
  await page.evaluate(async () => {
    const { spawnFoe } = await import('/src/entities/foes/index.js'), s = netherion.game.scene.getScene('Game'), { player } = s;
    globalThis.dummy = (dx = 1.6, kind = 'rampant') => {
      for (const f of s.combat.foes) f.destroy();
      const f = spawnFoe(s, [kind, player.x / 16 + dx, player.y / 16]);
      f.hp = f.maxHp = 5000; f.think = (dt) => { f.reeling?.(dt); }; s.terrain.collideWith(f); s.combat.foes = [f];
      player.face(Math.sign(dx)); player.vitals.fill(); s.combat.thirteenth.hour = 0; s.combat.thirteenth.recent = [];
      return f;
    };
    globalThis.back = (x, y) => { player.placeAt(x * 16, y * 16); player.vitals.fill(); };
    const { audio } = await import('/src/core/audio.js'), play = audio.play.bind(audio);
    globalThis.heard = []; audio.play = (n, o) => { heard.push(n); return play(n, o); };
  });
  return { page, play: await handClock(page) };
}
const foe = (s) => { const f = s.combat.foes[0]; return { lost: Math.round(5000 - f.hp), up: Math.round(s.player.floorY ? 0 : f.y), y: Math.round(s.player.y), x: Math.round(s.player.x), state: s.player.movement.state, hour: s.combat.thirteenth.hour }; };
const heard = (page) => page.evaluate(() => heard.splice(0).join(' '));

export default {
// Ce que chacune des cinq armes a de particulier.
async metiers() {
  const { page, play } = await yard({ weapons: ['epee', ...FIVE], weapon: 'arc', belt: ['arc', 'rivelaine', 'encensoir', 'cadran'] });
  const arm = (id, dx, kind) => page.evaluate(([w, d, k]) => { back(24, 34); netherion.game.scene.getScene('Game').player.arsenal.equip(w); dummy(d, k); }, [id, dx, kind]);
  await play([], 0.3); await heard(page);

  await arm('arc', 9);
  let [a] = await play([[0.05, J], [0.45, J], [0.85, J]], 1.7, [1.6], foe);
  let notes = await heard(page);
  check('l’Arc touche à neuf cases, même une bête au ras du sol', a.lost > 15, JSON.stringify(a));
  check('chaque flèche est une note', /harpe/.test(notes), notes);

  await arm('rivelaine');
  [a] = await play([[0.05, J], [0.5, J], [0.95, J]], 1.6, [1.55], (s) => ({ lost: 5000 - s.combat.foes[0].hp }));
  notes = await heard(page);
  check('la Rivelaine laisse des fêlures', /fele/.test(notes), notes);
  const cracked = a.lost;
  await play([[0.05, J, 1.2]], 2);
  a = await scene(page, (s) => 5000 - s.combat.foes[0].hp);
  notes = await heard(page);
  check('et son coup chargé les fait toutes éclater', /brise|eclat|fracas|casse/.test(notes) && a - cracked > 30, `${a - cracked} ${notes}`);

  await arm('rivelaine'); await heard(page);
  await play([[0.05, J], [0.45, J], [0.85, J, 1.5]], 2.8);          // d'une traite, sans courir après lui
  notes = await heard(page);
  check('d’une traite, le coup chargé rattrape l’ennemi qu’on vient de repousser', /brise/.test(notes), notes);

  await arm('encensoir');
  const burn = await play([[0.05, J]], 2.4, [0.5, 2.3], (s) => 5000 - s.combat.foes[0].hp);
  check('l’Encensoir met le feu, et le feu continue tout seul', burn[1] > burn[0] + 3, burn.join(' '));
  await page.evaluate(() => dummy(1.6));
  const whirl = await play([[0.05, J, 1.6]], 1.8, [0.5, 1.5], (s) => 5000 - s.combat.foes[0].hp);
  check('et il tourne pendant qu’on charge', whirl[1] > whirl[0] + 8, whirl.join(' '));

  await arm('cadran', 5);
  const away = await play([[0.05, J, 0.9]], 2.6, [0.8, 1.2, 1.35, 2.5], (s) => ({ away: !!s.player.arsenal.away, lost: 5000 - s.combat.foes[0].hp }));
  check('le Cadran s’envole, blesse au loin, et revient dans la main', away.some((m) => m.away) && !away[3].away && away[3].lost > 10, JSON.stringify(away));
  await shot(page, '80-metiers');

  await arm('archet');
  const tempo = await play([[0.05, J], [0.41, J], [0.77, J], [1.13, J]], 1.5, [1.3], (s) => s.player.arsenal.tempo);
  await page.evaluate(() => { netherion.game.scene.getScene('Game').player.arsenal.tempo = 0; });
  const rushed = await play([[0.5, J], [0.68, J], [0.86, J]], 1.4, [1.3], (s) => s.player.arsenal.tempo);
  check('l’Archet récompense la mesure', tempo[0] >= 2 && rushed[0] < tempo[0], `${tempo} contre ${rushed}`);
},

// Ce que toutes les armes savent faire.
async savoirfaire() {
  const { page, play } = await yard({ weapons: ['epee', 'spectrale'], weapon: 'epee', belt: ['epee', 'spectrale'] });
  await play([], 0.3);
  // L'Envolée : charge vers le haut, saut, et on continue là-haut.
  await page.evaluate(() => { globalThis.f = dummy(1.6); });
  const sky = await play([[0.02, UP, 1.3], [0.05, J, 1.2], [1.34, HOP, 0.25], [1.48, J], [1.76, J], [2.04, J]], 2.3, [1.2, 1.4, 1.75, 2.2], (s) => ({ y: Math.round(f.y), lost: 5000 - f.hp, hp: s.player.vitals.hp }));
  check('l’Envolée soulève un ennemi léger', sky[2].y < sky[0].y - 50, JSON.stringify(sky));
  check('et les coups le gardent en l’air', sky[3].y < sky[0].y - 30 && sky[3].lost > sky[1].lost + 10 && sky[3].hp === sky[0].hp, JSON.stringify(sky));
  await play([], 1);
  const heavy = await page.evaluate(() => { back(24, 34); globalThis.f = dummy(1.6, 'chevalier'); return f.liftable; });
  const [low] = await play([[0.02, UP, 1.3], [0.05, J, 1.2]], 1.6, [1.5], () => ({ lost: 5000 - f.hp, aloft: !!f.aloft }));
  check('un chevalier en armure ne quitte pas le sol', !heavy && !low.aloft, JSON.stringify(low));

  // Chaque ennemi du royaume, léger ou lourd, supporte d'être brûlé, fêlé, lancé et bousculé.
  const kinds = await page.evaluate(async () => { const { KINDS } = await import('/src/entities/foes/index.js'); return Object.keys(KINDS); });
  await page.evaluate(() => { back(24, 34); });
  const wrecks = [];
  for (const kind of kinds) {
    const why = await page.evaluate((k) => { try { const s = netherion.game.scene.getScene('Game'), f = dummy(2.5, k); s.combat.ailments.burn(f, 6); s.combat.ailments.crack(f); f.launch(1); f.juggle(1); f.shove(0, 1); return ''; } catch (e) { return `${k} : ${e.message}`; } }, kind);
    await play([], 0.1);
    if (why) wrecks.push(why);
  }
  check(`${kinds.length} ennemis brûlés, fêlés et lancés sans un accroc`, kinds.length > 30 && !wrecks.length, wrecks.join(' | '));

  // La Relève : changer d'arme en plein enchaînement.
  await page.evaluate(() => { back(24, 34); dummy(1.6); netherion.game.scene.getScene('Game').player.arsenal.equip('epee'); globalThis.relays = 0; netherion.game.scene.getScene('Game').player.on('relay', () => { relays++; }); });
  await play([], 0.6);
  const relay = await play([[0.05, J], [0.32, 'KeyG']], 0.9, [0.45, 0.85], (s) => ({ id: s.player.arsenal.id, active: !!s.player.arsenal.active, lost: 5000 - s.combat.foes[0].hp, relays }));
  check('la Relève : la nouvelle arme arrive déjà lancée', relay[0].id === 'spectrale' && relay[0].active && relay[1].relays === 1, JSON.stringify(relay));

  // Le Treizième Coup : l'aiguille avance, se perd, et sonne.
  await play([], 0.6);
  await page.evaluate(() => { back(24, 34); globalThis.f = dummy(1.6); });
  const one = await play([[0.05, J], [0.6, J]], 1, [0.4, 0.95], (s) => s.combat.thirteenth.hour);
  check('chaque coup fait avancer l’aiguille', one[0] >= 1 && one[1] > one[0], one.join(' '));
  const noon = await page.evaluate(() => { const t = netherion.game.scene.getScene('Game').combat.thirteenth; t.add(12); return { full: t.full, shown: document.querySelector('.dial').classList.contains('noon'), notches: getComputedStyle(document.querySelector('.hours')).getPropertyValue('--hour') }; });
  check('à midi, le cadran s’allume autour de l’arme', noon.full && noon.shown && noon.notches.trim() === '12', JSON.stringify(noon));
  await page.evaluate(() => { back(24, 34); f = dummy(1.6); netherion.game.scene.getScene('Game').combat.thirteenth.add(12); });
  await play([[0.05, J, 1.2]], 1.36); await shot(page, '81-treizieme');
  const [struck] = await play([], 0.8, [0.7], (s) => ({ lost: Math.round(5000 - f.hp), hour: s.combat.thirteenth.hour }));
  check('le treizième coup vaut une tempête, et l’aiguille repart de zéro', struck.lost > 100 && struck.hour < 2, JSON.stringify(struck));
  const hurt = await scene(page, (s) => { const t = s.combat.thirteenth; t.hour = 6; s.player.safe = 0; s.player.shield(0); s.player.safe = 0; s.combat.harm(5, s.player.x + 10); return t.hour; });
  check('être touché fait reculer l’aiguille', hurt === 3, String(hurt));
},

// Gerbe, Glas, Faille et Ricochet : quatre pouvoirs, aucune touche de plus.
async arts() {
  const { page, play } = await yard();
  await play([], 0.3); await heard(page);
  await page.evaluate(() => { globalThis.f = dummy(1.7); });
  const spout = await play([[0.02, UP, 0.4], [0.1, 'KeyR']], 1.2, [0.05, 0.5], () => ({ y: Math.round(f.y), lost: 5000 - f.hp }));
  check('la Gerbe blesse et emporte vers le haut', spout[1].y < spout[0].y - 50 && spout[1].lost > 10, JSON.stringify(spout));

  await page.evaluate(() => { back(24, 34); f = dummy(2.4); });
  const toll = await play([[0.02, HOP, 0.35], [0.4, DOWN, 0.3], [0.45, 'KeyR']], 1.4, [0.52, 1.2], foe);
  check('le Glas tombe tout droit et sonne en bas', toll[0].state === 'slam' && toll[1].state === 'free' && toll[1].lost > 20, JSON.stringify(toll));

  await page.evaluate(() => { back(24, 34); f = dummy(-3); netherion.game.scene.getScene('Game').player.face(1); });
  const rift = await play([[0.02, DOWN, 0.2], [0.06, 'KeyC'], [0.4, 'KeyD', 0.6], [1.2, DOWN, 0.2], [1.24, 'KeyC']], 1.8, [0.05, 1.1, 1.7], foe);
  check('la Faille ramène là où on l’a laissée', rift[1].x > rift[0].x + 40 && Math.abs(rift[2].x - rift[0].x) < 4, JSON.stringify(rift));
  await page.evaluate(() => { back(24, 34); f = dummy(4); });
  const cut = await play([[0.02, DOWN, 0.2], [0.06, 'KeyC']], 0.5, [0.4], foe);
  await page.evaluate(() => { back(33, 34); });
  const [through] = await play([[0.1, DOWN, 0.2], [0.14, 'KeyC']], 0.6, [0.5], foe);
  check('et coupe tout ce qui se trouve entre les deux', through.lost > cut[0].lost + 20, JSON.stringify([cut, through]));

  // Le Ricochet : sur une luciole, sur un tir, sur un ennemi.
  await page.evaluate(async () => { const { Fireflies } = await import('/src/world/Fireflies.js'), s = netherion.game.scene.getScene('Game'); back(24, 34); f = dummy(20); s.fireflies = new Fireflies(s, [[25, 29]]); });
  const leap = await play([[0.02, HOP, 0.4], [0.42, 'KeyE', 0.35], [0.5, UP, 0.35]], 1.4, [0.55, 0.78, 1.0], foe);
  check('le Ricochet retient le temps près d’une luciole, puis relance vers le haut', leap[0].state === 'aim' && leap[1].state === 'free' && leap[2].y < leap[0].y - 50, JSON.stringify(leap));
  await shot(page, '82-ricochet');
  await play([], 1);
  await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'); s.fireflies.list.length = 0; back(24, 34); f = dummy(9); s.player.vitals.fill(); });
  await play([[0.02, HOP, 0.3]], 0.3);
  await scene(page, (s) => { s.combat.shoot(s.player.x + 50, s.player.y - 18, -60, 0, 10); });
  const sent = await play([[0.1, 'KeyE', 0.3], [0.15, 'KeyA', 0.3]], 0.8, [0.3, 0.7], (s) => ({ state: s.player.movement.state, n: s.combat.shots.length, mine: s.combat.shots.filter((q) => q.owner === 'eon').length, x: s.player.x }));
  check('sur un tir, il part d’un côté et le tir de l’autre', sent[0].state === 'aim' && sent[1].x < sent[0].x - 30 && sent[1].mine === 1, JSON.stringify(sent));
},

// Les trouver : la dalle, le coffre dessous, un autel, et ce que le carnet en dit.
async trouvailles() {
  const { page, play } = await yard({ weapons: ['epee'], weapon: 'epee', belt: ['epee'], bosses: ['gardien'], flags: { treize: true } }, ['mines', 42.5, 43.8]);
  await play([], 0.4);
  const slab = await play([[0.1, HOP, 0.35], [0.5, DOWN, 0.3], [0.55, 'KeyR']], 2.2, [0.05, 2.1], (s) => ({ y: s.player.y / 16, open: s.barriers.list.find((b) => b.id === 'dalle-mines')?.opened }));
  check('le Glas ouvre la dalle fendue, et Eon passe au travers', !slab[0].open && slab[1].open && slab[1].y > slab[0].y + 3, JSON.stringify(slab));
  await page.clock.resume();
  await page.evaluate(async () => { bot.skip = true; back(46, 52); await bot.until(500); await bot.tap('KeyE'); await bot.until(700); });
  await page.waitForFunction(() => netherion.save.data.weapons.includes('rivelaine'), null, { timeout: 20000 });
  await calm(page);
  check('dessous, la Rivelaine', (await saved(page)).weapons.includes('rivelaine'));
  // Le carnet montre tout, sans rien casser.
  await page.evaluate(() => { const { data } = netherion.save; data.weapons = ['epee', 'arc', 'rivelaine', 'encensoir', 'cadran', 'archet']; data.belt = ['epee', 'arc']; });
  await page.keyboard.press('KeyI'); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('[data-tab=arms]').click());
  for (const id of ['arc', 'cadran', 'archet']) { await page.locator(`[data-screen=arms] [data-weapon="${id}"]`).first().click(); await page.waitForTimeout(900); }
  for (const id of ['parade', 'envolee', 'releve', 'treizieme']) { await page.locator(`[data-screen=arms] [data-craft="${id}"]`).click(); await page.waitForTimeout(500); const title = await page.locator('[data-screen=arms] strong').first().textContent(); check(`le carnet explique : ${title}`, title.length > 4); }
  await shot(page, '83-carnet-armes');
  await page.evaluate(() => document.querySelector('[data-tab=powers]').click());
  for (const id of ['gerbe', 'glas', 'faille', 'ricochet']) { await page.locator(`[data-screen=powers] [data-power="${id}"]`).click(); await page.waitForTimeout(700); check(`le carnet montre ${id}`, (await page.locator('[data-screen=powers] dl').first().textContent()).length > 6); }
  await shot(page, '84-carnet-pouvoirs');
},
};
