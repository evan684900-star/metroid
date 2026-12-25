// Les gardiens de Là-haut et de la chanson entière. Chacun garde une porte que quelqu'un a
// fermée ; aucun n'a tort tout seul. Mêmes règles que data/bosses.js.
export const SAGA_BOSSES = {
  porion: {
    name: 'Le Porion', music: 'boss-fosse', gate: 'grille-fer',
    wakes: 'Dans la cage, quelqu’un tient la grille. Il a plus de cent ans de service, et il est à l’heure.',
    rises: '« On ne remonte pas. J’ai un ordre. Si vous avez le contrordre, montrez-le. »',
    falls: ['« Contrordre », dit Eon, avec les mains. C’est la première fois qu’il signe celui-là.', 'Le Porion se met au garde-à-vous. Il décroche son propre jeton, le treizième, et le lui donne. « Un descendu. Un remonté. Le compte est bon. »'],
  },
  terril: {
    name: 'Le Terril', music: 'boss-mer', gate: 'grille-fer',
    wakes: 'La colline respire. Elle est faite de tout ce qu’on a remonté à la place des gens.',
    rises: 'Ce n’est pas de la colère. C’est du charbon qui brûle depuis trop longtemps, sans que personne ne vienne voir.',
    falls: ['Il s’affaisse, doucement, comme on s’assoit enfin. Il ne fume plus.', 'Entre deux pierres, une petite herbe. Verte. Eon n’avait jamais vu ça bouger tout seul.'],
  },
  compagnie: {
    name: 'La Compagnie', music: 'boss-corons', gate: 'grille-fer',
    wakes: 'Trois messieurs, une table, un tampon. Le procès-verbal est déjà écrit. Il reste à le lire.',
    rises: '« Au quatrième jour, les recherches coûtent plus cher que ce qu’elles cherchent. Qui est pour ? »',
    falls: ['« Nous n’étions que trois », dit le premier. « La décision était collégiale », dit le deuxième. Le troisième regarde ses mains, et ne dit rien. C’est lui qui tenait le tampon.', 'Sur la table, le registre est ouvert. À la page des recherches, le mot « closes » n’a jamais séché.'],
  },
  colere: {
    name: 'La Colère', music: 'boss-clocher', gate: 'grille-fer',
    wakes: 'Sous la grande cloche, une robe d’enfant, beaucoup trop grande pour l’être.',
    rises: '« J’ai sonné. J’ai sonné tous les jours. Pourquoi personne n’est venu ? »',
    falls: ['La cloche s’est arrêtée à un cheveu de sa joue. Eon n’a pas fermé les yeux.', 'Elle lâche la corde. Il ne reste plus de colère dans la robe. Il ne reste presque plus de robe.'],
  },
  grisou: {
    name: 'Le Grisou', music: 'boss-mure', gate: 'grille-fer',
    wakes: 'L’oiseau s’est tu. Il n’y a rien dans la salle. Il y a quelque chose dans le rien.',
    rises: 'Ce qu’on n’a pas voulu voir a fini par avoir une forme.',
    falls: ['Il s’éteint d’un coup, comme une lampe qu’on a oublié de remercier.', 'L’oiseau se remet à chanter. Au fond, derrière la fumée, quelqu’un applaudit. Avec les pieds.'],
  },
  mains: {
    name: 'Les Deux Mains', music: 'boss-envers', gate: 'grille-fer',
    wakes: 'Deux mains, une en bas, une en haut. Elles tiennent le monde depuis si longtemps qu’elles ne sentent plus leurs doigts.',
    rises: 'Elles ont peur. Quand on a peur, on serre.',
    falls: ['Eon pose sa main dans la paume, celle qui a un œil. Elle pourrait l’écraser. Elle tremble.', 'Il ouvre ses doigts à lui, un par un, lentement, pour montrer comment on fait. Au cinquième, elle a compris.'],
  },
  'grand-silence': {
    name: 'Le Grand Silence', music: 'boss-silence-1', gate: 'grille-fer',
    wakes: 'Il est fait de portes. La tienne est au milieu. Tu reconnais la poignée.',
    rises: 'Il n’a rien à dire. C’est tout ce qu’il a à dire.',
    falls: ['Il ne reste qu’une porte, debout, sans mur autour. Elle n’a jamais été fermée à clé.', 'Tout le monde s’est tu. Mais ce n’est plus le même silence : dans celui-là, on attend quelqu’un.'],
  },
};

