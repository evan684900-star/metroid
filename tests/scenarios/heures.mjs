// L'acte II : les régions de la treizième heure, leurs pouvoirs, leurs ennemis et leurs gardiens.
import { REPLIES } from '../../src/data/replies.js';
import { ROOMS } from '../../src/data/rooms/index.js';
import { VOICES } from '../../src/data/treize/voices.js';
import { calm, check, game, landed, resume, route, saved, scene, shot } from '../robot.mjs';
import { arena, duel } from './boss.mjs';
import { put, tableau, trajet } from './regions.mjs';

const OLD = ['gardien', 'reine', 'devoreur', 'silence', 'coeur'];
const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision', 'essor', 'suspens', 'braise', 'double'];
/** Une partie d'après les treize coups. */
export const AFTER = {
  abilities: POWERS, vessels: { vie: 9, echo: 9 }, bosses: OLD, ending: 'chant', weapons: ['epee', 'spectrale', 'lance', 'faux'],
  flags: { 'ronces-seuil': true, treize: true, eveil: true }, items: ['epee'],
};

/** Un gardien de la treizième heure : même combat que les autres, mais il laisse une lettre. */
const keeper = (id, room, x, y, gift, then) => duel(id, { at: [room, x, y], gift }, () => resume(game(room, x, y, { ...AFTER, flags: { ...AFTER.flags, [`met-${id}`]: true } }), { peace: false }), null, then);

/** Après le dernier gardien : le dessin sur le lit, la fin de l'acte, et le jeu qui continue. */
async function dawn(page) {
  await scene(page, (s) => { s.player.placeAt(20.8 * 16, 46 * 16); s.rig.snap(); });
  await route(page, [['until', 500], ['tap', 'KeyE']]);
  await page.waitForTimeout(5200);
  await shot(page, 'h-dessin');
  await page.evaluate(() => { const id = setInterval(() => { if (netherion.flow.state !== 'playing') clearInterval(id); else if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); }, 300); });
  await page.waitForFunction(() => netherion.flow.state === 'ending', null, { timeout: 25000 });
  await page.waitForTimeout(1800);
  await shot(page, 'h-fin');
  check('l’acte se termine, le dessin en main', (await saved(page)).items.includes('aube'), await page.locator('[data-screen=ending] h2').innerText());
  await page.locator('[data-action=keepExploring]').click();
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return netherion.flow.state === 'playing' && !netherion.flow.moving && s.player && !s.busy; }, null, { timeout: 15000 });
  const free = await scene(page, ({ player, room }) => ({ room: room.id, alpha: player.alpha, script: player.script }));
  check('on peut continuer à explorer', free.alpha === 1 && !free.script, JSON.stringify(free));
}

const LETTERS = ['lettre-a', 'lettre-u', 'lettre-b', 'lettre-e'];
const GESTURES = new Set(Object.values(REPLIES).flat().map((r) => r[0]));
/** Va parler à quelqu'un et passe toutes ses pages. */
async function talk(page, room, who) {
  const p = ROOMS[room].people.find((p) => p.who === who);
  await put(page, room, p.x - 1.4, p.y);
  await page.waitForTimeout(350);
  await page.keyboard.press('KeyE');
  for (let n = 0; n < 90; n++) {
    await page.waitForTimeout(130);
    const choices = await page.locator('.talk nav button').allInnerTexts();
    if (choices.length && !GESTURES.has(choices[0])) return true;
    if (choices.length) await page.waitForTimeout(300);          // Eon répond par le premier geste
    if (n > 3 && !(await scene(page, (s) => s.busy))) return true;
    await page.keyboard.press('Enter');
  }
  return false;
}

