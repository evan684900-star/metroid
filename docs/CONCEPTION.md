# Nétherion : cahier des charges

Résumé de la demande d'origine (titre de travail : *Echoes of the Abyss*, abandonné
car un jeu de ce nom existe déjà sur Steam) et des décisions prises depuis.

## Décisions
- Le jeu s'appelle **Nétherion**, comme le royaume.
- Une version navigateur et une **version PC**, plus belle, qui se met à jour par les Releases de
  GitHub (`docs/PC.md`). Le stockage (`core/storage.js`) et la plateforme (`core/platform.js`) sont
  isolés pour cela. Rien de ce qui est réservé au PC ne doit alourdir le site.
- **Maj maintenu = courir**, Maj en appui bref = esquiver.
- Le combat est **rapide** : esquive, enchaînements, frappes en l'air, rebonds sur l'ennemi.
  L'enchaînement coule, puis la lame se repose un tiers de seconde : marteler le clic ne suffit pas.
- Eon n'a pas de voix. L'Enfant demande **le prénom du joueur**, le garde, et s'en sert jusqu'à la vraie fin ;
  Eon, lui, répond par gestes. Aucune réponse ne ferme quoi que ce soit.
- Revenir à une lanterne protège trois secondes : on a le temps de comprendre où l'on est.
- La difficulté vient **des pouvoirs à enchaîner** autant que des ennemis, avec trois niveaux au choix.
- La **police est dessinée pour le jeu** (`tools/font`). Les boutons de souris sont montrés par une icône.
- Les modèles seront **revus à la fin avec Animotion** ; la fiche prête à l'emploi est `docs/ANIMOTION.md`.
- Le rendu ne doit **pas faire « généré par IA »** : volumes, palettes et détails choisis, rien de simplet.
- Musique jouée par de **vrais instruments, mêlée au vent** ; bruitages enregistrés.
- Des **cinématiques** jalonnent le jeu, toujours possibles à passer.
- L'**arme se voit** dans la main d'Eon dès qu'il l'a, et l'accompagne dans tous ses gestes.
- Les **icônes restent simples** : une forme franche, deux ou trois couleurs (`src/art/emblems.js`).
- Le **fond bouge à 60 images par seconde**, surtout dans les cinématiques (voir plus bas).
- Se battre **rapporte** : une monnaie, une marchande, des talismans à équiper, **énormément** de
  cosmétiques et des armes à acheter.
- Pas de longs retours à pied : la carte ramène à **n'importe quelle lanterne allumée**.
- Une partie à la fois, sans jamais retirer ce qui marche déjà.
- **Quatre actes, complets**, 45 heures visées au départ **sans jamais se répéter** : chaque région neuve apporte un verbe neuf (`docs/SAGA.md`).
- **Pas de triche facile** : ni par la console F12, ni en modifiant une sauvegarde (`docs/TRICHE.md`).

## Univers
Nétherion, royaume souterrain plongé dans les ténèbres par le **Grand Silence**.
Eon explore ses ruines pour comprendre. Ton sombre, mystérieux, mélancolique, fantastique.
L'histoire se dévoile peu à peu.

## Les six parties
1. **Fondations** (faite) : écran-titre, menu (Nouvelle partie, Continuer, Options), zone de
   jeu, personnage contrôlable, caméra. Plus : cinématiques (ouverture, réveil, lanternes, Grande
   Porte), musique et bruitages.
2. **Eon** (faite) : double saut (à débloquer), accroche aux rebords, descente des plateformes, glissade
   murale, esquive ; E pour interagir, clic gauche pour attaquer ; animations d'attaque,
   d'esquive, de dégâts et de mort.
3. **Combat** (faite) : Épée ancienne, Lame spectrale, Lance abyssale, Faux maudite ; attaques normales
   et chargées, combos, critiques, réactions des ennemis ; énergie **Echo** (pouvoirs, mécanismes, passages cachés) ; pouvoirs : Onde spectrale, Dash abyssal, Double saut, Griffe
   dimensionnelle, Vision des souvenirs.
