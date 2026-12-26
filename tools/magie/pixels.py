"""Des images d'Effekseer au pixel art : quatre tons par effet, des bords nets, une bande par sort.

    python3 -I tools/magie/pixels.py <images de rendre.mjs> assets/art

Chaque pixel ne garde qu'un numéro de ton (0 : rien, 1 à 4 : du bord au cœur). Le jeu choisit les
couleurs au démarrage (src/art/magie.js) : un même effet sert à plusieurs pouvoirs.
"""
import glob, sys
import numpy as np
from PIL import Image

NAMES = ['sceau', 'colonne', 'gerbe', 'etoile', 'anneau']
GRAND = ['sceau', 'colonne', 'etoile']                 # ceux qu'on voit aussi en très grand
BAYER = np.array([[0, 2], [3, 1]]) / 4 - 0.375
FLOOR = 0.07                     # en dessous : du noir
SHARE = [0.24, 0.62, 0.87]       # part des pixels allumés sous chaque ton


def cells(path, SIDE):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float) / 255
    light = a @ [0.36, 0.42, 0.22]
    k = light.shape[0] // SIDE
    c = light.reshape(SIDE, k, SIDE, k)
    # Les traits fins survivent : un mélange de la moyenne et du plus clair de chaque case.
    return c.mean((1, 3)) * 0.6 + c.max((1, 3)) * 0.4


def tones(v, steps):
    SIDE = len(v)
    v = v + np.tile(BAYER, (SIDE // 2, SIDE // 2)) * 0.05
    t = sum((v > s).astype(int) for s in steps)
    # Un pixel de bord tout seul n'est que du bruit.
    p = np.pad(t > 0, 1)
    around = sum(np.roll(np.roll(p, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j)[1:-1, 1:-1]
    t[(around == 0) & (t < 3)] = 0
    return t


def sheet(names, side, out):
    rows = []
    for name in names:
        raw = [cells(f, side) for f in sorted(glob.glob(f'{src}/{name}-*.png'))]
        lit = np.concatenate([v[v > FLOOR] for v in raw])
        # Les tons se règlent sur l'effet entier : un bleu vif et un jaune pâle ont la même richesse.
        steps = [FLOOR, *np.quantile(lit, SHARE)]
        frames = [tones(v, steps) for v in raw]
        if name == 'colonne': frames = frames[14:] + frames[:12]        # l'effet boucle : on part du moment où il naît
        rows.append(frames)
    wide = max(map(len, rows))
    image = np.zeros((side * len(rows), side * wide), np.uint8)
    for y, frames in enumerate(rows):
        for x, f in enumerate(frames): image[y * side:(y + 1) * side, x * side:(x + 1) * side] = f * 60
    Image.fromarray(image).quantize(5).save(out, optimize=True)
    print(out, ' · '.join(f'{n} {len(f)}' for n, f in zip(names, rows)))


src, out = sys.argv[1:]
sheet(NAMES, 96, f'{out}/magie.png')
sheet(GRAND, 192, f'{out}/magie-grand.png')
