import { TREIZE_BOSSES, TREIZE_BOSS_STATS } from './treize/bosses.js';
import { SAGA_BOSSES, SAGA_BOSS_STATS } from './saga/bosses.js';

// Les boss du premier acte ; ceux de la treizième heure sont dans treize/bosses.js : ce qu'ils disent, ce qu'ils gardent, et tout leur équilibrage.
// `epithet` : sous son nom, quand il se lève ; `turns` : ce qu'on entend à chaque changement de phase ; `farewell` : la façon dont il s'en va.
// `worn` : parts de vie où ils changent de phase (les crans de leur barre).

export const BOSSES = {
  gardien: {
    name: 'Le Gardien Sans Visage', music: 'boss', gate: 'grille-fer',
    epithet: 'Trois cents frères. Il reste celui qui compte.',
    turns: ['« Un ! Deux ! Trois ! À vos places ! »', '« Il en manque un. Il en manque toujours un. »'],
    farewell: { pose: 'kneel', how: 'pierre', knocks: 3 },
    wakes: 'Trois coups. Une pause. Il attend toujours la réponse.',
    rises: 'Personne n’est jamais venu pour la relève.',
    falls: ['Il compte à voix basse. Deux cent quatre-vingt-dix-neuf. Trois cents.', 'Sous le casque, il avait un visage. Il n’avait simplement plus personne à qui le montrer.'],
  },
  reine: {
    name: 'La Reine des Murmures', music: 'boss-reine', gate: 'grille-foret',
    epithet: 'Elle a planté une forêt pour ne plus entendre la porte.',
    turns: ['« Tu ne finis donc jamais ton assiette ? »', '« Reste. RESTE. Il fait nuit dehors, il fait nuit partout. »'],
    farewell: { pose: 'kneel', how: 'feuilles', after: 1 },
    wakes: 'Le couvert est mis pour deux. Une chaise est tirée.',
    rises: '« Tu es en retard. Ça ne fait rien. Assieds-toi. »',
    falls: ['« Ah. Te voilà. Tu as fini ? »', 'Eon ne peut pas répondre. Elle hoche la tête, comme si c’était une réponse.'],
  },
  silence: {
    name: 'Le Chevalier du Silence', music: 'boss-lame', gate: 'grille-fer',
    epithet: 'Il a juré de ne plus jamais faire de bruit.',
    turns: ['Il lève son épée à la verticale. C’est un salut.', 'Il souffle la lumière, comme on éteint une chambre d’enfant.'],
    farewell: { pose: 'reach', how: 'lueur' },
    wakes: 'Il ne dit rien. Il a juré.',
    rises: 'Il attendait un ordre. Tu es ce qui y ressemble le plus.',
    falls: ['Il met un genou à terre. Ce n’est pas à cause de la blessure.', 'Il attend la permission. Eon pose une main sur son épaule, et il comprend.'],
  },
  devoreur: {
    name: 'Le Dévoreur d’Échos', music: 'boss-devoreur', gate: 'grille-os',
    epithet: 'Quarante mille voix. Pas une à lui.',
    turns: ['Anselme. Lise. Odilon. Marthe. Il récite plus vite.', 'Il ne récite plus. Il appelle.'],
    farewell: { pose: 'gaze', how: 'voix', after: 1 },
    wakes: 'Au fond de l’eau, quelqu’un récite des prénoms.',
    rises: 'C’est presque une voix d’enfant. Puis ce sont toutes les autres.',
    falls: ['Il rend tout. Quarante mille prénoms d’un coup, dans le désordre.', 'Le dernier est tout petit. C’est le sien. Il l’avait oublié.'],
  },
  coeur: {
    name: 'Le Cœur de l’Abîme', music: 'boss-coeur', gate: 'grille-os',
    epithet: 'Tout ce que tu as oublié bat encore.',
    turns: ['« Tu te souviens. Un peu. »', '« Tu te souviens d’eux ? Moi, je me souviens de chacun. »', '« Ne repars pas. Ne repars pas. Ne repars pas. »'],
    wakes: 'Ce n’est pas un monstre. C’est un endroit qui a appris à t’attendre.',
    rises: '« Eon. Tu as mis longtemps. »',
    falls: ['Il bat encore. Moins fort. Il fait attention à ne pas te faire peur.'],
  },
  ...TREIZE_BOSSES,
  ...SAGA_BOSSES,
};

const boss = (stats) => ({ boss: true, elite: true, armor: true, anchored: true, sight: 9999, daze: 'kneel', motes: 14, steady: 2.4, ...stats });

