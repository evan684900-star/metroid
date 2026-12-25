// Le courrier en retard. Le Facteur confie un pli (`pli-…`), son destinataire le lit
// (`remis-…`). Le dernier n'est pour personne d'autre qu'Eon.
export const MAIL = {
  scribe: { from: 'vents', to: 'Au Scribe', read: ['« Monsieur, vous n’avez toujours pas rendu L’Art de se taire en société. La bibliothèque a brûlé, mais le principe demeure. »', 'Je ne l’ai pas rendu parce que je ne l’ai pas fini. C’était très ennuyeux. Il n’y avait rien dedans.'], purse: 120 },
  passeur: { from: 'vents', to: 'Au Passeur', read: ['« Grand frère. L’eau est bonne. Il y a de la place. Ne viens pas. Raconte. »', 'Il a toujours écrit comme un cochon. Excusez-moi. C’est la brume. Ça vient de l’eau, la brume.'], purse: 140 },
  mitaine: { from: 'rouage', to: 'À Dame Mitaine', read: ['« Madame, votre réclamation au sujet d’un manteau mangé par vos soins a bien été rejetée. »', 'Rejetée ! Cent ans que j’attends la réponse. Eh bien je ne regrette rien. Il était très bon.'], purse: 140 },
  chef: { from: 'rouage', to: 'Au Maître de chœur', read: ['« Maître, je serai en retard à la répétition. J’ai avalé quelque chose. — Le petit du fond. »', 'Il avait prévenu. Tout ce temps, j’ai cru qu’il boudait.'], purse: 160 },
  lampiste: { from: 'ville', to: 'Au Lampiste', read: ['« Papa. J’ai laissé une brique de travers. Si tu la vois, c’est que je suis rentrée. »', 'Quelle brique ? … Quelle brique ?', 'Tournez-vous, s’il vous plaît. Un petit moment.'], purse: 160 },
  souffleur: { from: 'ville', to: 'Au Souffleur', read: ['« Cher Monsieur, vous soufflez trop fort. On vous entend du balcon. — Le public. »', 'On m’entendait. On m’entendait du balcon ! C’est la plus belle critique de ma carrière.'], purse: 160 },
  enfant: { from: 'theatre', to: 'À celui d’en bas', read: ['« À celui d’en bas. Bonne nuit. Bonne nuit. Bonne nuit. J’en mets trois, au cas où je ne pourrais pas venir. »', 'C’est pour moi ? Il n’y a pas de nom dessus. …Alors c’est pour moi. C’est sûr.'], purse: 200 },
  eon: { from: 'theatre', to: 'À papa' },
};
export const MAIL_ORDER = Object.keys(MAIL);
/** Les plis à remettre à quelqu'un d'autre. */
export const ROUND = MAIL_ORDER.filter((id) => id !== 'eon');
