// Ce qu'Eon répond. Il n'a pas de voix : il répond avec les mains, la tête, les épaules.
// Réplique → [geste, réaction, réaction…]. Le choix ne ferme jamais rien ; il se retient
// (`save.data.said`), et quelqu'un peut s'en souvenir bien plus tard.
export const REPLIES = {
  // --- Le Scribe
  'scribe-1': [
    ['Hocher la tête', 'Parfait. Vous êtes le lecteur idéal : vous ne m’avez pas encore interrompu.'],
    ['Ouvrir la bouche', 'Non, non, surtout pas ! … Ah. Rien ne sort.', 'Excusez-moi. Je vais le noter. En petit.'],
  ],
  'scribe-2': [
    ['Montrer un éclat', 'Oui, comme celui-là. Gardez-le au chaud. Enfin, au froid. Je ne sais pas ce que ça mange.'],
    ['Hausser les épaules', 'C’est aussi ce qu’a fait le roi. Je l’ai écrit : « Il hausse les épaules. » On m’a demandé de raturer.'],
  ],
  'scribe-3': [
    ['Montrer le fond du puits', 'Voilà. Vous connaissez le chemin. C’est bien ce qui m’inquiète.'],
    ['Lui tendre la main', 'Oh. … Vous avez de l’encre sur les doigts, maintenant. Ça ne partira pas. Ça ne part jamais.'],
  ],
  'scribe-9': [
    ['Demander à lire', 'Elle est blanche, je vous dis. … Bon. Retournez-la. Voilà. J’ai dessiné un chat.'],
    ['Lui rendre son crayon', 'Je me demandais où il était. Vous l’aviez depuis le début ? Alors c’est vous qui avez écrit tout ça.'],
  ],
  'scribe-f1': [
    ['Écouter le chêne', 'Il dit que vous avez de grandes oreilles. Je traduis librement.'],
    ['Lui dire que personne ne viendra', 'Chut ! Pas si fort. … Trop tard. Il a perdu une feuille.'],
  ],
  'scribe-m1': [
    ['Compter les assiettes', 'Ne me dites pas le résultat. Si nous ne trouvons pas pareil, il faudra tout recommencer.'],
    ['Enlever ton capuchon', 'Oui. Moi aussi, j’ai fait ça, en entrant.'],
  ],
  'scribe-c1': [
    ['Marcher sur la pointe des pieds', 'Merci. … Non, là, c’est votre écharpe qui fait du bruit.'],
    ['Imiter un dragon', 'C’est exactement ça. Sauf le mouchoir. Il avait un mouchoir.'],
  ],
  'scribe-r1': [
    ['Toucher ton écharpe', 'Très ressemblante, disais-je. Même le rang sauté.'],
    ['Reculer d’un pas', 'C’est ce que font tous les gens qui se reconnaissent. Prenez votre temps. Il est à vous.'],
  ],
  'scribe-t1': [
    ['Lever treize doigts', 'Vous n’en avez que dix. … C’est justement le problème, oui.'],
    ['Montrer une porte peinte', 'Vous l’avez ouverte ? Avec la poignée ? Cent ans que j’accroche mon manteau à cette poignée.'],
  ],
  'scribe-t2': [
    ['S’asseoir à côté de lui', 'Voilà. Restons là un moment. Personne ne nous attend. … Si. Quelqu’un vous attend.'],
    ['Regarder ailleurs', 'Vous faites bien. On ne lit pas ce mot-là en public.'],
  ],
  'scribe-s1': [
    ['Lui serrer la main', 'Ah ! … C’est noir, ça ne part pas, et ça sent le feu. C’est la meilleure encre que j’aie jamais vue.'],
    ['Montrer le plafond', 'Oui. J’avais compris. Laissez-moi avoir le vertige tranquillement.'],
  ],
  'scribe-s2': [
    ['Compter sur tes doigts', 'Inutile. J’ai essayé avec un boulier. Le boulier s’est vexé.'],
    ['Sourire', 'Oh. … Attendez. Ne bougez plus. Celui-là, je ne l’avais dans aucun livre.'],
  ],

  // --- L'Enfant
  'enfant-2': [
    ['Compter avec lui', 'Un, deux, trois, quatre, cinq ! Tu comptes comme moi. Tu dois avoir raison, alors.'],
    ['Lui montrer six doigts', 'Six ?! On a le droit ?'],
  ],
  'enfant-3': [
    ['Tendre l’autre joue au vent', 'C’est pas du vent. C’est moi qui souffle. Encore ?'],
    ['Hocher la tête : oui, c’est normal', 'Ah. D’accord. Je vais essayer d’en faire aussi, de l’eau. … Non. Ça vient pas.'],
  ],
  'enfant-4': [
    ['Taper trois coups', 'Trois ! Trois trois trois ! Oh, tu sais jouer ! Tu sais jouer depuis le début !'],
    ['Taper un seul coup', '… C’est pas drôle, celui-là.'],
  ],
  'enfant-5': [
    ['Secouer la tête : non, pas faux', 'C’est vrai ? Alors pourquoi ils se sont cachés sous les bancs ?'],
    ['Faire « un petit peu » avec les doigts', 'Je le savais. C’est la note du milieu. Elle est glissante.'],
  ],
  'enfant-6': [
    ['Lui tendre la main', 'Pas maintenant. Quand je serai grande. Tu te rappelleras ? Même si je crie ?'],
    ['Hocher la tête', 'Promis ? Moi, je crois tout ce qu’on me dit, tu sais. C’est mon défaut.'],
  ],
  'enfant-t1': [
    ['Ouvrir les bras', 'Oui ! Comme ça ! Tu fais très bien le drap.'],
    ['Lui plier un drap', 'Tu l’as déjà fait. Tes mains savent. Regarde-les, elles vont plus vite que toi.'],
  ],
  'enfant-t2': [
    ['Montrer cinq doigts', 'Cinq. Elle aussi, elle s’arrêtait à cinq ?'],
    ['Baisser les yeux', 'Tu le sais. Tu veux pas le dire. C’est lourd, hein ? Tu peux le poser. Je regarde pas.'],
  ],
  'enfant-t4': [
    ['Applaudir', 'J’ai même pas encore joué ! … Encore. Applaudis encore.'],
    ['Secouer la tête : non, pas le premier', 'Je m’en doutais. Le costume avait déjà des plis.'],
  ],
  'enfant-t5': [
    ['S’asseoir contre la porte', 'On peut attendre à deux ? Je croyais que ça se faisait tout seul, attendre.'],
    ['Frapper trois coups', '…', 'Fais plus ça. J’ai failli répondre.'],
  ],
  'enfant-t6': [
    ['Lever la tête', 'Oui. Par là. Encore plus haut que ça.'],
    ['Regarder ses mains', 'C’est rien. Ça a repoussé. C’est pratique, d’être du noir.'],
  ],
  'enfant-s1': [
    ['Montrer le dessin', 'Voilà, bien à plat. J’ai pas mis les doigts dessus. Enfin, un.'],
    ['L’inviter à monter', 'Non. … Pas aujourd’hui. Redemande-moi. J’aime bien quand on me demande.'],
  ],
  'enfant-s3': [
    ['Hocher la tête', 'Alors je la garde. Dans la poche où j’ai rien d’autre.'],
    ['La fredonner tout bas', '…', 'Celle-là. Celle-là, tu l’as chantée pour moi. J’ai bien vu. Tu me regardais.'],
  ],
  'enfant-s4': [
    ['Lui montrer quatorze', 'C’est cinq, et cinq, et quatre. … Et le quatre, c’est qui ?'],
    ['Le montrer du doigt', 'Moi ? Non. Moi, je suis le fond. On met pas le fond sur un crochet.'],
  ],

  // --- Dame Mitaine
  'mitaine-1': [
    ['S’essuyer les pieds', 'Ah ! Un homme bien élevé. Il en restait un.'],
    ['Marcher sur la soie', 'De la soie de cent ans ! … Bon. Maintenant elle a une histoire. Je la vendrai plus cher.'],
  ],
  'mitaine-3': [
    ['Essayer un chapeau', 'Non. Pas celui-là. Celui-là fait « veuf ». L’autre. Voilà. Celui-là fait « en retard ».'],
    ['S’excuser auprès d’une épingle', '…', 'Ça alors. Il faisait EXACTEMENT ça.'],
  ],
  'mitaine-4': [
    ['Lui montrer le rang sauté', 'Je le vois très bien. Je n’ai pas besoin de lunettes pour ça. J’ai besoin de lunettes parce que je pleure.'],
    ['Resserrer l’écharpe', 'Oui. Gardez-la serrée. Il y a quelqu’un dans les mailles.'],
  ],
  'mitaine-6': [
    ['Demander un manteau léger', 'Rayon du fond. Ils n’ont pas pris l’air depuis cent ans, secouez-les un peu.'],
    ['Payer pour la soie', 'Vous y pensez encore ? … Gardez vos grelots. Vous m’avez fait une histoire. Je n’en avais plus.'],
  ],
  'mitaine-t1': [
    ['Regarder ailleurs', 'Merci. … Il y a des lapins brodés sur les manches. Voilà. Je ne pouvais pas être la seule à le savoir.'],
    ['Regarder quand même', 'Je le savais. Tout le monde regarde. Ils sont jolis, hein ?'],
  ],
  'mitaine-s1': [
    ['Laisser une trace de doigt', 'Oh, vous ! … C’est curieux. On dirait le tablier. Laissez. Laissez-la.'],
    ['Garder les mains en l’air', 'Voilà. Comme un voleur. Reculez jusqu’à la porte.'],
  ],

  // --- Le Passeur
  'passeur-1': [
    ['Promettre de payer', 'Tout le monde promet. Ça me fait plaisir quand même. Je les collectionne.'],
    ['S’asseoir sur le banc', 'Je vous avais dit. … Vous voulez de l’aide ? Donnez-moi la main. Les deux.'],
  ],
  'passeur-2': [
    ['Faire signe à l’eau', '… Il vous a répondu. Il ne répond à personne. Il doit vous trouver l’air noyé.'],
    ['S’écarter du bord', 'Sage. Mon frère aussi s’écartait. Mais du mauvais côté.'],
  ],
  'passeur-3': [
    ['Montrer ta poche vide', 'Au retour, j’ai dit. C’est encore l’aller.'],
    ['Saluer comme un roi', 'Vous voyez ? Je m’embrouille, et vous ne m’aidez pas du tout.'],
  ],
  'passeur-4': [
    ['Lui serrer les deux mains', 'Doucement. La barque. … Oh, et puis tant pis pour la barque.'],
    ['Regarder l’eau', 'Il n’est plus là. Il est parti avec les autres. Il m’a fait signe. Dans l’autre sens.'],
  ],

  // --- Le Facteur
  'pli-scribe': [
    ['Prendre la lettre', 'Merci. Vous avez de bonnes poches. On voit tout de suite les gens qui ont de bonnes poches.'],
    ['Demander s’il y en a une pour toi', 'Je… Il faudrait que je regarde. Plus tard. Le sac est très profond.'],
  ],
  'pli-mitaine': [
    ['Demander la casquette', 'Il n’y en a qu’une. … Bon. Vous pouvez l’essayer. Rendez-la-moi. RENDEZ-la-moi.'],
    ['Saluer', 'Repos, facteur.'],
  ],
  'pli-lampiste': [
    ['Lui donner du courage', 'C’est gentil. J’ai peur des gens contents de me voir, c’est tout. Je ne suis pas habitué.'],
    ['Hocher la tête', 'Sonnez avant d’entrer. Il n’y a pas de sonnette. Sonnez quand même.'],
  ],
  'pli-eon': [
    ['Ouvrir la lettre', '…', 'Je me retourne. Prenez votre temps. J’ai l’habitude de regarder des murs.'],
    ['La ranger contre toi', 'Oui. Elle a tenu cent ans dans un sac. Elle tiendra bien jusqu’à ce que vous soyez prêt.'],
  ],
  'facteur-s1': [
    ['Lui prêter ta manche', 'Merci. … C’est de la bonne laine. On sent qu’elle a déjà servi à ça.'],
    ['Demander à lire le n° 9', '« Il était très courageux. » Je n’en sais rien. C’était son premier jour. J’ai mis ce que j’aurais voulu qu’on mette.'],
  ],

  // --- Le Lampiste, le Souffleur, le Maître de chœur
  'lampiste-1': [
    ['Saluer les lampes', 'Oh ! Vous avez vu ? Berthe a vacillé. Elle ne vacille pas pour n’importe qui.'],
    ['Porter quelqu’un sur tes épaules, pour rire', '… Faites attention. Vous le faites exactement comme lui.'],
  ],
  'lampiste-3': [
    ['Lui offrir ton bras', 'Demain. Demain, je monte. J’ai dit ça tous les jours, mais aujourd’hui je l’ai dit à quelqu’un.'],
    ['Entrouvrir la porte', '… C’est jaune. Je ne me rappelais pas que c’était JAUNE.'],
  ],
  'souffleur-1': [
    ['Articuler « Bonsoir »', 'Presque ! On a vu vos dents. Le public aime bien les dents.'],
    ['Lui demander comment il va', 'Pardon ? … Ce n’est pas dans le texte, ça.', '… Bien. Je crois que je vais bien. Merci. Notez-la, cette réplique. Elle est bonne.'],
  ],
  'souffleur-2': [
    ['Applaudir', 'Chut ! Pas la troupe ! … Si. Encore un peu.'],
    ['Saluer la salle vide', 'Voilà. Le dos droit. On salue toujours. Surtout quand il n’y a personne.'],
  ],
  'chef-1': [
    ['Battre la mesure', 'Trois temps ! Un homme qui bat à trois temps ne peut pas être entièrement mauvais.'],
    ['Montrer ta gorge', 'Ah. Vous aussi. … On vous l’a mise dans un bocal ? Non ? Alors elle est quelque part. Elles sont toujours quelque part.'],
  ],
  'chef-32': [
    ['S’asseoir au milieu', 'Voilà. Et maintenant, on ne fait plus rien. C’est le métier d’en face : écouter.'],
    ['Lui rendre la baguette', 'Non, non. Un chef sans baguette, c’est un monsieur qui agite les bras. Et j’adore agiter les bras.'],
  ],
  'chef-s1': [
    ['Montrer le ciel', 'Vers le haut, oui, j’ai compris. Laissez-moi juste retourner tous mes chanteurs.'],
    ['Reprendre le couplet', 'Là ! Il ne tombe plus ! Il MONTE ! Cent ans que je leur dis d’appuyer sur la mauvaise syllabe !'],
  ],

  // --- La Fosse, la Mer Noire
  'galibot-1': [
    ['Hocher la tête : oui, la relève', 'JE LE SAVAIS ! Je l’ai dit aux berlines. Elles me croyaient pas.'],
    ['Rallumer sa lampe', 'Oh. … Ça fait drôle. J’avais oublié que j’avais des mains.'],
    ['Montrer « quinze ? » avec un sourcil', '… Quatorze et demi. Ça se voit tant que ça ?'],
  ],
  'galibot-2': [
    ['Demander des nouvelles d’Achille', 'Il dit que c’est la corde qui a glissé. Tout le monde dit que c’est la corde.'],
    ['Essayer ta poigne', 'Pas mal ! Moi je tenais avec une seule main. Enfin, une fois. Enfin, presque.'],
  ],
  'galibot-3': [
    ['Lui promettre', 'Troisième porte. Hein. Pas la deuxième. La deuxième, y a un chien.'],
    ['Montrer son pied nu', 'Je sais. Dites-lui que c’est le gauche. Elle va dire : « Évidemment. »'],
  ],
  'galibot-4': [
    ['Le pousser doucement', 'Oui, oui, j’y vais ! Poussez pas ! … Poussez encore un peu.'],
    ['Lui remettre son écharpe', 'Elle vous a donné ça aussi ? … Elle sort toujours me la donner. J’ai jamais eu froid, vous savez. C’est juste que j’aimais bien.'],
  ],
  'trieuse-1': [
    ['Se mettre à gauche', 'Ha ! Prétentieux.'],
    ['Se mettre à droite', 'Modeste. Je me méfie des modestes. Ils brûlent très longtemps.'],
  ],
  'trieuse-3': [
    ['Lui donner un bouton', 'Un bouton de cour ! Avec une couronne ! … Celui-là, je ne le trie pas. Je le porte.'],
    ['Regarder la montagne avec elle', 'On ne voit plus que le ciel, au-dessus. Je ne savais pas qu’il y en avait autant.'],
  ],

  // --- Les Corons
  'mere-1': [
    ['Secouer la tête : rien à dire', 'Bien. Vous êtes le premier. Reprenez de la soupe.'],
    ['Regarder la chaise vide', 'Je vous vois, vous savez. Ne la regardez pas comme ça. Il revient toujours affamé.'],
  ],
  'mere-3': [
    ['Prendre le couvert à deux mains', 'Voilà. Comme ça. Vous avez des enfants, vous. Ça se voit à votre façon de tenir une cuillère.'],
    ['Souffler sur la soupe', 'Il faut souffler dessus trois fois. … Comment vous savez ça ?'],
  ],
  'mere-j1': [
    ['Lui dire de le garder à la maison', 'Vous secouez la tête ? Il a mal quelque part ? … Il faut bien qu’il y aille. Ils y vont tous. Vous me faites peur, monsieur.', 'Je vais lui remettre une tartine. Voilà. Une troisième.'],
    ['Lui sourire', 'Ah, tout de même ! Vous étiez tout gris. On vous aurait cru remonté de là-dessous.'],
  ],
  'mere-j2': [
    ['Hocher la tête', 'Ne me dites pas que vous l’avez rêvé aussi. … Bon. Alors c’est peut-être un bon rêve.'],
    ['Montrer la porte', 'Oui. Celle-là. Elle grinçait. Je n’ai jamais voulu qu’on la graisse : c’est comme ça que je sais qu’il rentre.'],
  ],
  'mere-4': [
    ['Lui montrer le garçon', 'Je sais. Je n’arrête pas de le regarder. Il va finir par croire qu’il a quelque chose sur le nez.'],
    ['S’essuyer les pieds', 'VOUS, au moins, vous comprenez.'],
  ],

  // --- Aube
  'aube-1': [
    ['« Mm »', '…', 'Tu dis toujours ça. J’ai mis cent ans à comprendre que ça voulait dire oui.'],
    ['Lui prendre la main', 'Elle est froide, la tienne. Attends. Mets-la dans le soleil. Là. On fait comme ça, ici.'],
    ['Demander pardon', 'Je sais. Je l’ai su le premier soir. Mais je voulais que tu viennes me le dire.'],
  ],
  'aube-2': [
    ['Hocher la tête', 'Va. Je laisse la lumière. C’est mon tour.'],
    ['Rester encore un peu', '… D’accord. Un peu.', 'Voilà. C’était bien, ce peu. Va, maintenant.'],
  ],
  'aube-3': [
    ['Lui raconter une lampe', 'Celle du cheval ? Raconte encore. … Non, tu as oublié l’avoine. On ne peut pas oublier l’avoine.'],
    ['Sentir la soupe', 'Poireau. Après tout ce temps, on sent encore que c’était du poireau.'],
  ],
};

