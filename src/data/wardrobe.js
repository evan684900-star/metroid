// La garde-robe d'Eon : sept façons de se faire remarquer, aucune ne change ses forces.
//
// Chaque rayon range ses pièces par identifiant. `price` : grelots ; `after` : gardiens
// à vaincre avant que Dame Mitaine ne la sorte ; `boss`, `champion` et `feat` : trophées, ils ne s'achètent pas.
//
// Teintures : du plus sombre au plus clair. Une valeur absente laisse la couleur d'origine.

const m = (name, price, text, dyes, more = {}) => ({ name, price, text, dyes, ...more });
/** manteau : cape longue, pelerine : col et capuche, cuir : bottes, gants, ceinture. */
const MANTEAUX = {
  nuit: { name: 'Manteau de nuit', text: 'Le tien. Il sent encore la pierre froide.', dyes: {} },
  braise: m('Braise', 50, 'Teint avec ce qui restait au fond d’un poêle.', { manteau: '1c0808 3c1212 74201c b4402a ec7a3c ffd08a', pelerine: '14080a 2e1216 562026 8a3a34 c87a5c f4c8a0', cuir: '0e0808 1e1210 3a2218 5e3c26 92643c' }),
  mousse: m('Mousse', 40, 'Il a passé un hiver contre un arbre. L’arbre a gagné.', { manteau: '08140e 14281a 24462a 447040 7ea25e c8dc9c', pelerine: '0c1410 1c2a20 304636 54705a 8ca68a c8d8c0' }),
  craie: m('Craie', 70, 'Blanc. Il ne le restera pas longtemps.', { manteau: '2a2a38 4a4c60 7e8298 b4b8c8 dce0e8 ffffff', pelerine: '20202c 3c3e50 686c82 9ca0b4 ccd0dc f4f6fa', cuir: '18141c 2e2832 4e4650 7a7078 aca2a8' }),
  encrier: m('Encrier', 70, 'Le Scribe l’a renversé. Il s’est excusé pendant une heure.', { manteau: '020206 08080f 10111c 1c1e2e 34384e 6a7088', pelerine: '040408 0c0c14 181a26 2a2e3e 4a5066 8a90a6', cuir: '060508 100e14 1e1a22 34303a 58525e' }),
  safran: m('Safran', 55, 'On te verra venir. C’est toute l’idée.', { manteau: '1e0e06 442208 7e460e c07a18 f0b43c ffeaa0', pelerine: '1a0c0a 3a1c12 663418 9c5a26 d09448 f6d494' }),
  lagon: m('Lagon', 55, 'La couleur exacte de l’eau quand personne ne s’y noie.', { manteau: '04141c 0a2e3a 125260 1f8088 52bcb4 b4f0dc', pelerine: '06161e 10303c 1e505e 3a7c86 74b2b4 c4e8e0' }),
  lavande: m('Lavande', 50, 'Éloigne les mites. Mitaine te le vend à regret.', { manteau: '140c20 2a1c42 4a3470 7458a4 a88ed4 e4d4f8', pelerine: '120c1c 261c38 42345c 685888 9a8cb8 d6cce8' }),
  grenat: m('Grenat', 65, 'Un velours de théâtre. La pièce a été annulée.', { manteau: '16040c 340a1a 62122a 9a2438 d25a58 f8b4a0', pelerine: '12060c 2a101a 4c1e2c 7a3a44 b07070 e4b8ac' }),
  corbeau: m('Corbeau', 90, 'Des reflets verts, quand tu tournes sur toi-même. Tourne.', { manteau: '04060a 0a1016 121e24 1c3438 2c6058 70b498', pelerine: '05060a 0c0e16 181a28 282c40 444c66 8890aa', cuir: '060608 0e0e12 1c1c22 32323a 565660' }),
  feuille: m('Feuille morte', 50, 'Il craque un peu quand tu cours.', { manteau: '160c08 341a0c 603214 985420 cc8a3c f2cc84', pelerine: '120e08 2a2010 4a3a1c 74602e a89250 dccc92', cuir: '0c0a08 1c1810 362e1e 5a4e32 8c7e54' }),
  neige: m('Première neige', 95, 'On n’ose pas marcher dedans.', { manteau: '1c2c44 34506e 5c84a4 90bcd0 c8e6ee ffffff', pelerine: '2a3448 4a5a74 788ca4 a8bccc d6e4ec ffffff', cuir: '1e1c28 383648 5e5c70 8c8a9c c0c0cc' }),
  dragee: m('Dragée', 80, 'Offert à un baptême. Le bébé a préféré un hochet.', { manteau: '2c1028 582448 94466e cc7898 f4b0bc ffe8e4', pelerine: '28142c 4e2c50 80507c b480a6 e0b4cc fae4ec' }),
  mineur: m('Trois cents', 95, 'Cousu dans des bleus de travail. Il y a des noms à l’intérieur, tu ne les liras pas.', { manteau: '0c1018 1c2430 303e4e 4c6072 7a909c b8c8c8', pelerine: '14100a 2e2210 543c18 86602a be8e4a ecc88a', cuir: '100c08 241a10 42301e 6c5232 9e7e52' }, { after: 1 }),
  murmure: m('Robe de murmures', 130, 'Elle répète tout bas ce qu’on dit derrière toi.', { manteau: '08120c 142a1c 264c34 467c54 86b886 dcf4c8', pelerine: '101a16 243a30 406052 6a907e a2c4ae e0f4dc', cuir: '100e08 221e12 3e3820 645c36 968e5a' }, { after: 1 }),
  uniforme: m('Uniforme de la garde', 145, 'Réglementaire. Le règlement a brûlé.', { manteau: '0a0e1a 182238 2c3c5c 4a608a 7e98bc c8dcec', pelerine: '14060a 300e16 5a1a24 8e3034 cc6a56 f6c09a', cuir: '100c0a 281e14 4c3a22 7e6238 ba9a62' }, { after: 2 }),
  chasuble: m('Chasuble muette', 175, 'Une broderie par prière qu’on n’a pas dite.', { manteau: '120818 28123a 46205e 6e3a8a a874b8 e8c8e8', pelerine: '241608 4e3210 865a1c c0903a ecc874 fff2c4', cuir: '0e0a10 201824 3a2c40 5c4a64 8a7892' }, { after: 2 }),
  meduse: m('Voile de méduse', 210, 'Presque transparent. Presque.', { manteau: '0c1440 1c2e74 3458ac 5c94dc 9cd4f8 f0ffff', pelerine: '1e1044 3e2478 6a48ac a07cd8 d4b8f4 fbf0ff', cuir: '0e1030 1c2454 344880 5a7cb0 94b8dc' }, { after: 2 }),
  rouille: m('Armure de rouille', 160, 'Ça ne protège de rien, mais ça grince avec autorité.', { manteau: '120a08 2a1610 4c281a 7c442a b87046 e8b484', pelerine: '14161a 2a2e34 464e56 6c7880 9caab0 d4e0e0', cuir: '180c06 361c0e 603418 945428 cc8848' }, { after: 2 }),
  aurore: m('Aurore', 335, 'Tissé un matin où le soleil a insisté.', { manteau: '1a1040 3e1e6a 7e3480 c8587e f49a7c ffe4a8', pelerine: '241850 4c2c78 8a4a88 cc7890 f4b49c fff0d0', cuir: '1c1230 38244c 5e4068 8c668a bc98ac' }, { after: 3 }),
  nebuleuse: m('Nébuleuse', 450, 'Il y a un coin où les étoiles bougent. N’y mets pas la main.', { manteau: '04020e 10082c 2a125a 5a1e8e 9c4ad0 6ef0f0', pelerine: '06030f 120a2e 241a56 3c3888 5a78c8 c0f4ff', cuir: '060410 120c24 241a40 3e3064 645694' }, { after: 3 }),
  dore: m('Drap d’or', 720, 'Le roi en avait un pareil. Il le trouvait lourd.', { manteau: '241206 562c0a 945a12 d0941e f8d048 fffbc8', pelerine: '2a1608 5e3410 9c6418 d69a2c fad65c ffffd8', cuir: '1a0c10 381a20 603238 905856 c48e80' }, { after: 4 }),
  // Déballés à la treizième heure
  ardoise: m('Toit qui penche', 240, 'Taillé dans l’ombre d’une cheminée. Il pleut toujours un peu dans le dos.', { manteau: '0a0c18 1a2038 32405e 5a6e98 98b0d0 eef4f4', pelerine: '2a0f26 521e3c 86345a bc5674 ec9890 ffdcc4', cuir: '100c14 221a26 3e3040 665060 9a8088' }, { late: true }),
  suie: m('Suie de réverbère', 260, 'Le noir s’en va au lavage. Dessous, il y a encore du noir.', { manteau: '040406 0c0b10 18161e 2a2630 4e4650 ffb050', pelerine: '060506 100d10 201a1c 3a2e2c 6a5040 e8a058', cuir: '0c0806 20140c 3e2814 6a4420 a87034' }, { late: true }),
  rideau: m('Rideau d’avant-scène', 390, 'Quand tu te retournes, quelqu’un applaudit. Poliment.', { manteau: '1a040c 3e0a1e 74142e b42a44 e0586a ffb4a0', pelerine: '281404 583008 98601a d49a30 f8d460 fff8c8', cuir: '140810 2c1420 4c2434 7a4050 b07880' }, { late: true }),
  // Ceux que portaient les champions (data/champions.js). Ils ne s'achètent pas.
  maree: m('Manteau de marée', 0, 'Le bas ne sèche jamais. Elle te l’a prêté, elle dit que tu reviendras.', { manteau: '06101c 0e2438 1c4a60 3a7c90 78b8bc d8f4ec', pelerine: '0a0e1e 1c2440 38466c 6478a0 9cb0cc e0ecf4', cuir: '12101a 2a2434 4c4456 7a7080 a8a0a8 dcd8d8' }, { champion: 'attente' }),
  escrime: m('Veste d’escrime', 0, 'Blanche, avec une seule petite tache. C’est toi qui l’as faite.', { manteau: '281c24 4c3a40 86706c bcaaa0 e6dacc fffaf0', pelerine: '1a0608 3c1014 742024 b03c38 e07860 fcc8a8', cuir: '100c10 28201e 4a3c34 765e4c a68a6c dcc4a0' }, { champion: 'maitre' }),
  huissier: m('Redingote saisie', 0, 'Saisie sur le saisisseur. Il y a un numéro cousu dedans : le tien.', { manteau: '08080c 14141c 26262e 40424c 6c707c b0b4b8', pelerine: '1c060a 400c14 7c1a24 b83038 e4685c f8b8a0', cuir: '14100c 30261c 5a4830 8c7448 bca070 ecdcac' }, { champion: 'saisie', late: 3 }),
  arlequin: m('Manteau d’Arlequin', 0, 'Cousu avec un bout de chaque trésor. Aucun n’est à sa place, et ça lui va très bien.', { manteau: '1c0820 5a1440 b0284c f06038 ffc048 fff4c0', pelerine: '04181c 0c404a 1c8080 48c0a0 a8f0b8 f4ffe0', cuir: '10081c 2c1848 583080 9058b8 d8a8f0' }, { feat: 'melange' }),
  naturaliste: m('Manteau de naturaliste', 0, 'Trente poches. Dans l’une d’elles, quelque chose bouge encore.', { manteau: '100c06 2c2412 54482a 8a7a4c c0b07c f0e8c0', pelerine: '08120a 162e18 2c5430 548054 94b484 dcecc0', cuir: '140a04 341c0c 603818 986030 d8a468' }, { feat: 'bestiaire' }),
  veillee: m('Manteau de veillée', 0, 'Taillé dans une nuit entière. On voit encore les plis de l’oreiller.', { manteau: '04061a 0c1238 1c2664 3a4aa0 7c8edc e8ecff', pelerine: '1a1206 3e2c10 74561e b48c34 e8c468 fff4c8', cuir: '08081a 14162e 262a4c 444a78 7c82b0' }, { feat: 'longue' }),
  maudit: m('Manteau maudit', 0, 'Il a dit non à chaque étape. Tu l’as mis quand même.', { manteau: '0c0206 2c0612 5c0c20 981c30 dc4c4c ffb498', pelerine: '060208 140a18 28162e 482a4c 7a5078 c4a0bc', cuir: '1a1008 3c2410 6c441c a4702c d8a850 fff0b0' }, { feat: 'maudit' }),
  revenant: m('Manteau de revenant', 0, 'Le même qu’avant. Il connaît le chemin, il te tire par la manche.', { manteau: '0a1420 1c3040 385868 6890a0 a8ccd0 f0fff8', pelerine: '1c1408 402e14 745626 b08c48 e0c888 fffae0', cuir: '10141c 242c38 465462 748692 b0c0c4' }, { feat: 'encore' }),
};

