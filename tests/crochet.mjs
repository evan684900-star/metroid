// La version PC part chez les joueurs sans la poignée `netherion` des robots. Pour l'essayer
// telle quelle, on fait comme un débogueur : on demande au navigateur tous ses objets, et on
// reconnaît ceux du jeu à leur forme.
const FIND = `function () {
  const own = (o, ...keys) => keys.every((k) => Object.prototype.hasOwnProperty.call(o, k));
  let flow, pace;
  for (const o of this) {
    try {
      if (!flow && own(o, 'scenes', 'ui', 'state', 'moving', 'roaming')) flow = o;
      if (!pace && own(o, 'trust', 'dull', 'flat')) pace = o;
    } catch { /* objet d'une autre fenêtre */ }
  }
  if (!flow || !pace) return false;
  globalThis.netherion = { flow, ui: flow.ui, game: flow.scenes.game, pace };
  return true;
}`;

/** Résolue quand `netherion` existe et que le titre est affiché. */
export async function hook(page, ms = 60000) {
  const cdp = await page.context().newCDPSession(page);
  for (const end = Date.now() + ms; ;) {
    const { result: root } = await cdp.send('Runtime.evaluate', { expression: 'Object.prototype' });
    const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: root.objectId, objectGroup: 'crochet' });
    const { result } = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId, functionDeclaration: FIND, returnByValue: true });
    await cdp.send('Runtime.releaseObjectGroup', { objectGroup: 'crochet' });
    if (result.value) break;
    if (Date.now() > end) throw new Error('Le jeu ne se montre pas.');
    await page.waitForTimeout(1000);
  }
  await page.waitForFunction(() => netherion.flow.state === 'title', null, { timeout: ms });
}
