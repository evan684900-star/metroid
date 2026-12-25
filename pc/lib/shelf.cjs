// Les parties, rangées en fichiers : un par emplacement, écrits d'un bloc, avec la
// version d'avant en secours, et des copies datées pour revenir plusieurs jours en arrière.
const { app, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { log } = require('./journal.cjs');

const KEEP = 24;                      // copies datées gardées
const EVERY = 20 * 60e3;              // en jouant, une copie toutes les vingt minutes au plus

const folder = () => path.join(app.getPath('userData'), 'parties');
const attic = () => path.join(app.getPath('userData'), 'copies');
const file = (key) => path.join(folder(), `${String(key).replace(/[^a-z0-9-]/gi, '-').slice(0, 40)}.json`);
const sound = (text) => { try { JSON.parse(text); return true; } catch { return false; } };
const text = (name) => { try { return fs.readFileSync(name, 'utf8'); } catch { return null; } };
const isGame = (name) => /^save(-\d)?\.json$/.test(name);

function read(key) {
  for (const name of [file(key), `${file(key)}.bak`]) {
    const found = text(name);         // absente ou abîmée : on essaie la copie
    if (found !== null && sound(found)) return found;
  }
  return null;
}

function write(key, value) {
  if (typeof value !== 'string' || value.length > 4e6 || !sound(value)) return false;
  try {
    const name = file(key), fresh = `${name}.new`;
    fs.mkdirSync(folder(), { recursive: true });
    const handle = fs.openSync(fresh, 'w');
    try { fs.writeSync(handle, value); fs.fsyncSync(handle); } finally { fs.closeSync(handle); }
    const before = text(name);
    if (before !== null && sound(before)) fs.copyFileSync(name, `${name}.bak`);
    fs.renameSync(fresh, name);
    if (isGame(path.basename(name)) && Date.now() - last > EVERY) keep();
    return true;
  } catch (error) { log('Sauvegarde impossible :', error.message); return false; }
}

function remove(key) { for (const name of [file(key), `${file(key)}.bak`]) fs.rmSync(name, { force: true }); }

// --- Copies datées ---------------------------------------------------------------------

let last = 0;
const dates = () => { try { return fs.readdirSync(attic()).filter((d) => /^\d{13}$/.test(d)).sort(); } catch { return []; } };
const games = (dir, open) => { try { return Object.fromEntries(fs.readdirSync(dir).filter(isGame).map((n) => [n, open(n)]).filter(([, t]) => t && sound(t))); } catch { return {}; } };

/** Range une copie de toutes les parties, si quelque chose a changé depuis la précédente. */
function keep() {
  try {
    const now = games(folder(), (n) => read(n.slice(0, -5))), all = dates();
    if (!Object.keys(now).length) return false;                 // rien à garder : la première partie sera copiée dès son premier pas
    last = Date.now();
    const newest = all.length ? path.join(attic(), all.at(-1)) : null;
    if (newest && JSON.stringify(now) === JSON.stringify(games(newest, (n) => text(path.join(newest, n))))) return false;
    const dir = path.join(attic(), String(last));
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, value] of Object.entries(now)) fs.writeFileSync(path.join(dir, name), value);
    for (const old of dates().slice(0, -KEEP)) fs.rmSync(path.join(attic(), old), { recursive: true, force: true });
    return true;
  } catch (error) { log('Copie impossible :', error.message); return false; }
}

/** Ce qu'on a gardé d'une partie, la plus récente d'abord : [{ at, text }], sans doublons. */
function copies(key) {
  const name = path.basename(file(key)), found = [];
  for (const at of dates().reverse()) {
    const value = text(path.join(attic(), at, name));
    if (value && sound(value) && value !== found.at(-1)?.text) found.push({ at: Number(at), text: value });
  }
  return found;
}

const answer = (channel, run) => ipcMain.on(channel, (e, ...args) => { e.returnValue = run(...args); });
answer('read', read);
answer('write', write);
answer('remove', (key) => { remove(key); return true; });
answer('keep', keep);
answer('copies', copies);

module.exports = { read, write, keep };
