// Le journal : quelques lignes par lancement, pour comprendre ce qui s'est passé chez un joueur.
const { app } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const LIMIT = 200e3;
const file = () => path.join(app.getPath('userData'), 'journal.txt');

function log(...words) {
  try {
    const name = file();
    fs.mkdirSync(path.dirname(name), { recursive: true });
    if (fs.existsSync(name) && fs.statSync(name).size > LIMIT) fs.renameSync(name, `${name}.ancien`);
    fs.appendFileSync(name, `${new Date().toISOString()} ${words.join(' ')}\n`);
  } catch { /* le journal ne doit jamais gêner le jeu */ }
}
module.exports = { log };
