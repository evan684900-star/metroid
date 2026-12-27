// Les exploits. `test` lit la partie en cours et ce qui a été compté (core/records.js) ;
// `count` : [fait, à faire], pour les longs. `on` : seulement quand cet évènement arrive, avec ce
// qu'il raconte (`guardian` : { id, time, hits, left, louder, difficulty }). `secret` : on n'en
// dit que le titre tant qu'il n'est pas fait. `gift` : [rayon, pièce], à qui l'accomplit.
import { ROOMS } from './rooms/index.js';
import { RELICS, VERSES } from './quests.js';
import { CHAMPION_IDS, fallen } from './champions.js';
import { POWER_ORDER } from './powers.js';
import { WEAPON_ORDER } from './weapons.js';
import { ENCORES } from './treize/encores.js';
import { WARDROBE } from './wardrobe.js';
import { completion, explored } from './completion.js';
import { pages } from './bestiary.js';
import { burden } from './trials.js';

const WORLD = Object.values(ROOMS).filter((r) => !r.past);
const ACT = { un: ['gardien', 'reine', 'devoreur', 'silence', 'coeur'], deux: ['nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier'], trois: ['porion', 'terril', 'compagnie', 'colere'], quatre: ['grisou', 'mains', 'grand-silence'] };
const slain = (ids) => ({ data }) => [ids.filter((id) => data.bosses.includes(id)).length, ids.length];
const held = (test) => { const all = RELICS.filter(test).map((r) => r.id); return ({ data }) => [all.filter((id) => data.items.includes(id)).length, all.length]; };
/** Le premier acte, mais pas n'importe comment. */
const sworn = (test) => (world) => (test(world.data.trials) ? slain(ACT.un)(world) : [0, ACT.un.length]);
const HEAVY = 8;             // points de malédictions et de vœux
const sunk = (n) => ({ chapter: 'voeux', sign: 'puits', on: 'sounded', test: ({ told }) => told.depth >= n });
const some = (what, n) => ({ tally }) => [Math.min(n, tally[what] ?? 0), n];

