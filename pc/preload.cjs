// Le seul lien entre le jeu et l'ordinateur : ranger des parties, le plein écran,
// les mises à jour, les captures, quitter.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netherionPC', {
  read: (key) => ipcRenderer.sendSync('read', key),
  write: (key, text) => ipcRenderer.sendSync('write', key, text),
  remove: (key) => ipcRenderer.sendSync('remove', key),
  keep: () => ipcRenderer.sendSync('keep'),
  copies: (key) => ipcRenderer.sendSync('copies', key),
  isFull: () => ipcRenderer.sendSync('is-full'),
  full: (on) => ipcRenderer.send('full', on),
  onFull: (run) => ipcRenderer.on('fullscreen', (_, on) => run(on)),
  updates: {
    state: (auto) => ipcRenderer.sendSync('update-state', auto),
    check: () => ipcRenderer.send('update-check'),
    fetch: () => ipcRenderer.send('update-fetch'),
    install: () => ipcRenderer.send('update-install'),
    onChange: (run) => ipcRenderer.on('update', (_, state) => run(state)),
  },
  shoot: () => ipcRenderer.send('shoot'),
  photos: () => ipcRenderer.send('photos'),
  onPhoto: (run) => ipcRenderer.on('photo', (_, name) => run(name)),
  quit: () => ipcRenderer.send('quit'),
});
