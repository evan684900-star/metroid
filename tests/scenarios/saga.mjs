// Les actes III et IV : leurs régions, leurs pouvoirs, leurs lampes, leurs gardiens et leurs deux fins.
import { ROOMS } from '../../src/data/rooms/index.js';
import { calm, check, game, landed, resume, route, saved, scene, shot } from '../robot.mjs';
import { arena, duel } from './boss.mjs';
import { put, tableau, trajet } from './regions.mjs';

const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision', 'essor', 'suspens', 'braise', 'double', 'filin', 'plongee', 'autrefois', 'canari', 'envers', 'gerbe', 'glas', 'faille', 'ricochet'];
const KEEPERS = ['gardien', 'reine', 'devoreur', 'silence', 'coeur', 'nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier', 'porion', 'terril', 'compagnie', 'colere', 'grisou', 'mains', 'grand-silence'];
const ZONES = [...new Set(Object.values(ROOMS).map((r) => r.zone))];          // déjà vues : sinon chaque arrivée joue son film
/** Une partie arrivée là-haut, juste avant le gardien `id` (ou après tout le monde). */
const LIT = Object.values(ROOMS).flatMap((r) => r.lanterns.map((l) => l.id));       // une lanterne neuve s'allume dès qu'on arrive, et retient le robot
export const upstairs = (id = 'grand-silence', more = {}) => ({
  abilities: POWERS, vessels: { vie: 16, echo: 16 }, bosses: KEEPERS.slice(0, KEEPERS.indexOf(id)), ending: 'chanter', weapons: ['epee', 'spectrale', 'lance', 'faux'],
  items: ['epee', 'aube'], zones: ZONES, lanterns: LIT, ...more,
  flags: { 'ronces-seuil': true, treize: true, eveil: true, fosse: true, mure: true, ...more.flags },
});
const keeper = (id, room, x, y, gift, then, fall) => duel(id, { at: [room, x, y], gift }, () => resume(game(room, x, y, upstairs(id, { flags: { [`met-${id}`]: true } })), { peace: false }), null, then, fall);
/** Après la chute : rien à ramasser, mais les grilles s'ouvrent et la salle a de nouveau sa musique. */
const freed = async (page) => check('on peut repartir', await scene(page, (s) => !s.busy && s.arena.gates.every((g) => !g.body || g.body.enable === false || g.t === 0)));

const press = (page, key, wait = 120) => page.keyboard.press(key, { delay: 60 }).then(() => page.waitForTimeout(wait));
const side = (page) => page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return s.player?.body && !s.busy && s.twin && !s.twin.leaving; }, null, { timeout: 8000 });
const where = (page) => scene(page, ({ player, room }) => ({ room: room.id, up: !!room.upside, x: +(player.x / 16).toFixed(1), y: +(player.y / 16).toFixed(1), dead: !!player.dead, ground: !!player.grounded }));

/** Passe le film en cours, et attend que la main soit rendue. */
const skim = (page) => page.evaluate(() => new Promise((done) => { const start = performance.now(), id = setInterval(() => { const s = netherion.game.scene.getScene('Game'); if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); if ((!s.busy && !netherion.ui.cinema) || performance.now() - start > 20000) { clearInterval(id); done(); } }, 260); }));