4. **Monde** interconnecté (fait) : Ruines Englouties, Forêt des Murmures, Mines Oubliées, Cathédrale
   Noire, Lac des Âmes, Royaume Déchu, Cœur de l'Abîme ; chacun avec identité, ennemis, secrets,
   trésors, raccourcis, sauvegardes et accès par pouvoirs ; carte (salles, portes verrouillées,
   sauvegardes, lieux inaccessibles) ; coffres et mécanismes.
5. **Ennemis, boss, récit** (fait) : créatures abyssales, esprits errants, chevaliers corrompus, bêtes
   souterraines, gardiens anciens ; boss à phases avec introduction et récompense : Gardien Sans
   Visage, Reine des Murmures, Chevalier du Silence, Dévoreur d'Échos, Cœur de l'Abîme ;
   dialogues, inscriptions, souvenirs, objets, rencontres.
6. **Finition** (faite) : carnet (carte, quêtes, inventaire, armes, pouvoirs, mémoire), trois parties,
   reprise à l'endroit exact, touches réglables au clavier, à la souris et à la manette, options de
   jeu, de son et d'image ; petits gestes d'Eon, air propre à chaque région, un bruit de pas par sol,
   passages à l'encre, filet de sécurité contre les murs.

## Les coups se sentent, ils ne se lisent pas
Décision du joueur, dans l'esprit de *Hollow Knight* et d'*Ori* : aucun chiffre de dégâts, aucune
barre de vie au-dessus des ennemis. À la place :
- **un coup porté** : entaille blanche, arrêt bref, éclats ; un critique laisse une croix d'or ;
- **un ennemi blessé** : il saigne, pâlit, halète, et change de façon de se battre (l'esprit crache
  trois orbes, l'armure du chevalier se fend, sa braise éclaire et il enchaîne) ; à bout, il saigne
  sans arrêt. Les seuils sont `worn` dans `src/data/foes.js` ;
- **un ennemi mort** : son corps s'en va en lumière ;
- **Eon touché** : déchirure noire, le monde se referme, la musique s'étouffe. Son écharpe est sa
  vie, à l'écran comme sur lui : elle raccourcit.

## Au doigt
Le stick naît sous le pouce gauche, n'importe où sur la moitié gauche : un peu pour marcher, à fond
pour courir. À droite, les boutons sont en arc autour du pouce ; un appui à côté va au plus proche,
et le pouce peut glisser de l'un à l'autre. « Agir » n'apparaît que s'il sert (objet proche, ou
blessé avec assez d'Echo pour se soigner). Toucher l'arme en haut à gauche en change. Le jeu
pardonne un peu plus les sauts en retard (`touchEase`).

## Le carnet et les parties
- Une touche ouvre la dernière page lue ; A et E (ou les gâchettes hautes) tournent les pages.
  Les quêtes se lisent dans la progression, elles ne se stockent pas : une vieille partie les a déjà.
- **Trois parties**, chacune effaçable et transportable : « Emporter » donne un texte à coller sur un
  autre appareil. C'est ainsi qu'on passe de la version navigateur à la version PC.
- La partie s'écrit aux lanternes, en ouvrant un menu, toutes les 20 secondes au calme et en fermant
  la page. On reprend **là où l'on était**, debout sur un sol sûr ; mourir ramène à la lanterne.
- **Le bestiaire** (`src/data/bestiary.js`) : une page par créature croisée, champion ou gardien. L'image est vivante. Le
  point faible ne se lit qu'après en avoir battu un ; les gardiens, eux, le disent tout de suite.
- Les touches se changent dans Options, Commandes : deux par action. Une touche prise change de
  main, et rien ne peut rester sans commande.

## Se souvenir de l'histoire
Le retour d'un vrai joueur, après trois heures : « il y a tellement de choses à faire qu'on en oublie l'histoire ».
Les dialogues ont gardé leur mystère, mais ce que l'on a **vécu** se dit désormais simplement. Tout part d'un seul
fichier, `src/data/chronicle.js` : des pages, des visages et des questions, chacun avec la condition qui l'écrit.
- **L'ouverture** : une silhouette dit qui l'on est, ce qui s'est passé et quoi faire. On ne voit d'elle que sa lampe
  et un bout d'étoffe ; son visage attend l'épilogue (`src/cinema/stranger.js`, `src/scenes/CodaScene.js`).
- **« Jusqu'ici… »** : trois phrases au retour, après dix minutes d'absence ou plus. Jamais dans le Puits.
- **La page Histoire** du carnet : ce que tu sais, ce que tu ignores, qui est qui. Elle n'annonce rien d'avance :
  une question ne se pose que lorsqu'Eon peut se la poser, un portrait change quand on comprend mieux.
- **La scène d'après** (`src/cinema/lessons.js`) : le gardien et ceux d'autrefois reviennent en lumière, et l'on dit en
  quelques phrases ce qu'il portait. La Colère, le Cœur et le Grand Silence ont déjà la leur.
- **Les à-côtés** ne s'annoncent qu'en commençant et en finissant, en petit, sans bruit, et après l'histoire.

Règle d'écriture : on doit enfin comprendre la question, pas recevoir la réponse. Une page ne dit jamais ce qu'une scène
à venir révèle.

## Dame Mitaine, les grelots et la garde-robe
- **Les grelots** sont la monnaie : les ennemis en lâchent (`purse` dans `src/data/foes.js`), les
  gardiens beaucoup plus. En tombant, Eon en laisse 30 % dans un baluchon, à reprendre sur place ;
  tomber encore avant de l'avoir repris le perd. En Balade, on ne perd rien.
- **Les jarres, tonneaux et caisses** se cassent d'un coup (`src/world/Breakables.js`, liste dans
  `src/data/wares.js`) : quelques grelots, une fois sur huit un vrai magot, parfois un peu de vie si Eon
  est blessé. On en trouve au pied des murs et au bout des corniches de toutes les régions. Ce qui est
  cassé le reste jusqu'au prochain repos à une lanterne. Au Seuil, méfiance : certaines ont des pattes.
- **Dame Mitaine** tient son étal près de la première lanterne du Reliquaire. Dix rayons, et ses
  caisses s'ouvrent au fil des gardiens vaincus (`after`). On essaie tout avant d'acheter : Eon porte
  l'article sous nos yeux.
- **Les talismans** (`src/data/talismans.js`) se cousent dans la doublure : trois points au départ, un
  de plus par gardien, trois à acheter. Dix-huit se vendent, sept sont cachés, un par région. On n'y
  touche pas en plein duel.
- **Les armes** : neuf à trouver, quatre à acheter (ciseaux, marteau-cloche, plume, ombrelle). Quatre
  à la ceinture. L'affûtage a quatre crans et vaut pour une arme à la fois.
- **La garde-robe** (`src/data/wardrobe.js`) ne donne **aucun avantage** : 156 pièces en sept rayons,
  manteaux, écharpes, auréoles, coiffes, reflets de lame, sillages et compagnons. Chaque gardien
  vaincu laisse une coiffe qui ne se vend pas, et chaque champion une parure.

Ce qui se porte bouge avec les pas : les coiffes penchent et rebondissent, les halos traînent, certaines
parures perdent des plumes ou des étincelles (`src/data/manners.js`, `src/life/Bounce.js`, `Shed.js`).

## L'équilibre des armes
Dégâts par seconde sans affûtage, en frappant sans arrêt : toutes entre 78 et 96. Les plus fortes sont
les plus lentes ou les plus courtes. Un gardien tient de 11 à 20 secondes de coups ininterrompus, le
Cœur près de 30 : en vrai, trois fois plus, puisqu'il faut esquiver.

## Le métier d'Eon
Aucun de ces gestes n'ajoute une touche : ils se cachent dans celles qu'on connaît.
- **Une arme, une règle.** L'Arc-harpe tire et chaque flèche est une note ; la Rivelaine laisse des fêlures que le coup
  chargé fait éclater ; l'Encensoir brûle et tourne ; le Cadran se lance et se rattrape ; l'Archet se joue en mesure.
  Les règles vivent dans `src/systems/Armory.js` et `Ailments.js`, les nombres dans `src/data/weapons.js`.
- **L'Envolée.** Le coup chargé vers le haut décolle les ennemis légers ; en l'air, ils ne blessent plus et nos coups les y gardent.
- **La Relève.** Changer d'arme au milieu d'un enchaînement : la nouvelle arrive déjà lancée.
- **Le Treizième Coup** (`src/systems/Thirteenth.js`). Une aiguille fait le tour de l'arme. Répéter le même geste l'avance peu,
  varier et parer la font courir, être touché la fait reculer. À midi, le coup chargé est le treizième.
- **Quatre pouvoirs sur les touches des autres** (`src/entities/player/arts/`) : Gerbe et Glas sur l'Onde, Faille sur la Griffe,
  Ricochet sur « Agir ». Rien d'obligatoire ne les demande : ils ouvrent des cachettes, jamais la suite de l'histoire.

## L'air et les pas
Chaque région a son air (`src/data/weather.js`) : spores qui s'allument dans la Forêt, cendre dans la
Cathédrale, braises qui montent au Cœur… Eon l'écarte en courant. Chaque sol a son pas, enregistré.
Haut ou bas maintenu, à l'arrêt : la caméra regarde plus loin.

## Un décor qui glisse
Le dessin est en gros pixels, mais il est rendu à la finesse de l'écran (`src/core/viewport.js`) :
`view.width` × `view.height` donne la taille visible, `view.fine` le nombre de pixels d'écran par
pixel de dessin. Pour placer quelque chose :
- **caméra et objets** : `snap(x)`, ou la position telle quelle (le moteur la cale) ;
- **fonds, brume, eau** : `glide(x)`, avec une texture passée par `soften` ; elle peut se poser
  entre deux pixels, donc même un défilement très lent avance à chaque image ;
- jamais `Math.round`, qui ferait sauter l'image d'un gros pixel à l'autre.

Si l'appareil n'arrive pas à suivre, `src/core/pace.js` allège l'image par paliers (finesse, puis
lumières) et annule un palier qui n'apporte rien. `?fin=1` dans l'adresse force le rendu léger.

