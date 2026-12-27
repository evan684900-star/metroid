// Le fil rouge : où aller maintenant, en clair. Le journal garde ses mots à lui ; ici, on dit
// par où passer, et la carte y plante un fanion. Pour qui s'est perdu, ou a repris sa partie
// un mois plus tard.
import { save } from '../core/save.js';
import { ROOMS } from './rooms/index.js';
import { hunt, nearest, toward } from './mix/lead.js';
import { QUEST, HOUR, ABOVE, WHOLE, KEEPERS, KEEPER_ORDER, LAMP_IDS, objective, has, can, beaten } from './story.js';

const rooms = Object.values(ROOMS).filter((r) => !r.past);
const at = (room, x, y) => ({ room: ROOMS[room], x, y });
const find = (list, test) => { for (const room of rooms) { const one = (room[list] ?? []).find(test); if (one) return at(room.id, one.x, one.y - 2); } return null; };
const relic = (id) => () => find('relics', (r) => r.id === id);
const power = (id) => () => find('relics', (r) => r.power === id);
const boss = (id) => () => find('bosses', (b) => b.id === id);
const gate = (id) => () => find('barriers', (b) => b.id === id);
const exit = (room, id) => () => { const e = ROOMS[room].exits.find((x) => x.id === id); return at(room, e.x + e.w / 2, e.y + e.h / 2); };
const seen = (id) => !!save.data.explored[id]?.length;
/** Le gardien d'une région s'il y a déjà mis les pieds, sinon la porte qui y mène. */
const beyond = (room, door, id) => () => (seen(room) ? boss(id)() : door());

const SHARD_WAYS = {
  reine: 'Du Reliquaire, traverser les voiles d’ombre à droite du grand puits, puis la longue galerie : la Forêt des Murmures commence au bout. La Reine est tout à droite de la Forêt.',
  gardien: 'Dans la crypte du Reliquaire, à gauche de l’autel du Dash, traverser le voile et se laisser tomber dans le trou : ce sont les Mines Oubliées. Le Gardien attend tout en bas.',
  devoreur: 'Au fond de la Forêt des Murmures, un puits descend au Lac des Âmes. Le Dévoreur dort tout en bas, sous l’eau.',
  silence: 'Du grand puits du Reliquaire, monter au clocher, en haut à droite, et déchirer la cicatrice avec la Griffe : la Cathédrale Noire est derrière. Le Chevalier attend tout en haut.',
};
const SHARD_DOORS = { reine: exit('reliquaire', 'est'), gardien: exit('reliquaire', 'puits'), devoreur: exit('foret', 'sud'), silence: exit('reliquaire', 'clocher') };
const LETTER_WAYS = {
  nourrice: ['vents', gate('heure-vents'), 'Une porte peinte, tout en haut à droite de la Forêt des Murmures, mène aux Hauts Vents. La Nourrice y garde une lettre.'],
  horloger: ['rouage', gate('heure-rouage'), 'Une porte peinte, à droite de la Cathédrale Noire, mène au Grand Rouage. L’Horloger y garde une lettre.'],
  allumeur: ['ville', gate('heure-ville'), 'Une porte peinte, au bout de la salle du trône du Reliquaire, mène à la Ville sans Fenêtres. L’Allumeur y garde une lettre.'],
  'maitre-fil': ['theatre', gate('heure-theatre'), 'Une porte peinte, tout à droite du Royaume Déchu, mène au Théâtre des Ombres. Maître Fil y garde une lettre.'],
};
const FLAMES = ['nef', 'galerie', 'lac'];

/** Du plus doux au plus exigeant : chacun ne demande que ce qu'Eon a déjà. */
const shard = () => nearest(['reine', 'gardien', 'devoreur', 'silence'].filter((id) => !beaten(id)));
const letter = () => nearest(KEEPER_ORDER.filter((id) => !has(KEEPERS[id].letter)));
const lamp = () => LAMP_IDS.find((id) => !has(id));