/** Passe un film jusqu'à la carte de fin. */
async function card(page, title, facts = true) {
  await page.evaluate(() => { const id = setInterval(() => { if (netherion.flow.state !== 'playing') clearInterval(id); else if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); }, 300); });
  await page.waitForFunction(() => netherion.flow.state === 'ending', null, { timeout: 45000 });
  await page.waitForTimeout(1700);
  const seen = await page.evaluate(() => { const box = document.querySelector('[data-screen=ending]'); return { title: box.querySelector('h2').textContent, real: !box.querySelector('.real').hidden, text: box.querySelector('.real').textContent }; });
  check(`la fin : ${title}`, seen.title === title, JSON.stringify(seen.title));
  if (facts) check('elle dit ce qui a vraiment existé', seen.real && /Courrières/.test(seen.text) && /1906/.test(seen.text));
}
/** Le dernier combat, puis la porte. */
async function explore(page) {
  await page.locator('[data-action=keepExploring]').click();
  await page.waitForFunction(() => { const s = netherion.game.scene.getScene('Game'); return netherion.flow.state === 'playing' && !netherion.flow.moving && s.player && !s.busy; }, null, { timeout: 15000 });
  check('on peut continuer à explorer', !(await where(page)).dead);
}
const finale = (lamps) => async () => {
  const page = await resume(game('remontee', 18, 58, upstairs('grand-silence', { items: ['epee', 'aube', ...(lamps ? Array.from({ length: 13 }, (_, i) => `lampe-${i + 1}`) : [])], flags: { 'met-grand-silence': true } })), { peace: false });
  check('le Grand Silence se lève', await arena(page, 'fight'));
  await scene(page, (s) => { s.combat.harm = () => false; const { boss } = s.arena; boss.sacred = false; boss.wound(99999, { dir: 1, push: 0, stagger: 0 }); });
  await card(page, 'La porte est ouverte');
  await shot(page, 's-fin-porte');
  const data = await saved(page);
  check('la fin est gardée', data.bosses.includes('grand-silence') && !!data.flags.portes, JSON.stringify(data.flags));
  await explore(page);
  if (!lamps) return;
  // Treize lampes en poche : on va les raccrocher.
  const { racks: [rack] } = ROOMS.clocher;
  await put(page, 'clocher', rack.x, rack.y);
  await page.waitForTimeout(900);
  for (let n = 0; n < 6 && !(await scene(page, (s) => s.busy)); n++) await press(page, 'KeyE', 400);
  await card(page, 'La chanson entière');
  await shot(page, 's-fin-quatorze');
  check('la vraie fin est gardée', !!(await saved(page)).flags.quatorze);
  await explore(page);
};

const LAMPS = Object.values(ROOMS).flatMap((r) => [...(r.relics ?? []), ...(r.envers?.relics ?? []).map((l) => ({ ...l, up: true }))].filter((l) => l.type === 'lampe').map((l) => ({ ...l, room: r.id })));
/** Va prendre des lampes ; la tête en bas s'il le faut. */
const lamps = (from, to) => async () => {
  const list = LAMPS.slice(from, to), page = await resume(game(list[0].room, list[0].x, list[0].up ? ROOMS[list[0].room].spawn.y : list[0].y, upstairs()));
  for (const l of list) {
    if (l.up) {
      await scene(page, (s, l) => { s.scene.restart({ flipped: { room: l.room, upside: true, kind: 'envers', x: l.x * 16, y: l.y * 16, vx: 0, vy: 0, facing: 1, soar: 0, safe: 0, fight: null, flame: null }, vitals: { hp: 90, echo: 50 } }); }, l);
      await page.waitForTimeout(700);
      await side(page);
    } else await put(page, l.room, l.x - 0.6, l.y);
    await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.grounded, null, { timeout: 5000 }).catch(() => {});
    for (let n = 0; n < 6 && !(await scene(page, (s) => s.busy)); n++) await press(page, 'KeyE', 400);
    await page.evaluate(() => new Promise((done) => { const start = performance.now(), id = setInterval(() => { const s = netherion.game.scene.getScene('Game'); if (netherion.ui.cinema) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true })); if ((!s.busy && performance.now() - start > 800) || performance.now() - start > 20000) { clearInterval(id); done(); } }, 200); }));
    check(`${l.id} se prend (${l.room}${l.up ? ', au plafond' : ''})`, (await saved(page)).items.includes(l.id), JSON.stringify(await where(page)));
  }
};

