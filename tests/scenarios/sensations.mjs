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
// Tombé trop tôt dans les Mines : le voile s'explique, et un simple saut suffit à remonter.
async remonte() {
  const page = await resume(game('mines', 123, 26, { lanterns: ['nef', 'galerie', 'lac', 'vestibule'], zones: ['ruines'], abilities: [], flags: { greatDoorOpen: true } }));
  await calm(page);
  await page.waitForTimeout(1200);
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(1500);
  await page.keyboard.up('KeyA');
  const said = await page.evaluate(() => document.querySelector('.toast')?.textContent ?? '');
  check('un voile fermé dit ce qui manque', /Dash abyssal/.test(said), said);
  await shot(page, '92-voile-ferme');
  const way = await page.evaluate(async () => (await import('/src/data/route.js')).route().way);
  check('la carte dit de remonter le puits', /remonter le puits/.test(way), way);
  const end = await page.evaluate(async (steps) => {
    const scene = netherion.game.scene.getScene('Game'), e = scene.player, held = new Set();
    const key = (code, on) => { if (on === held.has(code)) return; if (on) held.add(code); else held.delete(code); window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code, bubbles: true })); };
    const x = () => e.x / 16, y = () => e.y / 16, frame = () => new Promise((r) => requestAnimationFrame(r)), here = () => netherion.save.data.room === 'mines' && !scene.busy;
    const steer = (to, slack) => { key('KeyD', x() < to - slack); key('KeyA', x() > to + slack); };
    e.setPosition(147 * 16, 26 * 16); scene.combat.foes.forEach((f) => { f.stats = { ...f.stats, sight: 0 }; });
    for (const [from, to, goal] of steps) for (let n = 0; n < 4 && here() && y() > goal + 0.3; n++) {
      for (let f = 0; f < 240 && here() && (Math.abs(x() - from) > 0.3 || Math.abs(e.body.velocity.x) > 20); f++) { steer(from, 0.2); await frame(); }
      key('Space', true);
      for (let f = 0; f < 80 && here(); f++) { steer(to, 0.25); await frame(); if (f > 8 && e.grounded) break; }
      for (const k of [...held]) key(k, false);
      for (let f = 0; f < 8; f++) await frame();
    }
    await new Promise((r) => { setTimeout(r, 1500); });
    return `${netherion.save.data.room} ${x().toFixed(1)},${y().toFixed(1)}`;
  }, [[145, 144, 22], [144.8, 147, 20], [147.5, 147.5, 16], [146.6, 144.6, 14], [144.8, 147, 12], [147.5, 147.5, 10], [147.5, 147.5, 6], [147.5, 147.5, 2], [147.5, 147.5, -2]]);
  check('et un simple saut suffit à remonter au Reliquaire', end.startsWith('reliquaire'), end);
},

// Les gardiens laissent respirer : un peu de vie à chaque phase, des coups qui pèsent moins à force de perdre.
async indulgence() {
  const page = await resume(game('mines', 118, 72, { abilities: ['onde', 'dash'], flags: { greatDoorOpen: true, 'met-gardien': true } }), { peace: false });
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').arena?.fighting, null, { timeout: 25000 });
  const seen = await page.evaluate(async () => {
    const { grit, lost } = await import('/src/systems/Grit.js'), s = netherion.game.scene.getScene('Game'), { boss } = s.arena, { vitals } = s.player, pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
    const blow = () => { s.player.safe = 0; vitals.hp = vitals.maxHp; s.combat.harm(40, s.player.x + 10, { dodged: false }); return vitals.maxHp - vitals.hp; };
    const first = blow(); for (let i = 0; i < 3; i++) lost('gardien'); const later = blow();
    s.player.safe = 99; vitals.hp = 30; boss.sacred = false;
    boss.wound(boss.hp - boss.maxHp * 0.5, { dir: 1, push: 0, stagger: 0, kind: 'coeur' });
    for (let n = 0; n < 40 && vitals.hp <= 30; n++) await pause(50);
    return { first, later, floor: (() => { for (let i = 0; i < 20; i++) lost('gardien'); return grit('gardien'); })(), hp: vitals.hp, wear: boss.wear };
  });
  check('un gardien frappe moins fort, et encore moins après plusieurs défaites', seen.first === 32 && seen.later < seen.first && seen.floor === 0.65, JSON.stringify(seen));
  check('changer de phase rend un peu de vie', seen.wear === 1 && seen.hp > 45, JSON.stringify(seen));
},

// Une erreur au milieu d'une image ne fige pas la partie.
async increvable() {
  const page = await resume(game('reliquaire', 48, 40, { lanterns: ['vestibule'] }), { peace: false });
  await calm(page);
  const after = await page.evaluate(async () => {
    const s = netherion.game.scene.getScene('Game'), told = window.reportError; let heard = 0;
    window.reportError = () => { heard++; };
    s.time.delayedCall(0, () => { throw new Error('exprès'); });
    await new Promise((r) => { setTimeout(r, 400); });
    const from = netherion.save.data.playTime;
    await new Promise((r) => { setTimeout(r, 600); });
    window.reportError = told;
    // Un gardien déjà parti : son dernier effet, en retard, ne doit rien casser.
    const foe = s.combat.foes[0], had = !!foe; let heart = null;
    if (had) { foe.gone = true; await new Promise((r) => { setTimeout(r, 300); }); heart = foe.heart.y; }
    return { heard, played: netherion.save.data.playTime - from, had, heart };
  });
  check('le jeu continue après une erreur, et la signale', after.heard >= 1 && after.played > 0.1, JSON.stringify(after));
  check('un ennemi disparu a encore un cœur pour ses effets', !after.had || Number.isFinite(after.heart), JSON.stringify(after));
},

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
