// Les petites choses qu'on ne remarque que quand elles manquent : ombres, ronds dans l'eau, herbes, bestioles, titres.
import { calm, check, game, resume, scene, shot } from '../robot.mjs';

const armed = (room, x, y) => game(room, x, y, { lanterns: ['nef', 'vestibule', 'lac', 'galerie'], abilities: ['onde', 'braise'] });

export default {
async details() {
  const page = await resume(armed('seuil', 112, 39));
  await calm(page);
  await page.waitForTimeout(900);
  const wet = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), key = (on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyA', key: 'q', bubbles: true }));
    s.drips.rate = 0; let rings = 0, mirror = 0;          // une goutte du plafond ferait un rond de plus
    key(true);
    for (let i = 0; i < 30; i++) { await wait(40); rings = Math.max(rings, s.water.rings.length); mirror += s.water.image?.visible ? 1 : 0; }
    key(false);
    await wait(1600);
    return { rings, mirror, left: s.water.rings.length };
  });
  check('Eon fait des ronds dans l’eau et s’y reflète', wet.rings > 0 && wet.mirror > 5, JSON.stringify(wet));
  check('les ronds finissent par disparaître', wet.left === 0, `${wet.left}`);
  await shot(page, '97-eau');
},
async plantes() {
  const page = await resume(armed('foret', 84, 42));
  await calm(page);
  await page.waitForTimeout(700);
  const r = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), e = s.player, wait = (ms) => new Promise((r) => setTimeout(r, ms)), key = (on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: 'KeyD', key: 'd', bubbles: true }));
    const shade = s.shades.pool[0], under = Math.abs(shade.x - e.x) < 3 && shade.visible && shade.y >= e.y;
    const stem = s.decor.stems.map((v) => v.image).filter((i) => Math.abs(i.y - e.y) < 4).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0];
    e.placeAt(stem.x - 60, e.y); await wait(200);
    let bent = 0; key(true);
    for (let i = 0; i < 30; i++) { await wait(30); bent = Math.max(bent, Math.abs(stem.rotation)); }
    key(false); await wait(2200);
    const rest = Math.abs(stem.rotation), bug = s.vermin.list.find((v) => v.sprite.x > 200), many = s.vermin.list.length;
    e.placeAt(bug.sprite.x - 40, bug.y * 16); await wait(300);
    key(true); await wait(2200); key(false);
    return { under, bent: +bent.toFixed(2), rest: +rest.toFixed(2), many, left: s.vermin.list.length };
  });
  check('l’ombre d’Eon est sous ses pieds', r.under, JSON.stringify(r));
  check('une plante plie au passage et se redresse', r.bent > 0.08 && r.rest < 0.06, JSON.stringify(r));
  check('une bestiole se terre quand Eon arrive', r.left < r.many, JSON.stringify(r));
},
async retenue() {
  const page = await resume(armed('reliquaire', 25, 40));
  await calm(page);
  const casts = () => page.evaluate(() => document.querySelector('.casts').classList.contains('calm'));
  await page.waitForTimeout(8200);
  check('au calme, les pouvoirs s’effacent', await casts());
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(300);
  check('lancer un pouvoir les rappelle', !await casts());
  const r = await page.evaluate(async () => {
    const { bus } = await import('/src/core/bus.js'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), box = (q) => document.querySelector(q).getBoundingClientRect();
    bus.emit('inscription', 'Une phrase assez longue pour prendre deux lignes : on doit pouvoir la lire en entier, sans rien devant.');
    document.querySelector('.feat').classList.add('show');
    await wait(700);
    const a = box('.inscription'), b = box('.feat'), text = document.querySelector('.inscription').textContent;
    return { apart: b.bottom <= a.top || b.top >= a.bottom || b.left >= a.right, glued: text.includes('\u00a0:'), low: netherion.game.scene.getScene('Game').hearths.meek };
  });
  check('une annonce ne couvre jamais une inscription', r.apart, JSON.stringify(r));
  check('les deux-points ne commencent jamais une ligne', r.glued);
  await shot(page, '98-annonce');
},
// Se soigner au milieu d'un combat : en courant, sans l'Onde, interrompu sans rien perdre.
async soin() {
  const page = await resume(game('seuil', 24, 34, { lanterns: ['nef', 'vestibule'], abilities: [], flags: { lecon: true, 'ronces-seuil': true } }));
  await calm(page);
  await page.waitForTimeout(500);
  const r = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), { player } = s, { vitals } = player, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const key = (code, on) => window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: 'x', bubbles: true })), icon = () => document.querySelector('.cast.mend').className;
    const until = async (ok, ms) => { const t = performance.now(); while (!ok() && performance.now() - t < ms) await wait(8); return ok(); };
    const out = { before: icon() };
    vitals.hp = 40; vitals.echo = 60; vitals.tell(); player.safe = 0; vitals.step = () => {};
    out.ready = icon();
    out.told = await until(() => /pour te soigner/.test(document.querySelector('.toast.show')?.textContent ?? ''), 4500);
    // Il court : garder « Agir » l'arrête et le soigne.
    key('KeyD', true); key('ShiftLeft', true); await wait(350);
    key('KeyE', true);
    out.kneels = await until(() => player.pose === 'focus' && Math.abs(player.body.velocity.x) < 5, 700);
    // Un coup l'interrompt : ni vie ni Echo.
    s.combat.harm(5, player.x + 10); await until(() => player.pose !== 'focus', 400);
    out.broken = [vitals.echo, player.pose, vitals.hp < 40];
    const low = vitals.hp;
    player.safe = 9;
    out.healed = await until(() => vitals.hp > low, 3500); out.gain = vitals.hp - low; out.echo = vitals.echo;
    // Une esquive passe avant.
    vitals.hp = 40; vitals.echo = 60; await until(() => player.pose === 'focus', 900);
    key('KeyL', true); key('KeyL', false); out.dodges = await until(() => player.movement.state === 'dodge', 400); out.free = await until(() => player.pose !== 'focus', 200);
    for (const k of ['KeyE', 'KeyD', 'ShiftLeft']) key(k, false);
    await wait(500); const x = player.x; key('KeyA', true); await wait(400); key('KeyA', false);
    out.walks = x - player.x > 10;
    vitals.echo = 10; vitals.tell(); out.poor = icon();
    return out;
  });
  const said = JSON.stringify(r);
  check('le soin est affiché, et s’allume quand il servirait', !/ready/.test(r.before) && /ready/.test(r.ready) && !/ready/.test(r.poor), said);
  check('la première fois, le jeu dit comment se soigner', r.told, said);
  check('garder « Agir » arrête Eon, même en courant', r.kneels, said);
  check('un coup interrompt le soin sans rien coûter', r.broken[0] === 60 && r.broken[1] !== 'focus' && r.broken[2], said);
  check('l’Echo redevient de la vie', r.healed && r.gain === 32 && r.echo === 30, said);
  check('une esquive passe avant le soin', r.dodges && r.free && r.walks, said);
},
};