## Esquive et Dash abyssal
L'esquive est courte et au sol. Le Dash abyssal la remplace une fois trouvé : long, possible en
l'air, et il traverse les voiles d'ombre. Évités au dernier moment, les coups ralentissent le
temps et le suivant d'Eon est un critique.

## Ce que chaque pouvoir ouvre
| Pouvoir | Obstacle | Où le trouver |
|---|---|---|
| Onde spectrale | cristaux, qui lèvent les herses | salle des gisants |
| Dash abyssal | voiles d'ombre, longues fosses | crypte noyée |
| Double saut | hauteurs, clocher | Forêt des Murmures, gardé par la Reine |
| Griffe dimensionnelle | cicatrices des murs, ronces d'un coup | Mines Oubliées, gardée par le Gardien |
| Vision des souvenirs | dalles et murs oubliés | Cathédrale Noire, gardée par le Chevalier |
| Voile (acte II) | courants d'air, très hauts puits | Hauts Vents |
| Suspens (acte II) | presses, roues, portes minutées | Grand Rouage |
| Braise (acte II) | toiles d'ombre, ombres intouchables | Ville sans Fenêtres |
| Double (acte II) | dalles jumelles à tenir ensemble | Théâtre des Ombres |
| Ricochet (caché) | chemins de lucioles | haut de la Forêt des Murmures |
| Glas (caché) | dalles fendues (la Rivelaine les ouvre aussi) | Cathédrale Noire |
| Gerbe (cachée) | aucun : c'est un sort de combat | fond des Hauts Vents |
| Faille (cachée) | aucun : c'est un sort de combat, et un moyen de revenir | Ville sans Fenêtres |

