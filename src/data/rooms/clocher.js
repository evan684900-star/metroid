// « Le Clocher » : on suit la cloche. Elle sonne au rythme de la musique, et une marche de
// lumière sur deux n'existe que sur son coup. Sauter pile dessus porte plus haut.
//   porche (y 160) → première volée → chambre des cordes (y 128) → le mécanisme (y 96)
//   → les cloches mortes (y 64) → la chambre de la cloche (y 40) et la Colère → la lucarne d'Aube
export const clocher = {
  id: 'clocher', zone: 'clocher',
  title: 'Le Clocher', subtitle: 'Trois coups. Une pause.',
  music: 'clocher', scenery: 'clocher', steps: 'bois',
  width: 96, height: 184,
  map: { x: 254, y: -200 },
  spawn: { x: 6, y: 160 },
  air: { wind: 1.2, drips: 0 },
  upright: true,

  theme: {
    style: 'beffroi',
    terrain: { 1: '130a18 2a1628 48283a 6e4048 966050 c08a68 e4bc8c ffeec4', 3: '1c0e14 3a1e1e 644030 926244 c08c58 e8c080 fff0b8' },
    wall: { 2: '100a16 201426 34223a 4e3448 6c4a54 8e6a64 b49080', 3: '180c14 301a1e 523228 7a4e36 a07048 caa068' },
    leaf: ['#3a1e1e', '#644030', '#926244', '#c08c58', '#e8c080', '#fff0b8'],
    backdrop: 0xffffff, props: 0xfff0e4, veil: 0x1c1030, dark: 0.18, fog: 0xffc890,
  },

  tolls: { every: 2, x: 48, y: 34, track: 'clocher', battle: 'boss-clocher' },
  notes: [
    // La première volée : on apprend à compter
    [36, 154, 5, 0], [44, 149, 5, 1], [36, 144, 5, 0], [44, 139, 5, 1], [36, 134, 5, 0], [44, 129, 5, 1],
    // Le mécanisme : plus large, il faut porter
    [58, 121, 4, 0], [50, 115, 4, 1], [58, 108, 4, 0], [48, 102, 4, 1],
    // Les cloches mortes
    [28, 90, 4, 1], [36, 83, 4, 0], [28, 76, 4, 1], [36, 69, 4, 0],
    // La dernière volée
    [56, 58, 4, 0], [64, 51, 4, 1], [56, 45, 4, 0],
    // Le dessous, pour qui descend au lieu de monter
    [22, 170, 4, 0], [30, 166, 4, 1],
  ],

  terrain: [
    // Le porche
    ['carve', 0, 148, 30, 12], ['fill', 0, 148, 4, 2], ['carve', 28, 126, 28, 34], ['fill', 28, 126, 4, 22],
    ['fill', 52, 126, 4, 8],
    // La crypte aux cordes
    ['carve', 12, 164, 40, 14], ['carve', 16, 160, 6, 4], ['plat', 16, 160, 6], ['fill', 12, 164, 4, 4], ['fill', 40, 176, 12, 2],
    // La chambre des cordes
    ['carve', 52, 112, 14, 22], ['carve', 48, 98, 18, 30], ['fill', 48, 128, 6, 6], ['carve', 66, 118, 22, 10], ['fill', 66, 118, 4, 2], ['fill', 82, 126, 6, 2],
    ['carve', 32, 122, 20, 6],
    // Le mécanisme
    ['carve', 20, 84, 46, 14], ['fill', 48, 84, 18, 4], ['carve', 4, 86, 18, 10], ['fill', 4, 86, 4, 3], ['plat', 60, 98, 5], ['carve', 64, 92, 20, 6], ['fill', 78, 96, 6, 2],
    // Les cloches mortes
    ['carve', 24, 64, 20, 24], ['carve', 44, 54, 28, 10], ['fill', 24, 64, 3, 2], ['carve', 6, 62, 18, 10], ['fill', 6, 62, 4, 3],
    ['carve', 54, 40, 16, 16], ['carve', 70, 56, 16, 8],
    // La chambre de la cloche, au-dessus de tout
    ['carve', 14, 12, 56, 28], ['fill', 14, 12, 6, 6], ['fill', 64, 12, 6, 6],
    // La lucarne
    ['carve', 70, 24, 26, 16], ['fill', 70, 24, 4, 4], ['carve', 80, 8, 16, 20], ['plat', 82, 14, 6],
    // Deux gaines, pour qui a gardé le Filin
    ['carve', 74, 98, 5, 20], ['plat', 74, 98, 5], ['carve', 14, 72, 5, 14], ['plat', 14, 72, 5],
  ],

  walls: [
    { x: 0, y: 148, w: 28, h: 12, windows: [[8, 150, 4, 7], [18, 150, 4, 7]] },
    { x: 28, y: 126, w: 28, h: 34, windows: [[33, 131, 3, 7], [49, 143, 3, 7]] },
    { x: 12, y: 164, w: 40, h: 14 }, { x: 16, y: 160, w: 6, h: 4 },
    { x: 54, y: 126, w: 14, h: 8 },
    { x: 48, y: 98, w: 18, h: 30, windows: [[53, 104, 3, 8]] }, { x: 66, y: 118, w: 22, h: 10, windows: [[73, 120, 4, 5]] }, { x: 32, y: 122, w: 16, h: 6 },
    { x: 20, y: 84, w: 28, h: 14 }, { x: 4, y: 86, w: 16, h: 10, windows: [[8, 88, 4, 5]] }, { x: 64, y: 92, w: 20, h: 6 }, { x: 74, y: 98, w: 5, h: 20, cave: 0 }, { x: 14, y: 72, w: 5, h: 14, cave: 0 },
    { x: 24, y: 64, w: 20, h: 20, windows: [[31, 72, 3, 8]] }, { x: 44, y: 54, w: 42, h: 10, windows: [[48, 56, 3, 6], [76, 57, 4, 5]] }, { x: 6, y: 62, w: 18, h: 10, windows: [[11, 64, 4, 5]] },
    { x: 54, y: 40, w: 16, h: 14 },
    { x: 14, y: 12, w: 56, h: 28, ruin: 4, windows: [[20, 20, 6, 15], [32, 16, 7, 20], [45, 16, 7, 20], [58, 20, 6, 15]] },
    { x: 70, y: 28, w: 26, h: 12, ruin: 6, windows: [[76, 30, 5, 7], [86, 28, 7, 9]] },
  ],

  exits: [{ id: 'corons', x: 0, y: 150, w: 1, h: 10, to: ['corons', 'clocher'], stand: [4, 160], face: 1 }],
  lanterns: [
    { id: 'porche', x: 14, y: 160, verse: 'Elle sonne tous les jours. Les gens règlent leur montre dessus, et ne montent pas voir.' },
    { id: 'cordes', x: 71, y: 128, verse: 'La corde est usée à hauteur de petite fille. Puis un peu plus haut. Puis encore un peu.' },
    { id: 'mecanisme', x: 40, y: 98, verse: 'Une horloge qui n’a jamais donné l’heure. Elle donnait des nouvelles.' },
    { id: 'marches', x: 50, y: 64, verse: 'Encore une volée. Trois coups, une pause. Elle ne sait toujours pas que tu es là.' },
  ],
  inscriptions: [
    { id: 'porche', x: 22, y: 160, text: 'Sur la porte : « La sonneuse est là-haut. Elle ne reçoit pas. Elle attend quelqu’un. » Dessous, plus récent : « Depuis quand ? » Dessous encore : « Toujours. »' },
    { id: 'cordes', x: 85, y: 126, text: 'Contre le mur, des traits de crayon et des dates. Quelqu’un s’est mesuré tout seul, chaque année, le même jour. Le dernier trait redescend un peu.' },
    { id: 'mecanisme', x: 10, y: 96, text: 'Un carnet : « Aujourd’hui, le vent dans la cheminée a fait un bruit de quelqu’un. J’ai sonné deux heures de plus. »' },
    { id: 'marches', x: 66, y: 64, text: 'Gravé dans la poutre, au couteau : « Je ne suis pas en colère. » Le couteau est resté planté.' },
    { id: 'crypte', x: 44, y: 176, text: 'Les plus vieilles cordes sont ici, bien rangées. Quarante et une. Elle les a toutes gardées, au cas où l’une aurait gardé un bruit.' },
  ],

  rings: [[76, 112], [77, 103], [16, 84], [16, 76], [86, 32], [90, 23], [86, 16], { x: 46, y: 172, to: [38, 172], time: 2.6 }],
  pendulums: [{ x: 57, y: 98, length: 11, time: 4 }, { x: 34, y: 64, length: 13, time: 4 }, { x: 42, y: 126, length: 10, time: 4 }],
  crumbles: [[74, 104, 4]],
  thorns: [], water: [],

  relics: [
    { id: 'm-arrivee', type: 'souvenir', x: 73, y: 96.2 },
    { id: 'm-corde-cloche', type: 'souvenir', x: 38, y: 126.4 },
    { id: 'm-vieille', type: 'souvenir', x: 14, y: 70 },
    { id: 'vie-18', type: 'coffre', gain: 'vie', x: 8, y: 72 },
    { id: 'echo-19', type: 'coffre', gain: 'echo', x: 47, y: 176 },
    { id: 't-ratelier', type: 'coffre', talisman: 'ratelier', x: 80, y: 64 },
    { id: 'jeton-11', type: 'jeton', x: 16, y: 175 },
    { id: 'jeton-12', type: 'jeton', x: 62, y: 90.5 },
  ],
  barriers: [],
  bosses: [{ id: 'colere', x: 40, y: 40, arena: [16, 13, 54, 27], gates: [[70, 40, 12]] }],
  racks: [{ kind: 'lampes', x: 79, y: 40, late: 4 }],
  people: [{ who: 'aube', x: 89, y: 40, talk: 'clocher', after: 'colere' }],
  cast: ['aube', 'enfant'],
  foes: [
    ['martelet', 26, 160], ['martelet', 40, 160], ['gargouille', 48, 138], ['martelet', 30, 178], ['gargouille', 24, 170],
    ['martelet', 80, 128], ['gargouille', 54, 106], ['martelet', 28, 98], ['martelet', 12, 96], ['gargouille', 74, 95],
    ['gargouille', 32, 78], ['martelet', 16, 72], ['gargouille', 60, 48], ['martelet', 76, 64],
    ['effraie', 52.6, 128], ['effraie', 66, 98], ['effraie', 21, 72], ['effraie', 18, 178], ['effraie', 66.6, 64],
  ],
  hints: [{ id: 'cloche', x: 28, y: 148, w: 24, h: 12 }],
  props: [
    ['escalier-casse', 24, 160], ['carillon', 10, 152], ['joug', 42, 131], ['charpente', 46, 160],
    ['bourdon', 20, 177], ['bourdon', 32, 178], ['carillon', 43, 167],
    ['souliers', 74, 128], ['table-mise', 78, 128], ['carillon', 84, 121], ['escarbilles', 60, 128],
    ['charpente', 30, 98], ['escalier-casse', 14, 96], ['charpente', 70, 98], ['carillon', 24, 86],
    ['bourdon', 34, 88], ['bourdon', 58, 64], ['joug', 58, 56], ['escalier-casse', 74, 64], ['carillon', 10, 65],
    ['cloche-aube', 48, 13], ['joug', 48, 13], ['charpente', 22, 40], ['charpente', 64, 40],
    ['table-mise', 92, 40], ['pompe-jadis', 85, 40],
  ],
  scatter: { floor: { 'rubble-0': 1, 'rubble-1': 0.8 }, gap: [9, 16] },
};