/** `colors` : ombre, corps, lumière. `more` : longueur, motif (voir life/Scarf.js), halo. */
const s = (name, price, text, colors, more = {}) => ({ name, price, text, colors, ...more });
const ECHARPES = {
  rouge: { name: 'Écharpe rouge', text: 'Quelqu’un l’a tricotée pour toi. Tu ne sais plus qui.', colors: ['851d35', 'c13a3f', 'ec7150'] },
  bandages: s('Bandes de lutteur', 0, 'Déroulées, elles font encore peur.', ['8c7c68', 'd0c0a4', 'fff4dc'], { pattern: 'rayures', other: ['7c1c24', 'b83438', 'e87060'], feat: 'poings' }),
  bleue: s('Laine bleue', 20, 'Elle gratte un peu à gauche.', ['1c3a7a', '3468b8', '78b0ec']),
  verte: s('Laine verte', 20, 'Teinte aux orties. Elle gratte partout.', ['1c4a30', '3a8050', '88c878']),
  jaune: s('Laine jaune', 20, 'Visible de loin, même par temps de brume.', ['8a5010', 'd8942a', 'ffdc78']),
  blanche: s('Laine blanche', 30, 'La brebis s’appelait Odette.', ['8488a0', 'c8ccd8', 'ffffff']),
  noire: s('Deuil', 30, 'On la porte pour quelqu’un. On ne dit pas pour qui.', ['06060c', '16161f', '3c3c4c']),
  bonbon: s('Sucre d’orge', 55, 'Ne la lèche pas. Quelqu’un l’a déjà fait.', ['b01c34', 'e8485a', 'ff8c90'], { pattern: 'rayures', other: ['b8b8c8', 'f0f0f4', 'ffffff'] }),
  abeille: s('Bourdon', 55, 'Elle fait un tout petit bruit quand tu cours.', ['8a5008', 'f0b020', 'ffe470'], { pattern: 'rayures', other: ['08060a', '1c1820', '3c3440'] }),
  damier: s('Damier', 70, 'On peut y jouer. Il manque un joueur.', ['5a5c70', 'a8acbc', 'f0f0f4'], { pattern: 'damier', other: ['0a0a12', '1c1e2c', '40445a'] }),
  franges: s('Grandes franges', 65, 'Elle date d’une époque où l’on dansait.', ['5a1c5c', '9c3c8c', 'e080b8'], { pattern: 'franges', length: 1.1 }),
  ruban: s('Ruban', 35, 'Il fermait une boîte. On ne sait plus laquelle.', ['a02c5c', 'e85c8c', 'ffb0c4'], { thin: true, length: 1.35 }),
  interminable: s('L’Interminable', 130, 'Mitaine n’a pas su s’arrêter.', ['4c2470', '7c48a8', 'bc90e0'], { length: 1.9, after: 1 }),
  double: s('Queue-de-pie', 110, 'Deux pans, pour les hésitants.', ['1a2438', '34486c', '7890b8'], { pattern: 'double', length: 1.1, after: 1 }),
  guirlande: s('Guirlande', 160, 'Les ampoules clignotent. Personne ne sait ce qui les alimente.', ['0c2c1c', '1c5434', '3c8854'], { pattern: 'guirlande', after: 1 }),
  braises: s('Braises', 190, 'Tiède. Ne dors pas avec.', ['3c0c0c', 'd84818', 'ffc848'], { pattern: 'feu', glow: true, after: 2 }),
  algue: s('Chevelure du lac', 145, 'Elle ondule même quand il n’y a pas d’eau.', ['0c3c3c', '1c786c', '58c8a0'], { pattern: 'algue', length: 1.3, after: 2 }),
  arc: s('Arc-en-ciel', 255, 'Tombé derrière les treuils. Il n’a pas trop souffert.', ['c13a3f', 'edb84c', '4fd0c8'], { pattern: 'arc', length: 1.2, after: 2 }),
  etoilee: s('Voie lactée', 335, 'Elle pèse un poids absurde, puis plus rien du tout.', ['080c28', '1c2458', '40509c'], { pattern: 'etoiles', glow: true, length: 1.3, after: 3 }),
  fantome: s('Écharpe de personne', 385, 'Elle est là. Demande-lui, elle te dira que non.', ['3c8c94', '7fe3d8', 'e8fff8'], { pattern: 'fantome', glow: true, length: 1.4, after: 3 }),
  tictac: s('Tic-tac', 180, 'Un carreau pour tic, un carreau pour tac. Il en manque un, au bout.', ['5a3410', 'b8802c', 'f4d488'], { pattern: 'damier', other: ['0a1416', '26444a', '66948e'], late: true }),
  lessive: s('Corde à linge', 230, 'Elle sèche. Ne la rentre pas avant ce soir.', ['3c4660', '9cacc8', 'f0f4f8'], { pattern: 'double', length: 1.6, late: true }),
  bobine: s('Fil de cerf-volant', 340, 'Il n’y a rien au bout. Tire un peu, pour voir. Ça tire.', ['a01c30', 'f04850', 'ffb090'], { thin: true, length: 2.4, glow: true, late: true }),
};