L'**épreuve des serments** (Reliquaire) les demande à la suite : herse qui se referme, voile
au-dessus des épines, dalles qui s'effondrent, cicatrice.

## Le monde
Pour l'acte I : huit salles, sept régions, seize passages. Le plan n'est pas une ligne : après le Dash,
on choisit. L'acte II y ajoute cinq salles, accrochées à la Forêt, à la Cathédrale, au Reliquaire, au
Royaume et au Seuil par des portes qu'on croyait peintes. L'acte III monte, depuis la Chambre : Fosse 13, Mer
Noire, Corons (à deux époques), Clocher. L'acte IV redescend, depuis la Fosse : Quartier Muré, Envers (la tête
en bas), Remontée. Voir `docs/SAGA.md`.

```
                         Cathédrale Noire
                          /            \
Seuil ═ Grande Porte ═ Reliquaire ──── Forêt des Murmures
  │                       │  ╲ trône         │
  └────────────── Mines Oubliées ─────── Lac des Âmes
                             ╲
                        Royaume Déchu ── Cœur de l'Abîme
```

| Étape | Ce qu'il faut |
|---|---|
| Mines ou Forêt, dans l'ordre qu'on veut | Dash abyssal |
| Lac des Âmes | par les Mines ou par la Forêt |
| Cathédrale Noire | Double saut **et** Griffe |
| Trône du Reliquaire | Vision, puis les quatre éclats du cadran |
| Royaume Déchu, puis le Cœur | descendre avec le trône |

