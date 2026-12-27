// L'histoire doit se comprendre : la silhouette de l'ouverture et son retour, « Jusqu'ici… »,
// la page Histoire du carnet, la scène qui suit chaque gardien, et des à-côtés discrets.
import { check, game, openGame, resume, saved, scene, shot, waitState, calm } from '../robot.mjs';
import { arena } from './boss.mjs';

const DAY = 864e5;
/** Retient tout ce que les sous-titres disent, et fait défiler les cinématiques `speed` fois plus vite. */
const listen = (page, key, speed) => page.evaluate(([key, speed]) => {
  globalThis.told = [];
  const line = document.querySelector('.subtitle');
  new MutationObserver(() => { const t = line.textContent.trim(); if (t && told.at(-1) !== t) told.push(t); }).observe(line, { childList: true, characterData: true, subtree: true });
  const { director } = netherion.game.scene.getScene(key), { update } = director;
  director.update = (dt) => { for (let i = 0; i < speed; i++) update.call(director, dt); };
}, [key, speed]);
const speech = (page) => page.evaluate(() => told.join(' | '));
/** Reprend une partie quittée il y a `away`, sans attendre d'avoir la main. */
const comeBack = async (store, away) => {
  const page = await openGame({}, { ...store, playedAt: away ? Date.now() - away : 0 });
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await page.waitForFunction(() => ['playing', 'paused'].includes(netherion.flow.state) && !netherion.flow.moving && !netherion.ui.locked, null, { timeout: 15000 });
  return page;
};
const midway = (more = {}) => game('reliquaire', 60, 40, { playTime: 5400, bosses: ['reine', 'gardien'], items: ['epee', 'cadran-reine', 'cadran-gardien'], abilities: ['onde', 'dash', 'saut', 'griffe'], talks: ['enfant-1', 'scribe-1'], chronicle: ['reveil', 'reine', 'gardien'], ...more });