/** `or` : le métal du cadran. `light` : la lueur autour d'Eon. `around` : ce qui tourne autour (voir life/Aura.js). */
const a = (name, price, text, or, more = {}) => ({ name, price, text, or, ...more });
const AUREOLES = {
  cadran: { name: 'Cadran brisé', text: 'Il manque quatre morceaux. Tu sais lesquels.' },
  argent: a('Lune d’argent', 50, 'Elle donne l’heure de la nuit, à peu près.', '181c2c 3c4660 7c8ca8 c0d0e0 ffffff', { light: 0xc0d8ff }),
  cuivre: a('Vert-de-gris', 50, 'Du cuivre qui a pris l’humidité et qui ne s’en plaint pas.', '0c1c1a 1c4840 3c8c78 7cccac d0f8dc', { light: 0xa0f0d0 }),
  rubis: a('Rubis', 90, 'Du verre. Très beau verre.', '20040e 5c0c24 b0203c f05c5c ffc8b0', { light: 0xff9080 }),
  saphir: a('Saphir', 90, 'Du verre aussi. L’autre moitié du même verre.', '060c2c 102c70 2060c0 58a8f8 d0f0ff', { light: 0x80b0ff }),
  jade: a('Jade', 105, 'Froid le matin, tiède le soir, vexé si on le compare.', '04180c 0c4020 1c843c 64d06c dcffb8', { light: 0xa0ffa0, after: 1 }),
  amethyste: a('Améthyste', 120, 'On la glissait sous la langue des bavards.', '14062c 341468 6c30b0 b070f0 f4d4ff', { light: 0xc090ff, after: 1 }),
  obsidienne: a('Éclipse', 175, 'Elle éclaire vers l’intérieur.', '000004 08060e 16101e 2c2038 ff9040', { light: 0xff8040, around: 'fumee', after: 2 }),
  lucioles: a('Lucioles', 210, 'Elles se sont mises d’accord pour te suivre. À la majorité.', '141c08 34481c 6c8c34 b0d05c f8ffb8', { light: 0xe0ff90, around: 'lucioles', after: 1 }),
  petales: a('Printemps', 225, 'Il en perd toute l’année. Les saisons ont renoncé.', '2c0c20 6c2444 bc5478 f49cac ffecdc', { light: 0xffc0d0, around: 'petales', after: 2 }),
  flammes: a('Couronne de feu', 290, 'Elle ne brûle pas. Elle y pense.', '2c0804 74180c d04414 ff9828 fff4b0', { light: 0xffa050, around: 'flammes', after: 2 }),
  etoiles: a('Orbites', 335, 'Trois étoiles et une dispute sur qui passe devant.', '080a24 1c2660 4058b8 90b8f8 ffffff', { light: 0xb0c8ff, around: 'etoiles', after: 3 }),
  prisme: a('Prisme', 510, 'La lumière y entre seule et en ressort en famille.', '2c0c48 b0287c f07848 f8dc58 b8fff0', { light: 0xfff0d0, around: 'prisme', after: 4 }),
  oreiller: a('Bataille d’oreillers', 260, 'Les plumes n’ont jamais touché le sol. C’était dans les règles.', '2a3040 5c6880 a0b0c8 dce4f0 ffffff', { light: 0xf0f4ff, around: 'petales', late: true }),
  veilleuse: a('Veilleuse', 320, 'Pas trop fort. Juste de quoi voir qu’il n’y a rien.', '1c0c08 4c2410 9c5820 f0a848 fff4c8', { light: 0xffd090, around: 'lucioles', late: true }),
  treizieme: a('Une de trop', 640, 'Treize crans. L’Horloger refuse de la regarder en face.', '101420 2c3c54 5c86a0 a8e0e4 fff8e0', { light: 0xc8f4f0, around: 'etoiles', late: true }),
  entier: a('Cadran entier', 0, 'Plus rien ne manque. Elle donne l’heure, et c’est la bonne.', '2c1404 7c4410 d89a28 ffe068 ffffff', { light: 0xfff0b0, around: 'etoiles', feat: 'tout' }),
  cierge: a('Le dernier cierge', 0, 'Il n’y en avait qu’un. Il a suffi.', '1c1008 54300c a8681c f4c050 fffce0', { light: 0xffdc90, around: 'flammes', feat: 'unique' }),
  puits: a('Le rond de ciel', 0, 'Tout ce qu’on voit du dehors, quand on est assez bas.', '04081c 0c2454 2468a8 78ccec f8ffff', { light: 0xb0e8ff, around: 'prisme', feat: 'puits20' }),
};

