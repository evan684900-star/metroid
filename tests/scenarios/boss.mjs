// Les cinq gardiens du cadran : réveil, trois phases, chute, récompense ; et les deux fins.
import { calm, check, game, resume, route, saved, scene, shot } from '../robot.mjs';

const ARENAS = {
  gardien: { at: ['mines', 118, 72], music: 'boss', gift: 'griffe' },
  reine: { at: ['foret', 146, 42], music: 'boss-reine', gift: 'saut' },
  silence: { at: ['cathedrale', 126, 20], music: 'boss-lame', gift: 'vision' },
  devoreur: { at: ['lac', 134, 80], music: 'boss-devoreur', gift: 'derniere-note' },
  coeur: { at: ['coeur', 72, 72], music: 'boss-coeur' },
};
const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision'];
const start = (id, more = {}) => resume(game(...ARENAS[id].at, { abilities: POWERS.filter((p) => p !== ARENAS[id].gift), vessels: { vie: 2, echo: 2 }, flags: { prologueDone: true, greatDoorOpen: true, [`met-${id}`]: true }, ...more }), { peace: false });
/** Attend un état de l'arène, en passant les cinématiques. */
export const arena = (page, state, timeout = 15000) => page.evaluate(([state, timeout]) => new Promise((done) => {
  const begin = performance.now(), id = setInterval(() => {
    const s = netherion.game.scene.getScene('Game'), ok = s.arena?.state === state && (state !== 'over' || !s.busy);
    if (!ok && netherion.ui.cinema && !document.querySelector('.talk nav button')) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
    if (ok || performance.now() - begin > timeout) { clearInterval(id); done(ok); }
  }, 260);
}), [state, timeout]);

