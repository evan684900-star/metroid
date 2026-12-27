// Ce qui rend un étage différent. `bonus` : un choix de plus si on y arrive.
export const TWISTS = {
  nuee: { from: 2, text: 'Ils sont petits. Ils sont beaucoup.' },
  duel: { from: 3, text: 'Un seul. Mais lui, il sait se battre.' },
  tinte: { from: 2, text: 'Ça tinte, en dessous : ceux-là ont les poches pleines.' },
  noir: { from: 4, text: 'Quelqu’un a soufflé la lampe.' },
  intact: { from: 2, text: 'Pas une égratignure, et tu auras un choix de plus.', bonus: 'Pas une égratignure.' },
  vite: { from: 3, seconds: 50, text: 'Moins de cinquante secondes, et tu auras un choix de plus.', bonus: 'Dans les temps.' },
};
export const TWIST_IDS = Object.keys(TWISTS);
