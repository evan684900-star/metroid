"""Ce qui se casse dans le décor : de vraies poteries et de vraies caisses, brisées pour de bon.

    python3 tools/audio/casse.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES DOSSIER_DES_NOUVELLES_PRISES

Écrit casse.mp3 et src/core/sounds-casse.js. Les nouvelles prises (vases, caisses) sont à part :
la liste est dans assets/audio/CREDITS.md.
"""
import os
import sys

import atelier
from compose import OUT
from atelier import SOUNDS, cut, index_file, mixed, sound, tape

OLD, NEW = sys.argv[2], sys.argv[3]
POT, VASES = 810043, ((194685, 0.44), (194684, 0.34), (194682, 0.44))
CRATE, PLANKS, SPLIT = 500902, 667652, 66780
THUD = 646664


def new(*a, **k):
    atelier.TAKES = NEW
    try:
        return cut(*a, **k)
    finally:
        atelier.TAKES = OLD


# --- La jarre : le choc sourd de la panse, puis les tessons ---------------------------------
for (vase, at), semi in zip(VASES, (-4, -5, -3)):
    sound('jarre', mixed(1.4, [(new(vase, at, at + 1.0, 140, 6500, semi, 0.001, 0.4), 0, 0.9), (new(POT, 0.42, 1.3, 120, 7000, semi + 2, 0.002, 0.4), 0.01, 0.8),
                               (cut(THUD, 0.0, 0.3, 50, 1600, 0, 0.002, 0.15), 0, 0.5)], 0.22), 0.4)

# --- Le tonneau, la caisse : du bois qui cède, et les planches qui retombent -------------------
for (take, a, b, semi) in ((CRATE, 0.0, 0.8, -2), (SPLIT, 0.0, 0.7, -5), (CRATE, 0.0, 0.8, -5)):
    sound('tonneau', mixed(1.3, [(new(take, a, b, 90, 6500, semi, 0.001, 0.3), 0, 1), (new(PLANKS, 0.1, 1.2, 100, 5000, semi, 0.02, 0.4), 0.06, 0.6),
                                 (cut(THUD, 0.0, 0.3, 50, 1500, -2, 0.002, 0.15), 0, 0.5)], 0.22), 0.4)

index = tape('casse', '80k', 6, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-casse.js'), index, 'casse.py', 'WRECK_SOUNDS')
print(len(index), 'bruitages')