export const CHAPTERS = { route: 'La route', gardiens: 'Les gardiens', lame: 'La lame', recoins: 'Les recoins', nuits: 'Encore une fois', voeux: 'Sans filet' };
export const FEATS = {
  // --- La route
  lumiere: { chapter: 'route', sign: 'meche', name: 'Que la lumière', text: 'Rallumer une première lanterne.', test: ({ data }) => data.lanterns.length > 0 },
  epee: { chapter: 'route', sign: 'epee', name: 'Quelqu’un l’avait laissée là', text: 'Prendre l’épée du Seuil.', test: ({ data }) => data.weapons.includes('epee') },
  un: { chapter: 'route', sign: 'coeur-de-rechange', name: 'Deuxième voix', text: 'Finir le premier acte.', count: slain(ACT.un) },
  deux: { chapter: 'route', sign: 'sablier', name: 'Une heure de trop', text: 'Finir la treizième heure.', count: slain(ACT.deux) },
  trois: { chapter: 'route', sign: 'choeur', name: 'Quelqu’un frappe', text: 'Remonter jusqu’au clocher, et l’apaiser.', count: slain(ACT.trois) },
  quatre: { chapter: 'route', sign: 'canari', name: 'La porte ouverte', text: 'Traverser le Grand Silence.', count: slain(ACT.quatre) },
  quatorze: { chapter: 'route', sign: 'quatorze', name: 'La chanson entière', text: 'Ne laisser personne en bas.', secret: true, test: ({ data }) => data.ending === 'quatorze' },
  melange: { chapter: 'route', sign: 'melange', name: 'Dans le désordre', text: 'Finir le premier acte au Grand Mélange.', count: (world) => (world.data.mix ? slain(ACT.un)(world) : [0, ACT.un.length]), gift: ['manteau', 'arlequin'] },
  // --- Les gardiens
  intact: { chapter: 'gardiens', sign: 'esquive', name: 'Pas une égratignure', text: 'Vaincre un gardien sans être touché.', on: 'guardian', test: ({ told }) => told.hits === 0 },
  cheveu: { chapter: 'gardiens', sign: 'sangsue', name: 'À un cheveu', text: 'Vaincre un gardien avec presque plus de vie.', on: 'guardian', test: ({ told }) => told.left <= 0.1 },
  minute: { chapter: 'gardiens', sign: 'metronome', name: 'Expédié', text: 'Vaincre un gardien en moins d’une minute.', on: 'guardian', test: ({ told }) => told.time < 60 },
  abime: { chapter: 'gardiens', sign: 'pierre', name: 'Tu l’as cherché', text: 'Vaincre un gardien en difficulté Abîme.', on: 'guardian', test: ({ told }) => told.difficulty === 'abime' },
  emousse: { chapter: 'gardiens', sign: 'enclume', name: 'Ça suffira', text: 'Vaincre un gardien de la treizième heure, ou d’après, avec une épée jamais affûtée.', on: 'guardian', test: ({ told, data }) => !ACT.un.includes(told.id) && data.weapon === 'epee' && !data.edge.epee },
  retour: { chapter: 'gardiens', sign: 'paume', name: 'Retour à l’envoyeur', text: 'Achever un gardien avec un projectile renvoyé.', on: 'guardian', test: ({ told }) => told.blow === 'renvoi' },
  // --- La lame
  kills: { chapter: 'lame', sign: 'onde', name: 'Le ménage', text: 'Vaincre cinq cents créatures.', count: ({ data }) => [Math.min(500, data.kills), 500] },
  champions: { chapter: 'lame', sign: 'lance', name: 'Ceux qui tenaient encore', text: 'Vaincre les neuf champions.', count: ({ data }) => [CHAMPION_IDS.filter((id) => data.flags[fallen(id)]).length, CHAMPION_IDS.length] },
  parfaits: { chapter: 'lame', sign: 'spectrale', name: 'Service gagnant', text: 'Réussir vingt-cinq renvois parfaits.', count: some('renvois', 25) },
  esquives: { chapter: 'lame', sign: 'lame-d-air', name: 'Courant d’air', text: 'Réussir cinquante esquives parfaites.', count: some('esquives', 50) },
  parades: { chapter: 'lame', sign: 'poing', name: 'Main ferme', text: 'Parer cent coups.', count: some('parades', 100) },
  serie: { chapter: 'lame', sign: 'paume', name: 'Pas de deux', text: 'Parer cinq coups d’affilée, sans être touché.', on: 'parried', test: ({ told }) => told.chain >= 5 },
  arsenal: { chapter: 'lame', sign: 'ratelier', name: 'Le râtelier plein', text: 'Posséder toutes les armes.', count: ({ data }) => [data.weapons.length, WEAPON_ORDER.length] },
  tetu: { chapter: 'lame', sign: 'suspens', name: 'Encore toi', text: 'Tomber cinquante fois. Et revenir.', secret: true, count: some('chutes', 50) },
  // --- Les recoins
  regions: { chapter: 'recoins', sign: 'carte', name: 'Partout chez toi', text: 'Mettre le pied dans chaque région.', count: ({ data }) => { const all = [...new Set(WORLD.map((r) => r.zone))]; return [all.filter((z) => data.zones.includes(z)).length, all.length]; } },
  pouvoirs: { chapter: 'recoins', sign: 'griffe', name: 'Tout ce que tes mains savent', text: 'Réunir tous les pouvoirs.', count: ({ data }) => [data.abilities.length, POWER_ORDER.length] },
  carte: { chapter: 'recoins', sign: 'lunette', name: 'Plus une tache blanche', text: 'Explorer le royaume entier.', test: ({ data }) => !!data.flags.mure && explored(data) > 0.995 },
  memoire: { chapter: 'recoins', sign: 'memoire', name: 'Quelqu’un s’en souvient', text: 'Ramasser tous les souvenirs.', count: held((r) => r.type === 'souvenir') },
  bocaux: { chapter: 'recoins', sign: 'berceuse', name: 'Les petites voix', text: 'Ouvrir tous les bocaux.', count: held((r) => r.type === 'bocal') },
  lampes: { chapter: 'recoins', sign: 'equipe', name: 'Le râtelier est complet', text: 'Rapporter toutes les lampes.', count: held((r) => r.type === 'lampe') },
  bestiaire: { chapter: 'recoins', sign: 'bestiaire', name: 'Tout le monde est là', text: 'Remplir le bestiaire.', count: ({ data }) => pages(data), gift: ['manteau', 'naturaliste'] },
  murs: { chapter: 'recoins', sign: 'plume', name: 'Lu et approuvé', text: 'Lire toutes les inscriptions.', count: ({ data }) => [VERSES.filter((v) => data.inscriptions.includes(v.id)).length, VERSES.length] },
  elegant: { chapter: 'recoins', sign: 'habit', name: 'Tiré à quatre épingles', text: 'Porter une pièce de chaque rayon à la fois.', count: ({ data }) => { const slots = Object.keys(WARDROBE); return [slots.filter((s) => data.worn[s] && data.worn[s] !== WARDROBE[s].start).length, slots.length]; } },
  vaisselle: { chapter: 'recoins', sign: 'jarre', name: 'La vaisselle', text: 'Casser cent jarres, tonneaux ou caisses. Personne ne regarde.', count: some('casses', 100) },
  riche: { chapter: 'recoins', sign: 'grelot', name: 'Ça tinte', text: 'Avoir trois mille grelots en poche.', count: ({ data }) => [Math.min(3000, data.grelots), 3000] },
  tout: { chapter: 'recoins', sign: 'coquillage', name: 'Il ne manque rien', text: 'Accomplir cent pour cent du royaume.', count: ({ data }) => [data.flags.mure ? completion(data) : Math.min(99, completion(data)), 100], gift: ['aureole', 'entier'] },
  // --- Encore une fois
  bis: { chapter: 'nuits', sign: 'souffleur', name: 'Bis, ter', text: 'Rejouer toutes les pièces du Souffleur.', count: ({ data }) => [data.encores.length, ENCORES.length] },
  longue: { chapter: 'nuits', sign: 'berceuse', name: 'La Longue Nuit', text: 'Aller au bout de la Longue Nuit.', on: 'night', test: ({ told }) => told.won && told.kind === 'longue', gift: ['manteau', 'veillee'] },
  noire: { chapter: 'nuits', sign: 'duvet', name: 'La Nuit noire', text: 'Aller au bout de la Nuit noire.', on: 'night', test: ({ told }) => told.won && told.kind === 'noire', gift: ['reflet', 'nuit-noire'] },
  blanche: { chapter: 'nuits', sign: 'tisane', name: 'Nuit blanche', text: 'Finir une nuit d’au moins dix gardiens.', on: 'night', test: ({ told }) => told.won && told.list.length >= 10, gift: ['sillage', 'veilleurs'] },
  // --- Sans filet
  unique: { chapter: 'voeux', sign: 'tombe', name: 'Pas de deuxième fois', text: 'Finir le premier acte avec une seule vie.', count: sworn((t) => t.once), gift: ['aureole', 'cierge'] },
  poings: { chapter: 'voeux', sign: 'poing', name: 'À mains nues', text: 'Finir le premier acte aux poings nus.', count: sworn((t) => t.fists), gift: ['echarpe', 'bandages'] },
  maudit: { chapter: 'voeux', sign: 'verre', name: 'C’était ton idée', text: `Finir le premier acte avec au moins ${HEAVY} points de vœux et de malédictions.`, count: sworn((t) => burden(t) >= HEAVY), gift: ['manteau', 'maudit'] },
  encore: { chapter: 'voeux', sign: 'sablier', name: 'On connaît la chanson', text: 'Finir le premier acte dans une Nouvelle partie +.', count: sworn((t) => t.cycle > 0), gift: ['manteau', 'revenant'] },
  puits5: { ...sunk(5), name: 'Il y a de l’écho', text: 'Atteindre l’étage 5 du Puits sans fond.', gift: ['sillage', 'cailloux'] },
  puits10: { ...sunk(10), name: 'Toujours pas de fond', text: 'Atteindre l’étage 10 du Puits sans fond.', gift: ['reflet', 'margelle'] },
  puits20: { ...sunk(20), name: 'La pierre n’est pas arrivée', text: 'Atteindre l’étage 20 du Puits sans fond.', gift: ['aureole', 'puits'] },
  presse: { chapter: 'nuits', sign: 'ressort', name: 'Pas le temps', text: 'Vaincre le Cœur de l’Abîme en moins de trois heures de jeu.', test: ({ data }) => data.times.coeur < 3 * 3600 },
};
export const FEAT_IDS = Object.keys(FEATS);
/** Où en est cet exploit : [fait, à faire], ou rien s'il ne se compte pas. */
export const progress = (id, world) => FEATS[id].count?.(world) ?? null;
export const reachedBy = (id, world) => { const f = FEATS[id]; if (f.count) { const [a, b] = f.count(world); return b > 0 && a >= b; } return !!f.test(world); };
