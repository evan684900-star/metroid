// Les talismans : de petits sorts cousus dans la doublure du manteau. Chacun prend
// `cost` points de couture ; ses effets s'additionnent (voir systems/Perks.js).
//
// `price` : chez Dame Mitaine, une fois `after` gardiens vaincus. Sans prix, il est
// caché quelque part dans le royaume.
//
// Effets (parts : 0.2 = 20 %) :
//   reach, haste, stagger, crit, windup            : portée, vitesse, déséquilibre, critiques, charge
//   rage, pride                                  : dégâts quand la vie est basse, ou pleine
//   sip, thorns, graze                           : vie par critique, dégâts rendus, dégâts d'esquive
//   focus, balm, echo, thrift, wave              : vitesse et force du soin, Echo gagné, pouvoirs moins chers, Onde
//   life, hide, spare                            : vie en plus, dégâts en moins, une chute évitée par repos
//   lull, spring                                 : temps ralenti, rebond du plongeon
//   greed, purse, nose                           : grelots en plus, bourse gardée, trésors sur la carte
//   blade, pet                                   : lame d'air à pleine vie, le compagnon se bat
//   fling, swim, parry, lamps, perch, turn       : Filin, Plongée, parade, lampes, Canari, protégé quand tout bascule
//   hours, knell, bounce                         : aiguille du Treizième Coup, Glas, Echo rendu par le Ricochet
//   loft, still, wick, encore, hum               : Essor plus lent, Suspens, Braise et Double plus longs, Echo qui revient
export const TALISMANS = {
  'gant-long': { name: 'Gant trop long', cost: 2, price: 220, text: 'Tricoté pour quelqu’un de plus grand. Tes coups portent plus loin.', does: 'Portée des armes +18 %', gives: { reach: 0.18 } },
  metronome: { name: 'Métronome', cost: 2, price: 300, after: 1, text: 'Il bat un peu trop vite, exprès. Tes bras suivent.', does: 'Vitesse des armes +14 %', gives: { haste: 0.14 } },
  enclume: { name: 'Enclume de poche', cost: 1, price: 150, text: 'Ridiculement petite. Ridiculement lourde.', does: 'Les ennemis chancellent 40 % plus vite', gives: { stagger: 0.4 } },
  'dent-de-lait': { name: 'Dent de lait', cost: 1, price: 170, text: 'On la gardait sous l’oreiller. Elle sait où ça fait mal.', does: 'Coups critiques +10 %', gives: { crit: 0.1 } },
  'dernier-carre': { name: 'Dernier carré', cost: 2, price: 260, after: 1, text: 'Un bout d’étendard. Les autres bouts n’ont pas été retrouvés.', does: 'Dégâts +45 % quand ta vie est basse', gives: { rage: 0.45 } },
  'front-haut': { name: 'Front haut', cost: 1, price: 180, text: 'Une épingle de cérémonie. Elle tient le menton levé.', does: 'Dégâts +18 % à pleine vie', gives: { pride: 0.18 } },
  chardon: { name: 'Chardon', cost: 1, price: 130, text: 'Il pique celui qui te touche. Toi aussi, un peu, mais on s’habitue.', does: 'Qui te blesse reçoit 18 dégâts', gives: { thorns: 18 } },
  sangsue: { name: 'Sangsue de verre', cost: 3, price: 480, after: 2, text: 'Elle est en verre, alors elle est polie. Elle partage.', does: 'Chaque critique rend 3 points de vie', gives: { sip: 3 } },
  sablier: { name: 'Sablier couché', cost: 2, price: 280, text: 'Posé sur le côté, il oublie de compter.', does: 'Tu te recueilles 40 % plus vite', gives: { focus: 0.4 } },
  tisane: { name: 'Sachet de tisane', cost: 1, price: 160, text: 'Tilleul, menthe, et une feuille que personne ne reconnaît.', does: 'Le recueillement soigne 14 points de plus', gives: { balm: 14 } },
  diapason: { name: 'Diapason fêlé', cost: 2, price: 240, text: 'Il vibre encore quand on frappe quelque chose. Il est content.', does: 'Chaque coup rend 40 % d’Echo en plus', gives: { echo: 0.4 } },
  'fil-economie': { name: 'Bobine presque vide', cost: 1, price: 190, after: 1, text: 'On apprend à faire durer.', does: 'Les pouvoirs coûtent 25 % d’Echo en moins', gives: { thrift: 0.25 } },
  coquillage: { name: 'Coquillage', cost: 2, price: 260, after: 1, text: 'Colle-le à ton oreille : on entend quelqu’un qui chante juste.', does: 'L’Onde est plus grande et frappe 50 % plus fort', gives: { wave: 0.5 } },
  ressort: { name: 'Ressort de boîte à musique', cost: 1, price: 140, text: 'La danseuse a démissionné.', does: 'Le coup en plongeon te renvoie plus haut', gives: { spring: 0.22 } },
  allumette: { name: 'Allumette', cost: 1, price: 150, text: 'Une seule. Elle ne s’éteint jamais, mais ça l’inquiète.', does: 'Les coups se chargent 35 % plus vite', gives: { windup: 0.35 } },
  'bourse-trouee': { name: 'Bourse recousue', cost: 1, price: 200, text: 'Mitaine a refait le fond. Elle s’est vexée qu’on demande.', does: 'Tu ne perds plus de grelots en tombant', gives: { purse: 1 } },
  pie: { name: 'Plume de pie', cost: 1, price: 250, after: 1, text: 'Volée, évidemment.', does: 'Grelots ramassés +40 %', gives: { greed: 0.4 } },
  laisse: { name: 'Petite laisse', cost: 2, price: 380, after: 2, text: 'Personne ne tient l’autre bout. C’est une question de confiance.', does: 'Ton compagnon attaque les ennemis', gives: { pet: 9 } },

  // --- Cachés dans le royaume --------------------------------------------------------
  'coeur-de-rechange': { name: 'Cœur de rechange', cost: 3, text: 'Il est en tissu, rembourré de lettres. Il bat quand même.', does: 'Vie maximale +40', gives: { life: 40 } },
  ecaille: { name: 'Écaille du fond', cost: 2, text: 'Quelque chose l’a perdue en se retournant. Quelque chose de grand.', does: 'Dégâts reçus −18 %', gives: { hide: 0.18 } },
  'bougie-cire': { name: 'Bougie de secours', cost: 3, text: 'Elle brûle à ta place, une fois. Après, il faut une lanterne pour la rallumer.', does: 'Évite une chute mortelle entre deux repos', gives: { spare: 1 } },
  frolement: { name: 'Aile de frôlement', cost: 2, text: 'Une phalène l’a laissée en gage.', does: 'Traverser un ennemi en esquive le blesse', gives: { graze: 16 } },
  berceuse: { name: 'Berceuse', cost: 1, text: 'Six notes. Le temps s’endort toujours à la cinquième.', does: 'L’esquive parfaite ralentit le temps bien plus longtemps', gives: { lull: 0.5 } },
  'lame-d-air': { name: 'Souffle retenu', cost: 3, text: 'Quelqu’un a inspiré avant le Grand Silence, et n’a pas fini.', does: 'À pleine vie, tes coups lancent une lame d’air', gives: { blade: 0.55 } },
  'grande-aiguille': { name: 'Grande aiguille', cost: 2, text: 'Arrachée à une horloge du Seuil. Elle indique toujours l’heure d’après.', does: 'L’aiguille du Treizième Coup avance 35 % plus vite', gives: { hours: 0.35 } },
  battant: { name: 'Battant de cloche', cost: 2, text: 'La cloche est partie sans lui. Il cherche encore quelque chose à faire sonner.', does: 'Le Glas frappe plus large, et 40 % plus fort', gives: { knell: 0.4 } },
  'bocal-perce': { name: 'Bocal percé', cost: 1, text: 'Sept petits trous dans le couvercle, pour qu’elles respirent. Puis quelqu’un a ouvert.', does: 'Chaque Ricochet rend 10 points d’Echo', gives: { bounce: 10 } },
  lunette: { name: 'Lunette d’opéra', cost: 1, text: 'Pour voir ce que les autres avaient laissé tomber.', does: 'La carte montre les trésors des salles visitées', gives: { nose: 1 } },

  // --- La treizième heure ------------------------------------------------------------
  duvet: { name: 'Duvet d’oreiller', cost: 1, late: true, text: 'Échappé d’une bataille. Personne n’avait gagné.', does: 'Sous ton écharpe, tu descends deux fois moins vite', gives: { loft: 0.5 } },
  cran: { name: 'Cran d’arrêt', cost: 2, late: true, text: 'La pièce qui empêche une montre de repartir trop tôt.', does: 'Le Suspens dure 1,6 seconde de plus', gives: { still: 1.6 } },
  meche: { name: 'Mèche longue', cost: 1, late: true, text: 'Tressée pour une veilleuse qui devait durer toute une nuit d’enfant.', does: 'La Braise dure 8 secondes de plus', gives: { wick: 8 } },
  souffleur: { name: 'Texte annoté', cost: 1, late: true, text: 'Tes répliques, au crayon. Dans la marge : « Il a peur, ici. »', does: 'Le Double joue des scènes 5 secondes plus longues', gives: { encore: 5 } },
  choeur: { name: 'Point de chœur', cost: 3, late: true, text: 'Trente-deux petites voix, un seul fil. Il y a un faux pli, c’est le ténor.', does: 'Ton Echo revient tout seul, doucement', gives: { hum: 2.2 } },

  // --- Là-haut, et la chanson entière ------------------------------------------------
  galibot: { name: 'Bretelle de galibot', cost: 1, late: 3, text: 'Élastique, recousue neuf fois. Elle a tenu un pantalon et beaucoup d’espoirs.', does: 'Le Filin te lance 22 % plus loin', gives: { fling: 0.22 } },
  crible: { name: 'Bouton du triage', cost: 1, late: 3, text: 'Trouvé entre deux cailloux. Elle l’avait mis à droite, avec ce qui ne brûle pas.', does: 'Tu nages 30 % plus vite dans le schiste, et tu jaillis plus haut', gives: { swim: 0.3 } },
  quatorze: { name: 'Quatorze ans', cost: 2, late: 3, text: 'Un jeton sans numéro. Il disait quinze.', does: 'Chaque parade rend 9 points de vie', gives: { parry: 9 } },
  ratelier: { name: 'Crochet du râtelier', cost: 2, late: 3, text: 'Il manque quelque chose dessus. C’est exactement à ça qu’il sert.', does: 'Dégâts +2 % par lampe rapportée', gives: { lamps: 0.02 } },
  equipe: { name: 'Équipe du matin', cost: 2, late: 3, text: 'Douze jetons rendus, un fil passé dans les trous. Ils cliquettent quand tu marches. On dirait qu’ils bavardent.', does: 'Chaque ennemi vaincu te rend 4 points de vie', gives: { crew: 4 } },
  cage: { name: 'Petite cage ouverte', cost: 1, late: 4, text: 'La porte a été enlevée, pas cassée. Quelqu’un a pris le temps de dévisser.', does: 'Le Canari repart deux fois plus vite, et pique plus fort', gives: { perch: 0.5 } },
  paume: { name: 'Paume ouverte', cost: 2, late: 4, text: 'Une main de pierre, grande comme un pouce. Elle tient très bien sans serrer.', does: 'Changer d’époque ou de sol te protège un instant', gives: { turn: 0.7 } },
};
export const TALISMAN_ORDER = Object.keys(TALISMANS);

export const STITCHES = 3;               // points de couture au départ, + 1 par gardien vaincu
/** Le fil que vend Dame Mitaine : un point de plus à chaque fois. */
export const THREAD = [{ price: 240 }, { price: 480, after: 2 }, { price: 800, after: 4 }];