/** L'image vient de la planche coiffe-<id> ; voir tools/art/hats-model.js. */
const c = (name, price, text, more = {}) => ({ name, price, text, ...more });
const COIFFES = {
  aucune: { name: 'Capuche nue', text: 'Le vent, la pluie, et toi.' },
  paille: c('Chapeau de paille', 35, 'Il a connu un champ. Il en parle encore.'),
  papier: c('Bateau de papier', 25, 'Plié par un enfant dans une partition. Il flotte mieux qu’il ne chante.'),
  haut: c('Haut-de-forme', 70, 'Pour les grandes occasions. Celle-ci, par exemple.'),
  mineur: c('Casque de mineur', 65, 'La lampe marche. Elle ne sait pas s’éteindre.'),
  nuit: c('Bonnet de nuit', 40, 'Le pompon a sa propre opinion sur la direction à prendre.'),
  hiver: c('Bonnet d’hiver', 45, 'Tricoté trop grand, au cas où ta tête pousserait.'),
  champignon: c('Champignon', 55, 'Il a poussé là. Il paie un petit loyer.'),
  fleurs: c('Couronne de fleurs', 55, 'Cueillies ce matin, il y a cent ans.'),
  cornes: c('Cornes', 70, 'Très utiles pour accrocher les choses. Les portes, surtout.'),
  seau: c('Seau', 20, 'C’est un seau.'),
  citrouille: c('Citrouille', 75, 'Creusée avec amour et une cuillère.'),
  sorcier: c('Chapeau pointu', 90, 'La pointe a un avis. Il est rarement bon.', { after: 1 }),
  lapin: c('Oreilles de lapin', 80, 'Elles entendent très bien. Elles n’écoutent pas.', { after: 1 }),
  chat: c('Oreilles de chat', 80, 'Elles se couchent quand tu mens.', { after: 1 }),
  bougie: c('Bougeoir', 70, 'La cire coule. C’est le métier qui rentre.', { after: 1 }),
  cloche: c('Clochette de tête', 95, 'Interdite depuis cent ans. Donc très à la mode.', { after: 1 }),
  antennes: c('Antennes', 95, 'Mitaine jure qu’elles sont fausses. Elles bougent.', { after: 1 }),
  nid: c('Nid', 105, 'Occupé. Marche droit.', { after: 1 }),
  theiere: c('Théière', 110, 'Il reste un peu de thé. Ne penche pas la tête.', { after: 2 }),
  passeur: c('Chapeau du Passeur', 130, 'Il en a douze. Il ne remarquera rien. Il remarquera.', { after: 2 }),
  masque: c('Loup de bal', 145, 'Personne ne te reconnaîtra. C’était déjà le cas.', { after: 2 }),
  hibou: c('Hibou', 175, 'Il est vivant. Il juge.', { after: 2 }),
  etoile: c('Étoile du soir', 240, 'Décrochée. On ne l’a pas encore réclamée.', { after: 3 }),
  sansvisage: c('Casque Sans Visage', 0, 'Il l’a posé avant de partir. Il disait que ça tenait chaud.', { boss: 'gardien' }),
  diademe: c('Diadème des murmures', 0, 'Il ne murmure plus. Il fredonne.', { boss: 'reine' }),
  gueule: c('Petite gueule', 0, 'Elle ne mord que les compliments.', { boss: 'devoreur' }),
  heaume: c('Heaume du Silence', 0, 'De l’intérieur, on entend enfin quelque chose.', { boss: 'silence' }),
  couronne: c('Couronne de Nétherion', 0, 'Elle te va. Ne le dis à personne.', { boss: 'coeur' }),
  cornette: c('Cornette', 0, 'Amidonnée. Par grand vent, tiens-la, ou elle te tiendra.', { boss: 'nourrice', late: true }),
  horloge: c('Coucou', 0, 'L’oiseau sort quand il veut. Il dit « déjà ».', { boss: 'horloger', late: true }),
  reverbere: c('Petit réverbère', 0, 'Le quarantième. Personne n’avait soufflé dessus.', { boss: 'allumeur', late: true }),
  marotte: c('Bonnet à grelots', 0, 'Il rit avant toi. C’est vexant, au début.', { boss: 'maitre-fil', late: true }),
  carton: c('Couronne en carton', 0, 'Peinte en jaune, à la main. Elle est à ta taille. Elle avait mesuré pendant que tu lisais.', { boss: 'hier', late: true }),
  barrette: c('Barrette du Porion', 0, 'Il l’a ôtée pour saluer. Il a dit : « Elle connaît le chemin. »', { boss: 'porion', late: 3 }),
  montagne: c('Petit terril', 0, 'Il fume encore un peu. C’est par habitude.', { boss: 'terril', late: 3 }),
  tampon: c('Le Tampon', 0, 'Il ne marque plus rien. On respire mieux, sous un tampon sec.', { boss: 'compagnie', late: 3 }),
  ruban: c('Ruban jaune', 0, 'Elle le portait le premier matin. Le grelot est à toi, si tu veux bien faire du bruit.', { boss: 'colere', late: 3 }),
  flamme: c('Flamme bleue', 0, 'Elle ne brûle pas. Elle prévient.', { boss: 'grisou', late: 4 }),
  'cinq-doigts': c('Main posée', 0, 'Elle ne tient plus rien. Elle est juste posée là, et c’est très doux.', { boss: 'mains', late: 4 }),
  porte: c('Porte entrouverte', 0, 'La dernière. Elle ne ferme pas. On a essayé, pour voir.', { boss: 'grand-silence', late: 4 }),
};

