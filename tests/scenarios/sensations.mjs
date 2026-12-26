// Ce qu'on a dans les mains : des touches qui répondent tout de suite, un saut qu'on garde appuyé,
// une tenue qui suit le corps, des ennemis qui reprennent leur souffle.
import { calm, check, game, resume, scene, shot } from '../robot.mjs';

const RELIQUAIRE = (more = {}) => game('reliquaire', 30, 40, { lanterns: ['nef', 'vestibule'], ...more });

/** Une touche, comme si on la pressait entre deux images. */
const TOOLS = () => {
  globalThis.mains = {
    s: netherion.game.scene.getScene('Game'),
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    frame() { return new Promise((r) => this.s.events.once('postupdate', r)); },
    key(code, on) { window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: 'x', bubbles: true })); },
    pad: { index: 0, id: 'xbox', connected: true, axes: [0, 0, 0, 0], mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) },
    push(n, on) { this.pad.buttons[n] = { pressed: on, value: on ? 1 : 0 }; },
    async rest() { for (const k of ['Space', 'KeyD', 'ShiftLeft']) this.key(k, false); this.push(0, false); await this.wait(650); this.s.player.placeAt(480, 640); await this.wait(250); },
  };
};

export default {
// « Je suis bloqué » : la carte, le journal et Dame Mitaine disent où aller.
async perdu() {
  const page = await resume(game('reliquaire', 30, 40, { lanterns: ['nef', 'galerie', 'lac', 'vestibule'], zones: ['ruines'], explored: { seuil: [0, 1], reliquaire: [0, 1] }, talks: ['mitaine-1'], flags: { greatDoorOpen: true } }));
  await calm(page);
  await page.waitForTimeout(1000);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(400);
  const map = await page.evaluate(() => ({ way: document.querySelector('.where .way')?.textContent, at: netherion.ui.notebook.map.route.at.x, legend: document.querySelector('.legend').textContent }));
  check('la carte dit où aller, en clair', /autel de l’Onde/.test(map.way) && map.at === 79 && /Prochaine étape/.test(map.legend), JSON.stringify(map));
  await shot(page, '91-perdu-carte');
  await page.evaluate(() => netherion.ui.open('quests'));
  await page.waitForTimeout(250);
  const told = await page.evaluate(() => document.querySelector('[data-screen=quests] .way')?.textContent);
  check('le journal aussi', /autel de l’Onde/.test(told ?? ''), String(told));
  await shot(page, '91-perdu-journal');
  // Chaque étape de l'histoire a son chemin, et chaque chemin mène quelque part.
  const holes = await page.evaluate(async () => {
    const { QUEST, HOUR, ABOVE, WHOLE } = await import('/src/data/story.js'), { route } = await import('/src/data/route.js'), { save } = netherion, bad = [];
    const { ROOMS } = await import('/src/data/rooms/index.js'), saved = JSON.stringify(save.data);
    for (const [act, list] of [[1, QUEST], [2, HOUR], [3, ABOVE], [4, WHOLE]]) list.forEach((step, i) => {
      if (step.last) return;
      save.data.flags = { treize: act > 1, fosse: act > 2, mure: act > 3 }; save.data.lanterns = [];
      const before = list.slice(0, i).map((q) => q.done), own = step.done;
      list.slice(0, i).forEach((q) => { q.done = () => true; }); step.done = () => false;
      try { const r = route(); if (!r || !r.way || /undefined/.test(r.way)) bad.push(`${step.text} : pas de chemin`); else if (r.at && !(r.at.room && r.at.x >= 0 && r.at.x <= r.at.room.width && r.at.y >= 0 && r.at.y <= r.at.room.height)) bad.push(`${step.text} : hors de la salle`); else if (!r.at && !/lampe/.test(r.way)) bad.push(`${step.text} : nulle part`); } catch (e) { bad.push(`${step.text} : ${e.message}`); }
      list.slice(0, i).forEach((q, k) => { q.done = before[k]; }); step.done = own;
    });
    Object.assign(save.data, JSON.parse(saved));
    return { bad, rooms: Object.keys(ROOMS).length };
  });
  check('chaque étape de l’histoire a son chemin', !holes.bad.length, holes.bad.join(' | '));
},

async appuis() {
  const page = await resume(RELIQUAIRE());
  await calm(page);
  await page.waitForTimeout(1200);
  await page.evaluate(TOOLS);
  const r = await page.evaluate(async () => {
    const m = mains, { player: e } = m.s, out = { clavier: [], manette: [] };
    const lag = async (press) => { const { y } = e; press(true); let n = 0; while (e.y === y && n < 30) { await m.frame(); n++; } press(false); return n; };
    for (let i = 0; i < 3; i++) { await m.rest(); await m.frame(); out.clavier.push(await lag((on) => m.key('Space', on))); }
    navigator.getGamepads = () => [m.pad];
    for (let i = 0; i < 3; i++) { await m.rest(); await m.frame(); out.manette.push(await lag((on) => m.push(0, on))); }
    out.gel = 0;
    for (let i = 0; i < 3; i++) {
      await m.rest(); await m.frame();
      m.s.effects.hold(0.16); await m.wait(30); m.push(0, true); await m.wait(60); m.push(0, false);
      let up = 0; for (let k = 0; k < 16; k++) { await m.frame(); up = Math.max(up, 640 - e.y); }
      if (up > 3) out.gel++;
    }
    navigator.getGamepads = () => [];
    return out;
  });
  check('un appui au clavier se voit dès l’image suivante', r.clavier.every((n) => n <= 1), JSON.stringify(r.clavier));
  check('à la manette aussi', r.manette.every((n) => n <= 1), JSON.stringify(r.manette));
  check('un bouton pressé pendant un arrêt sur image n’est jamais perdu', r.gel === 3, `${r.gel} sur 3`);
},

async sautgarde() {
  const page = await resume(RELIQUAIRE());
  await calm(page);
  await page.waitForTimeout(1200);
  await page.evaluate(TOOLS);
  const r = await page.evaluate(async () => {
    const m = mains, { player: e } = m.s;
    const jump = async (codes, hold) => {
      await m.rest(); e.placeAt(320, 640); await m.wait(250);
      for (const c of codes) m.key(c, true);
      await m.wait(350);
      const { x, y } = e, t = performance.now(); let top = 0;
      m.key('Space', true); await m.frame(); await m.frame();
      while ((!e.grounded || performance.now() - t < 90) && performance.now() - t < 3000) { if (performance.now() - t > hold) m.key('Space', false); top = Math.max(top, y - e.y); await m.frame(); }
      for (const c of codes) m.key(c, false);
      m.key('Space', false);
      return { far: Math.round(e.x - x), top: Math.round(top) };
    };
    return { garde: await jump(['KeyD'], 3000), maj: await jump(['KeyD', 'ShiftLeft'], 3000), bref: await jump(['KeyD'], 30) };
  });
  check('garder saut appuyé suffit pour aller loin, sans Maj', r.garde.far > 110 && r.garde.far > r.maj.far * 0.88, JSON.stringify(r));
  check('et pour aller haut', r.garde.top >= r.maj.top - 3 && r.garde.top > 55, JSON.stringify(r));
  check('un appui bref reste un petit saut', r.bref.far < r.garde.far * 0.75 && r.bref.top < r.garde.top * 0.8, JSON.stringify(r));
},

async tenue() {
  const page = await resume(RELIQUAIRE({ worn: { coiffe: 'hiver', manteau: 'neige' }, owned: ['coiffe:hiver', 'manteau:neige'] }));
  await calm(page);
  await page.waitForTimeout(1200);
  await page.evaluate(TOOLS);
  const r = await page.evaluate(async () => {
    const m = mains, { s } = m, { player: e } = s, { ART } = await import('/src/art/manifest.js'), out = { worst: 0, lag: 0, seen: 0, tilts: new Set() };
    const look = () => {
      const f = e.figure, { sprite } = e.hat, name = Number(f.frame.name), sheet = f.texture.key.startsWith('coups-') ? ART.arms[f.texture.key.slice(6)] : ART.eon, head = sheet.heads[name];
      if (!sprite.visible || !head) return;
      out.seen++;
      out.lag = Math.max(out.lag, Math.abs(f.x - (e.body.position.x + e.body.halfWidth)));
      out.worst = Math.max(out.worst, Math.abs(sprite.x - (f.x + head[0] * (f.flipX ? -1 : 1))));
      out.tilts.add(sprite.frame.name);
    };
    s.events.on('postupdate', look);
    for (const [way, other] of [['KeyD', 'KeyQ'], ['KeyA', 'KeyD']]) {
      m.key(way, true); await m.wait(400); m.key('ShiftLeft', true); await m.wait(400); m.key('KeyL', true); await m.wait(300); m.key('KeyL', false); m.key('ShiftLeft', false); m.key(way, false); m.key(other, false);
      for (let i = 0; i < 3; i++) { m.key('KeyJ', true); await m.wait(60); m.key('KeyJ', false); await m.wait(260); }
    }
    s.events.off('postupdate', look);
    const pinned = (key) => Object.values(s.textures.get(key).frames).every((f) => f.customPivot);
    return { ...out, tilts: out.tilts.size, pinned: ['eon', e.arms.texture.key, ...new Set(s.combat.foes.map((f) => f.texture.key))].filter((k) => !pinned(k)) };
  });
  check('la coiffe reste sur la tête, quoi qu’Eon fasse', r.seen > 60 && r.worst < 0.6 && r.lag < 0.6, JSON.stringify(r));
  check('elle penche au fil des pas', r.tilts > 2, `${r.tilts} images`);
  check('retournée, chaque image pivote autour de ses pieds', !r.pinned.length, r.pinned.join(' '));
  await shot(page, '90-tenue');
},

async souffle() {
  const page = await resume(game('seuil', 74.6, 34, { lanterns: ['nef', 'vestibule'] }));
  await calm(page);
  await page.evaluate(TOOLS);
  const r = await page.evaluate(async () => {
    const m = mains, { s } = m, { player: e, combat } = s, { spawnFoe } = await import('/src/entities/foes/index.js').catch(() => ({}));
    if (!spawnFoe) return { missing: true };
    for (const f of combat.foes) f.destroy();
    combat.foes = [];
    for (const dx of [-3, 3, 4]) { const f = spawnFoe(s, ['chevalier', e.x / 16 + dx, e.y / 16]); s.terrain.collideWith(f); f.noticed = true; combat.foes.push(f); }
    e.hurt = () => {}; combat.harm = () => false;
    const starts = [], begin = combat.starts.bind(combat);
    combat.starts = (...a) => { starts.push(s.time.now); return begin(...a); };
    const t = performance.now();
    while (performance.now() - t < 9000) { e.vitals.hp = e.vitals.maxHp; e.safe = 0; await m.wait(50); }
    return { n: starts.length, gap: Math.min(...starts.slice(1).map((v, i) => v - starts[i])) };
  });
  check('trois chevaliers attaquent, mais chacun son tour', r.n >= 3 && r.gap > 500, JSON.stringify(r));
},
};
