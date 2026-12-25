// La carte du monde, calculée à partir des salles et de ce qu'Eon a traversé.
// Une tuile du jeu = un pixel ; `room.map` place chaque salle dans le monde.
import { ROOMS } from '../data/rooms/index.js';
import { save } from '../core/save.js';
import { explored } from '../data/completion.js';
import { late, letters, pieces } from '../data/acts.js';
import { perk } from '../systems/Perks.js';
import { RoomGrid, PLATFORM } from './RoomGrid.js';

// [vide, eau, contour]
const INK = {
  seuil: ['#1d4a5c', '#2f7f96', '#8fd8d4'], reliquaire: ['#2f3570', '#3f6aa8', '#a9b4f2'], foret: ['#234a35', '#2f7f7a', '#93cf8c'], mines: ['#573619', '#2c6f84', '#e0ab62'],
  cathedrale: ['#4d1a33', '#41527e', '#e58a92'], lac: ['#17406e', '#1d5f9e', '#86c8f0'], royaume: ['#584613', '#3c6a80', '#f0d274'], coeur: ['#5b1220', '#7a2433', '#ff8a6a'],
  vents: ['#3a4a6e', '#5a8aa8', '#ffc9b8'], rouage: ['#4a3018', '#5a7a80', '#f0b860'], ville: ['#1c1c3e', '#2a4a78', '#ff9a4a'], theatre: ['#4a1228', '#41527e', '#f4b0a0'], chambre: ['#5a4a2a', '#5a8aa8', '#fff0b0'],
  fosse: ['#28323e', '#3f6a80', '#c4d0c8'], mer: ['#3e2630', '#7a3a24', '#ff9a50'], corons: ['#3a4c6c', '#6a9ac0', '#f0f6f6'], clocher: ['#5a3458', '#8a6aa0', '#ffd49a'],
  mure: ['#302c28', '#46606a', '#c8c094'], envers: ['#5c5678', '#8aa0c8', '#f6f2ff'], remontee: ['#543c34', '#6a8ab0', '#ffe4a0'],
};
export const POWER_OF = { ronces: 'weapon', herse: 'onde', voile: 'dash', cicatrice: 'griffe', mur: 'vision', hachoir: 'suspens', toile: 'braise', grille: 'double', heure: 'heure', sonnette: 'canari' };
/** Couleur d'un passage fermé : celle du pouvoir qui l'ouvre. */
export const LOCK = { weapon: '#f6eed8', onde: '#86ece0', dash: '#c49bff', griffe: '#ff7d9a', vision: '#ffc45a', suspens: '#9fc4ff', braise: '#ff9a4a', double: '#8fd8ff', essor: '#f4a0b8', heure: '#ffe9a0', filin: '#f4dca8', plongee: '#8fa6c0', autrefois: '#e8c48a', canari: '#ffe68a', envers: '#9fe0ff' };

const within = (w, x, y) => x >= w.x && x < w.x + w.w && y >= w.y && y < w.y + w.h;
const seenIn = (room) => (save.data.explored[room.past ?? room.id] ?? []).map((i) => room.walls[i]).filter(Boolean);
/** Eon est-il déjà passé par ici ? */
const known = (room, x, y) => seenIn(room).some((w) => within(w, x, y - 0.5));

const grids = new Map(), charts = new Map();
function chart(room) {
  const seen = seenIn(room), key = `${room.id}:${seen.length}`;
  if (!seen.length) return null;
  if (charts.has(key)) return charts.get(key);
  if (!grids.has(room.id)) grids.set(room.id, new RoomGrid(room));
  const grid = grids.get(room.id), { width, height } = room, [air, water, edge] = INK[room.zone] ?? INK.seuil;
  const canvas = Object.assign(document.createElement('canvas'), { width, height }), c = canvas.getContext('2d');
  const open = new Uint8Array(width * height), at = (x, y) => x >= 0 && y >= 0 && x < width && y < height && open[y * width + x];
  for (const w of seen) for (let y = Math.max(0, w.y); y < Math.min(height, w.y + w.h); y++) for (let x = Math.max(0, w.x); x < Math.min(width, w.x + w.w); x++) if (!grid.solid(x, y)) open[y * width + x] = 1;
  const dot = (color, x, y) => { c.fillStyle = color; c.fillRect(x, y, 1, 1); };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!at(x, y)) { if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) dot(edge, x, y); continue; }
    const wet = (room.water ?? []).some((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + (p.h ?? 1));
    dot(grid.at(x, y) === PLATFORM ? edge : wet ? water : air, x, y);
  }
  charts.set(key, canvas);
  return canvas;
}

