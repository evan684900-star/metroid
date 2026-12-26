// Les gardiens de la treizième heure : quatre personnes qui ont élevé quelqu'un, puis reçu
// l'ordre de l'oublier ; et celui qui a donné l'ordre. Mêmes règles que data/bosses.js.
export const TREIZE_BOSSES = {
  nourrice: {
    name: 'La Nourrice', music: 'boss-vents', gate: 'grille-fer',
    epithet: 'Elle recompte les lits. Il en manque un.',
    turns: ['« Qui a ouvert la fenêtre ? »', '« Ils vont prendre froid. Ils vont tous prendre froid. »'],
    farewell: { pose: 'kneel', how: 'plumes' },
    wakes: 'Le linge est sec depuis cent ans. Quelqu’un continue de l’étendre.',
    rises: '« Chut. On ne court pas, l’heure du coucher est passée. »',
    falls: ['« Il en manque un petit. Je les ai recomptés, tous les soirs. Il en manque toujours un petit. »', 'Elle plie le dernier drap en quatre, puis en huit. Il tient dans sa main. Elle ne sait plus à qui il était.'],
  },
  horloger: {
    name: 'L’Horloger', music: 'boss-rouage', gate: 'grille-fer',
    epithet: 'Il a caché une heure, et perdu la clé.',
    turns: ['« J’ai du jeu dans les engrenages. Permettez que je resserre. »', '« Il est midi. Il est midi. Il est midi. »'],
    farewell: { pose: 'reach', how: 'lueur', after: 1 },
    wakes: 'Une horloge à hauteur d’homme. Un cœur bat dedans, très à l’heure.',
    rises: '« Vous êtes en retard de cent ans, Majesté. J’avais prévu large. »',
    falls: ['« On m’a demandé de cacher une heure. Une belle heure. J’ai fait du bon travail, je crois. »', 'Il ouvre sa porte vitrée et arrête son balancier du bout du doigt. « Voilà. Elle peut sortir. »'],
  },
  allumeur: {
    name: 'L’Allumeur', music: 'boss-ville', gate: 'grille-fer',
    epithet: 'Quarante réverbères. On lui avait dit : tous.',
    turns: ['Il éteint la place, une lampe après l’autre. Pardon. Pardon.', 'Il ne lui reste que sa propre flamme. Il l’a prise à pleine main.'],
    farewell: { pose: 'gaze', how: 'braises' },
    wakes: 'Il fait le tour de la place. À chaque lanterne, il souffle, et il dit pardon.',
    rises: 'Il se penche pour mieux voir. Il n’y voit plus rien depuis longtemps.',
    falls: ['Toute la place se rallume. Il lève les mains, comme quelqu’un qui portait un poids sur ses épaules et ne le sent plus.', '« Quarante réverbères. On m’a dit : tous. J’en ai oublié un. Exprès. »'],
  },
  'maitre-fil': {
    name: 'Maître Fil', music: 'boss-theatre', gate: 'grille-fer',
    epithet: 'Il tire toutes les ficelles, sauf les siennes.',
    turns: ['« Entracte annulé ! On enchaîne ! »', '« Lumières ! Musique ! Et souriez, je vous prie ! »'],
    farewell: { pose: 'gaze', how: 'confettis', after: 1 },
    wakes: 'La salle est comble. Personne n’a de visage, et tout le monde se tient très droit.',
    rises: '« Enfin quelqu’un qui sait obéir ! Entrez, Majesté. C’est vous qui jouez le vide. »',
    falls: ['Il cherche ses fils, là-haut. Il n’y en a pas. Il n’y en avait pas.', '« Alors tout ça, c’était moi ? » Il salue, très bas, et cette fois il ne se relève pas pour les rappels.'],
  },
  hier: {
    name: 'Le Roi d’Hier', music: 'boss-hier', gate: 'grille-fer',
    epithet: 'Le dernier à avoir porté ton visage.',
    turns: ['Il change de garde. Tu fais la même, au même moment.', 'Il ôte sa couronne, et la pose par terre. Maintenant, il se bat.'],
    farewell: { pose: 'reach', how: 'lueur' },
    wakes: 'Il est assis contre la porte. Il s’est assis là il y a cent ans, et il n’a pas bougé.',
    rises: 'Il a ton manteau, quand il était neuf. Il a encore sa couronne. Il fait non de la tête.',
    falls: ['Il regarde ses mains. Ce sont les tiennes, avant.', 'Il s’écarte de la porte. Il lui a fallu cent ans, et il suffisait de demander.'],
  },
};

const boss = (stats) => ({ boss: true, elite: true, armor: true, anchored: true, sight: 9999, daze: 'kneel', motes: 14, steady: 2.4, worn: [0.62, 0.3], glows: true, ...stats });

