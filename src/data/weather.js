// L'air de chaque région : ce qui flotte, tombe ou s'élève quand rien d'autre ne bouge.
// `plane` : 1 = avec le décor, moins = loin derrière, plus = tout près de l'œil.
// `fall` et `drift` : vitesse en pixels par seconde (négatif : monte, va à gauche).
// `many` : nombre pour un écran de référence. `glow` : lumière propre, visible dans le noir.
const HAZE = (tint, alpha = 0.13) => ({ look: 'flou', plane: 1.45, many: 7, fall: -3, drift: 6, sway: 14, tint: [tint], alpha });
const DUST = (tint, more = {}) => ({ look: 'grain', plane: 1, many: 46, fall: -3, drift: 4, sway: 7, tint, alpha: 0.75, ...more });

export const WEATHER = {
  // Poussière d'un royaume où plus personne ne passe.
  seuil: [
    { look: 'grain', plane: 0.6, many: 22, fall: -2, drift: 2, sway: 5, tint: [0x8fb8c8, 0x5f93a8], alpha: 0.4 },
    DUST([0x8fb8c8, 0xf4e6c4, 0xffffff]),
    HAZE(0x9fd0d8),
  ],
  // La vigne rousse perd ses dernières feuilles.
  reliquaire: [
    DUST([0xe8b86c, 0xf4e6c4, 0xbd764c], { many: 28 }),
    { look: 'feuille', plane: 1, many: 13, fall: 17, drift: -9, sway: 13, tint: [0x8a4440, 0xbd764c, 0xe8b86c], alpha: 1, spin: 5 },
    HAZE(0xe0a080, 0.11),
  ],
  // Les spores s'allument et s'éteignent comme si elles se répondaient.
  foret: [
    { look: 'spore', plane: 0.65, many: 24, fall: -4, drift: 3, sway: 9, tint: [0x2f8f5e, 0x74c46c], alpha: 0.6 },
    { look: 'spore', plane: 1, many: 34, fall: -7, drift: 5, sway: 12, tint: [0x74c46c, 0xd6f29a, 0x7fe0b4], alpha: 0.95, glow: true, pulse: 0.7 },
    { look: 'feuille', plane: 1, many: 11, fall: 19, drift: 8, sway: 15, tint: [0x2f8f5e, 0x74c46c, 0x5f7755], alpha: 1, spin: 6 },
    HAZE(0x7fe0b4),
  ],
  // Le plafond n'a jamais fini de tomber ; le quartz en poudre accroche la lumière.
  mines: [
    DUST([0xc09c66, 0x91704a, 0xefd49a], { fall: 10, many: 40 }),
    { look: 'eclat', plane: 1, many: 18, fall: 5, drift: 2, sway: 4, tint: [0x6fd6d2, 0xd8fff0], alpha: 0.9, glow: true, pulse: 1.6, spin: 5 },
    HAZE(0xc08a58),
  ],
  // Il neige de la cendre sur les bancs vides.
  cathedrale: [
    { look: 'cendre', plane: 0.6, many: 40, fall: 9, drift: -4, sway: 7, tint: [0x5b6379, 0x3c4258], alpha: 0.7, spin: 2 },
    { look: 'cendre', plane: 1, many: 60, fall: 16, drift: -7, sway: 11, tint: [0x8c95a6, 0xd3d8dc, 0x5b6379], alpha: 0.9, spin: 3 },
    { look: 'spore', plane: 1, many: 9, fall: -11, drift: 5, sway: 9, tint: [0xcf4a42, 0xff9d72], alpha: 0.9, glow: true, pulse: 1.1 },
    HAZE(0x8a90b0, 0.1),
  ],
  // Des lueurs quittent l'eau, sans se presser.
  lac: [
    { look: 'spore', plane: 0.6, many: 24, fall: -5, drift: 2, sway: 8, tint: [0x688fae, 0x8a4fa4], alpha: 0.55 },
    { look: 'spore', plane: 1, many: 32, fall: -10, drift: -3, sway: 14, tint: [0x9fc4ff, 0xe6f6ea, 0xcc82c4], alpha: 0.95, glow: true, pulse: 0.5 },
    DUST([0xa5c7d2, 0xe6f6ea], { many: 20 }),
    HAZE(0x9fc4ff),
  ],
  // L'or des plafonds s'écaille.
  royaume: [
    DUST([0xf8ecc4, 0xcdb893, 0xffffff], { many: 26 }),
    { look: 'eclat', plane: 1, many: 40, fall: 13, drift: 5, sway: 9, tint: [0xedbc50, 0xfff2b8, 0xb87c2c], alpha: 1, spin: 7 },
    HAZE(0xe0c898),
  ],
  // Tout monte vers ce qui bat.
  coeur: [
    { look: 'cendre', plane: 0.65, many: 26, fall: 8, drift: 4, sway: 9, tint: [0x541a2a, 0x7e2c36], alpha: 0.8, spin: 2 },
    { look: 'braise', plane: 1, many: 48, fall: -36, drift: 9, sway: 13, tint: [0xffe08a, 0xf08a34, 0xc04a1c], alpha: 1, glow: true, pulse: 2.2 },
    HAZE(0xff7a5a),
  ],
  // Le vent a volé des plumes, des pétales, et une chaussette (on la verra peut-être).
  vents: [
    { look: 'grain', plane: 0.6, many: 26, fall: -4, drift: 46, sway: 6, tint: [0xdca28e, 0xf4cea4], alpha: 0.5 },
    { look: 'feuille', plane: 1, many: 16, fall: 8, drift: 74, sway: 18, tint: [0xffd0b8, 0xe08a88, 0xfff6e0], alpha: 1, spin: 8 },
    { look: 'cendre', plane: 1, many: 20, fall: 4, drift: 58, sway: 16, tint: [0xfffaf0, 0xe4dce0], alpha: 0.9, spin: 5 },
    HAZE(0xf4cea4, 0.1),
  ],
  // Limaille et vapeur d'huile, chaudes.
  rouage: [
    DUST([0xd4a868, 0xf6dca0, 0xa87a4c], { many: 34, fall: -9 }),
    { look: 'eclat', plane: 1, many: 16, fall: 12, drift: 3, sway: 5, tint: [0xffdc84, 0xf6dca0], alpha: 1, glow: true, pulse: 1.8, spin: 9 },
    HAZE(0xe0a860, 0.15),
  ],
  // De la suie, et une humidité qui hésite à devenir de la pluie.
  ville: [
    { look: 'cendre', plane: 0.6, many: 26, fall: 12, drift: -5, sway: 5, tint: [0x424262, 0x626284], alpha: 0.7, spin: 2 },
    { look: 'grain', plane: 1, many: 40, fall: 46, drift: -10, sway: 1, tint: [0x7680a8, 0xa8b0cc], alpha: 0.55 },
    HAZE(0x8e98c0, 0.16),
  ],
  // La poussière des projecteurs, et des confettis d'une première jamais finie.
  theatre: [
    DUST([0xf0c8a4, 0xffffff, 0xd09080], { many: 40, fall: 2 }),
    { look: 'feuille', plane: 1, many: 14, fall: 22, drift: 4, sway: 20, tint: [0xc89a38, 0xc0465c, 0xf0bca8, 0x7a74bc], alpha: 1, spin: 9 },
    HAZE(0xd09080, 0.11),
  ],
  // Des étoiles de papier, très lentes. Elles attendaient qu'on revienne.
  chambre: [
    DUST([0xaab8d2, 0xfffce8], { many: 24 }),
    { look: 'eclat', plane: 1, many: 20, fall: 6, drift: 1, sway: 10, tint: [0xf0c850, 0xfff0a8], alpha: 1, glow: true, pulse: 0.6, spin: 3 },
    HAZE(0xaab8e8, 0.12),
  ],
  // Le charbon ne tombe jamais tout à fait. Un peu de gris descend d'en haut.
  fosse: [
    { look: 'grain', plane: 0.6, many: 30, fall: 7, drift: 1, sway: 3, tint: [0x4c5a68, 0x323d4c], alpha: 0.6 },
    DUST([0x72828c, 0xa4b0ae, 0x1f2734], { many: 40, fall: 9 }),
    HAZE(0x6a7e90, 0.12),
  ],
  // Des braises qui montent, de la cendre qui redescend.
  mer: [
    { look: 'cendre', plane: 0.65, many: 30, fall: 12, drift: -14, sway: 9, tint: [0x4c475a, 0x6e697c], alpha: 0.8, spin: 2 },
    { look: 'braise', plane: 1, many: 34, fall: -30, drift: -18, sway: 12, tint: [0xffe08a, 0xff8a34, 0xb8401c], alpha: 1, glow: true, pulse: 2 },
    HAZE(0xd06a40, 0.13),
  ],
  // Il neige sur les toits, tout droit, sans un bruit.
  corons: [
    { look: 'flocon', plane: 0.55, many: 60, fall: 20, drift: -5, sway: 6, tint: [0x90acc0, 0xb4c6d4], alpha: 0.7 },
    { look: 'flocon', plane: 1, many: 80, fall: 34, drift: -9, sway: 10, tint: [0xffffff, 0xd8e2e6], alpha: 0.95 },
    { look: 'flocon', plane: 1.35, many: 16, fall: 52, drift: -16, sway: 14, tint: [0xffffff], alpha: 0.8 },
    HAZE(0xc4d6e6, 0.13),
  ],
  // Un dimanche de juin : du pollen, et les moucherons du soir.
  'corons-jadis': [
    { look: 'spore', plane: 0.65, many: 20, fall: -2, drift: 6, sway: 9, tint: [0xffd890, 0xf0b060], alpha: 0.7 },
    { look: 'grain', plane: 1, many: 44, fall: -3, drift: 9, sway: 12, tint: [0xffe8b0, 0xfff6dc, 0xe8a860], alpha: 0.95, glow: true, pulse: 0.8 },
    HAZE(0xffc070, 0.14),
  ],
  // Le jour passe entre les planches.
  clocher: [
    DUST([0xffe0b0, 0xffffff, 0xd88e84], { many: 44, fall: -2, drift: 7 }),
    { look: 'cendre', plane: 1, many: 9, fall: 14, drift: 12, sway: 18, tint: [0xfffaf0, 0xdcb488], alpha: 0.95, spin: 5 },
    HAZE(0xe8a08a, 0.12),
  ],
  // L'air n'a pas bougé depuis cent ans.
  mure: [
    DUST([0x948c70, 0x6a6254, 0xc0b898], { many: 26, fall: 1, drift: 0, sway: 3 }),
    HAZE(0x8a8470, 0.12),
  ],
  // Rien ne tombe, ici. Ou alors dans les deux sens.
  envers: [
    { look: 'eclat', plane: 1, many: 16, fall: 9, drift: 0, sway: 5, tint: [0xffffff, 0xc4c2ca], alpha: 0.9, spin: 3 },
    { look: 'eclat', plane: 1, many: 16, fall: -9, drift: 0, sway: 5, tint: [0xffffff, 0xa6a2b2], alpha: 0.9, spin: 3 },
    HAZE(0xd0cce0, 0.14),
  ],
  // La poussière monte vers le trou de lumière, et nous avec.
  remontee: [
    DUST([0xffe08c, 0xfffbe8, 0xceae88], { many: 40, fall: -14, drift: 1 }),
    { look: 'braise', plane: 1, many: 14, fall: -26, drift: 2, sway: 10, tint: [0xffe08c, 0xf4b050], alpha: 1, glow: true, pulse: 1.4 },
    HAZE(0xecc890, 0.12),
  ],
};
