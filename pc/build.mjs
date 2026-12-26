// Fabrique la version PC avec electron-builder.
//   npm run build           Windows 64 bits → dist/Netherion-Setup.exe (à lancer sous Windows)
//   npm run build:linux     Linux 64 bits, Steam Deck compris → dist/Netherion.AppImage
//   npm start               lance le jeu ici, sans rien emballer
//   … --version 9.9.9 --vers dossier    pour les essais de mise à jour
// C'est GitHub qui fabrique et range les vraies versions : voir .github/workflows/pc.yml.
import { existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO } from '../api/_depot.js';
import { RELEASES } from '../src/data/releases.js';
import { site } from '../tools/site.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const option = (name) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : null);
const target = args[0], need = createRequire(import.meta.url);
const pack = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));

if (target === '--essai') process.exit(spawnSync(need('electron'), [here], { stdio: 'inherit' }).status ?? 0);
if (!['win', 'linux'].includes(target)) { console.error('À préciser : win ou linux.'); process.exit(1); }
if (RELEASES[0].version !== pack.version) { console.error(`pc/package.json dit ${pack.version}, src/data/releases.js dit ${RELEASES[0].version}.`); process.exit(1); }

// 1. Le jeu, tel que le site le sert, à côté des fichiers qui l'ouvrent.
const stage = join(here, 'jeu'), out = option('vers') ?? 'dist', version = option('version') ?? pack.version;
await site(stage);

// 2. L'emballage. `publish` dit au jeu où chercher ses mises à jour ; rien n'est envoyé d'ici.
const [owner, repo] = REPO.split('/');
const { build, Platform } = need('electron-builder');
try {
  await build({
    projectDir: here, publish: 'never', targets: (target === 'win' ? Platform.WINDOWS : Platform.LINUX).createTarget(),
    config: {
      appId: 'netherion.jeu', productName: 'Netherion', directories: { output: out, buildResources: 'images' },
      extraMetadata: { version }, files: ['main.cjs', 'preload.cjs', 'lib', 'icon.png', 'jeu', '!**/*.map'],
      electronLanguages: ['fr', 'en-US'], compression: 'normal', npmRebuild: false,
      // L'application n'accepte que son propre jeu, tel qu'il a été emballé.
      electronFuses: { runAsNode: false, enableNodeOptionsEnvironmentVariable: false, onlyLoadAppFromAsar: true, enableEmbeddedAsarIntegrityValidation: true },
      publish: { provider: 'github', owner, repo },
      win: { target: [{ target: 'nsis', arch: ['x64'] }], icon: 'icon.ico', artifactName: 'Netherion-Setup.${ext}' },
      nsis: { include: 'installer.nsh', oneClick: true, perMachine: false, shortcutName: 'Nétherion', uninstallDisplayName: 'Nétherion', installerLanguages: ['fr_FR', 'en_US'], installerIcon: 'icon.ico', deleteAppDataOnUninstall: false },
      linux: { target: [{ target: 'AppImage', arch: ['x64'] }], icon: 'icon.png', category: 'Game', artifactName: 'Netherion.${ext}', executableName: 'netherion', desktop: { entry: { Name: 'Nétherion' } } },
    },
  });
} finally { rmSync(stage, { recursive: true, force: true }); }

// 3. Sans ces fichiers, plus aucune mise à jour n'arriverait chez les joueurs.
for (const name of target === 'win' ? ['Netherion-Setup.exe', 'Netherion-Setup.exe.blockmap', 'latest.yml'] : ['Netherion.AppImage', 'latest-linux.yml']) {
  const file = join(here, out, name);
  if (!existsSync(file)) { console.error(`Il manque ${name}.`); process.exit(1); }
  console.log(`${name} : ${(statSync(file).size / 1e6).toFixed(1)} Mo`);
}
