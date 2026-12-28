import './core/locked.js';                              // en premier : la serrure
import { pace } from './core/pace.js';                  // puis la finesse de l'image
import { firstView, keepViewportFitted, view } from './core/viewport.js';
import { input } from './core/input.js';
import { bus } from './core/bus.js';
import { audio } from './core/audio.js';
import { settings } from './core/settings.js';
import { save } from './core/save.js';
import { completion } from './data/completion.js';
import { stall, STALLS } from './ui/shop/goods.js';
import { UI } from './ui/UI.js';
import { Feats } from './systems/Feats.js';
import { Flow } from './app/Flow.js';
import { offline } from './pocket/offline.js';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { GameScene } from './scenes/GameScene.js';
import { CodaScene } from './scenes/CodaScene.js';

const ui = new UI(document.getElementById('ui'));
input.init();
Feats.start();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#04050f',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },          // le son passe par core/audio.js
  input: { keyboard: false, mouse: false, touch: false, gamepad: false }, // voir core/input.js
  scale: { mode: Phaser.Scale.NONE, ...firstView() },
  // `customUpdate` : c'est GameScene qui fait avancer la physique, juste après avoir lu les touches.
  physics: { default: 'arcade', arcade: { fps: 120, customUpdate: true, gravity: { x: 0, y: 0 } } },
  loader: { imageLoadType: 'HTMLImageElement' },
  scene: [BootScene, TitleScene, IntroScene, GameScene, CodaScene],
});

keepViewportFitted(game);
// Une erreur au milieu d'une image arrêterait Phaser pour de bon. On la signale, et l'image suivante vient quand même.
game.events.once('step', () => { const { loop } = game, { callback } = loop; loop.callback = (...now) => { try { callback(...now); } catch (error) { reportError(error); } }; });
const flow = new Flow(game, ui);
bus.on('ready', () => flow.showTitle());
offline.calm = () => flow.state !== 'playing';
bus.on('ready', () => offline.watch());               // après le premier chargement, pas pendant
ui.eon = () => { const { player, story, arena } = game.scene.getScene('Game'); return { x: player?.x ?? 0, y: player?.y ?? 0, harbor: story?.harbor ?? null, stranded: story ? story.stranded : 'reve', dueling: !!arena?.fighting }; };

setInterval(() => { if (settings.is('fps', 'on')) bus.emit('fps', Math.round(game.loop.actualFps)); }, 500);
ui.restarts = () => game.scene.getScene('Game').keeper?.here ?? false;

// La poignée de l'atelier, pour mettre au point et pour les robots. tools/site.mjs retire
// cette ligne de ce qui part chez les joueurs.
ATELIER: if (location.hash === '#debug') globalThis.netherion = { game, flow, ui, audio, view, pace, save, input, completion, offline, stall, STALLS };