export default {
trajetLaHaut: trajet(upstairs(), 'chambre.fosse', 'fosse.mer', 'mer.corons', 'corons.clocher', 'clocher.corons'),
trajetMure: trajet(upstairs(), 'fosse.mure', 'mure.envers', 'envers.remontee', 'remontee.envers'),
bestiaireLaHaut: tableau(upstairs('porion'), 'berline', 'escarbille', 'cribleur', 'corneille', 'huissier'),
bestiaireMure: tableau(upstairs('porion'), 'martelet', 'gargouille', 'meche', 'estoupee', 'index', 'chute'),

// Le Filin, la Plongée, et le canari : trois façons de passer où l'on ne passait pas.
async pouvoirsFosse() {
  const page = await resume(game('mer', 20, 76, upstairs()));
  await scene(page, (s) => { const { player } = s; player.placeAt(20.5 * 16, 75.4 * 16); player.body.setVelocity(0, -120); s.rig.snap(); });
  const held = await scene(page, async (s) => {
    const { player } = s; let held = 0;
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true }));
    const t = performance.now(); while (performance.now() - t < 1500) { await new Promise(requestAnimationFrame); if (player.movement.state === 'swing' && s.rings.held) held++; }
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE', key: 'e', bubbles: true }));
    return held;
  });
  await shot(page, 's-filin');
  check('le Filin s’accroche à l’anneau', held > 5 && !(await where(page)).ground, JSON.stringify([held, await where(page)]));

  await put(page, 'reliquaire', 11.5, 40);
  await page.waitForTimeout(1200);
  await calm(page);
  await scene(page, (s) => s.player.placeAt(11.5 * 16, 40 * 16));
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.grounded, null, { timeout: 15000 });
  await page.keyboard.down('KeyS'); await page.waitForTimeout(60);
  await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(80); await page.keyboard.up('ShiftLeft');
  await page.waitForTimeout(260); await shot(page, 's-plongee');
  await page.waitForTimeout(900); await page.keyboard.up('KeyS');
  const below = await where(page);
  check('la Plongée traverse le schiste', below.y > 45 && !below.dead, JSON.stringify(below));
  // Une longue nage : le filet qui sort Eon de la pierre ne doit pas repêcher un plongeur.
  await put(page, 'mer', 66.5, 55);
  await calm(page);
  await page.waitForFunction(() => netherion.game.scene.getScene('Game').player.grounded, null, { timeout: 15000 });
  await page.keyboard.down('KeyS'); await page.waitForTimeout(60);
  await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(80); await page.keyboard.up('ShiftLeft');
  await page.waitForTimeout(1500);
  const deep = await scene(page, ({ player }) => ({ y: +(player.y / 16).toFixed(1), state: player.movement.state }));
  await page.keyboard.up('KeyS');
  check('on nage longtemps dans la Mer Noire', deep.state === 'dive' && deep.y > 62, JSON.stringify(deep));

  const { barriers } = ROOMS.vents, bell = barriers.find((b) => b.type === 'sonnette');
  await put(page, 'vents', bell.bell.x + 0.1, bell.y);
  await page.waitForTimeout(700); await calm(page);
  await scene(page, (s, x) => { s.player.placeAt(x * 16, s.player.y); s.rig.snap(); }, bell.bell.x + 0.1);
  const door = () => scene(page, (s, id) => { const b = s.barriers.list.find((b) => b.data.id === id); return !!b.opened; }, bell.id);
  const before = await door();
  await page.keyboard.down('KeyW'); await page.waitForTimeout(60); await press(page, 'KeyT', 60); await page.keyboard.up('KeyW');
  await page.waitForTimeout(2400);
  await shot(page, 's-canari');
  check('le canari sonne la clochette, et la porte s’ouvre', !before && await door(), JSON.stringify(await where(page)));
},

// Basculer : le même endroit cent ans plus tôt, puis le même la tête en bas.
async bascules() {
  const { spawn } = ROOMS.corons, page = await resume(game('corons', spawn.x, spawn.y, upstairs()));
  const from = await where(page);
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(500);
  const past = await where(page);
  await shot(page, 's-autrefois');
  check('Autrefois : même place, cent ans plus tôt', past.room === 'corons-jadis' && Math.abs(past.x - from.x) < 2 && !past.dead, JSON.stringify([from, past]));
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(500);
  check('et retour', (await where(page)).room === 'corons', JSON.stringify(await where(page)));

  await put(page, 'mure', 190, 36);
  await page.waitForTimeout(1200);
  await calm(page);
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(900);
  const roof = await where(page);
  await shot(page, 's-envers');
  check('l’Envers : le plafond devient le sol', roof.up && !roof.dead, JSON.stringify(roof));
  const x = roof.x;
  await page.keyboard.down('KeyD'); await page.waitForTimeout(450); await page.keyboard.up('KeyD');
  check('on y marche', (await where(page)).x - x > 1, JSON.stringify([x, await where(page)]));
  await page.keyboard.down('KeyA'); await page.waitForTimeout(450); await page.keyboard.up('KeyA');
  await page.waitForTimeout(300);
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(700);
  const back = await where(page);
  check('et l’on retombe sur ses pieds', !back.up && !back.dead && back.room === 'mure', JSON.stringify(back));

  // Là-haut, une porte ne mène nulle part : on s'y cogne, on n'en tombe pas.
  await scene(page, (s) => { s.player.placeAt(196.5 * 16, 36 * 16); s.rig.snap(); });
  await page.waitForTimeout(300);
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(700);
  await page.keyboard.down('KeyD'); await page.waitForTimeout(1400); await page.keyboard.up('KeyD');
  const edge = await where(page);
  check('à l’Envers, une porte n’est qu’un creux', edge.up && edge.ground && edge.x < 199.2 && edge.x > 197, JSON.stringify(edge));
},

