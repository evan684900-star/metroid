// La parade : l'étoile d'or, le coup rendu, le projectile qui explose, et tout ce qui ne se pare pas.
import { calm, check, game, resume, saved, scene, shot } from '../robot.mjs';

const START = { abilities: ['onde'], lanterns: ['vestibule'] };

export default {
/** Un chevalier frappe ; le robot n'a que l'étoile pour savoir quand répondre. */
async parade() {
  const page = await resume(game('reliquaire', 48, 40, START), { peace: false });
  const duel = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { combat, player } = s, { parry } = combat;
    await bot.tap('Digit1');
    const foe = combat.foes.find((f) => f.kind === 'chevalier');
    combat.foes = combat.foes.filter((f) => f === foe || (f.destroy(), false));
    const seen = { stars: 0, landed: 0, hurt: 0, chain: 0 }, hp = foe.hp;
    let clock = 0, press = Infinity;
    const star = parry.glint.bind(parry); parry.glint = (...a) => { seen.stars++; press = clock + 0.2; star(...a); };
    const hurt = player.hurt.bind(player); player.hurt = (...a) => { seen.hurt++; hurt(...a); };
    s.events.on('update', (_, ms) => {
      clock += Math.min(ms, 50) / 1000;
      if (clock >= press) { press = Infinity; const was = parry.chain; bot.tap('KeyF', 0, 60); setTimeout(() => { if (parry.chain > was) seen.landed++; seen.chain = Math.max(seen.chain, parry.chain); }, 400); }
    });
    player.placeAt(foe.x - 44, foe.y); player.face(1); player.vitals.hp = 60; player.vitals.echo = 0;
    const t = performance.now();
    while (performance.now() - t < 22000 && seen.landed < 2 && !foe.dead) await bot.until(60);
    return { ...seen, lost: hp - foe.hp, life: player.vitals.hp, echo: player.vitals.echo };
  });
  check('l’étoile d’or annonce le coup, et la parade le rend', duel.stars >= 2 && duel.landed >= 2 && !duel.hurt && duel.lost > 40, JSON.stringify(duel));
  check('elle rend un peu de vie et d’Echo', duel.life > 60 && duel.echo >= 16, JSON.stringify(duel));
  check('le jeu retient qu’Eon sait parer', (await scene(page, () => null), (await page.evaluate(async () => (await import('/src/core/save.js')).save.data.flags.paume)) === true));

  const rules = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { combat, player } = s, { parry } = combat, out = {};
    for (const f of combat.foes) f.destroy();
    combat.foes = [];
    const idle = async () => { while (player.casting || player.movement.busy || parry.wait > 0) await bot.until(20); player.safe = 0; player.vitals.fill(); };
    const arm = async () => { bot.tap('KeyF', 0, 40); for (let n = 0; n < 200 && parry.open <= 0; n++) await bot.until(5); };
    const blow = { box: [0, 60, 60, 0], damage: 10 }, foe = { x: player.x + 20, y: player.y, facing: -1, dead: true, stats: {} };
    await bot.until(700); await idle();
    await arm();
    combat.foeStrike({ ...foe, x: player.x + 20 }, { ...blow, crushing: true }); out.crushed = player.vitals.maxHp - player.vitals.hp;
    await bot.until(1500); await idle();
    await arm();
    combat.foeStrike({ ...foe, x: player.x - 20, facing: 1 }, blow); out.behind = [player.vitals.maxHp - player.vitals.hp, player.facing];
    await bot.until(900); await idle();
    await arm();
    out.wait = parry.wait;
    while (parry.open > 0) await bot.until(10);
    await bot.tap('KeyF', 0, 40); await bot.until(60); out.again = parry.open > 0;
    combat.foeStrike({ ...foe, x: player.x + 20 }, blow); out.late = player.vitals.maxHp - player.vitals.hp;
    return out;
  });
  check('un coup trop lourd ne se pare pas', rules.crushed > 0, JSON.stringify(rules));
  check('on pare aussi dans son dos, et Eon se retourne', rules.behind[0] === 0 && rules.behind[1] === -1, JSON.stringify(rules));
  check('trop tard ou martelé, ça ne marche pas', rules.wait > 0.3 && !rules.again && rules.late > 0, JSON.stringify(rules));
},

