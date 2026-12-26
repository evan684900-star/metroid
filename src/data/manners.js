// Les manières de la garde-robe : ce que chaque pièce fait quand Eon marche, court, saute ou retombe.
//
// Coiffes. `hop` : de combien elle saute à chaque pas (1 : un chapeau posé, 0 : vissée sur le crâne) ;
// `sway` : de combien elle penche ; `alive` : elle bouge même à l'arrêt ; `sheds` : ce qui s'en échappe.
// Manteaux et auréoles n'ont que `sheds`. Les sortes sont dans life/Shed.js.
const HEAVY = { hop: 0.35, sway: 0.7 }, SNUG = { hop: 0, sway: 1 }, LOOSE = { hop: 1, sway: 1 }, SOFT = { hop: 0.5, sway: 1.15 };

export const MANNERS = {
  coiffe: {
    paille: { ...LOOSE, sheds: 'brins' }, papier: LOOSE, haut: LOOSE, mineur: HEAVY, nuit: SOFT, hiver: SOFT, champignon: { ...SOFT, sheds: 'spores' },
    fleurs: { hop: 0.7, sway: 0.9, sheds: 'corolles' }, cornes: { hop: 0, sway: 0.5 }, seau: { hop: 0.8, sway: 1.1 }, citrouille: { ...HEAVY, sheds: 'veilleuse' }, sorcier: { ...SOFT, sheds: 'magie' },
    lapin: SNUG, chat: SNUG, bougie: { hop: 0.5, sway: 1, alive: 1, sheds: 'cire' }, cloche: { hop: 0.6, sway: 1.2 }, antennes: { hop: 0, sway: 1.3 }, nid: { ...LOOSE, sheds: 'duvet' },
    theiere: { ...LOOSE, sheds: 'vapeur' }, passeur: { ...LOOSE, sheds: 'pluie' }, masque: { hop: 0, sway: 0.8 }, hibou: { hop: 1.2, sway: 0.9, sheds: 'duvet' }, etoile: { hop: 1.2, sway: 1, alive: 0.5, sheds: 'eclats' },
    sansvisage: HEAVY, diademe: { ...SNUG, sheds: 'murmures' }, gueule: { hop: 0.6, sway: 1 }, heaume: HEAVY, couronne: { hop: 0.8, sway: 0.9, sheds: 'eclats' }, cornette: { hop: 0.4, sway: 1.3 },
    horloge: { hop: 0.6, sway: 0.8 }, reverbere: { hop: 0.4, sway: 1, alive: 0.4, sheds: 'veilleuse' }, marotte: { hop: 0.6, sway: 1.3, sheds: 'grelots' }, carton: LOOSE, barrette: HEAVY,
    montagne: { ...HEAVY, alive: 0.5, sheds: 'terril' }, tampon: { hop: 0.9, sway: 0.9, sheds: 'encre' }, ruban: { hop: 0.2, sway: 1.3, sheds: 'grelots' }, flamme: { hop: 0.2, sway: 1.1, alive: 1.2, sheds: 'grisou' },
    'cinq-doigts': { hop: 0.2, sway: 0.7, alive: 0.4 }, porte: { hop: 0.4, sway: 1, sheds: 'clarte' },
  },
  manteau: {
    braise: 'braises', mousse: 'spores', craie: 'craie', encrier: 'encre', safran: 'pollen', lagon: 'gouttes', lavande: 'pollen-mauve', corbeau: 'plumes', feuille: 'feuilles', neige: 'flocons', dragee: 'sucre',
    murmure: 'murmures', chasuble: 'fils-or', meduse: 'bulles', rouille: 'rouille', aurore: 'aube', nebuleuse: 'constellation', dore: 'fils-or', ardoise: 'gouttes', suie: 'suie', maree: 'gouttes', veillee: 'constellation',
    mineur: 'charbon', rideau: 'velours', grenat: 'velours', huissier: 'papiers', escrime: 'craie',
  },
  aureole: { argent: 'tour', cuivre: 'tour', rubis: 'tour', saphir: 'tour', jade: 'tour', amethyste: 'tour' },
};
const STILL = { hop: 0, sway: 1 };
export const hatManners = (id) => MANNERS.coiffe[id] ?? STILL;
