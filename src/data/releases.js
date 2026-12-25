// Les versions de Nétherion, la plus récente d'abord. Le jeu en tire la page
// « Nouveautés », et GitHub le texte de chaque version (voir .github/workflows/pc.yml).
// Sortir une version PC : ajouter une entrée ici, puis mettre le même numéro dans pc/package.json.
export const REPO = 'evan684900-star/metroid';

const latest = (file) => `https://github.com/${REPO}/releases/latest/download/${file}`;
export const DOWNLOADS = { windows: latest('Netherion-Setup.exe'), linux: latest('Netherion.AppImage'), all: `https://github.com/${REPO}/releases` };

export const RELEASES = [
  {
    version: '3.0.0', title: 'La Treizième Heure',
    news: [
      'L’acte II : l’histoire continue après la fin. Le cadran a sonné un coup de trop.',
      'Cinq régions neuves : les Hauts Vents, le Grand Rouage, la Ville sans Fenêtres, le Théâtre des Ombres, et une porte devant laquelle tu es déjà passé.',
      'Quatre pouvoirs : planer, arrêter le temps, porter une flamme, jouer à deux tout seul. Ils rouvrent aussi les anciennes régions.',
      'Cinq gardiens, huit ennemis, quatre rencontres, et des lettres en retard de cent ans.',
      'Des petites voix enfermées dans des bocaux, un peu partout. Le chœur les attend.',
      'Dix musiques, vingt et un cosmétiques, de nouveaux talismans.',
      'Tes parties sont maintenant sous scellés : ce qui a été modifié hors du jeu ne compte plus. Tes anciennes parties continuent.',
    ],
  },
  {
    version: '2.1.0', title: 'Nétherion s’installe',
    news: [
      'Un installateur : un double-clic, et le jeu est sur le bureau.',
      'Les mises à jour arrivent toutes seules pendant que tu joues.',
      'Un nouvel éclairage : chaque flamme a sa couleur, les pierres du relief, et tout ce qui bouge fait de l’ombre.',
      'Des halos autour de ce qui brille, et une image nette jusqu’en 4K.',
      'Si ton PC peine, le jeu s’allège tout seul et s’en souvient.',
      'F12 prend une photo du jeu et la range dans tes images.',
      'Tes parties sont copiées chaque jour : on peut revenir en arrière.',
      'La manette fait tout, des menus jusqu’à la boutique.',
    ],
  },
];
