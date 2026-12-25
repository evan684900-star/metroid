// Les trente-deux petites voix. Chacune dit une seule chose en sortant de son bocal,
// puis rentre à la Cathédrale. `v-<région>-<numéro>` : l'identifiant du bocal.
export const VOICES = {
  'v-seuil-1': 'Merci. J’étais bloquée sur un la.', 'v-seuil-2': 'C’est toi qui dormais juste à côté ? Tu ronfles en do.',
  'v-reliquaire-1': 'Il faisait bien noir, là-dedans. Il faisait bien noir, là-dedans. Pardon. L’habitude.', 'v-reliquaire-2': 'J’ai retenu ma respiration tout du long. J’ai gagné ?',
  'v-foret-1': 'Les arbres chantent faux. Je n’ai pas osé le leur dire.', 'v-foret-2': 'Ça sent la mousse ! Ça sentait le cornichon.',
  'v-mines-1': 'Trois cents messieurs m’ont appris une chanson. Je ne peux pas la chanter ici.', 'v-mines-2': 'Attention à la tête. … Trop tard, je suis déjà sortie.',
  'v-cathedrale-1': 'Je suis à deux étages de ma place. Cent ans pour deux étages.', 'v-cathedrale-2': 'Le chef est fâché ? Non ? Il pleure ? Ah.',
  'v-lac-1': 'On m’avait dit : « Dans l’eau, chante la bouche fermée. »', 'v-lac-2': 'Glou. Pardon. Voilà.',
  'v-royaume-1': 'Le roi m’a mise lui-même dans le bocal. Il a dit : « Pardon, petite. » Il a mal vissé, exprès.', 'v-royaume-2': 'On dansait, ici. Moi je faisais « poum ».',
  'v-coeur-1': 'J’ai chanté pour celui d’en bas. Il connaissait la deuxième voix.', 'v-coeur-2': 'Il n’est pas méchant. Il ne sait pas quoi faire de ses mains.',
  'v-vents-1': 'Je pèse rien ! Je pèse rien ! … Où est le sol ?', 'v-vents-2': 'La Nourrice me collait contre son oreille, les soirs sans vent.', 'v-vents-3': 'D’ici, on entend très bien ce qu’il y a au-dessus. Il y a quelque chose au-dessus.', 'v-vents-4': 'On m’avait rangée avec les chaussettes.',
  'v-rouage-1': 'Je suis en avance ou en retard ?', 'v-rouage-2': 'Tic. … Non, c’était pas à moi.', 'v-rouage-3': 'L’Horloger me demandait l’heure. Je disais « maintenant ». Il était content.', 'v-rouage-4': 'Ça fait cent ans que je tiens la même note. Je peux lâcher ?',
  'v-ville-1': 'Chut. Ah non. On a le droit ?', 'v-ville-2': 'Quelqu’un tapotait sur mon couvercle, le soir. Toujours trois fois.', 'v-ville-3': 'Tu es drôlement lumineux. Ça va ?', 'v-ville-4': 'Un monsieur m’a prise pour une lampe. Il était très gentil avec moi.',
  'v-theatre-1': 'J’étais dans le noir, côté jardin. J’attendais mon tour. C’est mon tour ?', 'v-theatre-2': 'J’ai vu toutes les pièces. D’en haut, on voit surtout les perruques.', 'v-theatre-3': 'Elle me faisait répéter. Elle disait : « Plus fort. Il écoute depuis très bas. »', 'v-theatre-4': 'C’est bien toi ? Elle avait dit que tu finirais par passer. Elle a dit : « Il est lent, mais il vient. »',
};
export const VOICE_COUNT = Object.keys(VOICES).length;