/** `colors` : du cœur au bord du tracé. `blade` : le métal des lames. */
const r = (name, price, text, colors, blade, more = {}) => ({ name, price, text, colors, blade, ...more });
const REFLETS = {
  naturel: { name: 'Lame nue', text: 'Chaque arme garde sa couleur.' },
  sang: r('Sang de grenade', 50, 'C’est du jus. Promis.', [0xffffff, 0xffb0a0, 0xe03048, 0x700c2c], '1a0408 3c0a14 741824 b83a3c f08a70 ffe0c8'),
  givre: r('Givre', 55, 'Les blessures restent propres.', [0xffffff, 0xd8f8ff, 0x78c8f0, 0x2c5ca0], '0c1c34 1c3c60 3c7098 74acd0 b8e4f4 ffffff'),
  venin: r('Venin', 55, 'Une odeur de pomme. Méfie-toi des pommes.', [0xffffff, 0xe0ff90, 0x80d040, 0x246c2c], '08180a 183414 305c1c 5c942c a4d454 f0ffb0'),
  soleil: r('Midi', 70, 'Une lumière sans ombre, ce qui est mauvais signe.', [0xffffff, 0xfff0a0, 0xffb820, 0xb05c10], '2c1404 5c300a 9c6414 dca030 ffe078 fffff0'),
  rose: r('Rose thé', 65, 'Elle coupe quand même.', [0xffffff, 0xffd8e4, 0xf488ac, 0x9c3468], '28101c 542438 90485c cc8090 f8bcc0 fff4f0'),
  ombre: r('Ombre portée', 130, 'Elle frappe un peu après toi. Ou un peu avant.', [0xc8b8e8, 0x6c50a0, 0x2c1c54, 0x0a0618], '020106 08060f 120e20 221a38 3e3260 8c7cc0', { after: 1 }),
  cuivre: r('Cuivre battu', 80, 'Le forgeron s’était levé du mauvais pied.', [0xffffff, 0xffd0a0, 0xe08048, 0x7c3820], '1c0c08 401c10 78381c b06434 e0a064 ffe4b8', { after: 1 }),
  abysse: r('Abysse', 160, 'Regarde au fond du tracé. Pas trop longtemps.', [0xe0ffff, 0x50f0e0, 0x1870a8, 0x0c1c58], '02081a 081c3c 0c3c68 146c94 2cb4b8 b0fff0', { after: 2 }),
  encre: r('Trait d’encre', 145, 'Le Scribe dit que tu signes mal.', [0x000008, 0x10101c, 0x34344c, 0x8c8ca8], '000004 06060c 0e0e18 1c1c2a 3a3a50 8080a0', { after: 2 }),
  cendre: r('Cendre', 110, 'Tout finit gris. Autant commencer par là.', [0xffffff, 0xd8d0c8, 0x8c8480, 0x3c3838], '0c0a0c 1e1c1e 3a3638 625c5c 9c9490 e4dcd4', { after: 2 }),
  foudre: r('Foudre', 270, 'Elle ne tombe jamais deux fois. Tu vas arranger ça.', [0xffffff, 0xf8f0ff, 0xa080ff, 0x3820b0], '10082c 281864 5038b0 8c78f0 d0c8ff ffffff', { after: 3 }),
  aurore: r('Boréale', 305, 'Une bande de ciel, coincée dans l’acier.', [0xf8fff0, 0x70ffb0, 0x40a0f0, 0xa030c0], '0c1034 1c3068 206c8c 34b498 90f0a8 f4ffd0', { after: 3 }),
  prisme: r('Arlequin', 370, 'Aucune couleur n’a voulu céder sa place.', [0xffffff, 0xffe060, 0xf04878, 0x4060e0], '2c0c5c 7c1c78 d04060 f08840 f8dc60 e0ffe0', { after: 3 }),
  royal: r('Or du trône', 610, 'Mou, voyant, absurde. Royal.', [0xffffff, 0xfff8c0, 0xf8c838, 0xa0641c], '3c1c04 743c08 b87414 f0b42c ffe878 ffffff', { after: 4 }),
  laiton: r('Laiton poli', 220, 'Poli tous les jours pendant cent ans. Il ne reste presque que le poli.', [0xffffff, 0xffe8a8, 0xd89a40, 0x3e686c], '0d0806 35221a 7a5238 c89a50 f0d080 fffbe0', { late: true }),
  veille: r('Nuit blanche', 330, 'Le tracé reste dans l’œil. Ferme-le : il est encore là.', [0x0a0818, 0x4a3c88, 0xc0b0ff, 0xffffff], '0a0818 1c1638 3c3068 7868b0 c4b8f0 ffffff', { late: true }),
  crayon: r('Crayons de couleur', 480, 'Ça dépasse un peu. C’est comme ça qu’on sait que c’est fait main.', [0xffffff, 0xffb040, 0x50b8e8, 0xe84868], '702038 d84858 f09038 f8d850 70c878 a8e0ff', { late: true }),
  croissant: r('Garde de nuit', 0, 'Elle part un peu avant le bras. Il faut lui faire confiance.', [0xffffff, 0xffe8b0, 0xe89a40, 0x4a3a78], '100c20 2a2040 5c4a5c a08060 e4c080 fff4d8', { champion: 'personne' }),
  filon: r('Filon', 0, 'Une veine de braise dans de la pierre noire. Elle bat.', [0xffffe0, 0xffb050, 0xd04820, 0x281820], '0c080a 201416 40282a 803c28 e07030 ffd080', { champion: 'etai' }),
  rampe: r('Feux de la rampe', 0, 'Éclaire surtout celui qui la tient.', [0xffffff, 0xffe0d0, 0xff7890, 0x8c2458], '20081c 4c1434 902c50 d85c68 ffb090 fff4dc', { champion: 'role', late: true }),
  'nuit-noire': r('Nuit noire', 0, 'Elle ne brille pas. Elle prend la lumière aux autres.', [0xffffff, 0x7040f0, 0x180838, 0x000004], '000002 04030c 0a0818 161030 2c1c60 a080ff', { feat: 'noire' }),
  margelle: r('Eau du fond', 0, 'Froide, claire, et remontée de très loin.', [0xffffff, 0x58c8e8, 0x105078, 0x021020], '02060c 081828 103850 206c88 58b8c8 d8ffff', { feat: 'puits10' }),
};

