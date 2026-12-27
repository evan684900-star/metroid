// Le robot : il ouvre le jeu, appuie sur de vraies touches et regarde ce qui se passe.
import { createRequire } from 'node:module';
import { AsyncLocalStorage } from 'node:async_hooks';
import { fileURLToPath } from 'node:url';
import { serve } from '../tools/serve.mjs';
import { seal, unseal } from '../src/core/seal.js';

const require = createRequire(import.meta.url);
export let playwright;
try { playwright = require('playwright'); } catch { playwright = createRequire('/')('playwright'); }

const PORT = Number(process.env.PORT ?? 8137);
const SHOTS = process.env.SHOTS;
export const server = await serve(PORT);
export const opened = new AsyncLocalStorage();   // navigateurs ouverts par le scénario en cours
export const errors = [];
export const score = { failures: 0 };
export const check = (name, ok, detail = '') => { if (!ok) score.failures++; console.log(`${ok ? '  ok ' : 'ÉCHEC'}  ${name}${ok ? '' : `  ${detail}`}`); };

/** Une partie déjà avancée ; `more` complète ou remplace. */
export const game = (room, x, y, more = {}) => ({ version: 1, playTime: 60, playedAt: Date.now(), room, position: { x: x * 16, y: y * 16 }, weapons: ['epee'], weapon: 'epee', items: ['epee'], flags: { 'ronces-seuil': true, greatDoorOpen: true, prologueDone: true }, zones: ['ruines', 'reliquaire'], ...more });

