// Les mises à jour : le jeu demande à GitHub s'il existe une version plus récente, la
// télécharge pendant qu'on joue, et l'installe quand on quitte, ou tout de suite si on le demande.
// Seuls les morceaux qui ont changé sont téléchargés.
const { app, ipcMain } = require('electron');
const { keep } = require('./shelf.cjs');
const { log } = require('./journal.cjs');

const FIRST = 4000, EVERY = 4 * 3600e3;
// Pour les essais seulement : un serveur sur cette machine, à la place de GitHub.
const trial = /^http:\/\/127\.0\.0\.1:\d+\/?$/.test(process.env.NETHERION_MAJ ?? '') ? process.env.NETHERION_MAJ : null;
// Ce qui sait se remplacer : l'installateur Windows et l'AppImage de Linux.
const able = app.isPackaged && (process.platform === 'win32' || !!process.env.APPIMAGE);

let updater = null, win = null, auto = true;
/** `step` : absente, repos, cherche, trouvee, arrive, prete, ajour ou echec. */
const state = { step: able ? 'repos' : 'absente', current: app.getVersion(), next: null, done: 0 };

function tell(change) {
  Object.assign(state, change);
  if (win && !win.isDestroyed()) win.webContents.send('update', state);
}

function check() {
  if (!updater || ['cherche', 'arrive', 'prete'].includes(state.step)) return;
  updater.checkForUpdates().catch(() => {});             // l'échec passe par « error »
}
function fetch() { if (updater && state.step === 'trouvee') { tell({ step: 'arrive', done: 0 }); updater.downloadUpdate().catch(() => {}); } }
function install() {
  if (state.step !== 'prete') return;
  keep();                                                // une copie des parties avant tout changement
  log('Installation de la version', state.next);
  updater.quitAndInstall(true, true);
}

ipcMain.on('update-state', (e, chosen) => { if (typeof chosen === 'boolean') auto = chosen; e.returnValue = { ...state }; });
ipcMain.on('update-check', () => check());
ipcMain.on('update-fetch', () => fetch());
ipcMain.on('update-install', () => install());

function watch(window) {
  win = window;
  if (!able || updater) return;
  updater = require('electron-updater').autoUpdater;
  Object.assign(updater, { autoDownload: false, autoInstallOnAppQuit: true, disableWebInstaller: true, logger: { info: (m) => log('Mise à jour :', m), warn: (m) => log('Mise à jour :', m), error() {}, debug() {} } });
  if (trial) updater.setFeedURL({ provider: 'generic', url: trial, useMultipleRangeRequest: false });
  updater.on('checking-for-update', () => tell({ step: 'cherche' }));
  updater.on('update-not-available', () => tell({ step: 'ajour', next: null }));
  updater.on('update-available', ({ version }) => { tell({ step: 'trouvee', next: version }); if (auto) fetch(); });
  updater.on('download-progress', ({ percent }) => { const done = Math.floor(percent); if (done !== state.done) tell({ step: 'arrive', done }); });
  updater.on('update-downloaded', ({ version }) => tell({ step: 'prete', next: version, done: 100 }));
  // Pas de réseau, GitHub en panne : on n'en fait pas une histoire, on réessaiera.
  updater.on('error', (error) => { log('Mise à jour :', error?.message); tell({ step: 'echec' }); });
  setTimeout(check, trial ? 500 : FIRST);
  setInterval(check, EVERY);
}

module.exports = { watch };