// Basculer ne refait pas la salle : les morts le restent, les vivants attendent où ils étaient, et ce qui meublait la salle pend au plafond.
async enversMeuble() {
  const page = await resume(game('mines', 30, 72, upstairs(undefined, { items: ['epee', 'aube', 'o-listes'] })), { peace: false });
  await page.waitForTimeout(600);
  const state = () => scene(page, (s) => ({ up: !!s.room.upside, foes: s.combat.foes.filter((f) => !f.dead).map((f) => [f.index, Math.round(f.x), Math.round(f.hp)]), whole: s.breakables.list.filter((p) => p.whole).length, all: s.breakables.list.length }));
  await scene(page, (s) => {
    s.combat.harm = () => false;
    const [dead, hurt] = s.combat.foes.filter((f) => !f.floats && !f.buried);
    dead.wound(99999, { dir: 1, push: 0, stagger: 0 });
    hurt.hp = 7; hurt.body.reset(hurt.x + 20, hurt.y);
    window.tracked = { dead: dead.index, hurt: hurt.index, x: Math.round(hurt.x) };
    s.breakables.strike(s.breakables.list[0].area, new Set());
  });
  await page.waitForTimeout(500);
  const before = await state(), mark = await page.evaluate(() => window.tracked);
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(700);
  const over = await state();
  await shot(page, 's-envers-meuble');
  check('à l’Envers, le décor est toujours là, au plafond', over.up && over.all === before.all && over.whole === before.whole, JSON.stringify([before.all, before.whole, over.all, over.whole]));
  const hung = await scene(page, (s) => s.children.list.filter((o) => o.flipY && /^coffre/.test(o.texture?.key)).map((o) => o.texture.key));
  check('les coffres aussi, ouverts s’ils l’étaient', hung.includes('coffre-ouvert') && hung.includes('coffre'), JSON.stringify(hung));
  await press(page, 'KeyV', 900); await side(page); await page.waitForTimeout(300);
  const back = await state(), hurt = back.foes.find(([i]) => i === mark.hurt);
  check('l’ennemi abattu ne revient pas', !back.up && back.foes.length === before.foes.length && !back.foes.some(([i]) => i === mark.dead), JSON.stringify([before.foes.length, back.foes.length]));
  check('l’ennemi blessé est resté blessé, au même endroit', hurt?.[2] === 7 && Math.abs(hurt[1] - mark.x) < 60, JSON.stringify([hurt, mark]));
  check('ce qui est cassé l’est encore', back.whole === before.whole && back.whole < back.all, JSON.stringify([before.whole, back.whole]));
},

// L'Envers n'est pas un passe-partout : ce qui barre la route la barre aussi au plafond, et le même pouvoir l'ouvre des deux côtés.
async enversBarre() {
  const page = await resume(game('foret', 40, 65, upstairs(undefined, { flags: {}, items: ['epee', 'aube', 'o-listes'] })));
  const head = async (id, abilities, x, facing = 1) => {
    const room = Object.values(ROOMS).find((r) => r.barriers?.some((b) => b.id === id)), b = room.barriers.find((b) => b.id === id);
    await scene(page, (s, [flipped, abilities]) => { netherion.save.data.abilities = abilities; s.scene.restart({ flipped, vitals: { hp: 90, echo: 90 } }); },
      [{ room: room.id, upside: true, kind: 'envers', x: x * 16, y: (room.height - b.y + b.h) * 16, vx: 0, vy: 0, facing, soar: 0, safe: 0, fight: null, flame: null }, abilities]);
    await page.waitForTimeout(700); await side(page); await page.waitForTimeout(500);
    return b;
  };
  const past = (b) => scene(page, (s, b) => (s.player.x < (b.x + b.w) * 16 ? 'passé' : 'bloqué'), b);
  const walk = async (ms, key = 'KeyA') => { await page.keyboard.down(key); await page.waitForTimeout(ms); };
  const CHOEUR = ROOMS.cathedrale.barriers.find((b) => b.id === 'cicatrice-choeur').x - 2.5;
  let b = await head('voile-palais', POWERS.filter((p) => p !== 'dash'), 117, -1);
  await walk(900); await press(page, 'KeyL', 500); await page.keyboard.up('KeyA');
  check('au plafond, un voile arrête qui n’a pas le Dash', await past(b) === 'bloqué', JSON.stringify(await where(page)));
  b = await head('voile-palais', POWERS, 117, -1);
  await walk(300); await press(page, 'KeyL', 500); await page.keyboard.up('KeyA');
  check('avec le Dash, il se traverse', await past(b) === 'passé', JSON.stringify(await where(page)));
  await head('cicatrice-choeur', POWERS.filter((p) => p !== 'griffe'), CHOEUR);
  await walk(700, 'KeyD'); await page.keyboard.up('KeyD'); await press(page, 'KeyC', 700);
  check('une cicatrice tient aussi sans la Griffe', !(await saved(page)).flags['cicatrice-choeur'] && (await where(page)).x < CHOEUR + 2.5, JSON.stringify(await where(page)));
  await head('cicatrice-choeur', POWERS, CHOEUR);
  await walk(700, 'KeyD'); await page.keyboard.up('KeyD'); await press(page, 'KeyC', 900);
  check('la Griffe l’ouvre, des deux côtés d’un coup', !!(await saved(page)).flags['cicatrice-choeur'], JSON.stringify(await where(page)));
  await head('herse-cloitre', POWERS, 115.5);
  await press(page, 'KeyR', 1500);
  check('une herse se lève en chantant devant son cristal, même à l’envers', !!(await saved(page)).flags['herse-cloitre'], JSON.stringify(await where(page)));
  await shot(page, 's-envers-barre');
},