/** Un combat entier : à chaque phase il doit attaquer ; ensuite il tombe et laisse son éclat. */
export const duel = (id, { gift, at } = ARENAS[id], open = () => start(id), prize = `cadran-${id}`, then = null, fall = (page) => arena(page, 'over', 20000)) => async () => {
  const page = await open();
  check(`${id} se réveille et ferme l’arène`, await arena(page, 'fight') && await scene(page, (s) => s.arena.gates.every((g) => g.body?.enable !== false)));
  check('sa barre apparaît', await page.locator('.boss.show').count() === 1);
  const phases = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { boss } = s.arena, out = []; let hits = 0;
    s.combat.harm = () => { hits++; return false; };
    for (let phase = 1; phase <= 3; phase++) {
      const done = new Set(), begin = performance.now(); let near = 0;
      while (performance.now() - begin < 7000 && done.size < 2) {
        await new Promise(requestAnimationFrame);
        if (boss.state === 'strike' || boss.state === 'wind') done.add(boss.last);
        near = Math.max(near, Math.abs(boss.x - s.cameras.main.midPoint.x) - s.cameras.main.displayWidth / 2);
      }
      out.push({ phase: boss.phase, attacks: [...done], offscreen: Math.round(near) });
      if (phase < 3) { const goal = boss.maxHp * (phase === 1 ? 0.55 : 0.25); for (let n = 0; n < 30 && boss.hp > goal; n++) { boss.sacred = false; boss.wound(boss.hp - goal, { dir: 1, push: 0, stagger: 0, kind: 'coeur' }); } await bot.until(1500); }
    }
    return { out, hits, hp: boss.hp / boss.maxHp };
  });
  check(`${id} a trois phases, et attaque dans chacune`, phases.out.every((p, i) => p.phase === i + 1 && p.attacks.length > 0) && phases.hp < 0.3 && phases.hp > 0, JSON.stringify(phases));
  check('il reste dans l’image', phases.out.every((p) => p.offscreen < 30), JSON.stringify(phases.out.map((p) => p.offscreen)));
  await shot(page, `30-${id}`);
  await scene(page, (s) => { const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
  if (id === 'coeur') return;
  check(`${id} tombe`, await fall(page) !== false);
  await page.locator('.boss.show').waitFor({ state: 'detached', timeout: 5000 });
  let data = await saved(page);
  check(prize ? 'son éclat du cadran est gagné' : 'sa défaite est notée', data.bosses.includes(id) && (!prize || data.items.includes(prize)), JSON.stringify(data.items));
  if (then) { await then(page); return; }
  const relic = await scene(page, (s, id) => s.room.relics.find((r) => r.after === id), id);
  await scene(page, (s, r) => { s.player.placeAt((r.x - 1.2) * 16, r.y * 16); }, relic);
  await route(page, [['until', 500], ['tap', 'KeyE'], ['until', 300]]);
  await page.evaluate(() => bot.go(netherion.game.scene.getScene('Game').player.x / 16));       // passe la cinématique
  await calm(page);
  data = await saved(page);
  check(`il laisse : ${gift}`, data.abilities.includes(gift) || data.items.includes(gift), JSON.stringify([data.abilities, data.items]));
  check('on peut repartir', await scene(page, (s) => s.arena.gates.every((g) => !g.body || g.body.enable === false || g.zone?.body?.enable === false || g.t === 0)), at.join());
};

/** Le choix : la Voix attend une réponse, même si l'on martèle la touche. */
const ending = (pick, note) => async () => {
  const page = await start('coeur', { items: ['epee', ...(note ? ['derniere-note'] : [])] });
  await arena(page, 'fight');
  await scene(page, (s) => { s.combat.harm = () => false; const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
  for (let n = 0; n < 160 && !(await page.locator('.talk nav button').count()); n++) { await page.keyboard.press('Enter'); await page.waitForTimeout(110); }
  await page.waitForTimeout(400);
  const choices = page.locator('.talk nav button');
  check('la Voix pose sa question', await choices.count() === 2);
  check(note ? 'avec la dernière note, on peut chanter' : 'sans la dernière note, on ne peut que se taire', await choices.first().isDisabled() === !note);
  await shot(page, `31-choix-${pick}`);
  await choices.nth(pick === 'chanter' ? 0 : 1).click();
  await page.evaluate(() => { const id = setInterval(() => { if (netherion.flow.state !== 'playing') clearInterval(id); else if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); }, 300); });
  await page.waitForFunction(() => netherion.flow.state === 'ending', null, { timeout: 25000 });
  await page.waitForTimeout(1800);
  check(`fin « ${pick} »`, (await saved(page)).ending === pick && (await page.locator('[data-screen=ending] h2').innerText()) === (pick === 'chanter' ? 'Le royaume s’éveille' : 'Le roi se tait'));
  await shot(page, `32-fin-${pick}`);
  await page.locator('[data-action=keepExploring]').click();
  // Les treize coups sonnent aussitôt : on passe la scène, comme un joueur pressé.
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); return netherion.flow.state === 'playing' && !netherion.flow.moving && s.player && !s.busy; }, null, { timeout: 40000, polling: 250 });
  check('la treizième heure s’ouvre aussitôt', (await saved(page)).flags.treize === true);
  const free = await scene(page, ({ player, arena }) => ({ alpha: player.alpha, script: player.script, voice: !!arena.voice }));
  check('l’exploration continue, la Voix reste là', free.alpha === 1 && !free.script && free.voice, JSON.stringify(free));
};

export default {
gardien: duel('gardien'),
reine: duel('reine'),
silence: duel('silence'),
devoreur: duel('devoreur'),
coeur: duel('coeur'),
finChanter: ending('chanter', true),
finTaire: ending('taire', false),

// Tomber face à un boss : il se rendort, et on recommence sans revoir toute la scène.
async revanche() {
  const page = await start('reine');
  await arena(page, 'fight');
  await page.evaluate(async () => { const s = netherion.game.scene.getScene('Game'); s.player.vitals.hp = 1; while (!s.player.dead) { s.combat.harm(50, s.player.x - 20, {}); await bot.until(60); } });
  await page.waitForTimeout(300);
  check('la barre du boss s’efface à la chute', await scene(page, (s) => s.arena.state === 'lost'));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.player && !s.player.dead && ['waiting', 'intro', 'fight'].includes(s.arena.state); }, null, { timeout: 15000 });
  await page.waitForTimeout(600);
  await scene(page, (s, [x, y]) => { s.player.placeAt(x * 16, y * 16); }, ARENAS.reine.at.slice(1));
  check('la revanche recommence, boss en pleine forme', await arena(page, 'fight') && await scene(page, (s) => s.arena.boss.hp === s.arena.boss.maxHp));
},
};
