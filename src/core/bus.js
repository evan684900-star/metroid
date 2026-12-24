// Bus d'événements : le monde (Phaser) et l'interface (HTML) se parlent par ici.
const listeners = new Map();

export const bus = {
  on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => listeners.get(name)?.delete(fn);
  },
  emit(name, payload) {
    for (const fn of [...(listeners.get(name) ?? [])]) fn(payload);
  },
};
