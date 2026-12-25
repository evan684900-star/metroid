// Prépare le jeu tel qu'il part chez les joueurs, sur le site comme dans la version PC :
//   npm run build                    → dist/
//   node tools/site.mjs dossier      ailleurs
//   … --atelier                      garde la poignée de mise au point, pour les robots
// Tout le code tient alors dans un seul fichier fermé, jeu.js : il se charge plus vite que
// deux cents petits, et la console du navigateur ne peut plus en importer un morceau.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ENTRY = '<script type="module" src="src/main.js"></script>';

export async function site(out, { atelier = false } = {}) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'css'), { recursive: true });
  for (const part of ['assets', 'vendor']) cpSync(join(ROOT, part), join(out, part), { recursive: true, filter: (from) => !from.endsWith(join('sprites', 'README.md')) });      // les licences et les crédits partent avec le jeu

  const page = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (!page.includes(ENTRY)) throw new Error('index.html ne charge plus src/main.js comme prévu.');
  writeFileSync(join(out, 'index.html'), page.replace(ENTRY, '<script type="module" src="jeu.js"></script>'));

  const { code } = await transform(readFileSync(join(ROOT, 'css', 'style.css'), 'utf8'), { loader: 'css', minify: true, charset: 'utf8' });
  writeFileSync(join(out, 'css', 'style.css'), code);

  await build({
    entryPoints: [join(ROOT, 'src', 'main.js')], outfile: join(out, 'jeu.js'),
    bundle: true, format: 'esm', target: 'es2022', minify: true, charset: 'utf8', legalComments: 'none', logLevel: 'warning',
    // Phaser arrive par sa propre balise : le jeu le prend, puis le retire de la vue de tous.
    banner: { js: 'const Phaser=globalThis.Phaser;delete globalThis.Phaser;' },
    dropLabels: atelier ? [] : ['ATELIER'],
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , ...args] = process.argv, out = resolve(args.find((a) => !a.startsWith('--')) ?? join(ROOT, 'dist'));
  await site(out, { atelier: args.includes('--atelier') });
  const files = readdirSync(out, { recursive: true }).map((f) => join(out, f)).filter((f) => statSync(f).isFile());
  console.log(`${relative(process.cwd(), out) || '.'} : ${files.length} fichiers, ${(files.reduce((n, f) => n + statSync(f).size, 0) / 1e6).toFixed(1)} Mo, dont jeu.js ${(statSync(join(out, 'jeu.js')).size / 1e3).toFixed(0)} ko`);
}
