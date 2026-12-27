// « Les Hauts Vents » : la grande cheminée par où le royaume respirait. On n'y
// grimpe pas, on s'y laisse porter. Tout tourne autour du puits central (x 66-80).
//   entrée (ouest, y 124) → lingerie (autel de l'Essor) → grande cheminée
//   séchoir (ouest, y 96) · cerfs-volants (est, y 78) · carillons (ouest, y 52)
//   nid de la Nourrice (est, y 32) · lucarne (tout en haut)
export const vents = {
  id: 'vents', zone: 'vents',
  title: 'Les Hauts Vents', subtitle: 'C’est par ici que le royaume respirait',
  music: 'vents', scenery: 'vents',
  width: 172, height: 132,
  map: { x: 470, y: -30 },
  spawn: { x: 6, y: 124 },
  air: { wind: 2.2, drips: 0 },

  theme: {
    style: 'ardoise',
    terrain: { 1: '0a0c18 151a2e 232c48 36446a 526590 7d91b8 b3c2da eef2f2', 3: '2a0f26 4c1c3c 7c3054 b0506a e08a88 ffd0b8' },
    wall: { 2: '080a16 0f1426 181f38 24304e 34446a 4a5e88 6a82a8', 3: '1c0c1e 33152c 52243e 763a50 a05a64 c88880' },
    leaf: ['#2a0f26', '#4c1c3c', '#7c3054', '#b0506a', '#e08a88', '#ffd0b8'],
    backdrop: 0xffffff, props: 0xf2ecff, veil: 0x0a1030, dark: 0.34, fog: 0xffd8d0,
  },

  terrain: [
    // Entrée et lingerie
    ['carve', 0, 117, 30, 7], ['fill', 22, 123, 8, 1],
    ['carve', 30, 112, 34, 12], ['fill', 40, 121, 7, 3], ['fill', 42, 119, 5, 2], ['plat', 33, 118, 4],
    ['carve', 62, 118, 6, 6],
    // La grande cheminée
    ['carve', 66, 8, 14, 118], ['fill', 66, 124, 2, 2], ['fill', 78, 124, 2, 2],
    ['fill', 66, 100, 3, 2], ['fill', 77, 88, 3, 2], ['fill', 66, 70, 3, 2], ['fill', 77, 58, 3, 2],
    ['plat', 70, 106, 4],
    // Le séchoir : cordes à linge et paniers
    ['cave', 6, 78, 58, 18], ['carve', 60, 88, 8, 8], ['fill', 6, 92, 9, 4], ['fill', 26, 94, 8, 2], ['carve', 38, 96, 12, 4],
    ['plat', 18, 88, 5], ['plat', 28, 84, 4], ['plat', 36, 88, 3], ['plat', 48, 86, 5], ['plat', 10, 84, 4],
    ['carve', 2, 82, 9, 6],                                       // réduit derrière un mur du passé
    // La salle des cerfs-volants : le vide, et l'air pour seul sol
    ['cave', 86, 54, 82, 44], ['carve', 78, 68, 10, 8], ['carve', 76, 72, 4, 4],
    ['fill', 86, 76, 8, 22], ['fill', 104, 84, 5, 14], ['fill', 121, 74, 6, 24], ['fill', 122, 71, 4, 3], ['fill', 138, 86, 5, 12], ['fill', 154, 72, 14, 26],
    ['plat', 98, 66, 4], ['plat', 112, 62, 5], ['plat', 134, 64, 5], ['plat', 146, 68, 4],
    ['carve', 158, 60, 14, 12], ['fill', 168, 60, 4, 6],
    // Sous les cerfs-volants, la soute
    ['carve', 106, 100, 40, 10], ['carve', 111, 98, 6, 3], ['plat', 111, 98, 6], ['fill', 124, 107, 6, 3], ['plat', 116, 105, 4], ['plat', 113, 102, 3],
    // Les carillons
    ['cave', 8, 32, 54, 20], ['carve', 58, 44, 10, 8], ['fill', 44, 50, 8, 2], ['fill', 8, 46, 10, 6], ['plat', 22, 44, 4], ['plat', 32, 40, 5], ['plat', 22, 37, 4], ['plat', 11, 40, 4],
    ['carve', 24, 52, 8, 5], ['carve', 36, 52, 6, 5],
    // Le nid
    ['cave', 90, 8, 56, 24], ['carve', 78, 26, 14, 6], ['plat', 98, 26, 5], ['plat', 133, 26, 5], ['plat', 114, 22, 7],
    ['carve', 146, 24, 20, 8], ['plat', 152, 28, 4],
    // La lucarne, et le grenier de la Nourrice
    ['carve', 40, 8, 28, 8], ['fill', 40, 14, 6, 2], ['carve', 20, 6, 18, 10], ['carve', 37, 10, 4, 4], ['plat', 26, 12, 4],
    // 4.8 : les cachettes que seuls les nouveaux pouvoirs ouvrent
    ['carve', 97, 105, 10, 5],
  ],

  walls: [
    { x: 97, y: 105, w: 10, h: 5, cave: 0 },
    { x: 0, y: 117, w: 30, h: 7, cave: 0.2 },
    { x: 30, y: 112, w: 36, h: 12, windows: [[36, 113, 4, 6], [50, 113, 4, 7], [57, 113, 4, 7]] },
    { x: 66, y: 84, w: 14, h: 42, windows: [[71, 110, 4, 9], [71, 90, 4, 9]] },
    { x: 66, y: 46, w: 14, h: 38, windows: [[71, 72, 4, 9], [71, 50, 4, 9]] },
    { x: 66, y: 8, w: 14, h: 38, ruin: 4, windows: [[71, 30, 4, 9], [71, 13, 4, 9]] },
    { x: 6, y: 78, w: 60, h: 22, cave: 0.85 },
    { x: 80, y: 54, w: 44, h: 44, cave: 0.95 }, { x: 124, y: 54, w: 48, h: 44, cave: 0.95 },
    { x: 106, y: 98, w: 40, h: 12, cave: 0.2 },
    { x: 8, y: 32, w: 58, h: 25, cave: 0.85 },
    { x: 78, y: 8, w: 68, h: 24, cave: 0.95 }, { x: 146, y: 24, w: 20, h: 8, cave: 0.1 },
    { x: 20, y: 6, w: 46, h: 10, ruin: 2, windows: [[48, 9, 4, 5], [56, 9, 4, 5]] },
    { x: 2, y: 82, w: 5, h: 6, cave: 0 },
  ],

  exits: [
    { id: 'foret', x: 0, y: 117, w: 1, h: 7, to: ['foret', 'vents'], stand: [3.5, 124], face: 1 },
    { id: 'rouage', x: 171, y: 66, w: 1, h: 6, to: ['rouage', 'vents'], stand: [166.5, 72], face: -1 },
  ],

  lanterns: [
    { id: 'lingerie', x: 34, y: 124, verse: 'Elle pliait les draps en écoutant le vent. Il y en avait toujours un tout petit.' },
    { id: 'cerfs', x: 162, y: 72, verse: 'On lâchait un cerf-volant par anniversaire. Il y en a sept.' },
    { id: 'nid', x: 84, y: 32, verse: 'Là-haut, quelqu’un berce encore quelque chose.' },
  ],
  inscriptions: [
    { id: 'cheminee', x: 14, y: 124, text: 'Règlement des cheminées : ne pas crier dans les conduits. Tout s’entend en bas.' },
    { id: 'sechoir', x: 56, y: 96, text: 'Draps du roi : lundi. Draps de la reine : plus jamais. Petits draps : tous les jours, à cause de la rosée.' },
    { id: 'cerfs', x: 91, y: 76, text: 'Le septième est resté accroché. Personne n’a voulu monter le décrocher.' },
  ],

  winds: [
    { x: 69, y: 12, w: 8, h: 112, lift: 175 },
    { x: 39, y: 80, w: 9, h: 20, lift: 150 },
    { x: 95, y: 58, w: 7, h: 40, lift: 165 }, { x: 110, y: 64, w: 7, h: 34, lift: 165, gust: [2.6, 1.5] },
    { x: 129, y: 58, w: 7, h: 40, lift: 175, gust: [2.6, 1.5], phase: 2 }, { x: 145, y: 60, w: 8, h: 38, lift: 185 },
    { x: 102, y: 56, w: 36, h: 7, side: 70 },
    { x: 24, y: 36, w: 8, h: 21, lift: 160, gust: [2, 1.8] }, { x: 36, y: 34, w: 6, h: 23, lift: 180, gust: [2, 1.8], phase: 1.9 },
    { x: 93, y: 12, w: 6, h: 20, lift: 190, gust: [2.4, 3.2] }, { x: 137, y: 12, w: 6, h: 20, lift: 190, gust: [2.4, 3.2], phase: 2.8 },
  ],
  water: [],
  thorns: [[94, 98, 10], [109, 98, 2], [117, 98, 4], [127, 98, 11], [143, 98, 11], [38, 100, 12], [24, 57, 8], [36, 57, 6]],
  crumbles: [[52, 40, 4]],

  relics: [
    { id: 'essor', type: 'autel', power: 'essor', x: 55, y: 124 },
    { id: 'lettre-a', type: 'autel', object: 'lettre-a', x: 118, y: 32, after: 'nourrice' },
    { id: 'vie-13', type: 'coffre', gain: 'vie', x: 11, y: 92 },
    { id: 'echo-11', type: 'coffre', gain: 'echo', x: 124, y: 71 },
    { id: 'm-draps', type: 'souvenir', x: 13, y: 38.4 },
    { id: 'm-cerfs', type: 'souvenir', x: 142, y: 105.6 },
    { id: 'm-fenetre', type: 'souvenir', x: 24, y: 14.4 },
    { id: 'o-chausson', type: 'coffre', object: 'chausson', x: 160, y: 32 },
    { id: 't-duvet', type: 'coffre', talisman: 'duvet', x: 50, y: 16 },
    { id: 'v-vents-1', type: 'bocal', x: 4, y: 86.6 },
    { id: 'v-vents-2', type: 'bocal', x: 113, y: 56 },
    { id: 'v-vents-3', type: 'bocal', x: 73, y: 7.6 },
    { id: 'v-vents-4', type: 'bocal', x: 28, y: 34.5 },
    { id: 'gerbe', type: 'autel', power: 'gerbe', x: 101, y: 110 },
  ],
  barriers: [
    { id: 'mur-vents', type: 'mur', x: 6, y: 88, w: 2, h: 5 },
    { id: 'hachoir-vents', type: 'hachoir', x: 168, y: 72, w: 2, h: 6 },
  ],
  bosses: [{ id: 'nourrice', x: 118, y: 32, arena: [92, 9, 52, 23], gates: [[89, 32, 5], [147, 32, 5]] }],
  people: [
    { who: 'enfant', x: 48, y: 96, talk: 'vents' },
    { who: 'facteur', x: 26, y: 123, talk: 'vents' },
  ],
  foes: [
    ['milan', 72, 96], ['milan', 74, 64], ['girouette', 45, 119], ['milan', 30, 82], ['girouette', 52, 86], ['milan', 24, 87],
    ['milan', 100, 62], ['girouette', 106, 84], ['milan', 118, 60], ['girouette', 140, 86], ['milan', 138, 58], ['milan', 150, 62],
    ['girouette', 126, 107], ['rampant', 134, 110], ['girouette', 47, 50], ['milan', 30, 38], ['milan', 46, 38], ['milan', 73, 36],
  ],
  hints: [{ id: 'essor', x: 60, y: 116, w: 12, h: 9, item: 'essor' }],
  props: [
    ['corde-linge', 36, 113.5], ['corde-linge', 50, 113.5], ['panier', 52, 124], ['panier', 38.5, 124],
    ['corde-linge', 24, 82], ['corde-linge', 42, 80], ['corde-linge', 54, 82], ['panier', 20, 96], ['panier', 60, 96], ['panier', 13, 92],
    ['cerf-volant', 101, 58], ['cerf-volant', 118, 60], ['cerf-volant', 132, 56], ['cerf-volant', 150, 62], ['cerf-volant', 28, 9.5],
    ['carillon', 20, 34], ['carillon', 40, 33], ['carillon', 52, 35], ['carillon', 62, 44.2], ['carillon', 96, 11], ['carillon', 140, 11],
    ['berceau', 118, 32], ['panier', 104, 32], ['panier', 132, 32], ['cheval-bois', 154, 32], ['cheval-bois', 32, 16],
    ['girouette-morte', 89, 76], ['statue-1', 9, 124], ['urns', 20, 124],
  ],
  scatter: { floor: { 'fougere-0': 3, 'rubble-1': 1.4, 'rubble-0': 1 }, gap: [4, 10] },
  birds: [[10, 124], [58, 96], [90, 76], [164, 72], [86, 32]],
};