/** Ce qu'Eon laisse derrière lui. `shape` : voir art/trinkets.js ; `ghosts` : couleurs du dash ; `move` : façon de tomber. */
const t = (name, price, text, shape, colors, more = {}) => ({ name, price, text, shape, colors, ...more });
const SILLAGES = {
  rien: { name: 'Aucun sillage', text: 'De la poussière. C’est déjà quelque chose.' },
  petales: t('Pétales', 65, 'Il n’y a pas d’arbre. Ne cherche pas l’arbre.', 'petale', [0xffc8d4, 0xf48cac, 0xffecec], { move: 'feuille', ghosts: [0xf48cac, 0xffc8d4] }),
  feuilles: t('Feuilles', 50, 'L’automne te suit. Il s’ennuie.', 'feuille', [0xe08030, 0xc04828, 0xf0c050], { move: 'feuille', ghosts: [0xe08030, 0xf0c050] }),
  neige: t('Flocons', 65, 'Pas deux pareils. On a vérifié, ça a pris l’après-midi.', 'flocon', [0xffffff, 0xc8e8ff, 0x90c8f0], { move: 'feuille', ghosts: [0x90c8f0, 0xe8f8ff] }),
  bulles: t('Bulles', 70, 'Ploc.', 'bulle', [0xb0f0ff, 0xf0ffff, 0xd0c0ff], { move: 'monte', ghosts: [0x60c8e0, 0xc0f0ff] }),
  etincelles: t('Étincelles', 70, 'Déconseillé dans les greniers à foin.', 'eclat', [0xffe080, 0xffa030, 0xffffff], { move: 'gicle', ghosts: [0xffa030, 0xffe080] }),
  plumes: t('Plumes', 90, 'Celles de qui ? Bonne question.', 'plume', [0xffffff, 0xd0d8e8, 0xa0a8c8], { move: 'feuille', ghosts: [0xd0d8e8, 0xffffff], after: 1 }),
  notes: t('Fausses notes', 120, 'Tout bas, et pas dans l’ordre.', 'note', [0xffc45a, 0x86ece0, 0xf0705a], { move: 'monte', ghosts: [0xffc45a, 0x86ece0], after: 1 }),
  lucioles: t('Lucioles', 130, 'Elles s’éteignent en riant.', 'point', [0xe8ff80, 0xb0f050, 0xffffc0], { move: 'flotte', glow: true, ghosts: [0xb0f050, 0xe8ff80], after: 1 }),
  papillons: t('Papillons', 175, 'Aucun lien de parenté avec Mitaine. Ne lui demande pas.', 'papillon', [0xf0a040, 0x60b0f0, 0xf0f0ff], { move: 'flotte', ghosts: [0x60b0f0, 0xf0a040], after: 2 }),
  coeurs: t('Petits cœurs', 110, 'Très mal vus en plein duel.', 'coeur', [0xff6080, 0xffa0b0, 0xe03058], { move: 'monte', ghosts: [0xff6080, 0xffb0c0], after: 1 }),
  encre: t('Encre', 135, 'Le parquet s’en souviendra.', 'goutte', [0x201c40, 0x4038a0, 0x0c0a1c], { move: 'gicle', ghosts: [0x4038a0, 0x100c28], after: 2 }),
  flammes: t('Pas de feu', 210, 'Tu ne refroidis jamais.', 'flamme', [0xffd060, 0xff7028, 0xd02c20], { move: 'monte', glow: true, ghosts: [0xff7028, 0xffd060], after: 2 }),
  etoiles: t('Étoiles filantes', 305, 'Fais un vœu. Vite. Trop tard.', 'etoile', [0xffffff, 0xffe89c, 0xa0c8ff], { move: 'flotte', glow: true, ghosts: [0xffe89c, 0xa0c8ff], after: 3 }),
  pieces: t('Panier percé', 415, 'Ce ne sont pas tes grelots. Enfin, normalement.', 'piece', [0xffd860, 0xf0a830, 0xfff4b0], { move: 'gicle', ghosts: [0xf0a830, 0xffd860], after: 3 }),
  duvet: t('Duvet', 220, 'Un oreiller te suit. Il se vide.', 'plume', [0xffffff, 0xf4e8f0, 0xffd8c8], { move: 'flotte', ghosts: [0xffffff, 0xffd8c8], late: true }),
  allumettes: t('Allumettes', 280, 'Une par pas. Il en reste treize.', 'flamme', [0xffe8a0, 0xffa040, 0x80a0ff], { move: 'gicle', glow: true, ghosts: [0xffa040, 0x80a0ff], late: true }),
  confettis: t('Confettis', 350, 'La fête est finie. Personne n’a voulu le lui dire.', 'eclat', [0xf05070, 0x50c8e0, 0xffd850], { move: 'feuille', ghosts: [0xf05070, 0x50c8e0], late: true }),
  mousses: t('Pousses', 0, 'Là où tu passes, ça repousse. Elles sont pressées.', 'feuille', [0xb8f0a8, 0x5cb060, 0xf0ffd0], { move: 'monte', ghosts: [0x5cb060, 0xb8f0a8], champion: 'bois' }),
  portee: t('Deuxième voix', 0, 'Elle chante un temps après toi. Toujours juste.', 'note', [0xd8b8ff, 0x8f60d8, 0xffffff], { move: 'flotte', glow: true, ghosts: [0x8f60d8, 0xe8d8ff], champion: 'basse' }),
  rouages: t('Petites pièces', 0, 'Il en manque trois. Il marchait très bien sans.', 'piece', [0xffe0a0, 0xc08038, 0xfff8e0], { move: 'gicle', ghosts: [0xc08038, 0xffe0a0], champion: 'un', late: true }),
  // Ceux des exploits (data/feats.js).
  veilleurs: t('Moutons comptés', 0, 'Ils sautent la barrière un par un. Le dernier n’arrive jamais.', 'plume', [0xf4f0ff, 0x8088d8, 0xfff0c0], { move: 'monte', glow: true, ghosts: [0x5058b0, 0xf4f0ff], feat: 'blanche' }),
  cailloux: t('Cailloux', 0, 'Tu les lâches un par un, et tu écoutes.', 'eclat', [0xd8dce8, 0x7c88a4, 0x58c8d8], { move: 'gicle', ghosts: [0x7c88a4, 0xd8dce8], feat: 'puits5' }),
};