// --- Le prénom ---------------------------------------------------------------------------

/** Le tout début : l'Enfant ne demande pas le nom d'Eon. Il le connaît. Il demande le tien. */
export const NAMING = {
  first: ['Et puis il y a quelqu’un avec toi. Derrière tes yeux. Quelqu’un qui décide où on marche.', 'C’est quoi, son prénom ?'],
  late: ['Attends. J’ai oublié de demander quelque chose, au tout début.', 'Il y a quelqu’un avec toi. Derrière tes yeux. Quelqu’un qui décide où on marche. C’est quoi, son prénom ?'],
  given: ['{nom}.', '… {nom}. Ça tient chaud, à dire. On peut me le prêter ? Juste pour voir ce que ça fait, quand quelqu’un vous appelle.'],
  kept: ['Tu ne veux pas le dire ? Chut, alors. C’est un secret.', 'Je n’en avais pas, de secret. Merci.'],
  lend: [
    ['Le prêter', '« {nom} ! À table ! » … Ça marche ! J’ai presque eu faim.', 'Je le rendrai. Promis. Quand j’en aurai un à moi.'],
    ['Secouer la tête', 'Bon. Je le garde au chaud quand même, si on change d’avis. Il est dans ma poche.', 'Je n’ai pas de poche. Mais il est dedans.'],
  ],
};
