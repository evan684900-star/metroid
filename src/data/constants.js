// Constantes partagées par tout le jeu.
export const TILE = 16;

// Résolution de référence : la taille réelle s'adapte à l'écran (voir core/viewport.js).
export const BASE_WIDTH = 480;
export const BASE_HEIGHT = 270;

// Ordre d'affichage, de l'arrière vers l'avant.
export const DEPTH = {
  sky: 0, far: 1, mid: 2, near: 3, fogBack: 4,
  wall: 6, beams: 8,
  propsBack: 10, props: 12, door: 13,
  player: 20, fx: 22, water: 24,
  terrain: 30, propsFront: 32, fogFront: 40,
  darkness: 50, glow: 55, foreground: 60,
};

/** Élan donné par un champignon-tremplin : environ neuf tuiles de haut. */
export const BOUNCE = 545;