/** Tout ce que la carte montre en ce moment : { rooms, marks, links, done }. */
export function survey() {
  const { data } = save, rooms = [], marks = [], links = [], nose = perk('nose') > 0;      // la Lunette d’opéra montre les trésors des salles visitées
  for (const room of Object.values(ROOMS)) {
    const canvas = chart(room);
    if (!canvas) continue;
    const { x: ox, y: oy } = room.map, seen = seenIn(room);
    const mark = (kind, x, y, more = {}) => marks.push({ kind, x: ox + x, y: oy + y, room, ...more });
    if (!room.past) rooms.push({ room, canvas, x: ox, y: oy, share: Math.min(1, seen.length / pieces(room)), lit: room.lanterns.filter((l) => data.lanterns.includes(l.id)).length });
    for (const b of room.barriers ?? []) if (!data.flags[b.id] && ((b.type === 'heure' && late()) || known(room, b.x - 1, b.y) || known(room, b.x + b.w + 1, b.y) || known(room, b.x, b.y - b.h - 1))) {
      const power = b.by ?? POWER_OF[b.type], can = power === 'weapon' ? data.weapons.length > 0 : power === 'heure' ? late() && (!b.letters || letters().length === 4) : data.abilities.includes(power);
      // Un voile ou un mur du passé ne s'ouvre jamais pour de bon : une fois le pouvoir en poche, ce n'est plus une serrure.
      if (!(can && (b.hold || ['voile', 'mur', 'hachoir'].includes(b.type)))) mark('lock', b.x + b.w / 2, b.y - b.h / 2, { w: b.w, h: b.h, power, can });
    }
    for (const r of room.relics ?? []) if (!data.items.includes(r.id) && !r.after && (r.type !== 'bocal' || late()) && (nose || known(room, r.x, r.y))) mark('tresor', r.x, r.y - 1);
    for (const p of room.people ?? []) if (p.dock && data.docks.includes(p.dock)) mark('barque', p.x, p.y - 1.5);
    for (const b of room.bosses ?? []) if (known(room, b.x, b.y)) mark(data.bosses.includes(b.id) ? 'vaincu' : 'boss', b.x, b.y - 3);
    for (const l of room.lanterns) if (known(room, l.x, l.y)) mark(data.lanterns.includes(l.id) ? 'lanterne' : 'eteinte', l.x, l.y - 1.5, { id: l.id });
    for (const e of [...(room.exits ?? []).map((e) => ({ x: e.x + e.w / 2, y: e.y + e.h / 2, to: e.to, exit: true, by: [e.stand[0], e.stand[1]] })), ...(room.door ? [{ x: room.door.x, y: room.door.y - 3, to: [room.door.to], by: [room.door.x, room.door.y] }] : [])]) {
      if (!known(room, e.x, e.y + 0.5) && !known(room, ...e.by)) continue;
      const goal = ROOMS[e.to[0]], mate = e.exit ? goal.exits.find((k) => k.id === e.to[1]) : { x: goal.door.x, y: goal.door.y - 3, w: 0, h: 0 };
      if (!seenIn(goal).length) mark('inconnu', e.x, e.y); else if (room.id < goal.id) links.push([ox + e.x, oy + e.y, goal.map.x + mate.x + mate.w / 2, goal.map.y + mate.y + mate.h / 2]);
    }
    const seat = room.throne ?? room.return;
    if (seat && known(room, seat.x, seat.y)) mark('trone', seat.x, seat.y - 2);
  }
  return { rooms, marks, links, done: explored(data) };
}
