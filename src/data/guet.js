// Les guetteurs : on les prend pour le décor de leur région. Mêmes règles que data/foes.js.
// `wakes` : à quelle distance ils cessent de faire semblant.
export const WATCHERS = {
  // --- Le Seuil ------------------------------------------------------------------------
  urne: {
    name: 'Urne habitée', purse: 16, body: [24, 30], hp: 40, touch: 8, poise: 2, armor: false, steady: 0.6, worn: [0.6, 0.3],
    walk: 62, sight: 210, wakes: 50, reach: 84, shut: 0.9,
    leap: { ready: 0.4, x: 190, y: 220, damage: 13 }, spit: { ready: 0.45, count: 2, rise: 190, damage: 10 },
    rest: 0.9, motes: 2, ichor: [0xcf8f58, 0x642e28, 0xf2e8d0], hurtSound: 'toc', deathSound: 'urne-mort',
  },
  girandole: {
    name: 'Girandole', purse: 20, body: [40, 26], hp: 46, touch: 0, poise: 3, armor: true, steady: 1.4, worn: [0.6, 0.3], floats: true, anchored: true, glows: true,
    sight: 230, wakes: 24, climb: 74,
    fall: { ready: 0.42, speed: 560, damage: 16, stay: 1.1, wave: { speed: 190, reach: 90, damage: 9, tint: 0xffe0a8 } },
    rest: 1.2, motes: 3, ichor: [0xffe49a, 0xb0f0ec, 0x8a6a3a], hurtSound: 'hit-fer', deathSound: 'lustre-casse',
  },
  // --- La Ville sans Fenêtres ------------------------------------------------------------
  matou: {
    name: 'Matou de suie', purse: 30, body: [34, 24], hp: 78, touch: 9, poise: 3, armor: false, steady: 0.7, worn: [0.6, 0.3],
    walk: 74, run: 190, sight: 250, reach: 92, shy: 50, patience: 4.5,
    leap: { ready: 0.32, speed: 300, rise: 150, damage: 18, claw: { anim: 'leap', damage: 20, box: [0, 38, 34, 2], hit: [0.1, 0.95], sound: 'griffe', pace: 0.7 } },
    rest: 0.9, motes: 3, ichor: [0x4a5478, 0x12141e, 0xffd860], hurtSound: 'matou-cri', deathSound: 'matou-mort',
  },
  // --- Le Clocher ----------------------------------------------------------------------
  effraie: {
    name: 'Effraie', purse: 42, body: [26, 34], hp: 104, touch: 10, poise: 3, armor: false, steady: 0.9, worn: [0.6, 0.3], floats: true,
    drift: 112, above: 84, sight: 260, wakes: 76, hears: 210, leash: 330,
    swoop: { ready: 0.42, time: 0.95, damage: 23 }, screech: { ready: 0.42, speed: 200, damage: 14 },
    rest: 1, motes: 4, ichor: [0xffffff, 0xe0b878, 0x6a4a28], hurtSound: 'hit', deathSound: 'effraie-mort',
  },
  // --- Le Quartier Muré ------------------------------------------------------------------
  etancon: {
    name: 'Étançon', purse: 70, body: [48, 78], hp: 210, touch: 0, poise: 9, armor: true, steady: 1.3, worn: [0.55, 0.25], elite: true,
    walk: 44, sight: 270, wakes: 58, under: 26, reach: 106,
    stomp: { anim: 'stomp', damage: 25, box: [-14, 92, 60, 2], hit: [0.24, 0.6], ready: 0.55, lunge: 80, sound: 'hit-bois', crushing: true, stuck: 1.15 },
    sit: { ready: 0.5, rise: 330, damage: 27, stuck: 1 }, wave: { speed: 230, reach: 170, damage: 15, tint: 0xc8a478 },
    rest: 0.7, motes: 7, ichor: [0x9a6a3c, 0x3a2418, 0xffd880], hurtSound: 'hit-bois', deathSound: 'etancon-mort',
  },
  // --- L'Envers ------------------------------------------------------------------------
  renverse: {
    name: 'Renversé', purse: 48, body: [28, 50], hp: 132, touch: 11, poise: 5, armor: true, steady: 1, worn: [0.6, 0.3], glows: true,
    walk: 64, sight: 270, reach: 54, sand: 5,
    swing: { anim: 'strike', damage: 22, box: [0, 56, 50, 4], hit: [0.2, 0.65], ready: 0.4, lunge: 150, sound: 'swing-marteau' },
    flip: { ready: 0.4, damage: 23, stay: 0.7 }, wave: { speed: 220, reach: 120, damage: 14, tint: 0xd8b8ff },
    rest: 0.7, motes: 5, ichor: [0xf0e4ff, 0xc08cf0, 0x2a7a80], hurtSound: 'hit', deathSound: 'renverse-mort',
  },
};
