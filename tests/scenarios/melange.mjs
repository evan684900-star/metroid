// Le Grand Mélange et le bestiaire.
import { boot, calm, check, game, openGame, resume, saved, scene, shot, waitState } from '../robot.mjs';
import { AGE, mend, deal, needs, within } from '../../src/data/mix/shuffle.js';
import { KEYS, PLACES } from '../../src/data/mix/places.js';
import { prize, TREASURE_IDS } from '../../src/data/mix/prizes.js';

const ui = (page) => page.evaluate(() => netherion.ui.current);
/** Pose Eon devant chaque cachette et l'ouvre pour de vrai. */
async function empty(page, ids) {
  for (const id of ids) {
    const { relic: { x, y, type } } = PLACES.find((p) => p.id === id);
    await scene(page, (s, [x, y]) => { s.player.placeAt(x * 16, y * 16 - 1); }, [x, y + (type === 'souvenir' ? 0.9 : 0)]);
    const press = type !== 'eclat' && type !== 'bocal';          // un souvenir au-dessus du vide se prend au vol
    for (let i = 0; press && i < 12 && !await scene(page, (s) => s.busy); i++) { await page.waitForTimeout(150); await page.keyboard.press('KeyE'); await page.waitForTimeout(60); }
    await page.waitForFunction((id) => netherion.save.data.items.includes(`@${id}`), id, { timeout: 9000 }).catch(() => {});
    await page.waitForTimeout(250);
    for (let i = 0; i < 60 && await scene(page, (s) => s.busy || s.story.wonders.length > 0); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(180); }
  }
}

