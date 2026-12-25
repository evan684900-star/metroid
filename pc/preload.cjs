// Le seul lien entre le jeu et l'ordinateur : ranger des parties, le plein écran, quitter.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('netherionPC', {
  read: (key) => ipcRenderer.sendSync('read', key),
  write: (key, text) => ipcRenderer.sendSync('write', key, text),
  remove: (key) => ipcRenderer.sendSync('remove', key),
  isFull: () => ipcRenderer.sendSync('is-full'),
  full: (on) => ipcRenderer.send('full', on),
  onFull: (run) => ipcRenderer.on('fullscreen', (_, on) => run(on)),
  quit: () => ipcRenderer.send('quit'),
});
