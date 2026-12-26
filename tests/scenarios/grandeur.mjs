// Ce qui rend les combats grands : renvoi des projectiles, entraînement, champions, sursauts des gardiens.
import { calm, check, game, resume, saved, scene, shot } from '../robot.mjs';
import { arena } from './boss.mjs';
import { CHAMPIONS } from '../../src/data/champions.js';

const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision'];
const facing = (id, at, more = {}) => resume(game(...at, { abilities: POWERS, vessels: { vie: 2, echo: 2 }, flags: { prologueDone: true, greatDoorOpen: true, [`met-${id}`]: true }, ...more }), { peace: false });

export default {
// Un coup de lame renvoie tout ce qui vole, même lourd, à celui qui l'a lancé.
async renvoi() {
  const page = await resume(game('reliquaire', 60, 40), { peace: false });
  const back = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { combat, player } = s, out = [];
    const { SHOTS } = await import('/src/entities/foes/Projectile.js');
    s.champions.clear();
    const foe = combat.foes.find((f) => f.kind === 'chevalier');
    combat.foes = combat.foes.filter((f) => f === foe || (f.destroy(), false));
    foe.think = () => {};
    let perfect = 0;
    for (const [look, wait] of [['orbe', 60], ['caillou', 60], ['etincelle', 48]]) {
      foe.body.reset(player.x + 170, player.y); foe.hp = foe.maxHp; foe.noticed = true;
      player.face(1);
      const shot = combat.shoot(foe.x - 14, player.y - 18, -170, 0, 12, { ...SHOTS[look], turn: 0, fall: 0 });
      const mine = shot.from === foe;
      while (shot.owner === 'ennemi' && shot.x - player.x > wait) await new Promise(requestAnimationFrame);
      await bot.tap('KeyJ', 0, 30);
      for (let n = 0; n < 90 && foe.hp === foe.maxHp; n++) await new Promise(requestAnimationFrame);
      perfect += shot.perfect ? 1 : 0;
      out.push([look, mine, shot.owner, Math.round(foe.maxHp - foe.hp)]);
      await bot.until(700);
    }
    return { out, perfect };
  });
  check('l’épée renvoie orbes, cailloux et étincelles à leur envoyeur', back.out.every(([, mine, owner, hurt]) => mine && owner === 'eon' && hurt > 0), JSON.stringify(back));
},

// Le duel de balles : le Chevalier la reprend au vol, puis finit par la manquer.
async echange() {
  const page = await facing('silence', ['cathedrale', 126, 20]);
  check('le Chevalier se lève', await arena(page, 'fight'));
  const rally = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { combat, player, arena: { boss, field } } = s;
    combat.harm = () => false;
    boss.act = null; boss.rest = 99; boss.choose = () => null; boss.wear = 1;
    const mid = (field.left + field.right) / 2;
    boss.body.reset(mid + 80, field.floor); player.placeAt(mid - 60, field.floor); player.face(1);
    let taken = 0; const was = boss.returns.bind(boss); boss.returns = (shot) => { const kept = was(shot); if (kept) taken++; return kept; };
    boss.begin(boss.rally({ ready: 'raise', swing: 'thrust', times: 2 }));
    const before = boss.hp, start = performance.now(); let swings = 0;
    while (performance.now() - start < 15000 && boss.hp === before) {
      await new Promise(requestAnimationFrame);
      const ball = combat.shots[0];
      if (ball?.owner === 'ennemi' && ball.x - player.x < 62 && ball.x > player.x) { swings++; player.face(1); await bot.tap('KeyJ', 0, 20); }
    }
    return { taken, swings, lost: (before - boss.hp) / boss.maxHp };
  });
  check('la balle fait plusieurs allers-retours avant qu’il la manque', rally.taken === 2 && rally.lost > 0.03, JSON.stringify(rally));
},

