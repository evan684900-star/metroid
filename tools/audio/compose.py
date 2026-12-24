"""La musique de Nétherion, jouée par de vrais instruments échantillonnés.

    python3 tools/audio/compose.py CHEMIN/VSCO-2-CE-SFZ [titre ruines intro porte]

La bibliothèque (domaine public, 1,5 Go) n'est pas dans le dépôt :
https://github.com/sgossner/VSCO-2-CE
Écrit des MP3 dans assets/audio. Il faut numpy, scipy, soundfile et ffmpeg.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sampler import SR, Instrument, Mix, band, hall, hermite, loudness, master, read  # noqa: E402

ROOT = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/audio')
PAD = 0.6       # début de boucle répété à la fin du fichier, pour un raccord inaudible

I = Instrument
bass = I(ROOT, 'ContrabassSusVB.sfz', high=3500)
cello = I(ROOT, 'CelloEnsSusVib.sfz', high=7000)
viola = I(ROOT, 'ViolaEnsSusVib.sfz', high=8000)
violins = I(ROOT, 'ViolinEnsSusVib.sfz', high=9000)
solo = I(ROOT, 'SViolinVib.sfz', high=9000)
harp = I(ROOT, 'Harp.sfz', sustain=False)
piano = I(ROOT, 'UprightPiano.sfz', sustain=False, high=4200)
glock = I(ROOT, 'Glockenspiel.sfz', sustain=False, shift=12.12)     # sonne une octave plus haut qu'écrit
flute = I(ROOT, 'FluteExpVib.sfz', high=9000)
oboe = I(ROOT, 'OboeSusVib.sfz', high=8000)
horn = I(ROOT, 'FHornSus.sfz', high=5000)
organ = I(ROOT, 'OrganQuiet.sfz', high=6000)

NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def n(name):
    """'A4' -> 69, 'Bb3' -> 58, 'C#5' -> 73."""
    shift = name.count('#') - name[1:].count('b')
    return NAMES[name[0]] + shift + 12 * (int(name[-1]) + 1)


def chord(text):
    return [n(x) for x in text.split()]


def pad(m, notes, at, dur, gain=1.0, swell=1.4, wet=0.5):
    """Accord tenu : chaque note va au pupitre qui la chante naturellement."""
    for i, k in enumerate(notes):
        section, pan, g = (bass, 0.15, 0.95) if k < 43 else (cello, 0.35, 0.8) if k < 55 else (viola, 0.1, 0.62) if k < 65 else (violins, -0.35, 0.5)
        m.add(section.note(k, dur, attack=swell, release=1.8), at + i * 0.05, gain * g, pan, wet)


def line(m, inst, text, at, beat, gain=1.0, pan=0.0, wet=0.5, legato=0.22, attack=0.14):
    """Mélodie : 'A4:3 D5:1 -:2' (note:durée en temps, - pour un silence)."""
    t = at
    for token in text.split():
        name, length = token.split(':')
        length = float(length) * beat
        if name != '-':
            shape = 1.0 + 0.10 * np.sin((n(name) - 60) / 6)
            m.add(inst.note(n(name), length + legato, attack=attack, release=0.55 if inst.sustain else 2.5), t, gain * shape, pan, wet, human=0.012)
        t += length
    return t


def arpeggio(m, notes, at, step, gain=0.5, pan=-0.2, wet=0.45):
    for i, k in enumerate(notes):
        accent = 1.0 if i % 4 == 0 else 0.72
        m.add(harp.note(k, 3.2, attack=0.002, release=2.2), at + i * step, gain * accent, pan + 0.03 * (i % 5), wet, human=0.012)


def bell(m, k, at, gain=0.3, pan=0.3):
    m.add(glock.note(k, 5, attack=0.001, release=2), at, gain, pan, 0.75)


def titre():
    """Le thème : huit mesures en ré mineur, la réponse, puis l'écho d'une seule note."""
    beat, bar = 1.0, 4.0
    m = Mix(72)
    harmony = ['D2 A2 F3 A3', 'Bb1 F2 D3 A3', 'F2 C3 A3 C4', 'C2 G2 E3 G3', 'D2 A2 F3 A3', 'G1 D2 Bb2 G3', 'A1 E2 A2 D3', 'A1 E2 A2 C#3',
               'Bb1 F2 D3 Bb3 D4', 'C2 G2 E3 C4 E4', 'D2 A2 F3 A3 D4', 'A1 F2 C3 A3 C4', 'G1 D2 Bb2 G3 Bb3', 'F1 D2 A2 F3 A3', 'A1 E2 G2 C#3 E3', 'D2 A2 D3 F3', 'D2 A2 E3', 'D2 A2 D3']
    for i, h in enumerate(harmony):
        second = 8 <= i < 15
        pad(m, chord(h), i * bar, bar + 0.4, 0.62 if second else 0.42, swell=1.1)
    fig = {'D': 'D3 A3 D4 F4 A4 F4 D4 A3', 'Bb': 'Bb2 F3 Bb3 D4 F4 D4 Bb3 F3', 'F': 'F2 C3 F3 A3 C4 A3 F3 C3', 'C': 'C3 G3 C4 E4 G4 E4 C4 G3',
           'G': 'G2 D3 G3 Bb3 D4 Bb3 G3 D3', 'As': 'A2 E3 A3 D4 E4 D4 A3 E3', 'A': 'A2 E3 A3 C#4 E4 C#4 A3 E3', 'Fa': 'A2 F3 A3 C4 F4 C4 A3 F3'}
    for i, k in enumerate(['D', 'Bb', 'F', 'C', 'D', 'G', 'As', 'A', 'Bb', 'C', 'D', 'Fa', 'G', 'D', 'A', 'D']):
        arpeggio(m, chord(fig[k]), i * bar, 0.5, 0.40 if i < 8 else 0.46)
    theme = 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 G4:3 E4:1 F4:2 A4:2 Bb4:2 A4:1 G4:1 A4:4 -:4'
    answer = 'D5:2 F5:2 G5:2.5 F5:.5 E5:1 F5:1.5 E5:.5 D5:2 C5:2 A4:2 Bb4:2 D5:2 A4:3 G4:.5 F4:.5 E4:2 G4:1 E4:1 D4:5'
    line(m, solo, theme, 0, beat, 0.62, -0.15, 0.55)
    line(m, violins, answer, 8 * bar, beat, 0.50, -0.4, 0.55, attack=0.25)
    line(m, flute, answer, 8 * bar, beat, 0.30, 0.25, 0.6)
    line(m, horn, 'F3:4 G3:4 A3:4 A3:4 G3:4 F3:4 E3:4 D3:5', 8 * bar, beat, 0.30, 0.45, 0.65, attack=0.5)
    line(m, oboe, 'A4:2 E4:1 C#4:1', 7 * bar, beat, 0.22, 0.3, 0.65)
    # La note que la ville tenait jour et nuit.
    m.add(horn.note(n('A3'), 5.5, attack=1.6, release=2), 65, 0.28, 0.4, 0.8)
    m.add(solo.note(n('A5'), 5, attack=1.8, release=2.5), 66, 0.15, -0.3, 0.8)
    for k, at in [('A5', 14.5), ('D6', 28), ('E6', 30), ('A6', 47.5), ('F6', 56), ('D6', 64), ('A5', 66), ('E6', 68)]:
        bell(m, n(k), at, 0.15, 0.4)
    return m.render(hall(4.8), loop=True)


def ruines():
    """Exploration : huit secondes par accord, beaucoup de vide, des bribes du thème."""
    m = Mix(120)
    harmony = ['D2 A2 F3 E4', 'D2 A2 D3 B3', 'Bb1 F2 D3 A3', 'A1 E2 C3 G3', 'G1 D2 Bb2 F3 A3', 'F1 C3 A3 C4', 'Eb2 Bb2 G3 D4', 'A1 E2 D3 G3',
               'D2 A2 F3 A3', 'C2 F2 C3 A3', 'Bb1 F2 D3 F3', 'G1 D2 Bb2 D3', 'E2 Bb2 G3 D4', 'A1 E2 G2 C#3', 'D2 A2 D3']
    for i, h in enumerate(harmony):
        notes = chord(h)
        pad(m, notes[:2], i * 8, 8.2, 0.46, swell=2.0, wet=0.45)
        pad(m, notes[2:], i * 8 + 1.2, 6.2, 0.34, swell=2.6, wet=0.65)
        if i in (6, 7, 12, 13):
            m.add(organ.note(notes[0] + 12, 7, attack=2.5, release=2.5), i * 8, 0.16, 0, 0.7)
    drops = [('A4', 2.0), ('E5', 3.5), ('D5', 5.0), ('B4', 11), ('D5', 13), ('A3', 18), ('F4', 19.5), ('G4', 27), ('C5', 28.5), ('E5', 30), ('Bb3', 34), ('A4', 36), ('F4', 38),
             ('C5', 43), ('A4', 45), ('D5', 50.5), ('G4', 52), ('Bb4', 53.5), ('D4', 59), ('E4', 61), ('A3', 65), ('F4', 73), ('Bb3', 83), ('D4', 91), ('G4', 97.5), ('Bb4', 99), ('E4', 107), ('C#4', 109), ('D4', 113), ('A4', 115), ('E5', 117)]
    for name, at in drops:
        m.add(piano.note(n(name), 5, attack=0.004, release=3), at, 0.34, 0.12 * np.sin(at), 0.72)
    arpeggio(m, chord('G2 D3 A3 Bb3 F4 A4'), 32.5, 0.34, 0.30, 0.3)
    arpeggio(m, chord('F2 C3 A3 C4 E4 G4'), 40.5, 0.34, 0.30, -0.3)
    arpeggio(m, chord('Bb2 F3 A3 D4 F4 A4'), 80.5, 0.38, 0.30, 0.2)
    arpeggio(m, chord('D3 A3 E4 F4 A4 E5'), 113.5, 0.42, 0.26, -0.2)
    line(m, flute, 'A4:3 D5:1 F5:4', 16.5, 0.95, 0.26, 0.4, 0.8, attack=0.3)
    line(m, oboe, 'D4:3 Eb4:1 D4:1 Bb3:3', 49, 0.95, 0.22, -0.4, 0.8, attack=0.25)
    line(m, solo, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 F4:3 -:1 D4:2 F4:2 Bb4:3 A4:1 G4:6 E4:3 C#4:4 D4:5', 64.5, 1.0, 0.36, -0.2, 0.72, attack=0.22)
    line(m, horn, 'A3:6', 113, 1.0, 0.20, 0.5, 0.85, attack=2)
    for k, at in [('A5', 9), ('E6', 24.5), ('D6', 41), ('Bb5', 56), ('G6', 63), ('A5', 88), ('D6', 104), ('A6', 118.5)]:
        bell(m, n(k), at, 0.11, 0.5 * np.cos(at))
    return m.render(hall(5.6, bright=4200), loop=True, wet=1.15)


def gong(m, name, at, gain, wet=0.5):
    x = read(os.path.join(ROOT, 'VSCO 1 Percussion/varMetal/Gong', name))
    m.add(x / np.abs(x).max() * 0.6, at, gain, 0, wet, human=0)


def roll(m, at, seconds, gain, drum=1, rise=True):
    x = read(os.path.join(ROOT, f'Percussion/Timpani/Rolls/Timpani{drum}_Roll_v3_rr1_Sum.wav'))[:int(seconds * SR)]
    t = np.linspace(0, 1, len(x))[:, None].astype('float32')
    m.add(x / np.abs(x).max() * 0.6 * (t ** 1.6 if rise else (1 - t) ** 1.2), at, gain, 0, 0.4, human=0)


def intro():
    """Calé sur la cinématique d'ouverture : la cassure tombe à 16 secondes pile."""
    fall = 16.0
    alive = Mix(fall, tail=0)
    beat = 0.8
    for i, h in enumerate(['F2 C3 A3 C4 F4', 'C2 G2 E3 C4 G4', 'D2 A2 F3 A3 D4', 'Bb1 F2 D3 Bb3 F4', 'F2 C3 A3 C4 F4']):
        pad(alive, chord(h), i * 3.2, 3.5, 0.55, swell=0.9 if i else 2.0)
    for i, k in enumerate(['F2 C3 F3 A3 C4 F4 A4 C5', 'C3 G3 C4 E4 G4 C5 G4 E4', 'D3 A3 D4 F4 A4 D5 A4 F4', 'Bb2 F3 Bb3 D4 F4 Bb4 F4 D4', 'F2 C3 F3 A3 C4 F4 A4 C5']):
        arpeggio(alive, chord(k), i * 3.2, 0.4, 0.5)
    line(alive, violins, '-:1 C5:2 F5:1 A5:2.5 G5:.5 F5:1 E5:1 A5:2.5 G5:.5 F5:1 D5:2 F5:2 C5:6', 0, beat, 0.52, -0.3, 0.5)
    line(alive, flute, '-:1 C5:2 F5:1 A5:2.5 G5:.5 F5:1 E5:1 A5:2.5 G5:.5 F5:1 D5:2 F5:2 C5:6', 0, beat, 0.36, 0.3, 0.55)
    line(alive, horn, 'F3:4 E3:4 F3:4 F3:4 A3:4', 0, beat, 0.40, 0.4, 0.6, attack=0.4)
    for i in range(9):
        bell(alive, n(['C6', 'F6', 'A6'][i % 3]), 0.8 + i * 1.6, 0.16, 0.4)
    # Quelque chose, au fond, chante un demi-ton à côté.
    for k, at in [('Gb1', 10.8), ('Gb2', 11.6), ('B2', 13.2), ('C3', 14)]:
        section = bass if n(k) < 43 else cello
        alive.add(section.note(n(k), fall - at + 1, attack=fall - at - 0.3, release=0.2), at, 1.25, 0, 0.4)
    gong(alive, 'gong_roll_medium_f.wav', 11.2, 0.5)
    roll(alive, 11.5, 4.5, 1.0)
    # Tout s'arrête net : le Grand Silence.
    whole = Mix(46, tail=0)
    living = alive.render(hall(4.0))[:int(fall * SR)]
    cut = int(0.012 * SR)
    living[-cut:] *= np.linspace(1, 0, cut)[:, None].astype('float32')
    gong(whole, 'gong_hit_mf.wav', fall, 1.5, 0.75)
    whole.add(bass.note(n('D1'), 5, attack=0.02, release=3), fall, 0.9, 0, 0.6, human=0)
    roll(whole, fall, 3.5, 0.9, rise=False)
    whole.add(solo.note(n('A5'), 7.5, attack=2.2, release=4), 17.2, 0.26, -0.2, 0.85)
    for name, at in [('A4', 22.6), ('F4', 24), ('E4', 25.4), ('D4', 27)]:
        whole.add(piano.note(n(name), 6, attack=0.004, release=3), at, 0.55, 0.05, 0.75)
    for i, h in enumerate(['D2 A2 F3', 'Bb1 F2 D3', 'G1 D2 Bb2', 'D2 A2 D3']):
        pad(whole, chord(h), 28.6 + i * 3.6, 4.0, 0.60, swell=1.6)
    line(whole, solo, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:1.5 Bb4:1.5 A4:5', 29.6, 0.95, 0.42, -0.15, 0.7, attack=0.25)
    bell(whole, n('A5'), 40.6, 0.2)
    y = whole.render(hall(5.2, bright=4000), wet=1.1)
    k = 10 ** ((loudness(living) - 1.0 - loudness(y[int(29 * SR):])) / 20) * 0.62
    y *= k
    y[:len(living)] += living
    out = np.linspace(1, 0, int(3 * SR))[:, None].astype('float32')
    y[-len(out):] *= out
    return y


def porte():
    """L'ouverture de la Grande Porte, puis la lumière en ré majeur."""
    m = Mix(27, tail=0)
    roll(m, 0.2, 4.9, 0.8, drum=2)
    pad(m, chord('D2 A2'), 0, 5.2, 0.62, swell=2.5)
    pad(m, chord('D3 Eb3 A3'), 1.6, 3.6, 0.40, swell=3.0)
    gong(m, 'gong_hit_mp.wav', 5.2, 0.9)
    for i, h in enumerate(['D2 A2 F3 A3 D4', 'Bb1 F2 D3 Bb3 F4', 'C2 G2 E3 C4 G4']):
        at = 5.2 + i * 2.3
        pad(m, chord(h), at, 2.7, 0.75, swell=0.5)
        m.add(horn.note(n(['A3', 'Bb3', 'C4'][i]), 2.6, attack=0.25, release=0.6), at, 0.62, 0.4, 0.6)
        m.add(organ.note(n(['D3', 'Bb2', 'C3'][i]), 2.6, attack=0.4, release=0.8), at, 0.34, 0, 0.6)
    roll(m, 9.6, 2.5, 0.9, drum=1)
    pad(m, chord('D2 A2 F#3 A3 D4 F#4 A4'), 12.1, 8.5, 0.72, swell=0.7)
    m.add(horn.note(n('D4'), 6, attack=0.3, release=2.5), 12.1, 0.55, 0.4, 0.65)
    m.add(organ.note(n('D3'), 7, attack=0.5, release=3), 12.1, 0.36, 0, 0.65)
    arpeggio(m, chord('D3 A3 D4 F#4 A4 D5 F#5 A5'), 12.1, 0.22, 0.55)
    line(m, violins, 'A4:3 D5:1 F#5:2.5 E5:.5 D5:5', 12.6, 0.95, 0.45, -0.3, 0.65)
    m.add(solo.note(n('A5'), 5, attack=2, release=3), 19, 0.16, -0.2, 0.85)
    for k, at in [('D6', 13), ('F6', 13.9), ('A6', 15), ('D6', 20), ('A6', 22)]:
        bell(m, n(k) + (1 if k[0] == 'F' else 0), at, 0.18)
    y = m.render(hall(5.2))
    out = np.linspace(1, 0, int(4 * SR))[:, None].astype('float32')
    y[-len(out):] *= out
    return y


def write(name, y, rate='112k', loop=False):
    if loop:
        y = np.concatenate([y, y[:int(PAD * SR)]])
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + '.mp3')
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'x.wav')
        sf.write(wav, y, SR, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', rate, path], check=True)
    print(f'{name:10} {len(y) / SR:6.1f} s  niveau {loudness(y):6.1f} dB  crête {np.abs(y).max():.2f}  {os.path.getsize(path) / 1024:.0f} ko', flush=True)


SCORES = {'titre': (titre, True, -20), 'ruines': (ruines, True, -23), 'intro': (intro, False, -18.5), 'porte': (porte, False, -18)}
if __name__ == '__main__':
    for piece in sys.argv[2:] or SCORES:
        score, loop, level = SCORES[piece]
        write(piece, master(score(), level), loop=loop)
