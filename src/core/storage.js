// Accès au stockage. C'est le seul fichier à remplacer pour une version PC
// (fichiers sur disque, Steam Cloud...). Si localStorage est bloqué, on garde
// les données en mémoire pour que le jeu reste jouable.
const PREFIX = 'netherion:';
const memory = new Map();

export const storage = {
  read(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw !== null) return JSON.parse(raw);
    } catch { /* stockage indisponible ou données illisibles */ }
    return memory.get(key) ?? null;
  },
  remove(key) {
    memory.delete(key);
    try { localStorage.removeItem(PREFIX + key); } catch { /* rien à effacer */ }
  },
  /** Renvoie true si la donnée survivra à la fermeture de la page. */
  write(key, value) {
    memory.set(key, structuredClone(value));
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