export default {
// Choisir sa partie, taper une graine, la retrouver sur sa carte.
async melange() {
  const page = await openGame({});
  await page.keyboard.press('Enter');
  await page.locator('[data-action=newGame]').click();
  await page.locator('[data-mode=melange]').click(); await page.waitForTimeout(150);
  const first = await page.locator('.seed input').inputValue();
  await page.locator('[data-again]').click();
  check('une graine est proposée, et on peut en tirer une autre', await ui(page) === 'seed' && /^\S+ \S+ \d+$/.test(first) && first !== await page.locator('.seed input').inputValue(), first);
  await page.locator('.seed input').click(); await page.keyboard.press('Control+A'); await page.keyboard.type('Pas à MOI, 7 ! ', { delay: 15 });
  check('on peut taper toutes les lettres', await page.locator('.seed input').inputValue() === 'Pas à MOI, 7 ! ' && await ui(page) === 'seed');
  await page.keyboard.press('Escape');
  check('Échap revient au choix', await ui(page) === 'mode');
  await page.locator('[data-mode=melange]').click(); await page.locator('.seed input').fill('Pas à MOI, 7 ! ');
  await page.locator('.seed input').press('Enter');
  await waitState(page, 'intro');
  const { mix, lanterns } = await saved(page);
  check('une flamme attend déjà, pour revenir de partout', lanterns.join() === 'nef');
  check('la même graine donne le même mélange', mix.seed === 'pas à moi 7' && JSON.stringify(mix.table) === JSON.stringify(deal('pas à moi 7').table));
  await boot(page, true); await page.keyboard.press('Enter');
  await page.locator('[data-load]').click();
  check('la carte de la partie montre la graine', /pas à moi 7/.test(await page.locator('.parties').first().innerText()));
},

// Deux mille graines : tout est là une fois, et tout se rejoint.
async tirages() {
  const lost = [], twice = [], first = new Set(), where = new Map();
  for (let i = 0; i < 2000; i++) {
    const { table } = deal(`essai ${i}`), mine = new Set(), powers = new Set(), words = Object.values(table).filter((w) => !w.startsWith('grelots:'));
    if (new Set(words).size !== words.length || TREASURE_IDS.some((id) => !words.includes(id)) || PLACES.some((p) => !table[p.id])) twice.push(i);
    for (let more = true; more;) { more = false; for (const p of PLACES) if (!mine.has(p.id) && within(p.id, powers)) { mine.add(p.id); const { power } = prize(table[p.id]); if (power) powers.add(power); more = true; } }
    if (mine.size !== PLACES.length || KEYS.some((k) => !powers.has(k))) lost.push(i);
    first.add(prize(table.epee).weapon); where.set(Object.entries(table).find(([, w]) => w === 'dash')[0], true);
  }
  check('chaque trésor est rangé, une seule fois', !twice.length, twice.slice(0, 5).join());
  check('aucune graine n’est une impasse', !lost.length, `${lost.length} : ${lost.slice(0, 5)}`);
  check('l’arme de la pierre change', first.size > 6 && !first.has('arc') && !first.has('cadran'), [...first].join());
  check('le Dash voyage', where.size > 12, `${where.size} cachettes`);
  check('chaque cachette a sa logique', PLACES.every((p) => needs(p.id).length));
  // Une vieille partie où le Dash dort derrière un voile : on le remet à portée, même si tout le reste est déjà vidé.
  const swap = (table, word, to) => { const from = Object.keys(table).find((id) => table[id] === word); [table[from], table[to]] = [table[to], table[from]]; return table; };
  const shut = PLACES.find((p) => needs(p.id).every((set) => set.includes('dash'))).id;
  for (const swept of [false, true]) {
    const table = swap(deal('essai').table, 'dash', shut), words = Object.values(table).sort().join(), abilities = [], items = swept ? PLACES.filter((p) => within(p.id, new Set())).map((p) => `@${p.id}`) : [];
    for (const id of items) { const { power } = prize(table[id.slice(1)]); if (power) abilities.push(power); }
    mend({ mix: { seed: 'essai', table }, abilities, items });
    const have = new Set(abilities); for (let more = true; more;) { more = false; for (const p of PLACES) { const { power } = prize(table[p.id]); if (power && !have.has(power) && !items.includes(`@${p.id}`) && within(p.id, have)) { have.add(power); more = true; } } }
    check(`une partie d’avant se débloque toute seule${swept ? ', même déjà fouillée' : ''}`, KEYS.every((k) => have.has(k)) && Object.values(table).sort().join() === words, KEYS.filter((k) => !have.has(k)).join());
  }
},

// N'importe quoi dans n'importe quoi.
async surprises() {
  const table = { ...deal('essai').table, epee: 'arme:marteau', 'vie-2': 'dash', 'echo-2': 'tenue:manteau:craie', 't-lunette': 'grelots:120', 't-aiguille': 'o-masque', 'm-horloger': 'vie-1', 'v-seuil-1': 'onde', 'echo-3': 't-battant' };
  const page = await resume(game('seuil', 27, 33, { weapons: [], weapon: '', items: [], abilities: [], mix: { seed: 'essai', table, age: AGE }, flags: { tutored: true, bestiaire: true } }));
  await empty(page, ['epee']);
  let d = await saved(page); check('la pierre rend une autre arme', d.weapon === 'marteau', JSON.stringify([d.weapon, d.items]));
  await empty(page, ['vie-2', 'echo-2']);
  await shot(page, 'melange-1');
  await empty(page, ['echo-3', 't-lunette', 't-aiguille', 'm-horloger', 'v-seuil-1']);
  d = await page.evaluate(() => structuredClone(netherion.save.data));
  check('un pouvoir dans un coffre', d.abilities.includes('dash'));
  check('un manteau dans un coffre, aussitôt porté', d.worn.manteau === 'craie', JSON.stringify(d.worn));
  check('un talisman, un objet, une bourse', d.charms.includes('battant') && d.items.includes('o-masque') && d.grelots >= 120, JSON.stringify([d.charms, d.items, d.grelots]));
  check('un souvenir garde son histoire et cache un éclat', d.items.includes('m-horloger') && d.items.includes('vie-1') && d.vessels.vie === 1, JSON.stringify(d.items));
  check('un bocal cache une voix, et un pouvoir', d.items.includes('v-seuil-1') && d.abilities.includes('onde'));
  check('le carnet ouvre ses pages', await page.evaluate(async () => { for (const n of ['quests', 'bag', 'arms', 'powers', 'charms', 'wardrobe', 'lore', 'bestiary', 'feats', 'map']) { netherion.ui.open(n); await new Promise((r) => setTimeout(r, 120)); if (netherion.ui.current !== n) return false; } return true; }));
  await page.evaluate(() => netherion.ui.open('quests')); await page.locator('[data-screen=quests] .shelf button', { hasText: 'Le Grand Mélange' }).click();
  check('les quêtes comptent les cachettes et donnent la graine', /«.essai.»/.test(await page.locator('[data-screen=quests] .page').innerText()));
  await shot(page, 'melange-quete');
},

// Un autel, un éclat, un double déjà acheté.
async doubles() {
  const table = { ...deal('essai').table, onde: 'tenue:manteau:craie', 'vie-1': 'arme:faux', spectrale: 'saut', 'm-voiles': 'griffe', 'echo-1': 'vision' };
  const page = await resume(game('reliquaire', 76, 37, { items: ['@epee'], mix: { seed: 'essai', table, age: AGE }, owned: ['manteau:craie'], flags: { tutored: true, bestiaire: true } }));
  const before = await page.evaluate(() => netherion.save.data.grelots);
  await empty(page, ['onde', 'vie-1', 'echo-1', 'm-voiles']);
  const d = await page.evaluate(() => structuredClone(netherion.save.data));
  check('un manteau déjà à lui devient des grelots', d.grelots >= before + 40, JSON.stringify([before, d.grelots, d.owned]));
  check('une arme en morceau d’éclat', d.weapons.includes('faux'), d.weapons.join());
  check('un pouvoir par terre', d.abilities.includes('vision') && d.abilities.includes('griffe'), d.abilities.join());
  await page.reload(); await boot(page); await page.keyboard.press('Enter'); await page.locator('[data-continue]').click(); await waitState(page, 'playing');
  check('ce qui est vidé le reste', await scene(page, (s) => ['onde', 'vie-1', 'echo-1'].every((id) => !s.story.relics.some((r) => !r.taken && r.data?.place === `@${id}`))));
},

// Le bestiaire se remplit en jouant.
async bestiaire() {
  const page = await resume(game('reliquaire', 137, 18.9, { beasts: {}, flags: { tutored: true } }), { peace: false });
  await calm(page);
  await page.waitForFunction(() => Object.keys(netherion.save.data.beasts).length > 0, null, { timeout: 12000 }).catch(() => {});
  const met = await page.evaluate(() => ({ ...netherion.save.data.beasts }));
  check('croiser une créature ouvre sa page', Object.values(met).length > 0 && Object.values(met).every((n) => n === 0), JSON.stringify(met));
  const kind = Object.keys(met)[0];
  await scene(page, (s, kind) => { const foe = s.combat.foes.find((f) => f.kind === kind); for (let i = 0; i < 60 && !foe.dead; i++) s.combat.strike(foe.body, { damage: 90, crit: 0, critPower: 1, kind: 'renvoi', dir: 1, poise: 50, knock: [0, 0] }); }, kind);
  await page.waitForTimeout(400);
  check('en battre une se compte', await page.evaluate((k) => netherion.save.data.beasts[k], kind) >= 1);
  await page.evaluate(() => netherion.ui.open('bestiary')); await page.waitForTimeout(500);
  await shot(page, 'bestiaire');
  check('sa page a une image, un texte et un lieu', await page.locator('[data-screen=bestiary] canvas.beast').count() === 1 && /Vu ici/.test(await page.locator('[data-screen=bestiary] .page').innerText()));
  const old = game('foret', 20, 40, { explored: { foret: [1] } }); delete old.beasts;
  const past = await resume(old);
  check('une ancienne partie se souvient de ses régions', await past.evaluate(() => 'brame' in netherion.save.data.beasts && !('squale' in netherion.save.data.beasts)));
},
};
