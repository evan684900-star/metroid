// Les captures : F12 range une image du jeu dans Images/Netherion.
const { app, ipcMain, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { log } = require('./journal.cjs');

const folder = () => path.join(process.env.NETHERION_HOME ?? app.getPath('pictures'), 'Netherion');

async function shoot(win) {
  try {
    const image = await win.webContents.capturePage(), now = new Date(), two = (n) => String(n).padStart(2, '0');
    const name = `Netherion ${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())} ${two(now.getHours())}h${two(now.getMinutes())}m${two(now.getSeconds())}.png`;
    await fs.promises.mkdir(folder(), { recursive: true });
    await fs.promises.writeFile(path.join(folder(), name), image.toPNG());
    win.webContents.send('photo', name);
  } catch (error) { log('Capture impossible :', error.message); win.webContents.send('photo', null); }
}

ipcMain.on('photos', () => { fs.mkdirSync(folder(), { recursive: true }); shell.openPath(folder()); });
module.exports = { shoot };
