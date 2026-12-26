"""Les bruits de la parade : le bras, l'étoile d'or, le choc, l'explosion.

    python3 tools/audio/parade.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES CHEMIN/big-rusty-drums CHEMIN/VCSL

Une vraie grosse caisse, une vraie enclume, une vraie cymbale qu'on étouffe de la main (voir assets/audio/CREDITS.md).
Écrit parade.mp3 et src/core/sounds-parade.js.
"""
import os
import sys

import numpy as np

from atelier import SOUNDS, SR, band, cut, fades, index_file, level, mixed, pitch, sound, strike, take, tape
from compose import OUT, glock, n

DRUMS, VCSL = sys.argv[3], sys.argv[4]
WHOOSH, THUD, RUBBLE, SNAP = 443466, 646664, 884958, 395370


def hit(path, a=0.0, b=None, semi=0.0, low=30, high=16000, end=0.2):
    root, kind = os.path.splitext(path)
    x = take(root, a, b, kind)
    x = x[max(0, int(np.argmax(np.abs(x).max(axis=1) > np.abs(x).max() * 0.05)) - 40):]
    return fades(level(pitch(band(x, low=low, high=high), semi), 0.8), 0.0008, end)


def kick(rr, semi=0):
    return hit(f'{DRUMS}/Samples/kick_24/kick/kick/k_vl9_rr{rr}.flac', 0, 0.9, semi, 30, 9000, 0.3)


def choke(which, rr, semi=0):
    folder, short = {'crash': ('crash_17', 'cr'), 'china': ('china_18', 'cn')}[which]
    return hit(f'{DRUMS}/Samples/{folder}/choke/oh/{short}_choke_rr{rr}.flac', 0, 0.8, semi, 200, 15000, 0.25)


def anvil(k, semi=0, b=1.6, end=0.9):
    return hit(f'{VCSL}/Idiophones/Struck Idiophones/Anvil/Anvil_Hit{k}_v3_rr1_Mid.wav', 0, b, semi, 180, 14000, end)


# --- Le bras part ------------------------------------------------------------------------
for semi in (-5, -3, -6):
    sound('poing', mixed(0.4, [(cut(WHOOSH, 0.70, 0.98, 200, 6000, semi, 0.01, 0.1), 0, 1), (cut(THUD, 0.5, 0.7, 60, 1800, -2, 0.004, 0.1), 0.05, 0.35)], 0.1), 0.24)

# --- L'étoile d'or : un tintement qu'on doit reconnaître au milieu de tout le reste ------------------
for semi in (0, 1):
    sound('eclat-or', mixed(0.9, [(anvil(1, 12 + semi, 0.7, 0.4), 0, 0.45), (level(glock.note(n('E7') + semi, 0.6, attack=0.0005, release=0.5), 0.6), 0, 0.9), (level(glock.note(n('B7') + semi, 0.5, attack=0.0005, release=0.4), 0.5), 0.035, 0.7)], 0.3), 0.3)

# --- Le choc : tout à la fois, puis presque rien ------------------------------------------------------
for rr, k, semi in ((1, 2, -3), (2, 3, -4), (3, 1, -3)):
    sound('parade-or', mixed(1.9, [(kick(rr, -2), 0, 1), (anvil(k, semi), 0, 0.8), (anvil(k, semi + 7), 0.004, 0.35), (choke('crash', rr), 0, 0.75), (cut(SNAP, 0.06, 0.32, 200, 9000, -5), 0, 0.5), (strike(n('D2'), 1.2, 0.6), 0, 0.7)], 0.32), 0.66)

# --- Ce qu'on a rendu explose -----------------------------------------------------------------------------
for rr, semi in ((3, -5), (4, -7)):
    sound('eclate', mixed(2.2, [(kick(rr, semi), 0, 1), (choke('china', rr, -4), 0, 0.7), (cut(RUBBLE, 0.3, 1.8, 60, 6000, -4, 0.01, 0.9), 0.03, 0.8), (strike(n('A1'), 1.6, 0.6), 0, 0.8)], 0.35), 0.6)

index = tape('parade', '96k', 5, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-parade.js'), index, 'parade.py', 'PARRY_SOUNDS')
print(len(index), 'bruitages')