// Trois coups contre un mur qui sonne creux : celui de la Chambre, puis celui de la Fosse.
async mursCreux() {
  const page = await resume(game('chambre', 9, 46, upstairs('porion', { flags: { fosse: false, mure: false } })));
  for (const [room, type, flag] of [['chambre', 'creux', 'fosse'], ['fosse', 'scelle', 'mure']]) {
    const wall = ROOMS[room].barriers.find((b) => b.type === type), side = 1;
    await scene(page, (s, flag) => { if (flag === 'mure') netherion.save.data.flags.mure = true; }, flag);
    await put(page, room, wall.x + wall.w / 2 + side * 2.2, wall.y);
    await page.waitForTimeout(500);
    await scene(page, (s, side) => s.player.face(-side), side);
    for (let n = 0; n < 9 && !(await scene(page, (s) => s.busy)); n++) await press(page, 'KeyJ', 420);
    await page.waitForTimeout(2600);
    await shot(page, `s-mur-${type}`);
    await skim(page);
    const open = await scene(page, (s, id) => !!s.barriers.list.find((b) => b.data.id === id).opened, wall.id);
    check(`le mur ${type} tombe au troisième coup`, open && !!(await saved(page)).flags[flag], JSON.stringify(await where(page)));
  }
},

// Le râtelier de la Fosse 13 : douze jetons à raccrocher.
async jetons() {
  const { racks: [rack] } = ROOMS.fosse, page = await resume(game('fosse', rack.x, rack.y, upstairs('grand-silence', { items: ['epee', 'aube', ...Array.from({ length: 12 }, (_, i) => `jeton-${i + 1}`)] })));
  for (let n = 0; n < 6 && !(await scene(page, (s) => s.busy)); n++) await press(page, 'KeyE', 400);
  await page.waitForTimeout(6500);
  await shot(page, 's-jetons');
  await skim(page);
  const data = await saved(page);
  check('les douze jetons sont raccrochés', data.talks.includes('jetons-rendus') && data.charms.includes('equipe'), JSON.stringify([data.talks, data.charms]));
},

lampes1: lamps(0, 4), lampes2: lamps(4, 8), lampes3: lamps(8, 13),

porion: keeper('porion', 'fosse', 56, 42, 'jeton-13'),
terril: keeper('terril', 'mer', 176, 30, null, freed),
compagnie: keeper('compagnie', 'corons', 174, 30, 'o-registre'),
// Elle ne tombe que si l'on reste près d'elle sans rien faire ; puis l'aube, et la carte de l'acte III.
colere: keeper('colere', 'clocher', 32, 40, null, explore, (page) => card(page, 'Là-haut', false)),
grisou: keeper('grisou', 'mure', 57, 62, null, freed),
mains: keeper('mains', 'envers', 30, 48, null, freed),
finPorte: finale(false),
finQuatorze: finale(true),
};
