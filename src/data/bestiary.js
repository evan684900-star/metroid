// Le bestiaire : ce qu'Eon a compris de ceux qu'il a croisés. `text` se lit dès la rencontre ;
// `weak`, ce qui les trahit, seulement après en avoir battu un. Les gardiens, eux, disent leur
// faiblesse tout de suite : contre eux, on a besoin d'un coup de main.
import { ROOMS } from './rooms/index.js';
import { BOSS_ORDER } from './bosses.js';
import { CHAMPION_IDS, fallen, met } from './champions.js';

export const FAMILIES = {
  betes: 'Les bêtes', errants: 'Ceux qui errent', gardes: 'Ceux qui montent la garde', choses: 'Les choses qui se sont levées',
};

const b = (family, text, weak) => ({ family, text, weak });
export const BEASTS = {
  rampant: b('betes', 'Il a été chien, ou racine. Il ne sait plus, et ça le met en colère.', 'Il se tasse avant de bondir, et parfois il rebondit. Laisse-le passer, puis frappe-le dans le dos.'),
  brame: b('betes', 'La forêt lui pousse sur le dos. Il croit que c’est toi qui l’as plantée.', 'Il ne sait pas s’arrêter. Mets un mur derrière toi, écarte-toi, et compte ses étoiles. Blessé, il rue : ne reste pas dans son dos.'),
  fouisseur: b('betes', 'Il creuse depuis si longtemps que ses yeux se sont refermés tout seuls.', 'Suis la bosse de terre. Quand elle s’arrête sous tes pieds, saute.'),
  phalene: b('betes', 'Elle est venue pour la lumière. Il n’y en avait plus, alors elle est restée pour toi.', 'Elle hésite toujours avant de piquer. Une seule n’est rien, mais elle a beaucoup de cousines.'),
  milan: b('betes', 'Un cerf-volant dont l’enfant a lâché la ficelle. Il la cherche encore.', 'Il prend de la hauteur, puis traverse tout l’écran. Il ne tourne pas : une seconde après, il est à toi.'),
  corneille: b('betes', 'Elle porte des grelots parce que ça brille. Les tiens brillent aussi.', 'Elle vole ta bourse et s’enfuit. Rattrape-la : elle rend le double, et de très mauvaise humeur.'),
  squale: b('betes', 'On voit d’abord l’aileron. Du schiste, il en mange au petit déjeuner.', 'Sur de la vraie pierre, il s’échoue et se tortille. Attire-le hors du noir, ou plonge le chercher.'),
  matou: b('betes', 'Il est noir de suie, ou bien c’est la suie qui a pris la forme d’un chat.', 'Tant que tu le regardes, il fait sa toilette. Tourne-lui le dos, et il attaque. Sers-t’en.'),
  effraie: b('betes', 'Elle dort dans les cloches. Quand elle rêve, on l’entend sonner tout bas.', 'Elle n’entend que ceux qui courent. Marche. Vraiment, marche.'),
  errant: b('errants', 'Quelqu’un attendait quelqu’un. Il a fini par oublier les deux.', 'Ses larmes de lumière volent lentement. Frappe-les : elles rentrent chez lui.'),
  choriste: b('errants', 'Il chante encore. C’est la bouche qui est partie.', 'Son cri fait un cercle. Traverse-le d’une esquive, et tu seras tout près de lui quand il reprendra son souffle.'),
  noye: b('errants', 'Il dort sous l’eau. Il te prend pour quelqu’un qui venait le chercher.', 'Quand il tend les bras, recule d’un pas. Il met très longtemps à les replier.'),
  meduse: b('errants', 'Un vœu jeté dans le lac. Il n’a pas été exaucé, et il a grandi.', 'Elle vient se placer au-dessus de toi avant d’éclater. Ne reste pas dessous. Une arme longue règle l’affaire.'),
  reflet: b('errants', 'Il fait tout ce que tu fais. Une seconde trop tard, comme les regrets.', 'Ne repasse jamais par là où tu étais. Attire-le, arrête-toi, et frappe quand il te rejoint.'),
  ombre: b('errants', 'Une ombre qui a perdu la personne qui allait avec.', 'Dans le noir, les lames passent à travers. Près d’une flamme, elle a un corps, et elle le regrette.'),
  index: b('errants', 'Une petite main. Elle montre du doigt. C’est très mal élevé.', 'Elle court aussi au plafond. Elle se dresse avant de pointer : c’est le moment de taper sur les doigts.'),
  chute: b('errants', 'Il tombe. Il est tombé hier. Il tombera demain.', 'Il disparaît en bas et revient en haut. Ne reste pas à l’aplomb, et cueille-le au passage.'),
  renverse: b('errants', 'Dans sa poitrine, un sablier. Il change de sol chaque fois qu’il se vide.', 'Quand son sable est presque écoulé, il va se retourner. Attends-le de l’autre côté.'),
  chevalier: b('gardes', 'Une armure qui continue sans personne dedans. Le règlement ne prévoyait pas ce cas.', 'Son armure amortit tout. Insiste, ou pare : quand il perd l’équilibre, il est ouvert une bonne seconde.'),
  veilleur: b('gardes', 'Une statue comme les autres. Celle-là a cligné.', 'Il ne sent rien tant que son œil est fermé. Quand il l’ouvre, frappe fort, puis va ailleurs.'),
  duelliste: b('gardes', 'La garde du roi saluait avant de tuer. C’était la moindre des choses.', 'Sa lame pare la tienne. Pas l’Onde, pas la Griffe, et pas un coup dans le dos.'),
  remontoir: b('gardes', 'Un soldat de fer-blanc. Quelqu’un remonte la clé chaque nuit, et ce n’est pas lui.', 'Il se bat à toute vitesse, puis son ressort est à plat. Tu as le temps d’un enchaînement complet.'),
  huissier: b('gardes', 'Il vient pour l’inventaire. Tu es ligne quatre, entre une chaise et un seau.', 'La canne pique loin, le tampon tombe à la verticale. Passe derrière lui pendant qu’il cherche un papier.'),
  gargouille: b('gardes', 'Elle a recraché la pluie pendant trois siècles. Elle en a gardé un peu pour toi.', 'En pierre, elle ne sent rien. Laisse-la s’envoler, puis frappe : en l’air, elle est fragile.'),
  etancon: b('gardes', 'Un étai de chêne qui a tenu le plafond trop longtemps. Il s’est levé pour voir le reste.', 'Ses jambes sont en bois dur. Vise la tête, ou attends qu’il se plante dans le sol.'),
  girouette: b('choses', 'Un coq de fer qui indique toujours le vent de la semaine dernière.', 'De profil, c’est du fer. Il tourne lentement : passe derrière lui et reste-y.'),
  mouche: b('choses', 'Une seconde qui s’est échappée d’une horloge.', 'Tic, tic, tic, et au quatrième elle file tout droit. Compte avec elle.'),
  reverbere: b('choses', 'On l’a éteint sans lui demander son avis. Depuis, il a faim.', 'Il boit ta flamme. Pendant qu’il boit, il ne regarde pas ce que fait ton autre main.'),
  pantin: b('choses', 'Il joue très bien. Il n’a jamais choisi la pièce.', 'Ses fils partent vers le haut. Un coup en l’air les tranche, et il s’effondre avec soulagement.'),
  masque: b('choses', 'Il rit, il pleure, et il te regarde toujours en face. Il n’y a rien derrière.', 'Il est sans défense quand il change de visage. Le rire jette des confettis, les larmes tombent à la verticale.'),
  berline: b('choses', 'Un wagonnet sans freins, avec des dents. Quelqu’un a trouvé que c’était une bonne idée.', 'Attends-la devant un mur, et écarte-toi au dernier moment. Elle fera le reste.'),
  escarbille: b('choses', 'Une braise tombée d’un poêle, et partie en promenade.', 'Une chiquenaude suffit. Mais regarde l’air autour de toi : s’il y a du grisou, laisse-la tranquille.'),
  cribleur: b('choses', 'Il trie. Le charbon à gauche, les cailloux à droite, et toi au milieu.', 'Il lance ce qu’il ne garde pas. Renvoie-lui ses cailloux, il déteste refaire un tri.'),
  martelet: b('choses', 'Le petit marteau d’une grande cloche. Il a gardé le rythme, et rien d’autre.', 'Il saute sur un temps et frappe sur l’autre. Écoute la cloche : elle te dit quand.'),
  meche: b('choses', 'Elle est courte, elle est allumée, et elle t’a vu.', 'Frappe avant qu’elle arrive, ou laisse-la courir vers ses amis. Elle n’est pas rancunière.'),
  estoupee: b('choses', 'Un tas de chiffons qu’on avait bourré sous une porte, pour que rien ne passe. Rien n’est passé.', 'Les coups se perdent dans l’étoffe. Le feu, non.'),
  urne: b('choses', 'Elle ressemble aux autres jarres. Les autres jarres ne l’aiment pas.', 'Fermée, rien n’y entre. Attends qu’elle s’ouvre pour cracher, et rends-lui sa politesse.'),
  girandole: b('choses', 'Un lustre qui attend que tu passes dessous. Il a tout son temps.', 'Ses bougies s’allument juste avant qu’il tombe. Il met ensuite très longtemps à remonter : profites-en.'),
};

