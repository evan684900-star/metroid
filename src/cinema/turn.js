// Le passage d'une salle à sa jumelle. On n'anime que la toile affichée, pas le jeu : la
// moitié du geste avant l'échange, l'autre après.
const canvas = () => document.querySelector('canvas');
const MOVES = {
  // Le monde pivote autour de l'horizon ; à mi-course, il n'a plus d'épaisseur, et l'échange ne se voit pas.
  envers: { time: 130, away: [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.02)' }] },
  // Un éblouissement, comme quand on sort de la mine.
  temps: { time: 120, away: [{ filter: 'brightness(1) sepia(0)' }, { filter: 'brightness(2.6) sepia(0.7)' }] },
};
let running = null;

/** `out` : vrai pour partir, faux pour arriver. */
export function turn(kind, out) {
  const { time, away } = MOVES[kind], el = canvas();
  running?.cancel();
  running = el.animate(out ? away : [...away].reverse(), { duration: out ? time : time * 1.5, easing: out ? 'ease-in' : 'ease-out', fill: out ? 'forwards' : 'none' });
  // Un onglet caché n'anime rien : on n'attend jamais plus que prévu.
  return Promise.race([running.finished.catch(() => {}), new Promise((ok) => setTimeout(ok, time + 80))]);
}
