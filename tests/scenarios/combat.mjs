// Gestes, armes et ennemis des deux premières salles.
import { calm, check, game, resume, saved, scene, shot } from '../robot.mjs';

export default {
// Rebords, murs, plateformes et esquive.
async agilite() {
  const page = await resume(game('seuil', 45, 34, { flags: { 'ronces-seuil': true } }));
  const states = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), seen = new Set();
    const spy = setInterval(() => seen.add(s.player.movement.state) && seen.add(s.player.anims.currentAnim.key), 8);
    await bot.go(49.6 - 3); await bot.tap('KeyL', -1); await bot.until(500);
    // Le parement du gouffre : tomber dedans en longeant le mur, glisser puis ressauter.
    s.player.placeAt(66.6 * 16, 35 * 16);
    await bot.tap('KeyD', 1, 450); await bot.until(300);          // longtemps : la première image d'un coin neuf se fait attendre
    clearInterval(spy);
    return [...seen];
  });
  check('esquive et glissade murale', ['dodge', 'eon-dodge', 'eon-wall'].every((k) => states.includes(k)), states.join(' '));
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').busy, null, { timeout: 6000 }).catch(() => {});   // il finit dans l'eau
  await calm(page);
  const grab = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), seen = new Set();
    s.player.placeAt(68.6 * 16, 34 * 16);
    const spy = setInterval(() => seen.add(s.player.movement.state), 8);
    s.player.placeAt(69.4 * 16, 32.4 * 16); s.player.face(1);
    await bot.tap('KeyD', 1, 900); await bot.until(300);
    clearInterval(spy);
    return { seen: [...seen], x: s.player.x / 16, y: s.player.y / 16 };
  });
  check('Eon s’accroche au rebord et se hisse', grab.seen.includes('hang') && grab.seen.includes('climb') && Math.abs(grab.y - 31) < 0.1, JSON.stringify(grab));
  check('Bas traverse une plateforme', await page.evaluate(async () => { const s = netherion.game.scene.getScene('Game'); s.player.placeAt(60.5 * 16, 29 * 16); await bot.until(200); return bot.drop(34); }));
},

// Chaque arme : enchaînement et coup chargé.
async armes() {
  const page = await resume(game('reliquaire', 62, 40, { weapons: ['epee', 'spectrale', 'lance', 'faux'], lanterns: ['vestibule'] }));
  const moves = await page.evaluate(async () => {
    const { player } = netherion.game.scene.getScene('Game'), out = {};
    let log = [];
    player.on('slash', (move) => log.push(move.anim));
    for (const [i, id] of ['epee', 'spectrale', 'lance', 'faux'].entries()) for (let go = 0; go < 3 && !out[id]?.includes(`${id}-charge`); go++) {          // trois essais : un accroc d'image avale une touche
      await bot.tap(`Digit${i + 1}`); await bot.until(60);
      log = [];
      for (let n = 0; n < 9; n++) { await bot.tap('KeyJ', 1 - 2 * (i % 2), 40); await bot.until(110); }
      await bot.until(700);
      await bot.hold('KeyJ', 1 - 2 * (i % 2), 1.8); await bot.until(600);
      out[id] = [...new Set([...(out[id] ?? []), ...log])];
    }
    return out;
  });
  check('chaque arme a son enchaînement et son coup chargé', ['epee', 'spectrale', 'lance', 'faux'].every((id) => [...(id === 'faux' ? '12' : id === 'spectrale' ? '1234' : '123'), 'charge'].every((n) => moves[id].includes(`${id}-${n}`))), JSON.stringify(moves));

},