/** Les gardiens : ce qu'on sait d'eux, et comment les prendre. */
export const TITANS = {
  gardien: b(null, 'Ils étaient trois cents à garder les Mines. Un par un, ils ont cessé de compter. Lui compte encore.', 'Il prépare chacun de ses gestes de très loin. Passe sous le grand coup, frappe deux fois, et recule.'),
  reine: b(null, 'Elle a planté un arbre pour chaque nuit où l’on a frappé à sa porte. C’est devenu une forêt.', 'Ses racines montrent toujours où elles vont sortir. Quand elle murmure, approche : elle n’attaque pas en même temps.'),
  devoreur: b(null, 'Il a avalé quarante mille voix pour s’en faire une. Elles parlent toutes en même temps.', 'Quand il inspire, lance l’Onde dans sa gorge. Il s’étrangle, et tu as tout ton temps.'),
  silence: b(null, 'On lui a demandé de se taire. Il a juré. Personne n’est jamais revenu lui dire que c’était fini.', 'Ses coups se parent presque tous. Il sonne avant de frapper le sol : quand tu l’entends, saute.'),
  coeur: b(null, 'Tout ce que le royaume a voulu oublier est descendu là, et s’est mis à battre.', 'Il frappe entre deux battements. Bouge avec eux, et garde l’Echo pour te soigner pendant les accalmies.'),
  nourrice: b(null, 'Elle a bercé toute la garde, tous les chevaliers, et une petite fille qu’on lui a interdit de nommer.', 'Ouvre ton écharpe dans son vent, il te porte. Et approche pendant qu’elle chante.'),
  horloger: b(null, 'Le roi lui a demandé de cacher une heure. Il a si bien fait qu’il ne la retrouve plus.', 'Quand il se remonte, frappe : il perd le fil. Et le Suspens arrête aussi ses aiguilles.'),
  allumeur: b(null, 'On lui a dit d’éteindre tous les réverbères. Il a demandé : même le dernier ? On ne lui a pas répondu.', 'Dans le noir, ta lame le traverse. Ramène-le près d’un feu, et rallume ceux qu’il éteint.'),
  'maitre-fil': b(null, 'Il a écrit une pièce où la petite fille revient. Il n’a jamais trouvé d’actrice.', 'Coupe les fils de ses pantins, d’un coup en l’air. Tout seul, il ne sait plus quoi faire de ses mains.'),
  hier: b(null, 'Il a ton visage, tes armes et tes manies. Il a surtout fermé la porte.', 'Il se soigne à genoux, comme toi. Ne lui en laisse pas le temps.'),
  porion: b(null, 'L’ordre était de tenir la grille jusqu’au contrordre. Le courrier a pris un peu de retard.', 'Derrière sa grille, rien ne l’atteint. Attends qu’il frappe : pare, ou passe dessous.'),
  terril: b(null, 'Tout ce qu’on a remonté puis jeté. Il brûle en dedans, et personne ne lui a jamais dit merci.', 'Sa peau est de la pierre morte. Plonge dans le schiste, et remonte à travers le cœur.'),
  compagnie: b(null, 'Trois messieurs très bien. Ils n’ont tué personne. Ils ont signé.', 'Quand ils votent, toute la salle est condamnée. Passe Autrefois : la séance n’avait pas encore commencé.'),
  colere: b(null, 'Une petite fille a sonné tous les soirs. Au bout de cent ans, la cloche s’est mise à sonner pour elle.', 'Elle frappe en mesure, sur la cloche. Le tout dernier coup, ne l’esquive pas.'),
  grisou: b(null, 'Il était là avant tout le monde. Il n’a rien contre toi. Il n’a rien contre personne.', 'Regarde l’oiseau : lui le voit. Quand le Canari se tait, écarte-toi.'),
  mains: b(null, 'L’Abîme n’avait jamais rien tenu. Il ne connaît pas sa force.', 'Quand une main s’ouvre, l’autre est de l’autre côté du monde. Retourne tout, et monte dans la paume.'),
  'grand-silence': b(null, 'Ce n’est pas un monstre. C’est une habitude. Il a la forme de toutes les portes fermées.', 'Il perd une porte chaque fois qu’on insiste. Et tu n’es plus seul à frapper.'),
};