export default {
trajetHeures: trajet({ ...AFTER, items: ['epee', ...LETTERS] }, 'foret.vents', 'vents.rouage', 'rouage.cathedrale', 'cathedrale.ouest', 'reliquaire.ville', 'ville.theatre', 'theatre.royaume'),
trajetChambre: trajet({ ...AFTER, items: ['epee', ...LETTERS] }, 'seuil.chambre', 'chambre.seuil'),

// Le royaume est fini : l'horloge sonne une fois de trop, et une porte peinte s'ouvre.
async treizeCoups() {
  const { flags: { treize, ...flags }, ...rest } = AFTER, page = await resume(game('foret', 186, 13, { ...rest, flags }));
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); return !s.busy && s.player?.grounded; }, null, { timeout: 30000, polling: 300 });
  check('la treizième heure sonne', (await saved(page)).flags.treize === true);
  const door = () => scene(page, (s) => { const b = s.barriers.list.find((b) => b.data.id === 'heure-vents'); return { opened: !!b.opened, blocks: b.blocks() }; });
  check('la porte peinte attend', (await door()).blocks);
  await route(page, [['go', 190.4]]);
  await page.waitForTimeout(1400);
  await shot(page, 'h-porte');
  check('elle s’ouvre quand on approche', !(await door()).blocks);
  await page.keyboard.down('KeyD');
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').room?.id === 'vents', null, { timeout: 8000 });
  await page.keyboard.up('KeyD');
  check('et mène aux Hauts Vents', await landed(page, 'vents'));
},

// Les quatre pouvoirs de l'acte, là où l'on s'en sert.
async pouvoirsHeures() {
  const page = await resume(game('vents', 73, 123, AFTER));
  await put(page, 'vents', 73, 123.9);
  const rise = await scene(page, async (s) => {
    const { player } = s, key = (type) => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true })), from = player.y; let top = from;
    key('keydown'); await bot.until(260); key('keyup'); await bot.until(120); key('keydown');
    const start = performance.now();
    while (performance.now() - start < 3500) { await new Promise(requestAnimationFrame); top = Math.min(top, player.y); }
    key('keyup');
    return (from - top) / 16;
  });
  await shot(page, 'h-voile');
  check(`le Voile monte avec le vent (${rise.toFixed(0)} tuiles)`, rise > 12);

  await put(page, 'rouage', 33, 46);
  await page.waitForTimeout(600);
  const stopped = await scene(page, async (s) => {
    const spy = () => JSON.stringify(s.machines.presses.map(({ press }) => Math.round(press.image.y)));
    const live = new Set(); for (let i = 0; i < 12; i++) { live.add(spy()); await bot.until(60); }
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyX', key: 'x', bubbles: true }));
    await bot.until(260);
    const active = s.still.active, held = new Set(); for (let i = 0; i < 12; i++) { held.add(spy()); await bot.until(60); }
    return { live: live.size, active, held: held.size };
  });
  await shot(page, 'h-suspens');
  check('le Suspens arrête les presses', stopped.live > 2 && stopped.active && stopped.held === 1, JSON.stringify(stopped));

  await put(page, 'ville', 48, 58);
  await page.waitForTimeout(300);
  const web = () => scene(page, (s) => { const b = s.barriers.list.find((b) => b.data.id === 'toile-1'); return { opened: !!b.opened, burning: s.hearths.burning }; });
  const before = await web();
  await route(page, [['go', 51.6, true], ['go', 53.4, true]]);
  await page.waitForTimeout(500);
  await shot(page, 'h-braise');
  check('la Braise mange la toile d’ombre', !before.opened && (await web()).opened, JSON.stringify([before, await web()]));

  await put(page, 'theatre', 51, 60);
  await page.waitForTimeout(500);
  const gate = () => scene(page, (s) => { const b = s.barriers.list.find((b) => b.data.id === 'grille-foyer'); return b.blocks(); });
  await page.keyboard.press('KeyG');
  await page.waitForTimeout(900);
  await page.keyboard.press('KeyG');
  await page.waitForTimeout(200);
  await route(page, [['go', 64, true]]);
  await page.waitForTimeout(300);
  await shot(page, 'h-double');
  const held = !(await gate());
  await route(page, [['go', 69.4, true]]);
  check('l’écho tient la dalle, la grille s’ouvre, Eon passe', held && await scene(page, (s) => s.player.x > 68 * 16), JSON.stringify(held));

  // Il refait un coup de lame : le coup porte, et l'énergie reste un nombre.
  const blow = await scene(page, async (s) => {
    const { WEAPONS } = await import('/src/data/weapons.js');
    const { combat, player } = s, weapon = WEAPONS.epee, { Rampant } = await import('/src/entities/foes/Rampant.js'), foe = new Rampant(s, player.x / 16 + 3, player.y / 16);
    combat.foes.push(foe);
    foe.hp = foe.maxHp = 999; foe.guards = () => false;
    const before = foe.hp;
    combat.echo({ move: weapon.chain[0], weapon, id: 'epee' }, { x: foe.x - 14, y: foe.body.bottom }, 1, new Set());
    return { hurt: before - foe.hp, echo: player.vitals.echo };
  });
  check('le Double refait un coup, sans dérégler l’Echo', blow?.hurt > 0 && Number.isFinite(blow.echo), JSON.stringify(blow));
},

