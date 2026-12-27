// Test de bout en bout : un robot joue avec de vrais événements clavier et tactiles,
// se bat, meurt, voyage, parle, et vérifie sauvegarde et menus.
//   npm test                    tout
//   npm test -- debut combat    seulement ces scénarios
// Nécessite Playwright et Chromium. `SHOTS=dossier` garde des images, `PORT` change le port.
import { availableParallelism } from 'node:os';
import { check, errors, opened, score, server } from './robot.mjs';
import ruines from './scenarios/ruines.mjs';
import reliquaire from './scenarios/reliquaire.mjs';
import combat from './scenarios/combat.mjs';
import details from './scenarios/details.mjs';
import regions from './scenarios/regions.mjs';
import boss from './scenarios/boss.mjs';
import menus from './scenarios/menus.mjs';
import marchand from './scenarios/marchand.mjs';
import telephone from './scenarios/telephone.mjs';
import ordinateur from './scenarios/ordinateur.mjs';
import heures from './scenarios/heures.mjs';
import saga from './scenarios/saga.mjs';
import paroles from './scenarios/paroles.mjs';
import grandeur from './scenarios/grandeur.mjs';
import redite from './scenarios/redite.mjs';
import guet from './scenarios/guet.mjs';
import parade from './scenarios/parade.mjs';
import sensations from './scenarios/sensations.mjs';
import metiers from './scenarios/metiers.mjs';
import melange from './scenarios/melange.mjs';
import regles from './scenarios/regles.mjs';
import histoire from './scenarios/histoire.mjs';

const scenarios = { ...histoire, ...metiers, ...melange, ...regles, ...ruines, ...parade, ...reliquaire, ...combat, ...regions, ...boss, ...menus, ...marchand, ...telephone, ...ordinateur, ...heures, ...saga, ...paroles, ...grandeur, ...redite, ...guet, ...sensations, ...details };
const wanted = process.argv.slice(2), unknown = wanted.filter((n) => !scenarios[n]);
if (unknown.length) { console.log(`Scénarios inconnus : ${unknown.join(', ')}. Il y a : ${Object.keys(scenarios).join(', ')}.`); process.exit(1); }

// Assez de scénarios à la fois pour occuper la machine, pas assez pour ralentir le jeu.
const queue = Object.entries(scenarios).filter(([n]) => !wanted.length || wanted.includes(n));
await Promise.all(Array.from({ length: Math.max(1, Math.floor(availableParallelism() / 2)) }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, play] = next, browsers = [], start = Date.now();
    try { await opened.run(browsers, play); } catch (error) { score.failures++; console.log(`ÉCHEC  scénario « ${name} »`, error.stack); }
    await Promise.all(browsers.map((b) => b.close()));   // sinon les parties finies ralentissent les suivantes
    if (process.env.TIMES) console.log(`       ${name} : ${((Date.now() - start) / 1000).toFixed(0)} s`);
  }
}));
check('aucune erreur JavaScript', errors.length === 0, errors.join('\n'));
server.close();
console.log(score.failures ? `\n${score.failures} problème(s).` : '\nTout fonctionne.');
process.exit(score.failures ? 1 : 0);