export default {
  async inconnu() {
    const page = await openGame({});
    await page.keyboard.press('Enter');
    await page.locator('[data-action=newGame]').click();
    await page.locator('[data-mode=histoire]').click();
    await waitState(page, 'intro');
    await listen(page, 'Intro', 5);
    await page.waitForFunction(() => told.at(-1)?.includes('Cent ans'), null, { timeout: 40000 });
    await page.waitForTimeout(250);
    const seen = await page.evaluate(() => { const { stranger: s } = netherion.game.scene.getScene('Intro'); return { lamp: s.lamp, body: s.body.alpha, cloth: s.cloth.alpha }; });
    check('une silhouette, dont on ne voit que la lampe et un bout d’étoffe', seen.lamp > 0.9 && seen.body < 0.1 && seen.cloth > 0.6, JSON.stringify(seen));
    await shot(page, '60-inconnu');
    await page.waitForFunction(() => netherion.flow.state === 'playing', null, { timeout: 40000 });
    const text = await speech(page);
    check('elle dit qui l’on est et quoi faire', ['Si. Moi.', 'Eon', 'cadran', 'rallume les lanternes', 'quatre gardiens', 'à la fin'].every((w) => text.includes(w)), text);
  },

  async epilogue() {
    const page = await resume(game('clocher', 89, 40, { flags: { prologueDone: true, greatDoorOpen: true, treize: true, fosse: true, mure: true, quatorze: true } }));
    await calm(page);
    await page.evaluate(() => { const { scene } = netherion.game.scene.getScene('Game'); scene.launch('Coda'); scene.bringToTop('Coda'); });
    await page.waitForFunction(() => netherion.game.scene.getScene('Coda').director?.active, null, { timeout: 15000 });
    const over = page.evaluate(() => new Promise((done) => { netherion.game.scene.getScene('Coda'); const id = setInterval(() => { const c = netherion.game.scene.getScene('Coda'); if (!c.director.active) { clearInterval(id); done(c.white.alpha); } }, 60); }));
    await listen(page, 'Coda', 4);
    await page.waitForFunction(() => told.at(-1)?.includes('portes ouvertes'), null, { timeout: 40000 });
    await page.waitForTimeout(250);
    check('le jour montre enfin le visage', await page.evaluate(() => { const { stranger: s } = netherion.game.scene.getScene('Coda'); return s.body.alpha === 1 && s.shape.anims.currentAnim.key === 'inconnu-parle'; }));
    await shot(page, '61-epilogue');
    check('l’épilogue finit dans la lumière', await over > 0.98);
    check('elle garde son nom pour la suite', (await speech(page)).includes('derrière les miens'));
  },

  async jusquici() {
    let page = await comeBack(midway(), 3 * DAY);
    check('après trois jours, le jeu rappelle où l’on en est', await page.locator('[data-screen=recap]').isVisible() && await page.evaluate(() => netherion.game.scene.isPaused('Game')));
    await page.waitForTimeout(3200);
    const text = await page.locator('.recap .told').innerText();
    check('qui l’on est, ce qu’on vient d’apprendre, et quoi faire', text.includes('Tu es Eon') && text.includes('corde de trois cents mineurs') && text.includes('quatre éclats'), text);
    check('sans rien dévoiler', !/Aube|c’était toi|fille/.test(text), text);
    await shot(page, '62-jusquici');
    await page.keyboard.press('Enter');
    await waitState(page, 'playing');
    check('une touche, et la partie reprend', await page.evaluate(() => !netherion.game.scene.isPaused('Game') && !netherion.ui.current));
    page = await comeBack(midway(), 60e3);
    check('après une minute, il ne rappelle rien', await page.evaluate(() => netherion.flow.state === 'playing' && !netherion.ui.current));
    page = await comeBack(midway({ chronicle: undefined }), 0);
    check('une partie d’avant le livre a droit au rappel', await page.locator('[data-screen=recap]').isVisible());
    await page.keyboard.press('Escape');
    await waitState(page, 'playing');
    await calm(page);
    await page.waitForTimeout(400);
    check('et ses pages s’écrivent toutes seules', (await page.evaluate(() => netherion.save.data.chronicle.join())) === 'reveil,gardien,reine');
  },

  async livre() {
    const read = async (page) => {
      await page.evaluate(() => { netherion.flow.pause('pause'); netherion.ui.open('story'); });
      return page.evaluate(() => { const out = []; for (const b of document.querySelectorAll('[data-screen=story] .shelf button')) { b.click(); out.push(document.querySelector('[data-screen=story] .page').innerText); } return out.join('\n'); });
    };
    let page = await resume(midway({ playTime: 60 }));
    let text = await read(page);
    await page.locator('[data-screen=story] .shelf button').first().click();
    await shot(page, '63-livre');
    check('la page Histoire raconte ce que l’on a vécu', ['Le réveil', 'La corde coupée', 'La place vide', 'Le roi', 'L’Enfant'].every((w) => text.includes(w)), text);
    check('elle se tait sur le reste', !/Aube|Tu l’as refait|Dévoreur|Porion|c’est toi/i.test(text), text);
    check('elle garde les questions ouvertes', text.includes('Qui tenait la lampe') && /Qu’est devenu le roi\s\?/.test(text) && !text.includes('On sait, maintenant'), text);
    await page.locator('[data-screen=story] .shelf button', { hasText: 'questions' }).click();
    await shot(page, '64-questions');
    page = await resume(game('seuil', 30, 26));
    text = await read(page);
    check('au tout début, une seule page', text.includes('Le réveil') && !text.includes('La corde coupée') && !text.includes('Qu’est devenu le roi'));
    // Chaque page existe, tient debout, et aucune ne se lit avant son heure.
    const book = await page.evaluate(async () => { const { CHAPTERS } = await import('/src/data/chronicle.js'); return CHAPTERS.map((c) => [c.id, c.text.length, c.brief.length, c.title.length]); });
    check('toutes les pages sont écrites', book.length > 20 && book.every(([, a, b, c]) => a === 2 && b > 20 && b < 130 && c > 3), JSON.stringify(book.filter(([, a, b]) => a !== 2 || b >= 130)));
  },

  async lecon() {
    const page = await resume(game('mines', 118, 72, { abilities: ['onde', 'dash', 'saut'], flags: { prologueDone: true, greatDoorOpen: true, 'met-gardien': true }, quests: { silence: 5 }, chronicle: ['reveil'] }), { peace: false });
    await arena(page, 'fight');
    await listen(page, 'Game', 3);
    await page.evaluate(() => { globalThis.news = []; const line = document.querySelector('.news'); new MutationObserver(() => { const t = line.innerText.replace(/\s+/g, ' '); if (news.at(-1)?.[0] !== t) news.push([t, line.classList.contains('minor')]); }).observe(line, { childList: true, subtree: true, attributes: true, characterData: true }); });
    await scene(page, (s) => { const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
    await page.waitForFunction(() => told.at(-1)?.includes('Le roi a donné l’ordre'), null, { timeout: 40000 });
    await page.waitForTimeout(200);
    check('ceux d’avant reviennent à leur place', await scene(page, (s) => s.vision.dream > 0.3 && s.children.list.filter((o) => o.texture?.key === 'ghost' && o.alpha > 0.5).length >= 3));
    await shot(page, '65-lecon');
    await page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy, null, { timeout: 40000 });
    const text = await speech(page);
    check('on dit clairement ce que le gardien portait', text.includes('trois cents mineurs') && text.includes('Le Gardien l’a coupée') && text.includes('au cas où quelqu’un répondrait'), text);
    check('et le monde redevient le monde', await scene(page, (s) => s.vision.dream === 0 && !s.children.list.some((o) => o.texture?.key === 'ghost' && o.alpha > 0.3)));
    await page.waitForTimeout(12000);
    const news = await page.evaluate(() => globalThis.news), at = (w) => news.findIndex(([t]) => t.includes(w));
    check('l’histoire s’annonce avant les à-côtés', at('La corde coupée') >= 0 && news.filter(([, minor]) => minor).every(([t]) => /^(À côté|Nouvelle coiffe)/.test(t)) && (at('À côté') < 0 || at('À côté') > at('La corde coupée')), JSON.stringify(news));
    check('la page est rangée dans la partie', (await saved(page)).chronicle.includes('gardien') || await page.evaluate(() => netherion.save.data.chronicle.includes('gardien')));
  },
};