De n'importe où, la carte sert à **voyager** vers une lanterne allumée, sauf en plein combat ou sans sol sous les pieds. Le Passeur relie en
barque les quais déjà vus. Chaque région a ses lanternes (points de
sauvegarde), ses coffres, ses souvenirs, un raccourci et des recoins réservés à un pouvoir trouvé
plus loin.

La lanterne et la stèle changent d'allure à chaque région (`tools/art/props-regions.js`). Aucun ennemi
n'attend à moins de neuf cases d'une lanterne : c'est là qu'on revient à soi.

`tests/world.mjs` le vérifie sans jouer : à partir des plans et de la vraie hauteur de saut d'Eon
(`tools/monde/explorer.mjs`), il calcule que tout est accessible, qu'on ne reste jamais coincé, et
que rien ne s'ouvre sans le pouvoir prévu. À relancer dès qu'un plan change.

## Boss
| Boss | Où | Il laisse |
|---|---|---|
| Le Gardien Sans Visage | Mines Oubliées | la Griffe |
| La Reine des Murmures | Forêt des Murmures | le Double saut |
| Le Dévoreur d'Échos | Lac des Âmes | la dernière note |
| Le Chevalier du Silence | Cathédrale Noire | la Vision |
| Le Cœur de l'Abîme | tout en bas | un choix |

Ceux des actes II à IV sont dans `docs/SAGA.md`. Le dernier, le Grand Silence, est plus haut que l'écran : la
caméra lève les yeux (`crown`, dans `CameraRig`). Sa musique perd un instrument par phase, puis se tait tout
à fait, avant que le chœur de ceux qu'Eon a aidés ne vienne frapper avec lui.

Les quatre premiers laissent aussi un éclat du cadran. Trois phases chacun. Eux seuls ont une barre :
un nom, un trait d'or, un cran par phase, jamais de chiffre. L'Onde fait s'étrangler le Dévoreur
quand il aspire. Tombé, on recommence depuis la dernière lanterne, sans revoir toute l'entrée en scène.

### Ce qui les rend grands
Demande du joueur : des combats épiques, jamais redondants, avec une musique « style Ultrakill ».
- **Le réveil** : le nom se grave lettre par lettre, l'entaille passe dessous (`src/ui/Herald.js`).
- **Le changement de phase** (`src/systems/Drama.js`) : il vacille, la musique passe sous l'eau, le noir
  se fait, sa force lui revient ; puis tout éclate d'un coup, il crie, et le groupe repart sur la reprise.
  La dernière phase monte d'un demi-ton. Les cris sont `turns`, les derniers mots `farewell`.
- **Le dernier coup** : tout s'arrête, deux silhouettes noires sur fond clair, une entaille d'un bord à
  l'autre. La Colère et le Grand Silence n'y ont pas droit : ils ne tombent pas, ils finissent.
- **Un grand moment à chacun** : les frères du Gardien se relèvent et frappent avec lui ; la nuée de la
  Reine traverse la salle, avec un trou dedans ; la vague du Dévoreur se saute ; le Chevalier trace ses
  entailles avant de les donner ; le Cœur arrête le temps.