const PLACES = Object.values(ROOMS).flatMap((room) => [...(room.foes ?? []), ...(room.envers?.foes ?? [])].map(([kind]) => ({ kind, room })));
/** Les régions où cette créature vit, sans doublon. */
export const haunts = (kind) => [...new Map(PLACES.filter((p) => p.kind === kind).map(({ room }) => [room.past ?? room.id, ROOMS[room.past ?? room.id]])).values()];
export const BEAST_ORDER = Object.keys(BEASTS);

/** Les créatures, champions et gardiens croisés dans cette partie. */
export const seen = (data) => ({
  beasts: BEAST_ORDER.filter((id) => id in data.beasts),
  champions: CHAMPION_IDS.filter((id) => data.flags[met(id)] || data.flags[fallen(id)]),
  titans: BOSS_ORDER.filter((id) => id in data.beasts || data.bosses.includes(id)),
});
/** Pages remplies, et pages en tout. */
export const pages = (data) => { const s = seen(data); return [s.beasts.length + s.champions.length + s.titans.length, BEAST_ORDER.length + CHAMPION_IDS.length + BOSS_ORDER.length]; };

/** Partie d'avant le bestiaire : on se souvient de ceux qui vivent là où l'on est passé. */
export const recall = (data) => Object.fromEntries(PLACES.filter(({ kind, room }) => BEASTS[kind] && data.explored[room.past ?? room.id]?.length).map(({ kind }) => [kind, 0]));
