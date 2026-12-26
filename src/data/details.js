// Les petites choses propres à chaque paysage : ce qui dort dans la roche, ce qui court par terre, ce qui tombe du plafond.

/** Ce qu'on devine dans l'épaisseur de la pierre : [objets, teinte]. */
export const BURIED = {
  ruines: [['remains', 'urns', 'cadran-gardien', 'column-broken-0', 'horloge', 'column-cap'], 0x36507e],
  foret: [['remains', 'souche', 'cristaux-3', 'oeuf-1', 'cote-2'], 0x2f6a50],
  mines: [['cristaux-0', 'remains', 'wagonnet', 'cristaux-1', 'engrenage-petit', 'cristaux-3'], 0x6a5a58],
  cathedrale: [['remains', 'sarcophagus', 'candelabre', 'autel', 'column-cap'], 0x5a5c78],
  lac: [['cristaux-0', 'remains', 'cristaux-3', 'boat', 'cote-2'], 0x34548a],
  royaume: [['remains', 'urns', 'column-cap', 'garde-or', 'column-broken-1'], 0x7a6250],
  coeur: [['cote-0', 'oeuf-1', 'cote-2', 'machoire', 'cote-1'], 0x8a3444],
  vents: [['panier', 'remains', 'cerf-volant', 'girouette-morte'], 0x4a6494],
  rouage: [['engrenage', 'engrenage-petit', 'roue', 'horloge', 'pendule'], 0x7e5e3c],
  ville: [['reverbere-mort', 'tonneaux', 'engrenage-petit', 'horloge'], 0x425072],
  theatre: [['siege', 'portemanteau', 'cheval-bois', 'lustre', 'malle'], 0x7a3654],
  fosse: [['benne', 'remains', 'charbon-0', 'wagonnet', 'croix'], 0x46586e],
  mer: [['charbon-0', 'benne-versee', 'remains', 'molette'], 0x6a4650],
  corons: [['remains', 'pompe', 'benne', 'tonneaux'], 0x46608e],
  jadis: [['tonneaux', 'pompe-jadis', 'benne'], 0x8a5048],
  clocher: [['clochette', 'bell', 'engrenage-petit', 'joug'], 0x74507a],
  mure: [['remains', 'benne', 'wagonnet', 'croix', 'charbon-0'], 0x5a5450],
  envers: [['porte-seule', 'main-ouverte', 'horloge'], 0x7a72a4],
  remontee: [['benne', 'remains', 'echelle', 'croix'], 0x5c4a72],
  chambre: [['cheval-bois', 'berceau', 'cube'], 0x4a549a],
};

/** Ce qui détale à l'approche d'Eon : [bestiole, teinte]. */
export const VERMIN = {
  ruines: ['scarabee', 0x9ab8ff], foret: ['scarabee', 0x8affc0], mines: ['scarabee', 0xffc890], cathedrale: ['souris', 0xffffff], lac: ['scarabee', 0x80c0ff], royaume: ['scarabee', 0xffe08a],
  coeur: ['scarabee', 0xff7a7a], rouage: ['souris', 0xffe0c0], ville: ['souris', 0xd0dcff], theatre: ['souris', 0xffc8e0], fosse: ['souris', 0xc0ccd8], mer: ['scarabee', 0xff9a70],
  corons: ['souris', 0xe8f0ff], jadis: ['souris', 0xffd8c0], clocher: ['souris', 0xffd8f0], mure: ['souris', 0xc8c0b8], chambre: ['souris', 0xc8d0ff],
};

/** La poussière que soulèvent les pas : grise partout, sauf là où le sol a sa couleur. */
export const DUST = {
  foret: [0x7f9a5a, 0x4f6a48], mines: [0xa08468, 0x6a5648], lac: [0x7a90b0, 0x4a5f86], royaume: [0xc0a47c, 0x7c6650], coeur: [0xb0545a, 0x6a2434], vents: [0xaab8d0, 0x7284a8],
  rouage: [0xb08a5a, 0x6e523a], theatre: [0xb87a90, 0x6a3a54], fosse: [0x6a7280, 0x3c424e], mer: [0x7a5a58, 0x463438], corons: [0xffffff, 0xc4d6ee], clocher: [0xc0966a, 0x7a566a],
  mure: [0x8a8078, 0x504a46], envers: [0xc4bcdc, 0x8078a0], remontee: [0x9484a0, 0x54486a], chambre: [0x9aa4dc, 0x5a64a0],
};

/** Là où l'on voit son souffle. */
export const COLD = new Set(['corons', 'vents', 'lac', 'envers']);

/** Couleur de ce qui goutte du plafond ; de l'eau, sauf exception. */
export const DRIP = { coeur: 0xc03a48, foret: 0x9fe0b0, mer: 0xff8a50 };
