// Les guetteurs : du décor tant qu'on ne s'approche pas, puis chacun son piège.
import { ROOMS } from '../../src/data/rooms/index.js';
import { check, game, resume, scene, calm, shot } from '../robot.mjs';

const AFTER = { bosses: ['gardien', 'reine', 'devoreur', 'silence', 'coeur', 'nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier', 'porion', 'terril', 'compagnie', 'colere', 'grisou', 'mains'], abilities: ['onde', 'dash', 'saut', 'griffe', 'vision'], flags: { prologueDone: true, greatDoorOpen: true, tutoriel: true, mure: true } };

/** Seul à seul avec le `nth` guetteur de cette espèce, Eon à `dx` tuiles de lui, invulnérable mais qui sent les coups. */
async function meet(room, kind, dx, { nth = 0, dy = 0 } = {}) {
  const [, fx, fy] = ROOMS[room].foes.filter(([k]) => k === kind)[nth];
  const page = await resume(game(room, fx + dx, fy + dy, AFTER), { peace: false });
  await calm(page);
  await scene(page, (s, { kind, fx, fy, x, y }) => {
    const { combat, player } = s, foe = combat.foes.find((f) => f.kind === kind && Math.abs(f.home.x - fx * 16) < 2 && Math.abs(f.home.y - fy * 16) < 2);
    for (const f of combat.foes) if (f !== foe) f.destroy();
    combat.foes = [foe];
    globalThis.foe = foe; globalThis.log = { states: [], hits: 0, high: foe.y, low: foe.y };
    const harm = combat.harm.bind(combat);
    combat.harm = (...a) => { const hit = harm(...a); if (hit) { log.hits++; player.vitals.fill(); } return hit; };
    s.events.on('update', () => { if (!foe.anims) return; if (log.states.at(-1) !== foe.state) log.states.push(foe.state); log.high = Math.min(log.high, foe.y); log.low = Math.max(log.low, foe.y); });
    player.placeAt(x * 16, y * 16); s.rig.snap();
  }, { kind, fx, fy, x: fx + dx, y: fy + dy });
  return page;
}
const until = (page, test, ms = 9000) => page.waitForFunction(test, null, { timeout: ms }).then(() => true, () => false);
const told = (page) => page.evaluate(() => JSON.stringify([foe.state, Math.round(foe.x - foe.home.x), Math.round(foe.y - foe.home.y), log]));

