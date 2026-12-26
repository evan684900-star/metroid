"""Des images d'Effekseer au pixel art : quatre tons par effet, des bords nets, une bande par sort.

    python3 -I tools/magie/pixels.py <images de rendre.mjs> assets/art/magie

Chaque pixel ne garde qu'un numéro de ton (0 : rien, 1 à 4 : du bord au cœur). Le jeu choisit les
couleurs au démarrage (src/art/magie.js) : un même effet sert à plusieurs pouvoirs.
"""
import glob, sys
import numpy as np
from PIL import Image

SMALL = 'sceau colonne gerbe etoile anneau trait poussiere entaille oeil elan rosace brasier tresse vrille eau cercles plumes aurore souffle etincelles'.split()
# Ceux qu'on voit en très grand : agrandis, leurs points resteraient fins. Chaque gardien a le sien.
GRAND = 'sceau colonne etoile poussiere plumes lames tentacules sang tornade rosace flambeau rideau cercles nuee eau monnaies cri deflagration foudre eclipse'.split()
STANDING = {'colonne', 'gerbe', 'brasier', 'elan', 'tresse', 'tornade', 'flambeau', 'rideau'}      # posés au sol
FADING = {'eclipse', 'nuee', 'monnaies', 'vrille', 'elan', 'cri', 'lames'}                           # ceux que le film coupe net
OLD = {'sceau', 'colonne', 'gerbe', 'etoile', 'anneau'}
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


def strip(name, side, out):
    raw = [cells(f, side) for f in sorted(glob.glob(f'{src}/{name}-[0-9][0-9].png'))]
    if name not in OLD:
        y, x = np.mgrid[0:side, 0:side] / (side - 1) - 0.5
        far = np.abs(x) if name in STANDING else np.hypot(x, y)
        raw = [v * np.clip((0.5 - far) / 0.05, 0, 1) for v in raw]      # rien ne s'arrête au carré de l'image
        if name == 'cri': raw = [v * np.clip((far - i * 0.034) / 0.06, 0, 1) for i, v in enumerate(raw)]
        if name in FADING: raw[-3:] = [v * g for v, g in zip(raw[-3:], (0.62, 0.36, 0.17))]
    lit = np.concatenate([v[v > FLOOR] for v in raw])
    # Les tons se règlent sur l'effet entier : un bleu vif et un jaune pâle ont la même richesse.
    steps = [FLOOR, *np.quantile(lit, SHARE)]
    frames = [tones(v, steps) for v in raw]
    if name == 'colonne': frames = frames[14:] + frames[:12]        # l'effet boucle : on part du moment où il naît
    Image.fromarray((np.concatenate(frames, 1) * 60).astype(np.uint8)).quantize(5).save(out, optimize=True)
    return len(frames)


src, out = sys.argv[1:]
print('petits', ' '.join(f'{n}:{strip(n, 96, f"{out}/{n}.png")}' for n in SMALL))
print('grands', ' '.join(f'{n}:{strip(n, 192, f"{out}/{n}-grand.png")}' for n in GRAND))