// Quand un gardien change de phase : son nom, son cri, la musique qui saute à la reprise. Et le dernier coup.
async sursaut() {
  const page = await facing('gardien', ['mines', 118, 72]);
  await page.waitForFunction(() => document.querySelector('.herald.on'), null, { timeout: 15000 }).catch(() => {});
  check('le nom du gardien s’affiche en grand', await page.locator('.herald.on').count() === 1 && /Gardien/.test(await page.locator('.herald').getAttribute('class').then(() => page.locator('.herald > :first-child').getAttribute('aria-label'))));
  check('le combat commence', await arena(page, 'fight'));
  const turn = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { boss } = s.arena, cry = document.querySelector('.outcry');
    s.combat.harm = () => false;
    for (let n = 0; n < 40 && boss.wear < 1; n++) { boss.sacred = false; boss.wound(boss.hp - boss.maxHp * 0.55, { dir: 1, push: 0, stagger: 0, kind: 'coeur' }); await bot.until(60); }
    const start = performance.now();
    while (performance.now() - start < 6000 && !cry.classList.contains('on')) await bot.until(60);
    return { wear: boss.wear, cry: cry.classList.contains('on') && cry.textContent };
  });
  check('il crie en changeant de phase', turn.wear >= 1 && !!turn.cry, JSON.stringify(turn));
  await page.waitForTimeout(1500);
  await scene(page, (s) => { const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
  await page.waitForTimeout(250);
  await shot(page, '40-dernier-coup');
  check('il tombe, et l’écran revient', await arena(page, 'over', 20000) && await scene(page, (s) => s.children.list.every((o) => !(o.type === 'Rectangle' && o.visible && o.alpha > 0.5 && o.fillAlpha > 0.5 && o.width > 600))));
},

// Un champion annonce son nom, tombe, laisse sa récompense, et ne revient pas.
async champion() {
  const { post: [, x, y], room } = CHAMPIONS.personne, page = await resume(game(room, x - 6, y), { peace: false });
  await page.waitForFunction(() => document.querySelector('.herald.on'), null, { timeout: 12000 }).catch(() => {});
  check('le champion dit son nom', await page.locator('.herald > :first-child').getAttribute('aria-label') === CHAMPIONS.personne.name);
  const fight = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), [champion] = s.champions.list; let flew = 0;
    s.combat.harm = () => false;
    for (let t = performance.now(); performance.now() - t < 9000 && !flew;) { await new Promise(requestAnimationFrame); flew = s.combat.shots.length; }
    champion.foe.wound(9999, { dir: 1, push: 0, stagger: 0 });
    await bot.until(400);
    return { flew, dead: champion.foe.dead };
  });
  check('sa lame part toute seule', fight.flew > 0 && fight.dead, JSON.stringify(fight));
  const kept = await saved(page);
  check('sa récompense est dans la garde-robe', kept.owned.includes('reflet:croissant') && kept.flags['champion-personne'] === true, JSON.stringify(kept.owned));
  check('un simple chevalier reprend son poste', await scene(page, (s) => { s.populate(); return s.champions.list.length === 0 && s.combat.foes.filter((f) => f.kind === 'chevalier').length >= 1; }));
  await calm(page);
},

// L'entraînement après la première épée : il commence seul, on le quitte d'un mot, il ne revient pas.
async lecons() {
  const page = await resume(game('seuil', 30.4, 34, { weapons: [], weapon: '', items: [], lanterns: [], flags: { prologueDone: true } }));
  await page.evaluate(() => bot.tap('KeyE', 0, 60));
  await page.waitForFunction(() => document.querySelector('.lesson.show'), null, { timeout: 25000 }).catch(() => {});
  check('l’épée en main, la première leçon s’affiche', /Enchaîner/.test(await page.locator('.lesson.show').innerText().catch(() => '')));
  const combo = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { player, lessons } = s, partner = lessons.partner;
    await bot.until(300);
    for (let round = 0; round < 4 && lessons.step === 0; round++) {
      player.placeAt(partner.x - 34, partner.y); player.face(1);
      for (let n = 0; n < 3; n++) { await bot.tap('KeyJ', 0, 40); await bot.until(230); }
      await bot.until(700);
    }
    const t = performance.now(); while (performance.now() - t < 5000 && lessons.step === 0) await bot.until(60);
    return lessons.step;
  });
  check('trois coups d’affilée passent à la suivante', combo >= 1, String(combo));
  const heal = await page.evaluate(async () => {
    const { lessons, player } = netherion.game.scene.getScene('Game'), wounded = [];
    const t = performance.now(); while (performance.now() - t < 6000 && lessons.pause > 0) await bot.until(60);
    const { step } = lessons; lessons.step = 6; lessons.partner.lesson = null; await bot.until(2600); player.vitals.damage(30); wounded.push(player.vitals.hp);
    await bot.tap('KeyE', 0, 1100); wounded.push(player.vitals.hp);
    const won = lessons.pause > 0; lessons.step = step; lessons.done = 0;
    return { won, wounded };
  });
  check('la leçon du soin se réussit en se soignant', heal.won && heal.wounded[1] > heal.wounded[0], JSON.stringify(heal));
  // Entre deux leçons, il reprend son souffle : la question revient juste après.
  await page.evaluate(async () => { const { lessons } = netherion.game.scene.getScene('Game'); for (let n = 0; n < 12 && lessons.partner; n++) { await bot.tap('KeyE', 0, 60); await bot.until(450); } });
  const left = await scene(page, (s) => ({ partner: !!s.lessons.partner, busy: s.busy, seen: s.guide?.facing?.label?.() ?? null })), kept = (await saved(page)).flags;
  check('on peut passer l’entraînement', !left.partner && kept.lecon === true, JSON.stringify([left, kept]));
},
};