export const BOSS_STATS = {
  gardien: boss({
    magic: 'poussiere', charms: ['quarry', 'relief'],
    name: 'Le Gardien Sans Visage', purse: 350, body: [54, 96], hp: 1180, touch: 12, poise: 30, worn: [0.62, 0.3], glows: true,
    walk: 62, run: 300, rest: 0.55,
    slam: { anim: 'slam', damage: 26, box: [6, 104, 96, 0], hit: [0.3, 0.6], ready: 0.66 },
    sweep: { anim: 'sweep', damage: 21, box: [66, 104, 52, 0], hit: [0.28, 0.72], ready: 0.5, lunge: 120, sound: 'espadon' },
    stones: { damage: 16, delay: 0.8 },
    ichor: [0xffc45a, 0x8a94a8, 0xef7d31], hurtSound: 'hit-fer', deathSound: 'gardien-mort',
  }),
  reine: boss({
    magic: 'plumes', charms: ['call', 'swarm'],
    name: 'La Reine des Murmures', purse: 400, body: [40, 104], hp: 1080, touch: 12, poise: 28, worn: [0.62, 0.3], glows: true, rest: 0.6,
    sweep: { anim: 'sweep', damage: 20, box: [16, 96, 74, 0], hit: [0.25, 0.7], ready: 0.5, sound: 'swing-faux' },
    roots: { damage: 17 }, whisper: { damage: 13, speed: 118 },
    ichor: [0xb8f09a, 0x3d7a5a, 0xf0ffd8], hurtSound: 'hit', deathSound: 'reine-mort',
  }),
  silence: boss({
    magic: 'lames', charms: ['verdict', 'toll'],
    name: 'Le Chevalier du Silence', purse: 500, body: [28, 72], hp: 1560, touch: 10, poise: 36, worn: [0.62, 0.3], glows: true,
    walk: 84, run: 460, rest: 0.42,
    chop: { anim: 'chop', damage: 25, box: [8, 108, 112, 0], hit: [0.28, 0.6], ready: 0.46, lunge: 120, sound: 'espadon' },
    sweep: { anim: 'sweep', damage: 21, box: [70, 112, 58, 0], hit: [0.26, 0.7], ready: 0.36, lunge: 150, sound: 'espadon' },
    thrust: { anim: 'thrust', damage: 24, box: [0, 128, 60, 24], hit: [0.12, 0.72], ready: 0.44, lunge: 560, drag: 3.4, sound: 'lame' },
    plunge: 28, toll: { speed: 165, reach: 340, damage: 15, tint: 0xffe0a8 },
    ichor: [0xdfe8ff, 0x3a4260, 0xffffff], hurtSound: 'hit-fer', deathSound: 'silence-mort',
  }),
  devoreur: boss({
    magic: 'tentacules', charms: ['inhale', 'tide'],
    name: 'Le Dévoreur d’Échos', purse: 450, body: [74, 66], hp: 1240, touch: 13, poise: 30, worn: [0.62, 0.3],
    walk: 58, rest: 0.5,
    bite: { anim: 'bite', damage: 24, box: [0, 74, 66, 0], hit: [0.3, 0.6], ready: 0.34, lunge: 240, sound: 'morsure' },
    pull: 118, gulp: 26, note: { damage: 13 }, land: 24,
    ichor: [0xb07cf0, 0x2f5f80, 0xf2e4ff], hurtSound: 'hit', deathSound: 'devoreur-mort',
  }),
  coeur: boss({
    magic: 'sang', charms: ['arrest', 'gaze'],
    name: 'Le Cœur de l’Abîme', purse: 800, body: [84, 118], hp: 2300, touch: 13, poise: 46, worn: [0.75, 0.5, 0.22], glows: true, floats: true, daze: 'hurt', rest: 0.6,
    beat: { speed: 150, reach: 400, damage: 14, tint: 0xff9a8a }, gaze: { damage: 20 }, bone: { damage: 17 }, burst: { damage: 14, speed: 128, count: 14 },
    ichor: [0xff7a6a, 0x7a1430, 0xffe2b0], hurtSound: 'hit', deathSound: 'coeur-mort',
  }),
  ...TREIZE_BOSS_STATS,
  ...SAGA_BOSS_STATS,
};
/** Tous les gardiens, dans l'ordre de l'histoire. */
export const BOSS_ORDER = ['gardien', 'reine', 'devoreur', 'silence', 'coeur', 'nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier', 'porion', 'terril', 'compagnie', 'colere', 'grisou', 'mains', 'grand-silence'];