/** Une rangée chacun sur la planche familiers.png. `light` : couleur de sa lueur. */
const p = (name, price, text, more = {}) => ({ name, price, text, ...more });
const COMPAGNONS = {
  aucun: { name: 'Personne', text: 'Tu marches seul. Ça se respecte.' },
  feufollet: p('Feu follet', 95, 'Il s’est perdu en allant te perdre.', { light: 0x7fe3d8 }),
  mite: p('Mite', 70, 'Une nièce de Mitaine. Elle a mangé ta doublure, mais elle est désolée.', { light: 0xf0e0c0 }),
  boule: p('Boule de suie', 70, 'Vit dans les cheminées. Il n’y a plus de cheminées.', { light: 0xffd0a0 }),
  grue: p('Grue de papier', 110, 'Il en faut mille pour un vœu. Celle-ci refuse d’être un numéro.', { light: 0xf4f0e8 }),
  poisson: p('Poisson d’air', 130, 'On lui a dit que c’était impossible après. Trop tard.', { light: 0x80d8f0, after: 1 }),
  clochette: p('Clochette muette', 130, 'Elle fait semblant. C’est très convaincant.', { light: 0xffe090, after: 1 }),
  cle: p('Clé ailée', 160, 'Elle cherche sa serrure depuis si longtemps qu’elle préfère voyager.', { light: 0xffd070, after: 1 }),
  theiere: p('Petite théière', 190, 'Elle siffle quand elle est contente.', { light: 0xffc8a0, after: 2 }),
  crane: p('Crâne bavard', 210, 'Il n’a plus de langue. Il compense avec les sourcils. Il n’a plus de sourcils.', { light: 0xb0c8ff, after: 2 }),
  meduse: p('Méduse de poche', 225, 'Se range dans un verre d’eau. Ne pas boire.', { light: 0xe0a0ff, after: 2 }),
  oeil: p('L’Œil', 290, 'Il cligne quand tu dors.', { light: 0xff9080, after: 3 }),
  lune: p('Croissant de lune', 385, 'Elle a dit : « Je reviens. » Elle te suit.', { light: 0xfff0c0, after: 3 }),
  'petite-voix': p('Petite voix', 0, 'Elle a rendu son bocal. Elle dit qu’elle voit mieux d’ici.', { light: 0xffe2a0, gift: true, late: true }),
};