export const TREIZE_BOSS_STATS = {
  nourrice: boss({
    name: 'La Nourrice', purse: 600, body: [44, 96], hp: 1500, touch: 12, poise: 34, floats: true,
    walk: 92, run: 230, rest: 0.55,
    beat: { anim: 'beat', damage: 24, box: [4, 92, 96, 0], hit: [0.24, 0.56], ready: 0.56, lunge: 190, sound: 'espadon' },
    sheet: { speed: 158, damage: 15 }, gale: { push: 118, speed: 210, damage: 12, every: 0.3 },
    hush: { speed: 96, reach: 250, damage: 14, tint: 0xffd6e0 }, wash: { damage: 18, lift: 185 }, swing: { time: 0.92, damage: 24 },
    ichor: [0xcfe6e4, 0x4a78a8, 0xfff4e8], hurtSound: 'hit', deathSound: 'nourrice-mort',
  }),
  horloger: boss({
    name: 'L’Horloger', purse: 650, body: [38, 86], hp: 1660, touch: 12, poise: 38,
    walk: 74, run: 300, rest: 0.5,
    pike: { anim: 'pike', damage: 24, box: [0, 132, 60, 22], hit: [0.14, 0.66], ready: 0.5, lunge: 470, drag: 3.6, sound: 'lame' },
    reap: { anim: 'reap', damage: 22, box: [62, 104, 70, 0], hit: [0.24, 0.72], ready: 0.44, lunge: 130, sound: 'swing-faux' },
    cog: { speed: 215, damage: 18 }, needle: { damage: 13, speed: 470, every: 0.2 }, gears: { damage: 16 }, rewind: { gain: 0.016, breaks: 46 },
    ichor: [0xffe0a8, 0xb07a40, 0x7ff0d0], hurtSound: 'hit-fer', deathSound: 'horloger-mort',
  }),
  allumeur: boss({
    name: 'L’Allumeur', purse: 700, body: [34, 118], hp: 1480, touch: 11, poise: 34,
    walk: 78, run: 260, rest: 0.55,
    sweep: { anim: 'sweep', damage: 21, box: [60, 128, 74, 0], hit: [0.26, 0.7], ready: 0.5, lunge: 110, sound: 'swing-faux' },
    chop: { anim: 'chop', damage: 26, box: [4, 136, 130, 0], hit: [0.3, 0.6], ready: 0.62, lunge: 90, sound: 'espadon' },
    burn: { anim: 'burn', damage: 24, box: [60, 128, 84, 0], hit: [0.26, 0.7], lunge: 90, sound: 'swing-faux' },
    stamp: { damage: 19 }, dusk: { speed: 128, reach: 270, damage: 14, tint: 0x8a7ad8 },
    ichor: [0xffb060, 0x3a2f50, 0xfff0c0], hurtSound: 'hit-fer', deathSound: 'allumeur-mort',
  }),
  'maitre-fil': boss({
    name: 'Maître Fil', purse: 750, body: [44, 104], hp: 1580, touch: 12, poise: 36, floats: true,
    walk: 88, run: 240, rest: 0.5,
    drop: { anim: 'drop', damage: 25, box: [44, 84, 90, 0], hit: [0.24, 0.62], ready: 0.6, sound: 'espadon' },
    thread: { delay: 0.95, damage: 17 }, pin: { speed: 185, damage: 12 },
    ichor: [0xf0d0a0, 0x9a2c44, 0xffffff], hurtSound: 'hit-bois', deathSound: 'maitre-fil-mort',
  }),
  hier: boss({
    name: 'Le Roi d’Hier', purse: 1200, body: [26, 60], hp: 2150, touch: 10, poise: 42,
    walk: 98, run: 470, rest: 0.4,
    chop: { anim: 'chop', damage: 24, box: [8, 84, 84, 0], hit: [0.22, 0.6], ready: 0.4, lunge: 130, sound: 'swing-epee' },
    sweep: { anim: 'sweep', damage: 21, box: [30, 88, 58, 0], hit: [0.22, 0.68], ready: 0.34, lunge: 160, sound: 'swing-epee' },
    thrust: { anim: 'thrust', damage: 24, box: [0, 104, 48, 18], hit: [0.14, 0.7], ready: 0.42, lunge: 540, drag: 3.4, sound: 'lame' },
    plunge: 26, surge: { speed: 245, damage: 18 }, mend: { gain: 0.1, breaks: 60 },
    ichor: [0xffe2a8, 0x7a5a9a, 0xffffff], hurtSound: 'hit-fer', deathSound: 'hier-mort',
  }),
};