export default {
async guetUrne() {
  const page = await meet('seuil', 'urne', -5);
  await page.waitForTimeout(1500);
  check('une urne reste une urne, vue de loin', await page.evaluate(() => foe.state === 'dort' && foe.touch === 0), await told(page));
  await shot(page, 'guet-urne-0');
  await scene(page, (s) => { s.player.placeAt(foe.x - 34, foe.y); });
  check('de près, elle se réveille et bondit', await until(page, () => log.states.includes('strike')), await told(page));
  const shut = await until(page, () => foe.state === 'close');
  const guarded = await scene(page, (s) => { const hp = foe.hp; return { on: foe.guards({ kind: 'arme' }, 1), hp }; });
  check('refermée, elle ne craint rien', shut && guarded.on, await told(page));
  check('puis elle rouvre', await until(page, () => foe.state !== 'close' && !foe.guards({ kind: 'arme' }, 1)), await told(page));
},

async guetGirandole() {
  const page = await meet('seuil', 'girandole', 4, { dy: 5 });
  await page.waitForTimeout(1500);
  check('la girandole pend, tant qu’on ne passe pas dessous', await page.evaluate(() => foe.state === 'pend' && Math.abs(foe.y - foe.home.y) < 1), await told(page));
  await scene(page, (s) => { s.player.placeAt(foe.x + 4, 16 * 16); });
  check('elle tombe jusqu’au sol', await until(page, () => foe.state === 'open' && Math.abs(foe.y - foe.ground) < 3), await told(page));
  await shot(page, 'guet-girandole');
  await scene(page, (s) => { s.player.placeAt(foe.x - 90, 16 * 16); });
  check('et remonte se pendre', await until(page, () => foe.state === 'pend' && Math.abs(foe.y - foe.home.y) < 1), await told(page));
  check('sa chaîne suit', await page.evaluate(() => Math.abs(foe.chain.y - (foe.y - 44)) < 1.5 && foe.chain.visible));
},

async guetMatou() {
  const page = await meet('ville', 'matou', 4, { nth: 1 });
  await scene(page, (s) => { s.events.on('update', () => { if (globalThis.look && foe.anims) s.player.face?.(look * Math.sign(foe.x - s.player.x)); }); globalThis.look = 1; });
  await page.waitForTimeout(3000);
  check('le matou n’attaque pas qui le regarde', await page.evaluate(() => !log.states.includes('wind')), await told(page));
  await page.evaluate(() => { globalThis.look = -1; });
  check('dos tourné, il bondit', await until(page, () => log.states.includes('strike')), await told(page));
  await shot(page, 'guet-matou');
},

async guetEffraie() {
  const page = await meet('clocher', 'effraie', -2, { nth: 0 });
  check('l’effraie s’éveille', await until(page, () => foe.state !== 'perche'), await told(page));
  check('et fauche en arc : elle descend, puis remonte', await until(page, () => { if (foe.state === 'strike') globalThis.dive = Math.max(globalThis.dive ?? -1e9, foe.y); return globalThis.dive && foe.state !== 'strike' && foe.y < dive - 24; }, 14000), await told(page));
  await scene(page, () => foe.wound(9999, { dir: 1, push: 90, stagger: 9, kind: 'arme' }));
  check('morte, elle ne traverse pas le plancher', await page.waitForTimeout(900).then(() => scene(page, (s) => !s.terrain.grid.solid(Math.floor(foe.x / 16), Math.floor((foe.y - 4) / 16)))), await told(page));
},

async guetEtancon() {
  const page = await meet('mure', 'etancon', -6);
  await page.waitForTimeout(1200);
  check('l’étançon a l’air d’un étai', await page.evaluate(() => foe.state === 'debout'), await told(page));
  await scene(page, (s) => { s.player.placeAt(foe.x - 44, foe.y); });
  check('il se redresse, et frappe du pied', await until(page, () => log.states.includes('strike')), await told(page));
  check('debout, ses jambes arrêtent la lame ; un coup vers le haut, non', await until(page, () => foe.state === 'patrol') && await scene(page, (s) => { s.player.placeAt(foe.x - 60, foe.home.y); return foe.guards({ kind: 'arme', move: { anim: 'epee-1' } }, 1) && !foe.guards({ kind: 'arme', move: { anim: 'epee-haut' } }, 1); }), await told(page));
  check('le pied planté, il est à portée', await until(page, () => foe.state === 'open' && !foe.guards({ kind: 'arme', move: { anim: 'epee-1' } }, 1)), await told(page));
  await shot(page, 'guet-etancon');
  // Un coup de pied peut le repousser : on se remet dessous jusqu'à ce qu'il s'asseye.
  await scene(page, async (s) => {
    const t = performance.now();
    while (performance.now() - t < 9000 && !log.states.includes('squat')) { if (foe.state === 'patrol') { foe.rest = 0; s.player.placeAt(foe.x + 2, foe.home.y); } await new Promise((r) => setTimeout(r, 60)); }
  });
  check('on se met dessous : il s’assoit', await until(page, () => log.states.includes('squat')), await told(page));
},

async guetRenverse() {
  const page = await meet('envers', 'renverse', -2, { nth: 0 });
  check('le renversé frappe de près', await until(page, () => log.states.includes('strike')), await told(page));
  const flips = await scene(page, async (s) => {
    const was = !!foe.roof; foe.sand = 0; foe.act = null; foe.enter('patrol', 'idle');
    const t = performance.now();
    while (performance.now() - t < 9000 && !!foe.roof === was) { foe.rest = 0; foe.sand = 0; s.player.placeAt(foe.x - 74, foe.home.y); await new Promise((r) => setTimeout(r, 60)); }
    return { was, now: !!foe.roof };
  });
  check('son sable écoulé, il change de plafond', flips.was !== flips.now, JSON.stringify([flips, await told(page)]));
  check('et il y tient debout', await until(page, () => foe.body.blocked[foe.roof ? 'up' : 'down']), await told(page));
  await shot(page, 'guet-renverse');
},
};