// Le Facteur, un pli porté, le Maître de chœur et ses petites voix.
async courrier() {
  const page = await resume(game('vents', 26, 123, { ...AFTER, talks: [] }));
  await talk(page, 'vents', 'facteur');
  await calm(page);
  check('le Facteur confie un pli', (await saved(page)).talks.includes('pli-scribe'), JSON.stringify((await saved(page)).talks));
  await talk(page, 'reliquaire', 'scribe');
  for (let n = 0; n < 8 && !(await saved(page)).talks.includes('remis-scribe'); n++) await talk(page, 'reliquaire', 'scribe');
  check('le Scribe le reçoit', (await saved(page)).talks.includes('remis-scribe'), JSON.stringify((await saved(page)).talks));
  const jar = ROOMS.seuil.relics.find((r) => r.id === 'v-seuil-1');
  await put(page, 'seuil', jar.x, Math.ceil(jar.y) + 1);
  await route(page, [['go', jar.x]]);
  await page.waitForTimeout(500);
  await shot(page, 'h-voix');
  check('une petite voix sort de son bocal', (await saved(page)).items.includes('v-seuil-1'));
  await scene(page, (s, voices) => { const { save } = netherion; save.data.items.push(...voices.filter((id) => !save.data.items.includes(id))); save.data.talks.push('chef-1', 'remis-chef'); save.commit(); }, Object.keys(VOICES));
  for (let n = 0; n < 7 && !(await saved(page)).talks.includes('chef-32'); n++) { await talk(page, 'cathedrale', 'chef'); await calm(page); }
  await shot(page, 'h-chef');
  const { talks, owned } = await saved(page);
  check('le chœur au complet, le chef donne sa baguette', talks.includes('chef-32') && owned.includes('compagnon:petite-voix'), JSON.stringify([talks, owned]));
},

