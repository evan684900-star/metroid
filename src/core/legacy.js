// Les parties d'avant les scellés (versions 2.1 et plus anciennes) étaient rangées en clair.
// On les reprend toutes, mais on n'en croit pas tout : rien de la treizième heure, qui
// n'existait pas encore, et rien de plus que ce que le royaume d'alors pouvait donner.
const ROOMS = ['seuil', 'reliquaire', 'foret', 'mines', 'cathedrale', 'lac', 'royaume', 'coeur'];
const POWERS = ['onde', 'dash', 'saut', 'griffe', 'vision'], GUARDIANS = ['gardien', 'reine', 'devoreur', 'silence', 'coeur'];
const VESSELS = { vie: 9, echo: 10 }, THREAD = 3;
const LATER = /^(vie-[12]\d|echo-1[1-9]|echo-2\d|lettre-|aube$|jeton|lampe|o-couvert$|o-godillot$)/;
const purse = (kills) => 8000 + 25 * Math.max(0, Math.min(Number(kills) || 0, 4000));
const among = (list, known) => (Array.isArray(list) ? list.filter((x) => known.includes(x)) : undefined);
const upTo = (n, most) => (Number.isFinite(n) ? Math.max(0, Math.min(n, most)) : undefined);

export function tame(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const { treize, fosse, mure, portes, quatorze, ...flags } = raw.flags ?? {}, here = ROOMS.includes(raw.room);
  return {
    ...raw, flags, mix: null, room: here ? raw.room : 'seuil', position: here ? raw.position : null, spot: here ? raw.spot : null,
    abilities: among(raw.abilities, POWERS), bosses: among(raw.bosses, GUARDIANS), encores: [],
    items: Array.isArray(raw.items) ? raw.items.filter((id) => !LATER.test(id)) : undefined,
    vessels: { vie: upTo(raw.vessels?.vie, VESSELS.vie), echo: upTo(raw.vessels?.echo, VESSELS.echo) },
    grelots: raw.grelots === undefined ? undefined : upTo(raw.grelots, purse(raw.kills)) ?? 0, thread: upTo(raw.thread, THREAD),
  };
}