const boss = (stats) => ({ boss: true, elite: true, armor: true, anchored: true, sight: 9999, daze: 'kneel', motes: 16, steady: 2.4, worn: [0.64, 0.32], glows: true, ...stats });

export const SAGA_BOSS_STATS = {
  porion: boss({
    name: 'Le Porion', purse: 900, body: [46, 112], hp: 2000, touch: 14, poise: 40,
    walk: 66, run: 250, rest: 0.5, glows: false,
    sweep: { anim: 'sweep', damage: 26, box: [20, 128, 92, 4], hit: [0.24, 0.62], ready: 0.5, lunge: 170, sound: 'espadon' },
    bash: { anim: 'bash', damage: 24, box: [-6, 72, 112, 0], hit: [0.12, 0.8], ready: 0.62, lunge: 560, drag: 2.6, sound: 'galop' },
    slam: { anim: 'slam', damage: 30, box: [-10, 112, 140, 0], hit: [0.2, 0.5], ready: 0.66, sound: 'espadon' },
    cut: { anim: 'cut2', damage: 25, box: [16, 126, 100, 2], hit: [0.2, 0.66], ready: 0.36, lunge: 250, sound: 'swing-marteau' },
    thrust: { anim: 'thrust2', damage: 28, box: [0, 134, 88, 34], hit: [0.2, 0.7], ready: 0.5, lunge: 520, drag: 3.4, sound: 'lame' },
    pounce: 26, wave: { speed: 250, reach: 320, damage: 16, tint: 0xffe0b8 }, cart: { speed: 330, damage: 24 },
    ichor: [0xffc070, 0x2b303c, 0xd8d4c4], hurtSound: 'hit-fer', deathSound: 'porion-mort',
  }),
  terril: boss({
    name: 'Le Terril', purse: 1000, body: [120, 120], hp: 2300, touch: 16, poise: 60, daze: 'gape', steady: 3,
    walk: 16, rest: 0.6, pierce: 150,
    slam: { anim: 'slam', damage: 30, box: [-40, 142, 150, 0], hit: [0.18, 0.5], ready: 0.74, sound: 'espadon' },
    slam2: { anim: 'slam2', damage: 32, box: [142, 142, 150, 0], hit: [0.18, 0.48], ready: 0.86, sound: 'espadon' },
    wave: { speed: 230, reach: 330, damage: 17, tint: 0xffb080 }, geyser: { damage: 22, height: 140, delay: 0.85 }, shale: 18, ember: { speed: 250, damage: 14 },
    ichor: [0xff9a40, 0x2a303c, 0xffe0a0], hurtSound: 'hit-pierre', deathSound: 'terril-mort',
  }),
  compagnie: boss({
    name: 'La Compagnie', purse: 1100, body: [96, 92], hp: 2250, touch: 14, poise: 46, daze: 'hurt',
    walk: 58, rest: 0.5,
    rush: { ready: 0.62, speed: 330, time: 1.5, damage: 27 },
    stamp: { anim: 'stamp', damage: 28, box: [-20, 108, 104, 0], hit: [0.24, 0.7], ready: 0.56, sound: 'espadon' },
    wave: { speed: 260, reach: 300, damage: 16, tint: 0xf4b0a0 }, notice: { speed: 150, damage: 13 }, ink: 15, seal: { damage: 23, width: 62 }, verdict: 70,
    ichor: [0xf4f0e4, 0xb0303c, 0x1c1a28], hurtSound: 'hit-bois', deathSound: 'compagnie-mort',
  }),
  colere: boss({
    name: 'La Colère', purse: 1200, body: [36, 74], hp: 2350, touch: 14, poise: 44, floats: true, daze: 'hurt',
    walk: 104, run: 290, rest: 0.45,
    swing: { anim: 'swing', damage: 26, box: [24, 104, 96, 4], hit: [0.2, 0.66], ready: 0.4, lunge: 250, sound: 'swing-marteau' },
    slam: 30, whirl: { damage: 25, time: 2 }, ring: { speed: 170, reach: 240, damage: 18, tint: 0xffe2a0 }, shard: { speed: 220, damage: 15 },
    ichor: [0xffe2a0, 0x5c6084, 0xffffff], hurtSound: 'hit-fer', deathSound: 'colere-mort',
  }),
  grisou: boss({
    name: 'Le Grisou', purse: 1300, body: [44, 92], hp: 2300, touch: 14, poise: 40, floats: true, daze: 'hurt',
    walk: 96, run: 270, rest: 0.5,
    clap: { anim: 'clap', damage: 27, box: [10, 92, 92, 0], hit: [0.22, 0.6], ready: 0.5, lunge: 160, sound: 'coup-de-grisou' },
    palm: { anim: 'palm', damage: 30, box: [-10, 100, 140, 0], hit: [0.56, 0.8], ready: 0.42, sound: 'espadon' },
    blast: { damage: 24, radius: 52, delay: 0.95 }, wave: { speed: 250, reach: 310, damage: 17, tint: 0xa0d0ff }, spark: { speed: 260, damage: 16 },
    ichor: [0x9fc4ff, 0xff9a50, 0xffffff], hurtSound: 'hit', deathSound: 'grisou-mort',
  }),
  mains: boss({
    name: 'Les Deux Mains', purse: 1400, body: [58, 104], hp: 2500, touch: 15, poise: 50, daze: 'open',
    walk: 60, rest: 0.5,
    smash: { anim: 'smash', damage: 30, box: [0, 104, 130, 0], hit: [0.22, 0.56], ready: 0.56, sound: 'espadon' },
    slap: { anim: 'flatten', damage: 30, box: [10, 132, 84, 0], hit: [0.28, 0.62], ready: 0.66, sound: 'espadon' },
    grab: { anim: 'grab', damage: 28, box: [0, 82, 110, 0], hit: [0.3, 0.8], ready: 0.5, speed: 430, sound: 'agrippe' },
    wave: { speed: 250, reach: 330, damage: 18, tint: 0xb8a8ff }, clutch: 21, beam: { damage: 24, aim: 0.8, fire: 0.6 }, bead: { speed: 210, damage: 16 },
    ichor: [0x7ff0e0, 0x443a86, 0xffffff], hurtSound: 'hit', deathSound: 'mains-mort',
  }),
  'grand-silence': boss({
    name: 'Le Grand Silence', purse: 2400, body: [70, 150], hp: 3900, touch: 16, poise: 62, daze: 'hurt', motes: 24, worn: [0.68, 0.36],
    walk: 44, run: 210, rest: 0.5,
    slam: { anim: 'slam', damage: 32, box: [-10, 134, 170, 0], hit: [0.2, 0.52], ready: 0.64, sound: 'espadon' },
    close: { anim: 'close', damage: 34, box: [70, 100, 140, 0], hit: [0.26, 0.56], ready: 0.66, sound: 'espadon' },
    wave: { speed: 260, reach: 360, damage: 19, tint: 0xd8b890 }, doors: { delay: 0.9, damage: 28 }, lintel: 24, hush: { speed: 150, reach: 330, damage: 19 }, word: { speed: 190, damage: 16 },
    ichor: [0xffe0a8, 0x4c3432, 0xffffff], hurtSound: 'hit-bois', deathSound: 'grand-silence-mort',
  }),
};
