// Nétherion sur PC : une fenêtre, et le jeu dedans. Les parties (lib/shelf.cjs), les mises
// à jour (lib/updates.cjs) et les captures (lib/photos.cjs) passent par preload.cjs.
const { app, BrowserWindow, Menu, ipcMain, net, powerSaveBlocker, protocol, screen, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const GAME = fs.existsSync(path.join(__dirname, 'jeu')) ? path.join(__dirname, 'jeu') : path.join(__dirname, '..');
const HOME = 'jeu://netherion/index.html';

app.setName('Netherion');
if (process.env.NETHERION_HOME) app.setPath('userData', process.env.NETHERION_HOME);     // essais
if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');                             // portables à deux cartes graphiques

protocol.registerSchemesAsPrivileged([{ scheme: 'jeu', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const { read, write, keep } = require('./lib/shelf.cjs');
const updates = require('./lib/updates.cjs');
const { shoot } = require('./lib/photos.cjs');
const { log } = require('./lib/journal.cjs');

// --- La fenêtre ----------------------------------------------------------------------------

let win = null;
const memo = () => { try { return JSON.parse(read('fenetre')) ?? {}; } catch { return {}; } };
function remember() {
  if (!win || win.isDestroyed()) return;
  write('fenetre', JSON.stringify({ full: win.isFullScreen(), wide: win.isMaximized(), ...(win.isFullScreen() || win.isMaximized() ? { bounds: memo().bounds } : { bounds: win.getBounds() }) }));
}
/** La dernière place de la fenêtre, si l'écran d'alors est toujours branché. */
function place({ bounds: b }) {
  const seen = b && screen.getAllDisplays().some(({ workArea: a }) => b.x < a.x + a.width - 80 && b.x + b.width > a.x + 80 && b.y >= a.y - 10 && b.y < a.y + a.height - 80);
  return seen ? b : { width: 1280, height: 720 };
}

function open() {
  const last = memo();
  win = new BrowserWindow({
    ...place(last), minWidth: 640, minHeight: 360, show: false, backgroundColor: '#04050f', title: 'Nétherion',
    icon: path.join(__dirname, 'icon.png'), fullscreen: process.env.NETHERION_WINDOW ? false : last.full ?? true, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged },
  });
  if (last.wide) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.on('close', remember);
  for (const change of ['enter-full-screen', 'leave-full-screen']) win.on(change, () => win.webContents.send('fullscreen', win.isFullScreen()));
  win.webContents.on('before-input-event', (e, key) => {
    if (key.type !== 'keyDown' || key.isAutoRepeat) return;
    if (key.key === 'F12') { e.preventDefault(); shoot(win); }
    if (key.key === 'F11' || (key.key === 'Enter' && key.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  // Rien d'autre que le jeu ne s'ouvre dans sa fenêtre.
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('jeu://')) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('render-process-gone', (_, { reason }) => { if (reason === 'clean-exit') return; log('Le jeu est tombé :', reason); win.reload(); });
  updates.watch(win);
  win.loadURL(HOME + (process.env.NETHERION_ADRESSE ?? ''));
}

ipcMain.on('is-full', (e) => { e.returnValue = !!win?.isFullScreen(); });
ipcMain.on('full', (_, on) => win?.setFullScreen(!!on));
ipcMain.on('quit', () => win?.close());
ipcMain.on('shoot', () => win && shoot(win));

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('jeu', (request) => {
    const wanted = path.normalize(path.join(GAME, decodeURIComponent(new URL(request.url).pathname)));
    if (wanted !== GAME && !wanted.startsWith(GAME + path.sep)) return new Response('Interdit', { status: 403 });
    return net.fetch(pathToFileURL(wanted).toString());
  });
  powerSaveBlocker.start('prevent-display-sleep');       // jouer à la manette ne compte pas comme une activité
  log('Version', app.getVersion(), 'lancée, processus', process.pid);
  keep();
  open();
});