/** Ce qui vole repart et explose ; ce qu'Eon lance se frappe aussi. */
async poing() {
  const page = await resume(game('reliquaire', 48, 40, START), { peace: true });
  const out = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { combat, player } = s, { parry } = combat, { SHOTS } = await import('/src/entities/foes/Projectile.js');
    await bot.tap('Digit1'); await bot.until(500);
    const foe = combat.foes.find((f) => f.kind === 'rampant');
    combat.foes = combat.foes.filter((f) => f === foe || (f.destroy(), false));
    const seen = {}; let blasts = 0;
    const spell = s.effects.spell.bind(s.effects); s.effects.spell = (name, ...a) => { if (name === 'deflagration') blasts++; return spell(name, ...a); };
    player.vitals.fill(); player.safe = 0; player.face(1);
    combat.shoot(player.x + 120, player.y - 20, -160, 0, 12, SHOTS.orbe);
    const shot = combat.shots.at(-1);
    while (shot.x - player.x > 40) await bot.until(5);
    bot.tap('KeyF', 0, 40);
    for (let n = 0; n < 60 && shot.owner !== 'eon'; n++) await bot.until(10);
    Object.assign(seen, { owner: shot.owner, boom: shot.boom, life: player.vitals.hp === player.vitals.maxHp });
    for (let n = 0; n < 200 && !blasts; n++) await bot.until(20);
    seen.blasts = blasts;
    player.placeAt(48 * 16, 40 * 16); player.face(1); await bot.until(900);
    player.vitals.fill(); player.vitals.gain(100);
    await bot.tap('Digit1');
    return seen;
  });
  check('un projectile paré change de camp et explose', out.owner === 'eon' && out.blasts >= 1 && out.life, JSON.stringify(out));
  const bare = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { player, combat } = s, had = player.arsenal.weapon;
    Object.defineProperty(combat.parry, 'known', { get: () => false, configurable: true });
    await bot.tap('KeyF', 0, 60); await bot.until(100);
    const none = combat.parry.open <= 0 && !player.casting;
    delete combat.parry.known;
    return [none, !!had];
  });
  check('sans arme, le geste n’existe pas encore', bare[0], JSON.stringify(bare));
},

/** La sixième leçon du petit entraînement, et les touches d'un joueur qui avait déjà pris F pour autre chose. */
async sixieme() {
  const page = await resume(game('seuil', 27, 34, { flags: { prologueDone: true, lecon: true } }));
  const out = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { lessons, combat, player } = s, { parry } = combat;
    await bot.tap('Digit1'); await bot.until(300);
    lessons.begin(); lessons.step = 4;
    const { partner } = lessons; partner.lesson = 'esquive'; partner.onDodged();
    let clock = 0, press = Infinity, parried = 0;
    const star = parry.glint.bind(parry), done = partner.onParried; parry.glint = (...a) => { press = clock + 0.2; star(...a); }; partner.onParried = () => { parried++; done(); };
    s.events.on('update', (_, ms) => { clock += Math.min(ms, 50) / 1000; if (clock >= press) { press = Infinity; bot.tap('KeyF', 0, 60); } });
    let title = '';
    for (const t = performance.now(); performance.now() - t < 26000 && lessons.partner && lessons.lesson.id !== 'soin';) { await bot.until(80); title ||= /Parer/.test(document.querySelector('.lesson')?.innerText ?? '') ? 'Parer' : ''; if (Math.abs(player.x - partner.x) > 90) player.placeAt(partner.x + 50, partner.y); }
    // La septième : il est blessé pour de rire, et se soigne pour de vrai.
    const { vitals } = player, hurt = vitals.hp, last = lessons.lesson?.id;
    await bot.until(400);
    for (let n = 0; n < 4 && lessons.partner && !(lessons.pause > 0); n++) await bot.tap('KeyE', 0, 1000);
    for (const t = performance.now(); performance.now() - t < 5000 && lessons.partner;) await bot.until(80);
    return { title, parried, last, hurt: hurt < vitals.maxHp, healed: vitals.hp > hurt, over: !lessons.partner };
  });
  check('la sixième leçon apprend à parer', out.title === 'Parer' && out.parried >= 2 && out.last === 'soin', JSON.stringify(out));
  check('la septième apprend à se soigner, et finit l’entraînement', out.hurt && out.healed && out.over, JSON.stringify(out));
  const keys = await page.evaluate(async () => {
    const { storage } = await import('/src/core/storage.js');
    storage.write('keys', { keys: { vision: ['KeyF'] }, pad: { swap: ['B4'] } });
    const { bindings } = await import('/src/core/bindings.js?neuf');
    storage.remove('keys');
    return { vision: bindings.keys.vision, parry: bindings.keys.parry, claw: bindings.keys.griffe, swap: bindings.pad.swap, guard: bindings.pad.parry };
  });
  check('une touche déjà choisie reste au joueur, la parade en prend une libre', keys.vision[0] === 'KeyF' && keys.parry[0] && keys.parry[0] !== 'KeyF' && keys.parry[0] !== keys.claw[0] && keys.swap[0] === 'B4' && keys.guard[0] && keys.guard[0] !== 'B4', JSON.stringify(keys));
},
};