// Au Théâtre, on rejoue un gardien déjà vaincu.
async encores() {
  const page = await resume(game('theatre', 176, 56, { ...AFTER, bosses: [...OLD, 'maitre-fil'], talks: ['souffleur-1', 'souffleur-2'] }), { peace: false });
  await scene(page, (s) => { s.combat.harm = () => false; });
  await talk(page, 'theatre', 'souffleur');
  const plays = page.locator('.talk nav button');
  check('le Souffleur propose les pièces déjà jouées', await plays.count() === 7, String(await plays.count()));
  await shot(page, 'h-souffleur');
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  check('le rideau se lève aux Mines', await landed(page, 'mines'));
  check('la partie, elle, n’a pas bougé', (await saved(page)).room === 'theatre');
  await scene(page, (s) => { s.combat.harm = () => false; const { field } = s.arena; s.player.placeAt(field.left + 120, field.floor); s.rig.snap(); });
  check('le gardien rejoue', await arena(page, 'fight'));
  await page.waitForTimeout(1200);
  await shot(page, 'h-encore');
  await scene(page, (s) => { const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
  await page.waitForFunction(() => { if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); const s = netherion.game.scene.getScene('Game'); return s.room?.id === 'theatre' && !s.busy && s.player?.grounded; }, null, { timeout: 30000, polling: 300 });
  check('salut, et retour au Théâtre', (await saved(page)).encores.join() === 'gardien', JSON.stringify((await saved(page)).encores));
},

// Rien de l'acte II ne se montre avant l'heure.
async surprise() {
  const wares = (page) => scene(page, () => { const { stall, STALLS, completion, save } = netherion; return { names: STALLS.flatMap(([id]) => stall(id).goods.map((g) => g.name)), crates: STALLS.map(([id]) => stall(id).crates).join(), done: completion(save.data) }; });
  const { flags: { treize, ...flags }, ...rest } = AFTER;
  const early = await wares(await resume(game('reliquaire', 70, 60, { ...rest, bosses: OLD.slice(0, 4), ending: null, flags })));
  const lately = await wares(await resume(game('reliquaire', 70, 60, AFTER)));
  check('la malle de la treizième heure reste fermée avant l’heure', !early.names.includes('Suie de réverbère') && lately.names.includes('Suie de réverbère'), JSON.stringify([early.crates, lately.crates]));
  check('le royaume s’agrandit d’un coup', lately.done < early.done, JSON.stringify([early.done, lately.done]));
},

nourrice: keeper('nourrice', 'vents', 104, 32, 'lettre-a'),
horloger: keeper('horloger', 'rouage', 38, 28, 'lettre-u'),
allumeur: keeper('allumeur', 'ville', 150, 58, 'lettre-b'),
maitreFil: keeper('maitre-fil', 'theatre', 137, 56, 'lettre-e'),
hier: keeper('hier', 'chambre', 48, 46, 'aube', dawn),

bestiaireVents: tableau(AFTER, 'milan', 'girouette', 'remontoir'),
bestiaireRouage: tableau(AFTER, 'mouche', 'masque', 'reverbere'),

// Une ombre ne se touche qu'à la lumière ; un pantin tient debout par ses fils.
async bestiaireTheatre() {
  const at = (kind) => { const r = Object.values(ROOMS).find((r) => r.foes.some(([k]) => k === kind)), [, x, y] = r.foes.find(([k]) => k === kind); return [r.id, x, y]; };
  const [first, x, y] = at('ombre');
  const page = await resume(game(first, x - 5, y, AFTER), { peace: false });
  const shade = await scene(page, async (s) => {
    const foe = s.combat.foes.filter((f) => f.kind === 'ombre').sort((a, b) => Math.abs(a.x - s.player.x) - Math.abs(b.x - s.player.x))[0], states = new Set(); let hits = 0;
    s.combat.harm = () => { hits++; return false; };
    const dark = !foe.guards(), start = performance.now();
    while (performance.now() - start < 12000 && !hits) { await new Promise(requestAnimationFrame); states.add(foe.state); }
    s.hearths.flame = 6;
    s.player.placeAt(foe.x - 30, foe.y); s.rig.snap();
    await bot.until(400);
    return { dark, lit: !foe.guards(), hits, states: [...states] };
  });
  check('l’ombre ne se blesse qu’à la lumière', !shade.dark && shade.lit, JSON.stringify(shade));
  check('l’ombre frappe', shade.hits > 0, JSON.stringify(shade));
  await shot(page, 'h-ombre');
  const [stage, px, py] = at('pantin');
  await put(page, stage, px - 4, py);
  const doll = await scene(page, async (s) => {
    const foe = s.combat.foes.filter((f) => f.kind === 'pantin').sort((a, b) => Math.abs(a.x - s.player.x) - Math.abs(b.x - s.player.x))[0], states = new Set(); let hits = 0;
    s.combat.harm = () => { hits++; return false; };
    const start = performance.now();
    while (performance.now() - start < 12000 && !hits) { await new Promise(requestAnimationFrame); states.add(foe.state); }
    const held = foe.hp; foe.wound(20, { dir: 1, push: 60, stagger: 1, kind: 'lame', y: foe.y - 20 });
    const strung = held - foe.hp;
    foe.wound(9999, { dir: 1, push: 60, stagger: 9, kind: 'lame', y: foe.y - 20 });
    for (let n = 0; n < 60 && s.combat.foes.includes(foe); n++) await bot.until(60);
    return { hits, strung, states: [...states], left: s.combat.foes.includes(foe) };
  });
  check('le pantin frappe, encaisse et tombe', doll.hits > 0 && doll.strung > 0 && !doll.left, JSON.stringify(doll));
},
};
