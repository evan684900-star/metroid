// Les ennemis de la treizième heure. Mêmes règles que data/foes.js ; chacun se bat avec
// l'idée de sa région : le vent, le ressort, la lumière, les fils.
export const TREIZE_FOES = {
  // --- Les Hauts Vents ----------------------------------------------------------------
  milan: {
    name: 'Milan sans fil', purse: 26, body: [38, 18], hp: 58, touch: 10, poise: 2, armor: false, steady: 0.5, worn: [0.6, 0.3], floats: true,
    drift: 88, sight: 260, above: 88, leash: 320, ready: 0.5, swoop: { speed: 270, damage: 18 }, scrap: 10,
    rest: 1.1, motes: 3, ichor: [0xffb070, 0x98303c, 0xfff0d0], hurtSound: 'hit', deathSound: 'milan-mort',
  },
  girouette: {
    name: 'Girouette', purse: 58, body: [26, 48], hp: 150, touch: 10, poise: 8, armor: true, steady: 1.2, worn: [0.55, 0.25], elite: true, daze: 'daze',
    walk: 44, sight: 230, reach: 70, turn: 0.55,
    spin: { damage: 21, box: [26, 30, 50, 4], ready: 0.5, time: 0.7, speed: 235 },
    crow: { ready: 0.5, time: 0.9, push: 330 },
    rest: 0.8, motes: 6, ichor: [0xecc680, 0x8a5a3a, 0xfff0bc], hurtSound: 'hit-fer', deathSound: 'chevalier-mort',
  },
  // --- Le Grand Rouage ----------------------------------------------------------------
  remontoir: {
    name: 'Remontoir', purse: 34, body: [24, 42], hp: 96, touch: 9, poise: 5, armor: true, steady: 0.9, worn: [0.6, 0.3], daze: 'spent',
    walk: 40, chase: 128, sight: 240, reach: 48, spring: 4.6, slack: 1.5,
    clash: { anim: 'clash', damage: 20, box: [4, 44, 44, 4], hit: [0.12, 0.4], ready: 0.4, lunge: 90 },
    ring: { speed: 130, reach: 96, damage: 13, tint: 0xffe0a8 },
    rest: 0.5, motes: 4, ichor: [0xffc58a, 0xb0423e, 0xfff4d0], hurtSound: 'hit-fer', deathSound: 'remontoir-mort',
  },
  mouche: {
    name: 'Mouche des secondes', purse: 14, body: [20, 18], hp: 34, touch: 9, poise: 1, armor: false, steady: 0.35, worn: [0.6, 0.3], floats: true,
    sight: 230, leash: 260, beat: 0.5, hop: 250, dart: { ready: 0.34, time: 0.5, speed: 430, damage: 16 },
    rest: 0.8, motes: 2, ichor: [0xf4d890, 0x7cc4c0, 0xffffff], hurtSound: 'hit-fer', deathSound: 'mouche-mort',
  },
  // --- La Ville sans Fenêtres ---------------------------------------------------------
  ombre: {
    name: 'Ombre sans personne', purse: 28, body: [22, 46], hp: 64, touch: 0, poise: 3, armor: false, steady: 0.7, worn: [0.6, 0.3], glows: true,
    walk: 58, flee: 74, creep: 190, sight: 250, reach: 54,
    swipe: { anim: 'swipe', damage: 21, box: [0, 56, 44, 6], hit: [0.2, 0.6], ready: 0.44, lunge: 150, sound: 'swing-spectrale' },
    rest: 0.8, motes: 3, ichor: [0x9fb4e8, 0x28224c, 0xffffff], hurtSound: 'hit', deathSound: 'ombre-mort',
  },
  reverbere: {
    name: 'Réverbère affamé', purse: 64, body: [22, 62], hp: 170, touch: 0, poise: 9, armor: true, steady: 1.3, worn: [0.55, 0.25], elite: true,
    walk: 40, sight: 260, wakes: 66, smells: 190, reach: 74,
    bite: { anim: 'bite', damage: 25, box: [0, 78, 62, 0], hit: [0.22, 0.5], ready: 0.55, lunge: 70, sound: 'morsure' },
    drink: { ready: 0.35, time: 2.4, thirst: 4.5 },
    rest: 0.8, motes: 7, ichor: [0xffc070, 0x526878, 0xfff0c0], hurtSound: 'hit-fer', deathSound: 'veilleur-mort',
  },
  // --- Le Théâtre des Ombres ----------------------------------------------------------
  pantin: {
    name: 'Pantin', purse: 44, body: [24, 48], hp: 130, touch: 0, poise: 6, armor: true, steady: 0.6, worn: [0.55, 0.25],
    walk: 62, sight: 240, reach: 96, held: 0.5, slack: 1.7,
    slash: { anim: 'slash', damage: 23, box: [2, 64, 60, 0], hit: [0.2, 0.62], ready: 0.44, lunge: 130, sound: 'swing-epee' },
    rest: 0.7, motes: 5, ichor: [0xd8ac64, 0x34488a, 0xfff0c0], hurtSound: 'hit-bois', deathSound: 'pantin-mort',
  },
  masque: {
    name: 'Masque', purse: 30, body: [28, 34], hp: 74, touch: 9, poise: 3, armor: false, steady: 0.8, worn: [0.6, 0.3], floats: true,
    drift: 78, sight: 240, leash: 280,
    confetti: { ready: 0.45, count: 3, damage: 13 }, tears: { ready: 0.45, speed: 150, every: 0.24, damage: 14 },
    rest: 1.1, motes: 3, ichor: [0xccd8dc, 0xcc6c9c, 0xffffff], hurtSound: 'hit-bois', deathSound: 'masque-mort',
  },
};
