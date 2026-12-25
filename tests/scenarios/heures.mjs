// L'acte II : les régions de la treizième heure, leurs pouvoirs, leurs ennemis et leurs gardiens.
import { ROOMS } from '../../src/data/rooms/index.js';
import { check, game, resume, route, saved, scene, shot } from '../robot.mjs';
import { duel } from './boss.mjs';
import { put, tableau } from './regions.mjs';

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

export default {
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