/** `peace` : aucun ennemi, pour les parcours où seul le décor compte. `pc` : comme dans l'application, avec cette partie-là. */
export async function openGame(options, store, { peace = true, query, pc, clock } = {}) {
  // Un navigateur par scénario : ils ne se volent pas les images par seconde.
  const browser = await playwright.chromium.launch();
  opened.getStore().push(browser);
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, ...options });
  if (store) await context.addInitScript((d) => localStorage.getItem('netherion:save') ?? localStorage.setItem('netherion:save', JSON.stringify(d)), seal(store));
  if (pc) {
    await context.addInitScript({ path: fileURLToPath(new URL('pont.js', import.meta.url)) });
    await context.addInitScript((d) => { bridge.box.save ??= JSON.stringify(d); }, seal(pc));
  }
  const page = await context.newPage();
  if (clock) await page.clock.install();
  page.on('pageerror', (e) => errors.push(e.stack));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await boot(page, false, query);
  await page.evaluate((on) => netherion.game.registry.set('peace', on), peace);
  return page;
}
/** Ouvre une partie et la reprend, prête à jouer. */
export async function resume(store, options) {
  const page = await openGame({}, store, options);
  await page.keyboard.press('Enter');
  await page.locator('[data-continue]').click();
  await waitState(page, 'playing');
  await page.evaluate(() => { bot.skip = true; });
  return page;
}
export const scene = (page, read, arg) => page.evaluate(([code, a]) => (new Function('s', 'a', `return (${code})(s, a)`))(netherion.game.scene.getScene('Game'), a), [read.toString(), arg]);
export const calm = (page) => page.waitForFunction(() => !netherion.game.scene.getScene('Game').busy, null, { timeout: 30000 });
// Sans carte graphique, l'image fine coûte cher : `?fin=1` l'allège, sauf dans le scénario qui la vérifie.
export async function boot(page, again = false, query = '?fin=1') {
  if (again) await page.reload(); else await page.goto(`http://localhost:${PORT}/${query}#debug`);
  await waitState(page, 'title');
  await page.waitForTimeout(700);
  await page.evaluate(installBot);
}
export const waitState = (page, state) => page.waitForFunction((s) => globalThis.netherion?.flow.state === s && !netherion.flow.moving && !netherion.ui.locked, state, { timeout: 15000 });
/** Attend que la salle `id` soit ouverte, et qu'Eon ait les pieds par terre. */
export const landed = (page, id) => page.waitForFunction((id) => { const s = netherion.game.scene.getScene('Game'); return s.room?.id === id && s.player?.body && !netherion.flow.roaming && !s.busy && s.player.grounded; }, id, { timeout: 25000 }).then(() => true, () => false);
export const shot = (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` });
export const info = (page) => page.evaluate(() => {
  const s = netherion.game.scene.getScene('Game');
  return { x: s.player.x / 16, y: s.player.y / 16, grounded: s.player.grounded, vx: s.player.body.velocity.x, anim: s.player.anims.currentAnim.key, busy: s.busy };
});
export const saved = async (page) => { const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('netherion:save'))); return typeof kept === 'string' ? unseal(kept) : kept; };

/**
 * L'horloge à la main (partie ouverte avec `clock: true`) : le jeu n'avance que quand on le dit, d'une image
 * à la fois, et se comporte pareil sur une machine lente. Renvoie `play(touches, secondes, instants, mesure)`,
 * où une touche est [début, code, durée] et où `mesure` est lue à chacun des `instants`.
 */
export async function handClock(page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 300));
  return async (keys, seconds, times = [], read = () => null, arg) => {
    const frame = (t) => Math.round(t * 62.5), when = keys.flatMap(([t, code, d = 0.05]) => [[frame(t), 'keydown', code], [frame(t + d), 'keyup', code]]), at = new Set(times.map(frame)), out = [];
    for (let f = 0; f <= frame(seconds); f++) {
      const now = when.filter((e) => e[0] === f);
      if (now.length) await page.evaluate((list) => { for (const [, type, code] of list) window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true })); }, now);
      await page.clock.runFor(16);
      if (at.has(f)) out.push(await scene(page, read, arg));
    }
    return out;
  };
}

/** De vrais doigts : `set([id, x, y], …)` pose, déplace ou lève selon ce qui était déjà posé. */
export async function thumbs(page) {
  const cdp = await page.context().newCDPSession(page), down = new Map();
  const send = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
  return {
    async set(...steps) {
      const last = new Map(steps.map((s) => [s[0], s]));
      if ([...down.keys()].some((id) => !last.has(id))) { down.clear(); await send('touchEnd', []); }
      for (const s of steps) { const known = down.has(s[0]); down.set(s[0], s); await send(known ? 'touchMove' : 'touchStart', [...down.values()]); }
    },
  };
}

function installBot() {
  const held = new Set();
  const key = (code, down) => {
    if (held.has(code) === down) return;
    down ? held.add(code) : held.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  };
  const scene = () => netherion.game.scene.getScene('Game');
  const release = () => [...held].forEach((c) => key(c, false));
  const steer = (dx, dead) => { key('KeyD', dx > dead); key('KeyA', dx < -dead); };
  // Pendant une cinématique le robot lâche tout, et la passe si on le lui demande.
  const watch = () => {
    release();
    if (!bot.skip || !netherion.ui.cinema || performance.now() < (bot.nextSkip ?? 0)) return;
    bot.nextSkip = performance.now() + 350;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
  };
  const loop = (step, limit) => new Promise((done) => {
    let start = performance.now();
    const tick = () => {
      if (bot.halt) { release(); done(true); return; }
      if (scene().busy) { start = performance.now(); watch(); requestAnimationFrame(tick); return; }
      const result = step(performance.now() - start);
      if (result !== undefined || performance.now() - start > limit) { release(); done(result ?? false); } else requestAnimationFrame(tick);
    };
    tick();
  });
  globalThis.bot = {
    go: (x, run) => loop(() => {
      const p = scene().player; const dx = x * 16 - p.x;
      key('ShiftLeft', !!run); steer(dx, 3);
      if (Math.abs(dx) <= 4) return true;
    }, 14000),
    // Saute depuis le sol et doit se poser sur la ligne y.
    hop: (x, y, run, from) => loop((t) => {
      const p = scene().player; const dx = x * 16 - p.x;
      key('ShiftLeft', !!run);
      if (from !== undefined && !bot.off) { steer(from * 16 - p.x + Math.sign(dx) * 30, 1); if ((p.x - from * 16) * Math.sign(dx) < 0) return; }
      steer(dx, 4);
      if (!bot.off && p.grounded) { key('Space', true); bot.off = 1; return; }
      if (bot.off === 1 && !p.grounded) bot.off = 2;
      if (p.body.velocity.y > 0) key('Space', false);
      if (bot.off === 2 && p.grounded) { bot.off = 0; return Math.abs(p.y / 16 - y) < 0.15; }
    }, 5000).finally(() => { bot.off = 0; }),
    // Saut acrobatique : `double` et `dash` donnent l'abscisse où les déclencher (`double: true` = au sommet) ; `late` : monte droit avant d'aller vers `x`.
    leap: (x, y, { run = true, from, double, dash, late } = {}) => {
      let stage = 0, dashed = false, doubled = false, held = 0;
      return loop((t) => {
        const p = scene().player, dx = x * 16 - p.x, way = Math.sign(x - (from ?? p.x / 16));
        const past = (at) => (p.x / 16 - at) * way >= 0;
        key('ShiftLeft', !!run && !dashed);
        if (stage === 0) {
          if (from !== undefined && !past(from)) { steer(from * 16 - p.x + way * 30, 1); return; }
          if (p.grounded) { key('Space', true); stage = 1; }
          return;
        }
        if (stage === 1 && !p.grounded) stage = 2;
        if (p.movement.state === 'hang') { key('KeyW', true); return; }
        key('KeyW', false);
        if (!p.phasing) steer(late && !doubled ? 0 : dx, 4);
        if (dash !== undefined && !dashed && past(dash)) { dashed = true; key('KeyL', true); }
        if (double !== undefined && !doubled && stage === 2 && (double === true ? p.body.velocity.y > -20 : past(double) && p.body.velocity.y > -60)) { if (held === 0) { key('Space', false); held = 1; return; } key('Space', true); doubled = true; }
        if (stage === 2 && p.grounded && t > 200) return Math.abs(p.y / 16 - y) < 0.15;
      }, 7000);
    },
    // Tape une touche, tourné du bon côté.
    tap: (code, dir, hold = 60) => new Promise((done) => {
      if (dir) scene().player.face(dir);
      key(code, true);
      setTimeout(() => { key(code, false); setTimeout(() => done(true), 60); }, hold);
    }),
    // Garde une touche appuyée, compté en secondes de jeu : sur une machine chargée, le jeu vit moins vite que la montre.
    hold: (code, dir, seconds) => { let spent = 0; if (dir) scene().player.face(dir); key(code, true); return loop(() => ((spent += scene().tempo ?? 0) >= seconds ? true : undefined), 15000).finally(() => key(code, false)); },
    // Se laisse tomber jusqu'à la ligne y.
    drop: (y) => { let sent = 0; return loop((t) => { const p = scene().player; if (p.grounded && Math.abs(p.y / 16 - y) < 0.15) return true; if (p.grounded && t - sent > 300) { sent = t; key('KeyS', true); } else key('KeyS', false); }, 5000); },
    until: (ms) => new Promise((done) => setTimeout(() => done(true), ms)),
  };
}

export async function route(page, steps) {
  for (const [move, ...args] of steps) {
    const late = new Promise((done) => { setTimeout(done, 40000, false); });          // un robot coincé le dit, au lieu d'attendre toujours
    const ok = await Promise.race([page.evaluate(([m, a]) => bot[m](...a), [move, args]), late]);
    if (!ok) { check(`${move} ${JSON.stringify(args)}`, false, JSON.stringify(await info(page))); await shot(page, 'echec'); return false; }
  }
  return true;
}
