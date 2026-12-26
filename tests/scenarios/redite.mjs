// Rejouer : les exploits, le chrono, et la Longue Nuit.
import { check, game, resume, scene, calm, shot, saved, waitState, landed } from '../robot.mjs';

const at = (page) => page.evaluate(() => netherion.ui.current);
const SLEEPER = { abilities: ['onde', 'dash', 'saut'], bosses: ['gardien', 'reine', 'devoreur'], kills: 510, flags: { prologueDone: true, greatDoorOpen: true, tutoriel: true } };
const open = async (page) => { await page.evaluate(() => { netherion.flow.pause('bag'); netherion.ui.open('feats'); }); await page.waitForTimeout(300); };
/** Amène Eon au milieu de l'arène et attend le combat numéro `i`. */
async function face(page, i) {
  await page.waitForFunction((i) => { const s = netherion.game.scene.getScene('Game'); return s.dream?.night?.at === i && s.player?.body && !netherion.flow.roaming && !s.busy; }, i, { timeout: 25000 });
  await scene(page, (s) => { const f = s.arena.field; s.player.placeAt((f.left + f.right) / 2 + 70, f.floor); });
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').arena?.state === 'fight', null, { timeout: 20000 });
}

export default {
async exploits() {
  const page = await resume(game('mines', 112, 72, { ...SLEEPER, bosses: ['gardien'] }));
  check('un exploit s’annonce', await page.waitForFunction(() => /exploit/i.test(document.querySelector('.feat.show')?.innerText ?? ''), null, { timeout: 8000 }).then(() => true, () => false));
  await shot(page, 'exploits-annonce');
  await open(page);
  const list = await page.evaluate(() => ({ won: document.querySelectorAll('[data-feat].won').length, all: document.querySelectorAll('[data-feat]').length, kills: document.querySelector('[data-feat=kills]').className }));
  check('la page dit ce qui est fait et ce qui reste', list.won >= 2 && list.all > 25 && list.kills.includes('won'), JSON.stringify(list));
  await page.locator('[data-feat=quatorze]').click();
  check('un exploit secret garde son secret', !/en bas/.test(await page.locator('[data-screen=feats] .page').innerText()));
  await page.locator('[data-night=longue]').click();
  check('trop peu de gardiens : la nuit reste fermée', await page.locator('[data-begin]').count() === 0 && /Encore 2/.test(await page.locator('[data-screen=feats] .page').innerText()));
  // Une autre partie, sur le même appareil, garde les exploits.
  await page.waitForTimeout(500);
  await page.evaluate(() => { localStorage.removeItem('netherion:save'); });
  await page.reload();
  await waitState(page, 'title');
  check('effacer une partie n’efface pas les exploits', await page.evaluate(async () => { const { records } = await import('/src/core/records.js'); return !!records.data.feats.kills; }));
},

async chrono() {
  const page = await resume(game('reliquaire', 30, 40, SLEEPER));
  const shown = () => page.evaluate(() => { const c = document.querySelector('.chrono'); return c.hidden ? null : c.querySelector('b').textContent; });
  check('pas de chrono si on n’a rien demandé', await shown() === null);
  await page.evaluate(async () => { const { settings } = await import('/src/core/settings.js'); settings.set('chrono', 'on'); });
  await page.waitForTimeout(400);
  const first = await shown(); await page.waitForTimeout(1300);
  check('il tourne', first !== null && await shown() !== first, `${first} ${await shown()}`);
  await shot(page, 'chrono');
},

async longueNuit() {
  const page = await resume(game('mines', 112, 72, SLEEPER), { peace: false });
  await calm(page);
  const home = await scene(page, (s) => ({ x: Math.round(s.player.x), y: Math.round(s.player.y), room: s.room.id }));
  await open(page);
  await page.locator('[data-night=longue]').click();
  await page.locator('[data-begin=longue]').click();
  for (let i = 0; i < 3; i++) {
    await face(page, i);
    if (!i) { check('le chrono de la nuit est là', await page.evaluate(() => /1 sur 3/.test(document.querySelector('.chrono:not([hidden])')?.innerText ?? ''))); await shot(page, 'nuit-1'); }
    await scene(page, (s) => { s.arena.boss.wound(99999, { dir: 1, push: 0, stagger: 0, kind: 'arme' }); });
  }
  await page.waitForFunction(() => netherion.flow.state === 'ending' && !netherion.ui.locked, null, { timeout: 25000 });
  check('trois gardiens, puis le bilan', await at(page) === 'night' && /3 sur 3/.test(await page.locator('[data-screen=night]').innerText()) && /record/i.test(await page.locator('[data-screen=night]').innerText()));
  await page.waitForTimeout(700); await shot(page, 'nuit-bilan');
  await page.locator('[data-action=nightOver]').click();
  await landed(page, home.room);
  const back = await scene(page, (s) => ({ x: Math.round(s.player.x), y: Math.round(s.player.y), dream: !!s.dream })), kept = await saved(page);
  check('Eon se réveille où il s’était endormi', Math.abs(back.x - home.x) < 6 && Math.abs(back.y - home.y) < 6 && !back.dream, JSON.stringify([home, back]));
  check('la partie n’a pas bougé, sauf un manteau', kept.bosses.length === 3 && kept.owned?.includes('manteau:veillee'), JSON.stringify([kept.bosses, kept.owned]));
},

async nuitPerdue() {
  const page = await resume(game('mines', 112, 72, SLEEPER), { peace: false });
  await calm(page);
  await open(page);
  await page.locator('[data-night=longue]').click();
  await page.locator('[data-begin=longue]').click();
  await face(page, 0);
  await scene(page, (s) => { s.player.safe = 0; s.player.vitals.hp = 1; s.combat.harm(500, s.player.x - 20); });
  await page.waitForFunction(() => netherion.flow.state === 'ending' && !netherion.ui.locked, null, { timeout: 25000 });
  check('tomber finit la nuit, avec son bilan', /0 sur 3/.test(await page.locator('[data-screen=night]').innerText()), await page.locator('[data-screen=night]').innerText());
  await page.locator('[data-action=nightAgain]').click();
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.dream?.night?.at === 0 && s.player?.body && s.player.vitals.hp > 50 && !netherion.flow.roaming; }, null, { timeout: 25000 }).then(() => check('« Se rendormir » recommence, en pleine forme', true), async () => check('« Se rendormir » recommence, en pleine forme', false, await scene(page, (s) => JSON.stringify([s.dream, s.player?.vitals.hp]))));
},
};
