"""Les bruitages des guetteurs : une urne, un lustre, un vrai chat, une vraie chouette, un étai, un sablier.

    python3 tools/audio/guet.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES DOSSIER_DES_NOUVELLES_PRISES

Écrit guet.mp3 et src/core/sounds-guet.js. Les nouvelles prises (chat, chouette, poterie, cristal)
sont à part : la liste est dans assets/audio/CREDITS.md.
"""
import os
import sys

import atelier
from compose import OUT, glock, harp, n
from atelier import SOUNDS, cut, index_file, level, mixed, sound, tape

OLD, NEW = sys.argv[2], sys.argv[3]
POT, CRYSTAL, CHANDELIER = 810043, 84526, 541601
PURR, GROWL, HISS, ANGRY, MEOW = 509524, 679954, 146963, 500349, 362953
OWL, TAWNY = 583544, 735744
ROCKING = 547466
CREAK, THUD, RUBBLE, SNOW, DIRT = 377552, 646664, 884958, 255149, 467122


def new(*a, **k):
    atelier.TAKES = NEW
    try:
        return cut(*a, **k)
    finally:
        atelier.TAKES = OLD


def ring(inst, k, dur=0.8, gain=0.3, semi=0):
    return level(inst.note(n(k) + semi, dur, attack=0.001, release=0.5), gain)


# --- L'urne : de la terre cuite qui trotte ------------------------------------------------
sound('urne-eveil', mixed(0.9, [(new(POT, 0.42, 0.72, 300, 7000, 5, 0.002, 0.16), 0, 0.5), (new(POT, 0.42, 0.62, 300, 7000, 9, 0.002, 0.12), 0.12, 0.6), (new(POT, 0.42, 0.62, 300, 7000, 7, 0.002, 0.12), 0.2, 0.5)], 0.2), 0.24)
for semi in (8, 11):
    sound('urne', mixed(0.5, [(new(POT, 0.42, 0.56, 400, 8000, semi, 0.002, 0.09), 0, 0.8), (new(POT, 0.42, 0.52, 400, 8000, semi + 3, 0.002, 0.07), 0.09, 0.6)], 0.15), 0.2)
sound('urne-mort', mixed(1.6, [(new(POT, 0.4, 1.5, 120, 9000, 0, 0.002, 0.5), 0, 1), (new(POT, 0.42, 1.1, 200, 9000, 5, 0.002, 0.3), 0.07, 0.5)], 0.25), 0.36)

# --- Le lustre : du cristal, puis plus de cristal --------------------------------------------
for a in (0.0, 0.75):
    sound('lustre', mixed(1.3, [(new(CRYSTAL, a, a + 0.9, 600, 11000, 0, 0.01, 0.4), 0, 0.9), (ring(glock, 'E6', 0.6, 0.2), 0.04, 0.3)], 0.35), 0.24)
sound('lustre-casse', mixed(1.9, [(new(CHANDELIER, 0.0, 1.5, 200, 11000, -1, 0.002, 0.5), 0, 0.9), (cut(THUD, 0.0, 0.4, 40, 2500, -3, 0.002, 0.2), 0, 0.6), (new(CRYSTAL, 0.2, 1.4, 900, 11000, 4, 0.05, 0.6), 0.2, 0.4)], 0.35), 0.38)

# --- Le matou : un chat d'imprimeur, en colère, et qui avait raison -------------------------------
for a, b, semi in ((0.3, 1.3, -2), (2.2, 3.2, -2)):
    sound('matou', mixed(1.2, [(new(GROWL, a, b, 90, 6500, semi, 0.06, 0.4), 0, 1)], 0.25), 0.22)
sound('matou-feule', mixed(1.0, [(new(HISS, 0.15, 1.05, 300, 10000, -1, 0.02, 0.3), 0, 1)], 0.2), 0.26)
sound('matou-feule', mixed(1.0, [(new(ANGRY, 2.1, 2.95, 200, 9000, -1, 0.02, 0.3), 0, 1)], 0.2), 0.26)
sound('matou-cri', mixed(0.7, [(new(MEOW, 0.0, 0.5, 200, 8000, 2, 0.01, 0.15), 0, 1)], 0.2), 0.2)
sound('matou-cri', mixed(0.7, [(new(ANGRY, 4.45, 4.95, 200, 8000, 0, 0.01, 0.15), 0, 1)], 0.2), 0.2)
sound('matou-mort', mixed(1.7, [(new(ANGRY, 4.4, 5.3, 150, 7000, -3, 0.02, 0.4), 0, 0.8), (new(PURR, 4.0, 5.2, 60, 3000, -3, 0.2, 0.7), 0.4, 0.8)], 0.35), 0.27)

# --- L'effraie : elle ne hulule pas. Elle crie ---------------------------------------------------
for semi in (0, -2):
    sound('effraie', mixed(1.6, [(new(OWL, 0.2, 1.45, 500, 10000, semi, 0.03, 0.35), 0, 1)], 0.45), 0.24)
sound('effraie-mort', mixed(2.2, [(new(OWL, 0.3, 1.2, 400, 8000, -5, 0.02, 0.4), 0, 0.6), (new(TAWNY, 0.25, 1.1, 200, 4000, -2, 0.03, 0.4), 0.5, 0.9)], 0.5), 0.27)

# --- L'étançon : du chêne qui en a porté d'autres ---------------------------------------------------
for a, semi in ((0.02, -7), (0.55, -9)):
    sound('etancon', mixed(1.4, [(new(ROCKING, a, a + 0.6, 90, 5000, semi, 0.01, 0.25), 0, 1), (cut(CREAK, 0.1, 0.8, 90, 3500, -6, 0.02, 0.3), 0.1, 0.6)], 0.25), 0.3)
sound('etancon-mort', mixed(2.4, [(new(ROCKING, 0.02, 0.62, 80, 5000, -10, 0.01, 0.3), 0, 0.8), (cut(RUBBLE, 0.3, 2.0, 60, 5000, -3, 0.05, 0.8), 0.35, 0.9), (cut(THUD, 0.0, 0.5, 40, 2500, -4, 0.002, 0.2), 0.4, 0.9)], 0.35), 0.42)

# --- Le renversé : du sable, et du verre -----------------------------------------------------------------
for semi in (6, 9):
    sound('renverse', mixed(0.9, [(cut(SNOW, 0.2, 0.9, 1500, 11000, semi, 0.05, 0.3), 0, 0.8), (ring(glock, 'B5', 0.5, 0.2, semi - 6), 0.02, 0.4)], 0.3), 0.2)
sound('renverse-mort', mixed(2.0, [(new(CHANDELIER, 0.0, 0.9, 500, 11000, 4, 0.002, 0.4), 0, 0.8), (cut(DIRT, 0.4, 1.6, 900, 9000, 5, 0.05, 0.8), 0.15, 0.7), *[(ring(harp, k, 0.9, 0.25), 0.1 + i * 0.09, 0.4) for i, k in enumerate(('B5', 'G5', 'D5', 'B4'))]], 0.4), 0.32)

index = tape('guet', '80k', 4, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-guet.js'), index, 'guet.py', 'WATCH_SOUNDS')
print(len(index), 'bruitages')