// Le combat : ennemis, blessures, chute et renaissance.
async combat() {
  const page = await resume(game('reliquaire', 48, 40, { abilities: ['onde', 'griffe'], lanterns: ['vestibule'] }), { peace: false });
  const fight = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    await bot.tap('Digit1');
    const foe = s.combat.foes.find((f) => f.kind === 'rampant' && Math.abs(f.x / 16 - 54) < 9), start = performance.now(), hp = foe.hp;
    let hurt = false;
    s.player.vitals.fill();
    while (!foe.dead && performance.now() - start < 15000) {
      const dx = foe.x - s.player.x;
      if (Math.abs(dx) > 40) await bot.tap(dx > 0 ? 'KeyD' : 'KeyA', 0, 60); else await bot.tap('KeyJ', Math.sign(dx), 40);
      if (foe.hp < hp) hurt = true;
    }
    return { hurt, dead: foe.dead, echo: s.player.vitals.echo };
  });
  check('un Rampant se bat et tombe', fight.hurt && fight.dead && fight.echo > 60, JSON.stringify(fight));

  const dodge = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    while (s.player.movement.busy || !s.player.grounded || s.player.arsenal.active) await bot.until(30);
    await bot.until(400);
    s.player.safe = 0; s.player.vitals.fill();
    bot.tap('KeyL', -1, 30);
    for (let n = 0; n < 200 && s.player.movement.state !== 'dodge'; n++) await bot.until(5);
    const touched = s.combat.harm(20, s.player.x + 10);
    return { touched, sure: s.combat.sure, hp: s.player.vitals.hp };
  });
  check('l’esquive parfaite évite le coup et promet un critique', !dodge.touched && dodge.sure && dodge.hp === 100, JSON.stringify(dodge));

  const magic = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game');
    await bot.until(700);
    const { vitals } = s.player, spend = vitals.spend.bind(vitals);
    let paid = 0;
    vitals.spend = (n) => { const ok = spend(n); if (ok) paid += n; return ok; };
    vitals.echo = 100;
    await bot.tap('KeyR', 1); await bot.until(420);
    const afterWave = paid;
    await bot.tap('KeyC', 1); await bot.until(600);
    const afterClaw = paid;
    s.player.vitals.hp = 40; s.player.safe = 9;
    await bot.tap('KeyE', 1, 1100);
    return { afterWave, afterClaw, paid, hp: s.player.vitals.hp };
  });
  check('Onde, Griffe et recueillement dépensent l’Echo', magic.afterWave === 15 && magic.afterClaw === 35 && magic.paid >= 65 && magic.hp > 40, JSON.stringify(magic));

  // Sans barre de vie, c'est l'ennemi lui-même qui dit où il en est.
  const worn = await page.evaluate(() => {
    const s = netherion.game.scene.getScene('Game'), k = s.combat.foes.find((f) => f.kind === 'chevalier' && !f.dead);
    k.hp = k.maxHp; k.wear = 0;                      // l'Onde l'a peut-être déjà entamé
    const tints = [k.wear];
    for (const part of [0.45, 0.45]) { k.wound(k.maxHp * part, { dir: 1, push: 0, stagger: 0 }); k.step(0.2, s.player); tints.push(k.wear, k.tintTopLeft); }
    const seen = { tints, lit: k.light?.power };
    k.hp = k.maxHp; k.wear = 0; k.light.power = 0;
    return seen;
  });
  check('un ennemi blessé se voit sur lui', worn.tints[0] === 0 && worn.tints[1] === 0 && worn.tints[3] === 2 && worn.tints[2] !== worn.tints[4] && worn.lit > 0, JSON.stringify(worn));

  // Eon attend, les bras ballants, devant le chevalier.
  await page.evaluate(() => { const s = netherion.game.scene.getScene('Game'), k = s.combat.foes.find((f) => f.kind === 'chevalier' && !f.dead); s.player.safe = 0; s.player.vitals.hp = 30; s.player.placeAt(k.x - 44, k.y); });
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.dead, null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot(page, '18-chute');
  check('le chevalier frappe et Eon tombe', await scene(page, (s) => s.player.dead));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return !s.busy && !s.player.dead; }, null, { timeout: 12000 });
  const risen = await scene(page, (s) => ({ x: s.player.x / 16, hp: s.player.vitals.hp, foes: s.combat.foes.length, room: s.room.foes.length }));
  check('il renaît au dernier point sûr, les ennemis aussi', Math.abs(risen.x - 48) < 0.5 && risen.hp === 100 && risen.foes === risen.room && (await saved(page)).deaths === 1, JSON.stringify(risen));
},
};
