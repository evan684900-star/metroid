// Fabrique la version PC. Tout se fait depuis n'importe quel système, sans Wine.
//   npm run build           Windows 64 bits → dist/Netherion-win32-x64.zip
//   npm run build:linux     Linux 64 bits (et Steam Deck)
//   npm start               lance le jeu ici, sans rien emballer
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), target = process.argv[2] ?? 'win32-x64';
const pack = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));

if (target === '--try') {
  const electron = createRequire(import.meta.url)('electron');
  process.exit(spawnSync(electron, [here], { stdio: 'inherit' }).status ?? 0);
}

// 1. Ce qui part dans l'application : le jeu, et les trois fichiers qui l'ouvrent.
const stage = join(here, 'dist', 'app');
rmSync(stage, { recursive: true, force: true });
mkdirSync(join(stage, 'jeu'), { recursive: true });
for (const part of ['index.html', 'css', 'src', 'assets', 'vendor']) cpSync(join(root, part), join(stage, 'jeu', part), { recursive: true });
rmSync(join(stage, 'jeu', 'assets', 'sprites', 'README.md'), { force: true });
for (const part of ['main.cjs', 'preload.cjs', 'icon.png']) cpSync(join(here, part), join(stage, part));
const { name, productName, version, description, author, main } = pack;
writeFileSync(join(stage, 'package.json'), JSON.stringify({ name, productName, version, description, author, main }, null, 2));

// 2. L'emballage.
const { packager } = await import('@electron/packager');
const [platform, arch] = [target.slice(0, target.lastIndexOf('-')), target.slice(target.lastIndexOf('-') + 1)];
const [out] = await packager({
  dir: stage, out: join(here, 'dist'), overwrite: true, asar: true, prune: false, quiet: true, name: 'Netherion', executableName: platform === 'win32' ? 'Netherion' : 'netherion',
  platform, arch, electronVersion: pack.devDependencies.electron, appVersion: version, icon: join(here, 'icon'),
  electronLanguages: ['fr', 'en-US'], win32metadata: { FileDescription: 'Nétherion', ProductName: 'Nétherion', CompanyName: 'Nétherion' },
});
cpSync(join(here, 'LISEZMOI.txt'), join(out, 'LISEZMOI.txt'));

// 3. Un seul fichier à donner.
const zip = `${out}.zip`;
rmSync(zip, { force: true });
if (process.platform === 'win32') execFileSync('tar', ['-a', '-cf', zip, '-C', dirname(out), out.split(/[\\/]/).pop()]);
else execFileSync('zip', ['-qry', zip, out.split('/').pop()], { cwd: dirname(out) });
rmSync(stage, { recursive: true, force: true });
console.log(`${zip} : ${(statSync(zip).size / 1e6).toFixed(0)} Mo${existsSync(zip) ? '' : ' (absent !)'}`);