export const WARDROBE = {
  manteau: { name: 'Manteaux', one: 'Manteau', items: MANTEAUX, start: 'nuit' },
  echarpe: { name: 'Écharpes', one: 'Écharpe', items: ECHARPES, start: 'rouge' },
  aureole: { name: 'Auréoles', one: 'Auréole', items: AUREOLES, start: 'cadran' },
  coiffe: { name: 'Coiffes', one: 'Coiffe', items: COIFFES, start: 'aucune' },
  reflet: { name: 'Reflets', one: 'Reflet de lame', items: REFLETS, start: 'naturel' },
  sillage: { name: 'Sillages', one: 'Sillage', items: SILLAGES, start: 'rien' },
  compagnon: { name: 'Compagnons', one: 'Compagnon', items: COMPAGNONS, start: 'aucun' },
};
export const SLOTS = Object.keys(WARDROBE);
/** Ce que porte Eon dans un rayon : { id, ...pièce }. */
export function piece(worn, slot) { const { items, start } = WARDROBE[slot], id = items[worn[slot]] ? worn[slot] : start; return { id, ...items[id] }; }
/** Le trophée laissé par un gardien. */
export const trophy = (boss) => Object.keys(COIFFES).find((id) => COIFFES[id].boss === boss);
/** Tout ce qui s'achète ou se gagne : [rayon, identifiant]. */
export const FINERY = SLOTS.flatMap((slot) => Object.keys(WARDROBE[slot].items).filter((id) => id !== WARDROBE[slot].start).map((id) => [slot, id]));