- **La balle d'un duel** : le Chevalier et le Roi d'Hier reprennent ce qu'on leur renvoie, de plus en plus
  vite. Quand ils la manquent, ils tombent à genoux.
- **La musique** : le groupe (batterie, basse, deux guitares) joue par-dessus l'orchestre de chacun.

L'option « éclairs » réduits remplace le blanc par du sombre partout.

## Renvoyer
Tout ce qui vole se renvoie d'un coup d'épée, même les pierres, et file droit sur celui qui l'a lancé. Frappé
au tout dernier moment, c'est un renvoi parfait : double dégâts, critique, et aucune garde ne tient.

## Parer
Un coup de poing donné à l'instant où l'autre frappe (`src/systems/Parry.js`). Une étoile d'or annonce chaque coup
qui se pare, 0,34 s avant qu'il porte : l'ennemi la prépare avec `foretell` (un coup dont on sait la durée) ou
`foresee` (un corps qui s'élance), et `Combat.#loom` rattrape ce que personne n'a annoncé. Pas d'étoile : ça s'esquive.
- **Réussi** : tout se fige, le coup lui revient, Eon reprend un peu de vie et d'Echo, et la série monte. On peut
  recommencer aussitôt. Elle s'arrête s'il est touché, ou après quatre secondes sans rien parer.
- **Manqué** : une demi-seconde avant de recommencer. Marteler la touche ne sert à rien.
- **Un projectile** repart plus fort encore qu'à l'épée, et explose. L'encre et les lames qu'Eon vient de lancer
  se frappent aussi : c'est un secret, le jeu ne le dit nulle part.
- **Un coup trop lourd** (`crushing`) ne se pare pas, et n'a jamais d'étoile.
La fenêtre dépend de la difficulté (`parry` dans `src/data/difficulty.js`).

## Chacun son tour

Un ennemi souffle après chaque attaque (`breather`), et une meute n'attaque pas d'un bloc :
`Combat.mayAttack()` donne la parole. Les réglages vivent dans `src/data/difficulty.js` : `pack`
(combien à la fois), `turn` (l'écart entre deux départs), `breath` et `lull` (le souffle des ennemis,
des gardiens). Après un coup reçu, tout le monde laisse à Eon le temps de se reprendre.

Les gardiens, eux, doivent être **épiques sans être décourageants** : leurs élans durent (`wind`),
leurs pauses aussi (`lull`), leurs coups pèsent moins (`duel`), et chaque changement de phase rend un
peu de vie à Eon (`relief`). Chaque défaite contre le même gardien allège ses coups suivants
(`src/systems/Grit.js`). L'Abîme garde tout le tranchant.

## Répondre au doigt et à l'œil

- Les manettes sont lues à chaque image (`listen`), même pendant un arrêt sur image : rien ne se perd.
- La physique avance à la **fin** de l'image, après les décisions d'Eon : un appui se voit à la suivante.
- Garder le saut donne la hauteur **et** la portée ; Maj ne sert qu'à courir au sol et à esquiver.
- Une image retournée pivote autour des pieds : `pin()` (`src/art/kit.js`) le règle pour chaque
  planche. Sans lui, Phaser la décale, et le chapeau quitte la tête.

## Ne jamais rester perdu

`src/data/route.js` dit, pour chaque étape de l'histoire, par où passer et où planter le fanion sur
la carte. Le journal garde ses mots à lui et ajoute le chemin dessous ; Dame Mitaine le redit. Au bout
de cinq minutes sur la même étape, un message rappelle, une seule fois, que la carte sait. La chasse
aux lampes ne donne que la région. **Ajouter une étape dans `story.js`, c'est lui écrire son chemin ici**
(l'essai `perdu` le vérifie).

## Le petit entraînement
Juste après la première épée, un souvenir de lumière donne la réplique à Eon (`src/systems/Lessons.js`) :
enchaîner, charger, rebondir, renvoyer, esquiver, parer. Une leçon à la fois, avec les vraies touches du joueur. On
le passe d'un mot, on le retrouve près de la pierre. Il ne blesse jamais.

## Ceux qui tiennent encore
Neuf champions (`src/data/champions.js`) contre la répétition entre deux gardiens. Chacun prend la place
d'un ennemi ordinaire, avec un nom, une musique, et une seule idée en plus : la lame qui part sans lui, les
racines qui repoussent dans ses pas, le plafond qui répond, le comédien qui se relève quand on l'a cru mort.
Tombé, il laisse une parure introuvable en boutique, et un ennemi ordinaire reprend son poste.

## Les guetteurs
Six ennemis (`src/data/guet.js`) pour les régions qui n'en avaient que deux sortes. Tous ont l'air d'autre chose
tant qu'on ne s'approche pas, et chacun se bat d'une façon qui n'est qu'à lui :
- **l'urne à pattes** (Seuil) bondit, puis se referme : fermée, elle ne craint rien ;
- **la girandole** (Seuil) tombe du plafond sur qui passe dessous, et remonte se pendre ;
- **le matou** (Ville) n'attaque que dans le dos. Regarde-le, il fait sa toilette ;
- **l'effraie** (Clocher) fauche en arc, sans un bruit avant le cri ;
- **l'étançon** (Quartier Muré), un étai qui en a assez : ses jambes arrêtent la lame, son pied planté non ;
- **le renversé** (Envers), un sablier qui change de plafond quand son sable est écoulé.

## Rejouer
- **Les exploits** (`src/data/feats.js`) : quarante-six, comptés pour le joueur et non pour une partie
  (`src/core/records.js`) ; effacer une partie ne les efface pas. Six donnent une parure.
- **La Longue Nuit** (`src/systems/Nights.js`) : tous les gardiens déjà vaincus, à la file, avec un peu de vie rendue
  entre deux. C'est un rêve : la partie ne bouge pas. **La Nuit noire** refait la même en plus dur.
- **Le Grand Mélange** (`src/data/mix/`, `src/systems/Mix.js`) : se choisit en commençant une partie. Une graine, et le contenu
  des 193 cachettes change de place : pouvoirs, armes, talismans, objets, éclats, vêtements, bourses.
  - `places.js` : les cachettes. Un souvenir ou un bocal garde ce qu'il raconte et cache une surprise **en plus**.
  - `prizes.js` : les lots. `shuffle.js` bat les cartes : chaque pouvoir qui ouvre un chemin est posé là où l'on va sans lui.
  - `logic.js` : pour chaque cachette, les plus petits jeux de pouvoirs qui y mènent. Écrit par `node tools/monde/logique.mjs`
    (une vingtaine de minutes). **À refaire dès qu'une salle change** : `npm run test:monde -- mélange` dit si elle ment.
  - La première lanterne du Seuil brûle dès le départ : si l'on tombe là d'où ces pouvoirs-là ne remontent pas, la carte ramène.
  - Dans la sauvegarde, `@id` veut dire « cachette vidée », et `id` tout seul « Eon a la chose ».
  - Le fil rouge (`lead.js`) nomme la région où chercher, jamais l'endroit. Un double devient des grelots.
- **Corser la partie** (`src/data/trials.js`, `src/systems/Trials.js`) : une seule vie, poings nus, sept malédictions. Chaque règle
  est une ligne de données ; `Trials` plie les nombres de la partie, le reste du code demande `Trials.has('meute')`.
  - Poings nus : tout ce qui voulait une lame (ronces, jarres) cède aux coups rendus, sinon la partie serait impossible à finir.
  - Une seule vie : la partie est effacée **avant** l'écran de la tombe ; recharger la page ne sauve personne.
- **La Nouvelle partie +** : armes, talismans et vêtements suivent, pas les pouvoirs. Un ennemi sur six est **aguerri**
  (`src/data/veterans.js`) et joue un tour de champion ; les gardiens gagnent des attaques.
- **Le Puits sans fond** (`src/systems/Pit.js`) : vagues, haltes, un gardien tous les cinq étages, six étages tordus. Il vit
  dans sa propre sauvegarde ; la dernière vague gagnée est notée avant les cartes, recharger ne la fait pas rejouer.
- **Le chrono** (options) : le temps de la partie, et l'écart avec son meilleur passage à chaque gardien.

## Basculer
`src/world/Twin.js` change de salle en un clin d'œil, et se souvient de ce qu'on laisse : les morts le restent, les vivants
attendent où ils étaient, avec leurs blessures. Se reposer remet tout le monde debout, des deux côtés.
À l'Envers, `Decor` et `Terrain` posent les mêmes meubles au plafond, dans le même ordre (ce qui est cassé d'un côté l'est de
l'autre), et `src/world/Overhead.js` y pend coffres, autels, lanternes et stèles. On les voit, on ne s'en sert pas : ce qui
s'ouvre là-haut est écrit dans `room.envers`, et la logique du Grand Mélange en dépend.
Les obstacles à pouvoir (`barriers`) existent des deux côtés, avec la même mémoire : un voile, une cicatrice ou une herse barre
aussi le plafond. L'Envers sert à aller plus haut, jamais à passer sans le pouvoir.

## Se soigner
Garder « Agir » (`src/entities/player/Mending.js`) : 0,7 s, 30 d'Echo, au moins 32 points ou 30 % de la vie maximale.
Trois ou quatre coups d'épée paient un soin : on se soigne en attaquant, pas en fuyant.
- **Eon s'arrête seul**, même en pleine course. Saut, esquive, parade et attaque passent toujours avant.
- **L'Echo part à la fin** : interrompu, on n'a perdu que du temps.
- **Ça se voit** : cœur près des pouvoirs, cercle qui se ferme, rappel tant qu'il ne s'est jamais soigné, leçon à l'entraînement.

## Les petites choses
Rien de tout ça ne change une règle ; tout ça change l'impression (`src/data/details.js` pour les réglages par région).
- **Lisibilité d'abord** : la lueur d'une lanterne n'efface jamais Eon ; tout contre elle, sa propre flamme se fait petite.
- **Le poids** : une ombre tramée sous chaque vivant (`src/life/Shades.js`), qui dit aussi où l'on retombe.
- **La réponse du décor** : ronds et reflet dans l'eau (`src/world/Water.js`), tiges qui plient (`src/world/Decor.js`), poussière
  à la couleur du sol, buée dans les régions froides.
- **La vie** : gouttes du plafond, scarabées et souris qui se terrent. Jamais dangereux, jamais comptés.
- **L'épaisseur** : des objets d'un autre âge pris dans la roche (`src/world/Depths.js`), et une caméra qui remonte de
  10 % quand il n'y a que de la pierre dessous. Les silhouettes du premier plan sont presque noires : elles bordent l'image.
- **La retenue** : pouvoirs effacés après sept secondes de calme, jauges en retrait devant le nom d'une région, une annonce
  ne couvre jamais une phrase à lire, espaces insécables devant les ponctuations doubles (`src/ui/typo.js`).

## Les sorts
Vagues, lames, plumes, éclairs et tous les autres viennent d'effets d'exemple [Effekseer](https://github.com/effekseer/Effekseer),
libres d'emploi, joués dans le vrai moteur, photographiés image par image, puis réduits en pixel art avec
quatre tons par couleur (`tools/magie`). Chaque pouvoir a le sien, et chaque gardien aussi : on reconnaît qui
frappe à la lumière qu'il fait.
Provenance exacte : `assets/art/CREDITS.md`.

## L'histoire (attention, tout est raconté ici)
Chaque soir, Nétherion chantait vers le bas pour que l'Abîme dorme. L'Abîme ne dormait pas : il
écoutait, il a appris, et un soir il a répondu. Le roi a pris peur, a jeté sa propre voix dans le
noir et ordonné le Grand Silence. Il a cassé le cadran royal en quatre et l'a confié à quatre
proches, qui ont tenu parole trop longtemps. Ce roi, c'est **Eon**. La voix qui l'appelle depuis le
début est la sienne, et l'Enfant est l'idée que l'Abîme se fait d'un humain.

Le jeu ne le dit jamais d'un bloc : souvenirs, stèles, objets, Scribe, Passeur et Enfant en donnent
chacun un morceau, dans le désordre. Au Cœur, deux fins : **se taire**, ou **chanter**, si l'on a
retrouvé la dernière note. On ne peut pas sauter cette question par accident.