// Une étape de l'histoire → [le chemin, l'endroit]. Même ordre que dans story.js.
const WAYS = new Map([
  ...[
    ['L’épée est plantée dans la pierre, au Seuil, à deux pas du réveil. Suivre la salle vers la droite, jusqu’aux ronces.', relic('epee')],
    ['Il reste des lanternes éteintes au Seuil. Le fanion montre la prochaine.', () => find('lanterns', (l) => FLAMES.includes(l.id) && !save.data.lanterns.includes(l.id))],
    ['La Grande Porte est tout à droite du Seuil. Elle s’ouvre quand on s’en approche.', () => at('seuil', ROOMS.seuil.door.x, ROOMS.seuil.door.y - 3)],
    ['Au Reliquaire, marcher vers la droite. L’autel de l’Onde est au bout de la salle des gisants.', power('onde')],
    ['Toucher le cristal avec l’Onde pour lever la herse, à droite des gisants. Descendre tout le grand puits, puis suivre la crypte vers la gauche, jusqu’à l’autel.', power('dash')],
    [() => SHARD_WAYS[shard()], () => { const id = shard(), zone = { reine: 'foret', gardien: 'mines', devoreur: 'lac', silence: 'cathedrale' }[id]; return beyond(zone, SHARD_DOORS[id], id)(); }],
    [() => (can('vision') ? 'Au fond du grand puits du Reliquaire, à droite, regarder le mur avec la Vision : il n’y est plus. Le trône vide est au bout.' : 'L’autel de la Vision est au sommet de la Cathédrale Noire, juste derrière le Chevalier.'), () => (can('vision') ? gate('mur-trone')() : power('vision')())],
    ['Au fond du Reliquaire, derrière le mur de mémoire, s’asseoir sur le trône vide.', () => at('reliquaire', ROOMS.reliquaire.throne.x, ROOMS.reliquaire.throne.y - 2)],
    ['Traverser le Royaume Déchu jusqu’en bas à droite. Un puits descend au Cœur de l’Abîme.', beyond('coeur', exit('royaume', 'sud'), 'coeur')],
  ].map((w, i) => [QUEST[i], w]),
  ...[
    [() => LETTER_WAYS.nourrice[2], gate('heure-vents')],
    [() => LETTER_WAYS[letter()][2], () => { const id = letter(), [room, door] = LETTER_WAYS[id]; return beyond(room, door, id)(); }],
    ['Tout à gauche du Seuil, contre le mur du réveil, les quatre lettres ouvrent une porte.', gate('heure-chambre')],
    ['Traverser la Chambre vers la gauche.', boss('hier')],
    ['Dans la Chambre, sur le lit, derrière l’arène.', relic('aube')],
    ['Tout à gauche de la Chambre, derrière le lit, frapper trois fois le mur creux.', exit('chambre', 'fosse')],
  ].map((w, i) => [HOUR[i], w]),
  ...[
    ['Dans le bas de la Fosse 13, un autel garde le Filin.', power('filin')],
    ['Remonter toute la Fosse 13 au Filin. Le Porion tient la grille, tout en haut.', boss('porion')],
    ['En haut de la Fosse 13, à droite, la grille ouvre sur la Mer Noire. La colline est tout au bout.', beyond('mer', exit('fosse', 'mer'), 'terril')],
    ['Au bout de la Mer Noire, à droite, commencent les Corons. La Compagnie est à table, tout à droite.', beyond('corons', exit('mer', 'corons'), 'compagnie')],
    ['À droite des Corons, monter dans le Clocher, jusqu’en haut. Sauter pile sur les coups de cloche porte plus loin.', beyond('clocher', exit('corons', 'clocher'), 'colere')],
    ['Aube attend tout en haut du Clocher, à droite.', () => find('people', (p) => p.who === 'aube')],
  ].map((w, i) => [ABOVE[i], w]),
  ...[
    ['Tout au fond de la Fosse 13, à gauche, un mur de briques répond aux coups.', exit('fosse', 'mure')],
    ['Traverser le Quartier Muré vers la gauche, l’oiseau à la main.', boss('grisou')],
    ['Au bout du Quartier Muré, à gauche, on passe dans l’Envers. Les Mains sont tout à gauche.', beyond('envers', exit('mure', 'envers'), 'mains')],
    ['À gauche de l’Envers, la Remontée. Le Grand Silence est presque tout en haut.', beyond('remontee', exit('envers', 'remontee'), 'grand-silence')],
    [() => `Une lampe manque encore, ${relicRoom(lamp())}.`, () => null],            // la région, pas l'endroit : c'est une chasse
    ['Le râtelier est tout en haut du Clocher, près d’Aube.', () => { const [rack] = ROOMS.clocher.racks; return at('clocher', rack.x, rack.y - 2); }],
  ].map((w, i) => [WHOLE[i], w]),
]);
function relicRoom(id) { const room = rooms.find((r) => r.relics?.some((x) => x.id === id)); return room?.where ?? (room ? `quelque part : ${room.title}` : 'quelque part'); }

// Au Grand Mélange, un pouvoir peut être n'importe où : l'étape demande de quoi la franchir avant de dire par où passer.
const HURDLES = new Map([
  [QUEST[0], () => 'Une arme est plantée dans la pierre, au Seuil, à deux pas du réveil. Laquelle ? Va voir.'],
  [QUEST[3], () => hunt('onde')], [QUEST[4], () => hunt('dash')], [QUEST[5], () => toward(shard())], [QUEST[6], () => (can('vision') ? null : hunt('vision'))], [QUEST[8], () => toward('coeur')],
  [HOUR[1], () => toward(letter())], [HOUR[3], () => toward('hier')],
  [ABOVE[0], () => hunt('filin')], ...['porion', 'terril', 'compagnie', 'colere'].map((id, i) => [ABOVE[i + 1], () => toward(id)]),
  [WHOLE[0], () => toward('grisou')], ...['grisou', 'mains', 'grand-silence'].map((id, i) => [WHOLE[i + 1], () => toward(id)]),
]);

/** Tombé dans les Mines par le trou près de Dame Mitaine, avant d'avoir le Dash : rien ne s'y ouvre encore. */
const astray = () => !save.data.mix && save.data.room === 'mines' && !can('dash');
const BACK = 'Les Mines ne s’ouvrent pas encore. Tout à droite de la salle, remonter le puits de plateforme en plateforme jusqu’à Dame Mitaine.';

/** Où aller maintenant : { step, way, at: { room, x, y } }, ou `null` quand il n'y a plus qu'à flâner. */
export function route() {
  const step = objective(), found = WAYS.get(step);
  if (!found) return null;
  const hurdle = save.data.mix && HURDLES.get(step)?.();
  if (hurdle) return { step, way: hurdle, at: step === QUEST[0] ? found[1]() : null };
  const [way, place] = found;
  const said = typeof way === 'function' ? way() : way;
  return { step, way: astray() ? `${BACK} ${said}` : said, at: place() };
}
