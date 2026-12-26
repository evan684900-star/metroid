"""Les combats de gardiens : l'orchestre de chacun, et le groupe qui lui rentre dedans.

    ROCK=CHEMIN/rock python3 tools/audio/battles.py CHEMIN/VSCO-2-CE-SFZ [boss boss-reine boss-devoreur boss-lame …]

Chaque gardien garde son thème, sa mesure et ses accords ; le groupe a pour chacun ses propres
riffs et sa propre façon de frapper. Deux partitions sont neuves : la Reine et le Dévoreur.

Riffs, une lettre par pas : x basse étouffée, y un demi-ton au-dessus, z la quinte, w l'octave,
toutes étouffées ; un chiffre, un accord ouvert à tant de demi-tons (c : douze) ; - on tient ; . on se tait.
"""
import sys

import numpy as np

import profundis as pr
import regions as rg
import treizieme as tr
from compose import (Mix, bass_spic, bell, cello_spic, chord, flute, gong, hall, harp, horn, line, master, n, oboe, pad, roll, solo, timpani, trombone, viola_spic, violin_spic, violins, write)
from regions import cello, clarinet, full, marimba, pluck, tremble, trumpet, tuba, tubular
from rock import Band

MUTED = {'x': 0, 'y': 1, 'z': 7, 'w': 12}


def cells(text, major):
    out = []
    for c in text.replace(' ', ''):
        if c in MUTED:
            out.append(f'{MUTED[c]}m')
        elif c in '-.':
            out.append(c)
        else:
            k = int(c, 16)
            out.append(str(k + (1 if k == 3 and major else 0)))
    return ' '.join(out)


def root_of(name):
    k = n(name[:2 if name[1:2] in ('#', 'b') else 1] + '2')
    return k if k >= 36 else k + 12


def major(name):
    return not (name.endswith('m') or name.endswith('o'))


def groove(**v):
    return v


BREAK = [groove(k='X.X.......XX....', s='....X.......X...', g='.......x.x.....x', h='x.x.x.x.x.x.x.x.'), groove(k='X.X.......X.....', s='....X.........X.', g='.......x.x..x..x', h='x.x.x.x.x.x.o.x.')]
FILLS = {
    16: [groove(k='X.X.......X.....', s='....X..x....X.XX', _1='........XX......', _2='..........XX....'), groove(k='X...X...X...X...', s='X.xxX.xxX.xxXXXX'), groove(k='X.....X.....X...', s='....X.......XXXX', _1='..xx....XX......', _3='..........XX....')],
    12: [groove(k='X..X..X..X..', s='...X..X.XXXX', _1='.....X......'), groove(k='X.....X.....', s='...X.....XXX', _1='.....XXX....', _3='........X...')],
    14: [groove(k='X.......X.....', s='....X...X.XXXX', _1='......XX......'), groove(k='X...X...X...X.', s='X.xxX.xxX.XXXX')],
    8: [groove(k='X...X...', s='X.xxXXXX'), groove(k='X.X.X.X.', s='..X...XX', _1='....XX..')],
    6: [groove(k='X.....', s='..XXXX'), groove(k='X.X...', s='....XX', _1='..XX..')],
    20: [groove(k='X.........X.........', s='....X.....X.X.X.XXXX', _1='.....XXX............', _3='........XX..........'), groove(k='X...X...X...X...X...', s='X.xxX.xxX.xxX.xxXXXX')],
}


def play(sheet):
    """Joue la feuille du groupe : `form` donne une section par mesure, `.` pour laisser l'orchestre seul."""
    steps, step, plan, form = sheet['steps'], sheet['step'], sheet['plan'].split(), sheet['form'].replace(' ', '')
    bar = steps * step
    assert len(plan) == len(form), (sheet['name'], len(plan), len(form))
    b = Band(len(plan) * bar)
    fills = 0
    for i, (name, part) in enumerate(zip(plan, form)):
        at, start = i * bar, i == 0 or form[i - 1] != part
        if part == '.':
            continue
        riffs, beats = sheet['riffs'].get(part), sheet['beats'][part]
        last = i + 1 == len(form) or form[i + 1] != part
        stop = sheet.get('stop', {}).get(i)                          # tout le monde se tait à ce pas-là
        cut = lambda t: t if stop is None else t.replace(' ', '')[:stop]
        if riffs:
            text = riffs[(i - sheet.get('shift', 0)) % len(riffs)]
            b.riff(root_of(name) - (12 if sheet.get('deep') and root_of(name) > 40 else 0), cells(cut(text), major(name)), at, step, sides=sheet.get('sides', lambda k, p: ('left', 'right'))(i, part))
        hits = beats[i % len(beats)]
        if stop is None and part not in sheet.get('plain', 'q') and (last or i % 4 == 3):
            hits = {'h': ''.join('x' if q % 2 == 0 else '.' for q in range(steps // 2)), **FILLS[steps][fills % len(FILLS[steps])]}
            fills += 1
        b.beat(at, step, **{v: cut(t) for v, t in hits.items()})
        if (start or i % 8 == 0) and part not in sheet.get('plain', 'q'):
            b.hit('c', at, 1)
            if start:
                b.hit('n', at, 0.9)
        elif i % 4 == 0:
            b.hit('c', at, 0.7)
    for where, seconds, count, rise in sheet.get('stutter', ()):
        b.stutter(where * bar, seconds * bar, count, 'e', rise)
    for start, text, unit, *more in sheet.get('lead', ()):
        b.solo(text, start * bar, unit, 1.0, *(more or ('lead', 0)))
    return b


# --- Deux partitions neuves --------------------------------------------------------------

REINE = 'Em Em C C Am Am B B Em G D Am C G F#o B Em Em C C Am Am B B Em C G D Am Em F B Em G D Am C G F#o B C D Em Em C D B B'
def reine():
    """La Reine des Murmures : la forêt chuchote en doubles croches, et sa voix passe au-dessus. Très vite, très près."""
    beat = 60 / 174
    s, bar = beat / 4, 4 * beat
    plan = REINE.split()
    m = Mix(len(plan) * bar, tail=6)
    tops = {'Em': 'E4 G4 B4', 'C': 'E4 G4 C5', 'Am': 'E4 A4 C5', 'B': 'D#4 F#4 B4', 'G': 'D4 G4 B4', 'D': 'D4 F#4 A4', 'F#o': 'E4 A4 C5', 'F': 'F4 A4 C5'}
    low = {'Em': 'E2', 'C': 'C2', 'Am': 'A1', 'B': 'B1', 'G': 'G1', 'D': 'D2', 'F#o': 'F#1', 'F': 'F1'}
    for b, k in enumerate(plan):
        at, t, r = b * bar, chord(tops[k]), n(low[k])
        calm = 24 <= b < 32
        weave = [t[0], t[2], t[1], t[2], t[0] + 12, t[2], t[1] + 12, t[2]] * 2          # la harpe court comme une bête dans les feuilles
        for i, x in enumerate(weave):
            m.add(harp.note(x, 0.5, attack=0.001, release=0.3), at + i * s, (0.36 if i % 3 == 0 else 0.20) * (1.2 if calm else 1), -0.45, 0.42, human=0.003)
        if not calm:
            for i in range(16):
                m.add((violin_spic if weave[i] > 62 else viola_spic).note(weave[i], 0.12, attack=0.002, release=0.08), at + i * s, 0.30 if i in (0, 3, 6, 8, 11, 14) else 0.13, 0.35, 0.3, human=0.003)
        if b >= 8:
            tremble(m, [t[1] + 12, t[2] + 12], at, bar + 0.1, 0.13 if not calm else 0.2, 0.65, 0.25)
        for i, g in ((0, 1), (6, .7), (10, .8)):
            m.add(cello_spic.note(r + 12 if r < 38 else r, 0.22, attack=0.002, release=0.12), at + i * s, 0.5 * g, 0.2, 0.28, human=0.003)
        if b >= 32:
            for x in t:
                m.add(full.note(x, bar - 0.04, attack=0.04, release=0.3), at, 0.10, 0, 0.6, human=0)
            m.add(tuba.note(r + 12 if r < 36 else r, bar - 0.06, attack=0.03, release=0.2), at, 0.30, 0.1, 0.4)
        if b % 8 == 0:
            m.add(tubular.note(n('E4'), 4, attack=0.001, release=2), at, 0.30, 0.3, 0.8)
    whisper = 'B5:1.5 A5:.5 G5:1 E5:1 F#5:3 E5:1 G5:1.5 F#5:.5 E5:1 C5:1 D5:4'
    voice = 'E5:3 B5:1 G5:2.5 F#5:.5 E5:1 A5:3 F#5:1 E5:2 C5:2 E5:3 G5:1 B5:3 D6:1 C6:2 A5:2 B5:3 -:1'
    line(m, flute, whisper + ' A5:1.5 G5:.5 E5:1 C5:1 E5:3 A5:1 B5:4 D#5:3 -:1', 0, beat, 0.5, -0.2, 0.6, attack=0.03, legato=0.05)
    line(m, solo, voice, 8 * bar, beat, 0.60, -0.15, 0.5, attack=0.03, legato=0.06)
    line(m, horn, 'B3:4 B3:4 A3:4 A3:4 G3:4 B3:4 C4:4 B3:3 -:1', 8 * bar, beat, 0.46, 0.4, 0.55, attack=0.05)
    line(m, clarinet, whisper + ' A5:1.5 G5:.5 E5:1 C5:1 E5:3 A5:1 B5:4 D#5:3 -:1', 16 * bar, beat, 0.42, 0.2, 0.5, attack=0.03, legato=0.05)
    line(m, violins, 'E5:4 G5:4 E5:4 G5:4 A5:4 C6:4 B5:4 F#5:3 -:1', 16 * bar, beat, 0.46, -0.4, 0.5, attack=0.05)
    line(m, solo, 'B4:6 E5:2 D5:4 A4:4 C5:6 E5:2 A5:4 F#5:3 -:1', 24 * bar, beat, 0.48, -0.1, 0.75, attack=0.15)              # elle berce la forêt
    line(m, oboe, '-:4 G4:4 B4:4 F#4:4 E4:4 G4:4 F4:4 D#4:3 -:1', 24 * bar, beat, 0.30, 0.35, 0.7, attack=0.1)
    line(m, violins, voice.replace('D6', 'D6'), 32 * bar, beat, 0.56, -0.38, 0.45, attack=0.03, legato=0.05)
    line(m, trumpet, voice, 32 * bar, beat, 0.42, 0.3, 0.45, attack=0.02, legato=0.04)
    line(m, horn, 'G4:4 D4:4 F#4:4 E4:4 E4:4 D4:4 C4:4 D#4:3 -:1', 32 * bar, beat, 0.52, 0.42, 0.5, attack=0.04)
    line(m, violins, 'G5:3 E5:1 A5:3 F#5:1 B5:4 E6:4 E5:3 G5:1 F#5:3 A5:1 B5:4 D#5:3 -:1', 40 * bar, beat, 0.56, -0.38, 0.45, attack=0.03, legato=0.05)
    line(m, horn, 'C4:4 D4:4 E4:4 G4:4 C4:4 D4:4 F#4:4 B3:3 -:1', 40 * bar, beat, 0.54, 0.42, 0.5, attack=0.04)
    roll(m, 30 * bar, 2 * bar, 0.8, drum=1)
    for at in (0, 32):
        gong(m, 'gong_hit_mp.wav', at * bar, 0.5, 0.6)
    return m.render(hall(3.6, bright=5800), loop=True, wet=0.95)


DEVOREUR = 'F#m F#m D D Bm Bm C# C# F#m A E Bm D A G#o C# F#m F#m G G F#m F#m C# C# F#m E D Bm F#m A G#o C# D E F#m A Bm F#m G C# D E F#m F#m D Bm C# C#'
def devoreur():
    """Le Dévoreur d'Échos : tout ce qu'on lui joue, il le rejoue un temps et demi plus tard, plus bas et plus fort."""
    beat = 60 / 160
    s, bar = beat / 4, 4 * beat
    plan = DEVOREUR.split()
    m = Mix(len(plan) * bar, tail=6)
    tops = {'F#m': 'F#3 A3 C#4', 'D': 'F#3 A3 D4', 'Bm': 'F#3 B3 D4', 'C#': 'F3 G#3 C#4', 'A': 'E3 A3 C#4', 'E': 'E3 G#3 B3', 'G#o': 'F#3 B3 D4', 'G': 'G3 B3 D4'}
    low = {'F#m': 'F#1', 'D': 'D2', 'Bm': 'B1', 'C#': 'C#2', 'A': 'A1', 'E': 'E2', 'G#o': 'G#1', 'G': 'G1'}
    for b, k in enumerate(plan):
        at, t, r = b * bar, chord(tops[k]), n(low[k])
        r = r if r >= 30 else r + 12
        calm = 24 <= b < 32
        for i, x in enumerate((0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 7, 0, 12, 0, 7, 12)):                  # il avale : trois, trois, trois, trois, deux, deux
            if calm and i % 3:
                continue
            hard = 1 if i in (0, 3, 6, 9, 12, 14) else .5
            m.add(cello_spic.note(r + 12 + x, 0.2, attack=0.002, release=0.12), at + i * s, 0.42 * hard, 0.35, 0.28, human=0.003)
            m.add(bass_spic.note(r, 0.2, attack=0.002, release=0.12), at + i * s, 0.5 * hard, 0.1, 0.24, human=0.003)
        for i in (0, 6, 12):
            for x in t:
                pluck(m, marimba, x + 24, at + i * s, 0.20, -0.5 + i * 0.08, 0.6, 0.4, 0.002)
        for q, x in enumerate(t):
            m.add(full.note(x, bar - 0.05, attack=0.05, release=0.3), at, 0.13 if b >= 8 and not calm else 0.06, 0, 0.6, human=0)
        if calm:
            tremble(m, [x + 12 for x in t], at, bar + 0.1, 0.2, 0.7, 0.4)
        if b >= 16:
            m.add(tuba.note(r + 12 if r < 38 else r, bar - 0.08, attack=0.03, release=0.2), at, 0.30, 0.1, 0.4)
        for i, g in ((0, 1), (6, .6), (12, .8)):
            m.add(timpani.note(r + 12 if r < 38 else r, 0.9, attack=0.001, release=0.5), at + i * s, 0.42 * g, -0.1, 0.4, human=0.003)

    def canon(text, start, voice, echoes):
        """La voix, puis ses échos : chacun en retard d'un temps et demi sur le précédent."""
        line(m, voice, text, start, beat, 0.56, -0.3, 0.45, attack=0.03, legato=0.05)
        for i, (inst, drop, g) in enumerate(echoes):
            line(m, inst, pr.up(text, drop), start + (i + 1) * 1.5 * beat, beat, g, 0.35 * (-1) ** i, 0.6, attack=0.03, legato=0.05)

    call = 'F#4:1 A4:1 C#5:2 -:4 D5:1 C#5:1 A4:2 -:4 B4:1 D5:1 F#5:2 -:4 F5:1 G#5:1 C#5:2 -:4'
    canon(call, 0, horn, ((trombone, -12, 0.42), (cello, -12, 0.4)))
    song = 'C#5:1.5 F#5:1.5 A5:1 E5:3 C#5:1 B4:1.5 E5:1.5 G#5:1 F#5:2 D5:2 A5:1.5 F#5:1.5 D5:1 C#5:2 E5:2 D5:1.5 B4:1.5 G#4:1 C#5:3 -:1'
    canon(song, 8 * bar, violins, ((trumpet, 0, 0.32), (trombone, -12, 0.40)))
    canon('F#5:1 G5:1 C#6:2 -:4 B5:1 G5:1 D5:2 -:4 A5:1 F#5:1 C#5:2 -:4 F5:1 G#5:1 B5:2 -:3 -:1', 16 * bar, trumpet, ((horn, -12, 0.5), (trombone, -24, 0.46)))
    line(m, solo, 'C#5:4 B4:4 A4:4 F#4:4 C#5:3 F#5:1 E5:4 D5:4 F5:3 -:1', 24 * bar, beat, 0.5, -0.1, 0.8, attack=0.15)            # une voix, dedans, qui n'a pas fini sa phrase
    line(m, violins, 'F#5:3 A5:1 G#5:3 B5:1 A5:2 C#6:2 E6:4 D6:3 B5:1 C#6:4 B5:2 G5:2 G#5:3 -:1', 32 * bar, beat, 0.56, -0.38, 0.45, attack=0.03, legato=0.05)
    line(m, horn, 'D4:4 E4:4 F#4:4 C#4:4 D4:4 A4:4 G4:4 F4:3 -:1', 32 * bar, beat, 0.56, 0.42, 0.5, attack=0.04)
    canon('F#5:2 A5:2 B5:2 G#5:2 C#6:3 A5:1 F#5:4 A5:2 F#5:2 D5:2 B4:2 C#5:4 F5:3 -:1', 40 * bar, violins, ((trumpet, 0, 0.36), (horn, -12, 0.5)))
    roll(m, 30 * bar, 2 * bar, 0.8, drum=2)
    for at in (0, 16, 32):
        gong(m, 'gong_hit_mp.wav', at * bar, 0.55, 0.6)
    return m.render(hall(4.2, bright=5200), loop=True, wet=1.0)


# --- Ce que joue le groupe ------------------------------------------------------------------

DOUBLE = groove(k='xxxxxxxxxxxxxxxx', s='....X.......X...', b='x...x...x...x...')
HALF = groove(k='X..x......X..x..', s='........X.......', n='x...x...x...x...')
BLAST = groove(k='X.X.X.X.X.X.X.X.', s='.X.X.X.X.X.X.X.X', r='x.x.x.x.x.x.x.x.')
PUNK = groove(k='X..X..X.X..X..X.', s='....X.......X...', o='x.x.x.x.x.x.x.x.')
TICK = groove(h='x...o...x...o...', k='X...............')

CHAMPION = 'Dm Dm F C Dm Dm Bb A Gm Gm Dm Dm Bb C A A Dm F C Gm Bb F Gm A Dm Bb F C Gm Bb A A'
def champion():
    """Les champions : pas un gardien, juste quelqu'un qui refuse de tomber. Un cor têtu, des cordes qui courent."""
    beat = 60 / 168
    s, bar = beat / 4, 4 * beat
    plan = CHAMPION.split()
    m = Mix(len(plan) * bar, tail=5)
    tops = {'Dm': 'D4 F4 A4', 'F': 'C4 F4 A4', 'C': 'C4 E4 G4', 'Bb': 'D4 F4 Bb4', 'A': 'C#4 E4 A4', 'Gm': 'D4 G4 Bb4'}
    low = {'Dm': 'D2', 'F': 'F1', 'C': 'C2', 'Bb': 'Bb1', 'A': 'A1', 'Gm': 'G1'}
    for b, k in enumerate(plan):
        at, t, r = b * bar, chord(tops[k]), n(low[k])
        run = [t[0], t[1], t[2], t[1], t[0] + 12, t[2], t[1], t[2]] * 2 if b % 2 == 0 else [t[2], t[0] + 12, t[1] + 12, t[0] + 12, t[2], t[1], t[0], t[1]] * 2
        for i, x in enumerate(run):
            m.add((violin_spic if x > 62 else viola_spic).note(x, 0.12, attack=0.002, release=0.08), at + i * s, 0.34 if i in (0, 3, 6, 10, 12) else 0.15, 0.3, 0.3, human=0.003)
        for i, g in ((0, 1), (3, .7), (6, .85), (10, .7), (12, .8)):
            m.add(cello_spic.note(r + 12 if r < 38 else r, 0.2, attack=0.002, release=0.1), at + i * s, 0.5 * g, -0.25, 0.28, human=0.003)
        if b >= 16:
            for x in t:
                m.add(full.note(x, bar - 0.04, attack=0.03, release=0.3), at, 0.11, 0, 0.6, human=0)
        if b % 8 == 7:
            roll(m, at, bar, 0.7)
    line(m, horn, 'A3:3 D4:1 F4:4 E4:3 C4:1 E4:4 D4:3 F4:1 A4:4 F4:3 D4:1 C#4:4 D4:3 G4:1 Bb4:4 A4:3 F4:1 D4:4 F4:2 D4:2 G4:2 E4:2 A4:4 C#4:3 -:1', 0, beat, 0.62, 0.35, 0.5, attack=0.03)
    line(m, trumpet, 'D5:3 F5:1 A5:4 G5:3 E5:1 D5:3 G5:1 F5:3 D5:1 C5:3 F5:1 G5:2 Bb5:2 A5:3 -:1', 16 * bar, beat, 0.5, 0.25, 0.45, attack=0.02, legato=0.04)
    line(m, violins, 'D5:3 F5:1 A5:4 G5:3 E5:1 D5:3 G5:1 F5:3 D5:1 C5:3 F5:1 G5:2 Bb5:2 A5:3 -:1 F5:2 A5:2 D6:4 C6:3 A5:1 G5:4 Bb5:2 G5:2 F5:2 D5:2 E5:4 C#5:3 -:1', 16 * bar, beat, 0.55, -0.4, 0.45, attack=0.03, legato=0.05)
    line(m, horn, 'A4:4 F4:4 C5:4 G4:4 Bb4:4 D4:4 E4:4 A4:3 -:1', 24 * bar, beat, 0.6, 0.38, 0.5, attack=0.04)
    gong(m, 'gong_hit_mp.wav', 0, 0.5, 0.6)
    return m.render(hall(2.8, bright=6000), loop=True, wet=0.8)


SHEETS = {
    # Trois accords et on y va. Pas de marbre, pas de couronne : quelqu'un qui n'a pas lâché.
    'champion': dict(orchestra=champion, gain=0.95, steps=16, step=60 / 168 / 4, marks=(8, 16), plan=CHAMPION, form='AAAA AAAA BBBB BBBB CCCC CCCC DDDD DDDD',
                 riffs={'A': ['0-xx0-xx3-5-x.x.', '0-xx0-xx6-5-3-1-'], 'B': ['0--x0--x0-3-5-3-', '0--x0--x0-7-5-3-'], 'C': ['0-xxxx0-xxxx0-xx', '0-xxxx3-xxxx5-xx'], 'D': ['xx0-xx0-xx3-xx5-', 'xx0-xx0-xx7-5-3-']},
                 beats={'A': [PUNK, BREAK[0]], 'B': [BREAK[0], BREAK[1]], 'C': [PUNK, groove(k='X..X..X.X..X.XX.', s='....X.......X..x', o='x.x.x.x.x.x.x.x.')], 'D': [DOUBLE, BREAK[1]]},
                 stutter=[(7.5, .5, 12, 5), (15.5, .5, 16, 7), (31.5, .5, 16, 12)],
                 lead=[(24, 'F5:2 A5:2 D6:4 C6:3 A5:1 G5:4 Bb5:2 G5:2 F5:2 D5:2 E5:4 C#5:3 -:1', 60 / 168), (24, 'D5:2 F5:2 F5:4 A5:3 F5:1 E5:4 G5:2 D5:2 D5:2 Bb4:2 C#5:4 A4:3 -:1', 60 / 168, 'second')]),
    # Il a trois cents frères : un pas lourd à trois temps par temps, et tout le monde le fait ensemble.
    'boss': dict(orchestra=rg.boss, gain=0.85, steps=12, step=0.152, marks=(8, 24), form='AAAA AAAA BBBB BBBB qqqq CCCC BBBB DDDD'.replace('BBBB DDDD', 'DDDD DDDD'),
                 plan='Gm Gm Gm Gm Eb Eb D D Gm Gm Cm Cm Eb Ab D D Cm Cm Gm Gm Ab Ab D D Gm Bb Eb Cm Gm Ab D D',
                 riffs={'A': ['0-.x.xx.x3-5', '0-.x.xx.x6-5'], 'B': ['0--x.x5--3--', '0--x.x7--5-3'], 'C': ['xx0xx0xx0xx3', 'xx0xx0xx5xx3'], 'D': ['0-x7-x5-x3-x', '0-xxxxxx7-5-']},
                 beats={'A': [groove(k='X.x..xX.x..x', s='...X.....X..', h='x.xx.xx.xx.x')], 'B': [groove(k='X..x.xX..x.x', s='...X.....X..', o='x..x..x..x..')], 'q': [groove(k='X.....x.....', h='x..o..x..o..')],
                        'C': [groove(k='xx.xx.xx.xx.', s='......X.....', n='x..x..x..x..')], 'D': [groove(k='xxxxxxxxxxxx', s='...X.....X..', b='x..x..x..x..')]},
                 lead=[(24, 'G5:12 F5:12 G5:6 Bb5:6 G5:6 C6:6 Bb5:12 Ab5:12 A5:12 F#5:9 -:3', 0.152), (24, 'D5:12 D5:12 Eb5:6 G5:6 Eb5:6 G5:6 G5:12 Eb5:12 F#5:12 D5:9 -:3', 0.152, 'second')]),
    # Une nuée : la batterie court devant, les guitares mordent entre deux feuilles.
    'boss-reine': dict(orchestra=reine, gain=0.95, steps=16, step=60 / 174 / 4, marks=(16, 32), plan=REINE, form='AAAA AAAA BBBB BBBB CCCC CCCC qqqq qqrr BBBB BBBB DDDD DDDD',
                 riffs={'A': ['0.....x...0-..x.', '0.....x...3-1-..'], 'B': ['0-----xx5---3---', '0-----xx7---5---'], 'C': ['x.xx.xx.0--x.x5-', 'x.xx.xx.0--x.1--'], 'D': ['0-xx0-xx0-xx3-5-', '0-xx7-xx5-xx3-1-']},
                 beats={'A': BREAK, 'B': [groove(k='X.X.......X..X..', s='....X.......X...', g='.......x.x....x.', r='x.x.x.x.x.x.x.x.'), BREAK[1]], 'C': [HALF], 'D': [BLAST, DOUBLE], 'q': [TICK], 'r': [groove(s='x.x.x.x.xxxxxxxx', k='X...X...X...X...')]},
                 stutter=[(7.5, .5, 12, 5), (23.5, .5, 16, 9), (39.5, .5, 12, 7)],
                 lead=[(32, 'E5:3 B5:1 G5:2.5 F#5:.5 E5:1 A5:3 F#5:1 E5:2 C5:2 E5:3 G5:1 B5:3 D6:1 C6:2 A5:2 B5:3 -:1', 60 / 174),
                       (40, 'G5:3 E5:1 A5:3 F#5:1 B5:4 E6:4 E5:3 G5:1 F#5:3 A5:1 B5:4 D#5:3 -:1', 60 / 174), (40, 'E5:3 C5:1 F#5:3 D5:1 G5:4 B5:4 C5:3 E5:1 D5:3 F#5:1 F#5:4 B4:3 -:1', 60 / 174, 'second')]),
    # Il avale les temps : on tombe toujours un peu avant, ou un peu après.
    'boss-devoreur': dict(orchestra=devoreur, gain=0.95, steps=16, step=60 / 160 / 4, marks=(16, 32), plan=DEVOREUR, form='AAAA AAAA BBBB BBBB CCCC CCCC qqqq qqrr BBBB BBBB DDDD DDDD',
                 riffs={'A': ['0--x..0--x..0-0-', '0--x..0--x..3-1-'], 'B': ['0-xx0-xx0-x3-x5-', '0-xx0-xx0-x7-x5-'], 'C': ['0-----------1---', 'xxx.xxx.xxx.6-5-'], 'D': ['xx0xx0xx0xx0x3x5', 'xx0xx0xx0xx0x7x6']},
                 beats={'A': [groove(k='X..x..X..x..X.X.', s='........X.......', n='x...x...x...x...'), groove(k='X..x..X..x....X.', s='........X...x...', n='x...x...x...x...')], 'B': [PUNK, BREAK[0]], 'C': [HALF], 'D': [DOUBLE, BREAK[1]], 'q': [TICK],
                        'r': [groove(s='x.x.x.x.xxxxxxxx', k='X...X...X...X...')]},
                 stutter=[(7.25, .75, 18, -7), (15.5, .5, 12, 8), (23.25, .75, 24, 12), (39.5, .5, 16, -9)],
                 lead=[(8, 'C#5:1.5 F#5:1.5 A5:1 E5:3 C#5:1 B4:1.5 E5:1.5 G#5:1 F#5:2 D5:2 A5:1.5 F#5:1.5 D5:1 C#5:2 E5:2 D5:1.5 B4:1.5 G#4:1 C#5:3 -:1', 60 / 160),
                       (32, 'F#5:3 A5:1 G#5:3 B5:1 A5:2 C#6:2 E6:4 D6:3 B5:1 C#6:4 B5:2 G5:2 G#5:3 -:1', 60 / 160), (40, 'F#5:2 A5:2 B5:2 G#5:2 C#6:3 A5:1 F#5:4 A5:2 F#5:2 D5:2 B4:2 C#5:4 F5:3 -:1', 60 / 160)]),
    # Un duel : tout va très vite, puis plus rien pendant un temps et demi. C'est là qu'il frappe.
    'boss-lame': dict(orchestra=rg.boss_lame, gain=0.9, steps=16, step=60 / 158 / 4, marks=(8, 24), plan='Am Am F F Dm Dm E E Am Am C C F G E E Dm Dm Am Am Bb Bb E E Am C F G Am F E E', form='AAAA AAAA BBBB BBBB CCCC CCCC DDDD DDDD',
                 stop={7: 10, 15: 10, 23: 10, 31: 10},
                 riffs={'A': ['xxxx0-xxxx3-xx5-', 'xxxx0-xxxx7-5-3-'], 'B': ['0--xxxxx0--x5-3-', '0--xxxxx7--x5-3-'], 'C': ['x.0-x.0-x.0-1-0-', 'x.0-x.0-x.0-6-5-'], 'D': ['xx0-xx0-xx3-xx5-', 'xx0-xx0-xx7-5-3-']},
                 beats={'A': [groove(k='X.xxX.xxX.xxX.xx', s='....X.......X...', h='x.x.x.x.x.x.x.x.')], 'B': [PUNK], 'C': [BREAK[0], groove(k='X.X.......X.....', s='....X..x......X.', h='x.x.x.x.x.x.x.x.')], 'D': [DOUBLE, BLAST]},
                 lead=[(16, 'A5:2 F5:1 D5:1 F5:2 A5:2 G5:1.5 E5:.5 C5:2 E5:4 F5:2 D5:1 Bb4:1 D5:2 F5:2 E5:1 G#5:1 B5:2 E5:1.5 -:2.5', 60 / 158),
                       (24, 'E5:3 A5:1 G5:3 E5:1 F5:3 A5:1 B5:3 G5:1 C6:3 A5:1 A5:2 F5:2 G#5:2 B5:2 E5:1.5 -:2.5', 60 / 158), (24, 'C5:3 E5:1 E5:3 C5:1 A4:3 C5:1 G5:3 D5:1 E5:3 C5:1 F5:2 C5:2 E5:2 G#5:2 G#4:1.5 -:2.5', 60 / 158, 'second')]),
    # Toute la salle bat avec lui.
    'boss-coeur': dict(orchestra=rg.boss_coeur, gain=1.0, steps=16, step=60 / 148 / 4, marks=(16, 24), plan='Dm Bb F C Dm Gm A A Dm Bb F C Dm Gm A A D#m B F# C# D#m G#m A# A# Bb C Dm F Gm Dm A Dm Dm Bb F C Dm Gm A A', form='AAAA AAAA BBBB BBBB CCCC CCCC DDDD DDDD EEEE EEEE',
                 riffs={'A': ['0-....0-..xxx.x.', '0-....0-..3-5-..'], 'B': ['0-xx.x0-xx.x5-3-', '0-xx.x0-xx.x7-5-'], 'C': ['xxx0-xxx0-xx1-0-', 'xxx0-xxx0-xx6-5-'], 'D': ['0-------0---0---'], 'E': ['0-xx0-xx0-xx0-xx', '0-xx0-xx5-xx3-xx']},
                 beats={'A': [groove(k='X.....X...x...x.', s='........X.......', _3='X..X............')], 'B': [groove(k='X..x..X...X..x..', s='....X.......X...', o='x...x...x...x...')], 'C': [groove(k='xxx.xxx.xxx.xxx.', s='........X.......', n='x...x...x...x...')],
                        'D': [groove(k='X.xxX.xxX.xxX.xx', s='....X.......X...', r='x.x.x.x.x.x.x.x.')], 'E': [DOUBLE]},
                 stutter=[(23.5, .5, 14, 7)],
                 lead=[(24, 'D5:2 F5:2 G5:2.5 F5:.5 E5:1 F5:1.5 E5:.5 D5:2 C5:2 A4:2 Bb4:2 D5:2 A4:3 G4:.5 F4:.5 E4:2 G4:1 E4:1 D4:4', 60 / 148),
                       (32, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 G4:3 E4:1 F4:2 A4:2 Bb4:2 A4:1 G4:1 A4:4 C#5:3 -:1', 60 / 148), (32, 'F5:3 A5:1 Bb5:2.5 A5:.5 F5:1 F5:3 C5:1 C5:3 G4:1 A4:2 D5:2 D5:2 D5:1 Bb4:1 E5:4 E5:3 -:1', 60 / 148, 'second')]),
    # Elle berce, mais le vent est en fer. Un galop à six-huit.
    'boss-vents': dict(orchestra=tr.boss_vents, gain=1.0, steps=12, step=60 / 336 / 2, marks=(16, 32), plan='Am Am Em Em F F E E Am Em Dm G F C E Am Am Em F G C Dm E E Dm Dm Am Am Bb Bb E E Am Em F G F C E Am F G Am Am Dm F E E Am Em F G C F E Am Am Em F G Dm F E E',
                 form='AAAA AAAA BBBB BBBB CCCC CCCC AAAA AAAA DDDD DDDD DDDD DDDD qqqq qqqq qqqq qqrr',
                 riffs={'A': ['0-x.xx0-x.xx', '0-x.xx3-5-3-'], 'B': ['0-----x.x.x.', '0-----7---5-'], 'C': ['xxxxxx0-3-5-', 'xxxxxx0-5-3-'], 'D': ['0-xx0-xx0-xx', '0-xx7-xx5-3-']},
                 beats={'A': [groove(k='X...x.X...x.', s='......X.....', h='x.x.x.x.x.x.')], 'B': [groove(k='X...X...X...', s='......X.....', o='x.....x.....', g='...x.....x.x')], 'C': [groove(k='xxxxxxxxxxxx', s='......X.....', n='x.....x.....')],
                        'D': [groove(k='X.xxX.xxX.xx', s='......X.....', b='x...x...x...')], 'q': [groove(h='x.....o.....')], 'r': [groove(s='x.x.x.xxxxxx', k='X.....X.....')]},
                 lead=[(16, 'A5:2 C6:2 B5:2 E5:6 F5:2 A5:2 C6:2 B5:6 E5:2 G5:2 C6:2 A5:4 F5:2 E5:2 G#5:2 B5:2 E5:6', 60 / 336),
                       (32, 'A4:2 C5:2 B4:2 E4:6 A4:2 C5:2 D5:2 B4:6 F5:4 E5:2 G5:6 G#5:3 B5:3 A5:6 A5:4 F5:2 G5:4 D5:2 E5:4 C5:2 A4:6 F5:3 A5:3 C6:4 A5:2 G#5:6 B5:6', 60 / 336)]),
    # Une machine à quatorze dents, réglée au quart de poil.
    'boss-rouage': dict(orchestra=tr.boss_rouage, gain=0.95, steps=14, step=60 / 312, marks=(8, 16), plan='Cm Cm Ab G Cm Fm Db G Cm Eb Ab G Fm Db G Cm Cm Bb Ab G Cm Eb Fm Db G G', form='AAAA AAAA BBBB BBBB CCCC CCCC DD',
                 riffs={'A': ['x.x.0-xx.x.3-x', 'x.x.0-xx.x.5-3'], 'B': ['0-xx0-x0-xx3-x', '0-xx0-x7-xx5-3'], 'C': ['0--x5-x0--x3-x', '0--x7-x5--x3-1'], 'D': ['xxxxxxxxxxxxxx']},
                 beats={'A': [groove(k='X...X..X...X..', s='....X......X..', h='xxxxxxxxxxxxxx')], 'B': [groove(k='X.x.x.xX.x.x.x', s='....X......X..', b='x...x..x...x..')], 'C': [groove(k='xxxxxxxxxxxxxx', s='....X......X..', n='x...x..x...x..')], 'D': [groove(k='x.x.x.x.x.x.x.', s='x...x..x.x.xxx')]},
                 lead=[(16, 'C5:7 D5:3.5 F5:3.5 Eb5:3.5 C5:3.5 B4:3.5 D5:3.5 G5:5.5 Eb5:1.5 G5:3.5 Bb5:3.5 Ab5:3.5 F5:3.5 Db5:3.5 F5:3.5 G5:7 B5:5 -:2', 60 / 156)]),
    # Une usine la nuit. On frappe la tôle, trois, trois, deux.
    'boss-ville': dict(orchestra=tr.boss_ville, gain=1.0, steps=16, step=60 / 124 / 4, marks=(8, 28), plan='Bm Bm Bm Bm G G F# F# Bm Bm Em Em C C F# F# Bm D G Em C#o F# Bm F# Em Em Bm Bm C C#o F# F# Bm G F# F#', form='qqqq AAAA BBBB BBBB CCCC CCCC qqrr DDDD DDDD',
                 riffs={'A': ['0--x..0--x..0-x.', '0--x..0--x..1-0-'], 'B': ['0--xxx0--xxx0-xx', '0--xxx5--xxx3-xx'], 'C': ['x.xxx.0-x.xxx.3-', 'x.xxx.0-x.xxx.1-'], 'D': ['xxxxxx0-xxxxxx3-', 'xxxxxx0-xxxx7-5-']},
                 beats={'A': [groove(k='X..X..X.X..X..X.', s='....X.......X...', p='x.x.x.x.x.x.x.x.')], 'B': [groove(k='X..X..X.X.xX..X.', s='....X.......X...', n='x..x..x.x..x..x.')], 'C': [BREAK[0], groove(k='X.x..xX...xX..x.', s='....X..x.x..X..x', h='xxxxxxxxxxxxxxxx')],
                        'D': [groove(k='xxxxxxxxxxxxxxxx', s='....X.......X..x', n='x...x...x...x...')], 'q': [groove(k='X..X..X.........', h='............x.xx')], 'r': [groove(s='x...x...x.x.xxxx', k='X..X..X.X..X..X.')]},
                 stutter=[(15.5, .5, 16, -10), (27.5, .5, 24, 12)],
                 lead=[(16, 'D5:1.5 F#5:1.5 B5:1 A5:3 F#5:1 G5:1.5 F#5:1.5 D5:1 E5:3 B4:1 G5:1.5 E5:1.5 C#5:1 F#5:3 A#5:1 B5:4 A#5:3 -:1', 60 / 124), (28, 'C6:3 G5:1 B5:2 E5:2 A#5:4 F#5:4 D6:3 B5:1 B5:2 G5:2 A#5:4 C#6:3 -:1', 60 / 124)]),
    # Le cirque : la guitare fait « ka » pendant que le tuba fait « oum ».
    'boss-theatre': dict(orchestra=tr.boss_theatre, gain=1.05, steps=8, step=60 / 168 / 4, marks=(32, 64), plan=' '.join(['Em Em Am Am B B Em Em Em Em C C B B Em Em'] * 2 + ['Am Am D D G G C C Am Am Em Em B B Em Em', 'F F Bb Bb F F C C Fm Fm C C B B B B', 'Em Em Am Am B B Em Em Em Em C C B B Em Em', 'Em B Em B Em Em B B']),
                 form='A' * 16 + 'B' * 16 + 'C' * 16 + 'D' * 16 + 'E' * 16 + 'DDDDDDDD',
                 riffs={'A': ['..0...0.', '..0...0.', '..0...0.', '..0.0.0.'], 'B': ['x.0.x.0.', 'x.0.x.0.', 'x.0.x.0.', 'x.0.7.5.'], 'C': ['0-xx0-xx', '0-xx5-3-'], 'D': ['0-------', '--------', 'xxxxxxxx', 'xxxx7-5-'], 'E': ['x.0.x.0.', 'xx0.xx0.']},
                 beats={'A': [groove(k='X...X...', s='..x...x.', p='..x...x.')], 'B': [groove(k='X...X...', s='..X...X.', h='x.x.x.x.')], 'C': [groove(k='X.xxX.xx', s='..X...X.', o='x...x...')], 'D': [groove(k='xxxxxxxx', s='....X...', n='x...x...')], 'E': [groove(k='X.X.X.X.', s='.X.X.X.X', r='x.x.x.x.')]},
                 lead=[(64, 'E5:.5 F#5:.5 G5:.5 E5:.5 B5:1 B5:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 A5:1 E5:1 F#5:.5 G5:.5 A5:.5 F#5:.5 D#5:1 B4:1 E5:.5 G5:.5 F#5:.5 D#5:.5 E5:1 -:1 E5:.5 F#5:.5 G5:.5 E5:.5 B5:1 B5:.5 A5:.5 C6:.5 E6:.5 D6:.5 C6:.5 B5:.5 A5:.5 G5:1 A5:.5 F#5:.5 D#5:.5 F#5:.5 B5:1 D#5:1 E5:.5 B4:.5 G4:.5 B4:.5 E5:1 -:1', 60 / 168),
                       (48, 'F5:3 A5:1 D6:2 Bb5:2 A5:3 F5:1 G5:4 Ab5:3 F5:1 G5:2 E5:2 F#5:2 A5:2 B5:3 -:1', 60 / 168)]),
    # Ton thème, celui de l'écran-titre, joué par celui que tu étais.
    'boss-hier': dict(orchestra=tr.boss_hier, gain=1.05, steps=16, step=60 / 148 / 4, marks=(12, 28), plan='Dm Dm Dm Dm Dm Bb F C Dm Gm A A Dm Bb F C Dm Gm Eb A Am Am E E Am Am E E Bb C Dm F Gm Eb A A Dm Bb F C Dm Gm A A', form='hhhh AAAA AAAA BBBB BBBB .... ..rr CCCC CCCC DDDD DDDD',
                 riffs={'h': ['0---0---0---0---', 'xxxxxxxxxxxxxxxx'], 'A': ['0-xx0-xx0-xx5-3-', '0-xx0-xx0-xx7-5-'], 'B': ['0-------xxxx3-5-', '0-------xxxx7-5-'], 'C': ['0--0--0-xxxx0-0-', '0--0--0-xxxx5-3-'], 'D': ['0-xx0-xx0-xx0-xx', '0-xx0-xx7-xx5-3-']},
                 beats={'h': [groove(k='X...X...X...X...', s='X...X...X...X...'), groove(k='X.x.X.x.X.x.X.x.', h='x.x.x.x.x.x.x.x.')], 'A': [groove(k='X.xxX.xxX.xxX.xx', s='....X.......X...', o='x...x...x...x...')], 'B': [PUNK], 'C': [groove(k='X..X..X.xxxxX.X.', s='....X.......X...', n='x..x..x.....x.x.')], 'D': [DOUBLE],
                        'r': [groove(s='x.x.x.x.xxxxxxxx', k='X...X...X...X...')]}, plain='qh',
                 lead=[(12, 'D5:3 A4:1 F4:2.5 G4:.5 A4:1 Bb4:3 D5:1 E5:3 G5:1 F5:2 D5:2 C5:2 D5:1 E5:1 C#5:4 E5:4', 60 / 148), (28, 'Bb5:4 C6:4 D6:4 C6:4 Bb5:3 A5:1 G5:4 C#6:4 A5:4', 60 / 148),
                       (36, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 G4:3 E4:1 F4:2 A4:2 Bb4:2 A4:1 G4:1 A4:4 C#5:3 -:1', 60 / 148), (36, 'F5:3 A5:1 Bb5:2.5 A5:.5 F5:1 F5:3 C5:1 C5:3 G4:1 A4:2 D5:2 D5:2 D5:1 Bb4:1 E5:4 E5:3 -:1', 60 / 148, 'second')]),
    # Une marche de mineurs, à cinq temps : le dernier, c'est la pioche.
    'boss-fosse': dict(orchestra=pr.boss_fosse, gain=0.9, steps=20, step=60 / 132 / 4, marks=(12, 20), plan='Em Em Em F Em Em Em G Am C E E Em Em C C Dm Dm Am E Em F G F Em Bb Am E Em F G Am F E', form='AAAA AAAA BBBB CCCC CCCC DDDD DDDD EEEE EE',
                 riffs={'A': ['0---0---0---x.x.0-1-', '0---0---0---x.x.3-1-'], 'B': ['0---xxxx0---xxxx0-0-', '0---xxxx3---xxxx5-3-'], 'C': ['x.xxx.xx0---x.xx0-3-', 'x.xxx.xx0---x.xx7-5-'], 'D': ['0-xx0-xx0-xx0-xx5-3-', '0-xx0-xx0-xx7-xx6-5-'], 'E': ['xxxxxxxxxxxxxxxx0---']},
                 beats={'A': [groove(k='X...x...X...x.x.X...', s='....X.......X.......', b='x...x...x...x...x...')], 'B': [groove(k='X.x.X.x.X.x.X.x.X...', s='....X.......X...X...', o='x...x...x...x...x...')], 'C': [groove(k='X..xx..xX...x..xX...', s='........X.......X...', n='x...x...x...x...x...')],
                        'D': [groove(k='xxxxxxxxxxxxxxxxxxxx', s='....X.......X...X...', b='x...x...x...x...x...')], 'E': [groove(k='xxxxxxxxxxxxxxxxX...', s='................X...', n='X...............X...')]}),
    # La montagne marche dans la mer.
    'boss-mer': dict(orchestra=pr.boss_mer, gain=1.0, steps=14, step=60 / 152 / 2, marks=(16, 32), plan='Am Am Am Am F F E E Am Am Dm Dm Bb Bb E E C G Am F Dm Bb E E Am Am Eb Eb Dm Dm E E Am C F G Am C Dm E F F E E', form='AAAA AAAA BBBB BBBB CCCC CCCC HHHH HHHH DDDD DDDD DDDD',
                 riffs={'A': ['0-------x...3-', '0-------x...1-'], 'B': ['0---xx0---xx3-', '0---xx0---xx5-'], 'C': ['0-xx0-xx0-xx3-', '0-xx0-xx7-xx5-'], 'H': ['0-------------', 'xx.xx.xx.xx.1-'], 'D': ['0-xx0-xx0-xx0-', '0-xx0-xx5-xx3-']},
                 beats={'A': [groove(k='X.......x.x...', s='........X.....', n='x...x...x...x.')], 'B': [groove(k='X...x.X...x.x.', s='....X.......X.', b='x...x...x...x.')], 'C': [groove(k='X.xxX.xxX.xxX.', s='....X.......X.', o='x...x...x...x.')], 'H': [groove(k='X.......X.....', s='........X.....', _3='X.x.......x.x.')],
                        'D': [groove(k='xxxxxxxxxxxxxx', s='....X.......X.', n='x...x...x...x.')]}),
    # Une valse qu'on danse avec des coudes.
    'boss-corons': dict(orchestra=pr.boss_corons, gain=1.0, steps=6, step=60 / 186 / 2, marks=(32, 64), plan='Am Am E E Am Am Dm Dm Am Am E E F E Am Am C C G G C C F F Dm Dm Am Am B B E E F F Bb Bb F F A A Dm Dm Bb Bb E E E E Am Am E E Am Am Dm Dm Am Am E E F E Am Am F F C C Dm Dm Am Am Bb Bb F F E E E E', form='A' * 16 + 'B' * 16 + 'C' * 16 + 'B' * 16 + 'D' * 16,
                 riffs={'A': ['0-0.0.', 'x.0.0.'], 'B': ['0-xx0-', '0-xx5-', '0-xx0-', '0-7-5-'], 'C': ['0-----', '--xxxx'], 'D': ['0-xx0-', 'xx0-xx']},
                 beats={'A': [groove(k='X.....', s='..x.x.', h='x.x.x.')], 'B': [groove(k='X..x..', s='..X.X.', o='x.....'), groove(k='X..x.x', s='..X.X.', h='x.x.x.')], 'C': [groove(k='X.x.x.', s='....X.', n='x.....'), groove(k='x.x.x.', s='..X...', n='x.....')], 'D': [groove(k='xxxxxx', s='..X...', b='x.x.x.'), groove(k='xxxxxx', s='X...X.', b='x.x.x.')]},
                 lead=[(64, 'A5:6 G5:6 F5:6 E5:6 D5:3 F5:3 A5:6 G#5:6 B5:5 -:1', 60 / 186)]),
    # Elle crie. On ne chante pas par-dessus une petite fille qui crie : on crie avec elle.
    'boss-clocher': dict(orchestra=pr.boss_clocher, gain=1.05, steps=20, step=0.1, marks=(20, 36), plan='Am Am Am Am F G Am Am Dm Dm F E Am G F C Dm Am E E Am F C G Dm Am Bb E Am Am F F C C G G Dm F Am C Dm F E E Am F Bb E', form='AAAA BBBB BBBB CCCC CCCC DDDD DDDD .... ..rr EEEE EEEE EEEE',
                 riffs={'A': ['0---------0---------', 'xxxxxxxxxxxxxxxxxxxx'], 'B': ['0-xx0-xx0-0-xx0-xx3-', '0-xx0-xx0-0-xx5-xx3-'], 'C': ['0-----xxxx0-----xxxx', '0-----xxxx5-----3---'], 'D': ['xx0-xx0-xxxx0-xx0-xx', 'xx0-xx0-xxxx7-xx5-3-'], 'E': ['0-xx0-xx0-0-xx0-xx0-', '0-xx7-xx5-0-xx7-xx5-']},
                 beats={'A': [groove(k='X...x.....X...x.....', s='..........X.........', n='X.........X.........')], 'B': [groove(k='X.xxX.xxX.X.xxX.xxX.', s='....X.........X.....', h='x.x.x.x.x.x.x.x.x.x.')], 'C': [groove(k='X..x..x...X..x..x...', s='....X..x......X..x..', r='x.x.x.x.x.x.x.x.x.x.')], 'D': [groove(k='xxxxxxxxxxxxxxxxxxxx', s='....X.........X.....', n='x...x...x.x...x...x.')],
                        'E': [groove(k='xxxxxxxxxxxxxxxxxxxx', s='....X...X.....X...X.', b='x.x.x.x.x.x.x.x.x.x.')], 'r': [groove(s='x.x.x.x.x.xxxxxxxxxx', k='X....X....X....X....')]},
                 lead=[(36, 'D5:1 F5:1 A5:1.5 F5:1.5 A5:2.5 C6:2.5 E5:1 A5:1 C6:3 G5:2.5 E5:2.5 F5:1 A5:1 D6:3 C6:2.5 A5:2.5 B5:5 G#5:5 C6:2.5 A5:2.5 A5:2.5 F5:2.5 D6:2.5 Bb5:2.5 B5:4 -:1', 0.4)]),
    # Rien. Rien. Rien. Et tout d'un coup, tout.
    'boss-mure': dict(orchestra=pr.boss_mure, gain=1.0, steps=16, step=60 / 144 / 4, marks=(8, 28), plan='Em Em Em F Em Em F E Em Em Am Am F F E E Bb Bb Am Am F F E E Em Em Em F Em Em C Dm F F Am Am Bb Bb E E', form='...r AAAA BBBB BBBB CCCC CCCC ...r DDDD DDDD DDDD',
                 riffs={'A': ['0-......xxxx0-..', '0-......xxxx1-0-'], 'B': ['0--x..0--x..x.x.', '0--x..5--x..3.1.'], 'C': ['0-xxxx0-xxxx3-5-', '0-xxxx0-xxxx6-5-'], 'D': ['0-xx0-xx0-xx3-1-', '0-xx0-xx7-xx5-3-']},
                 beats={'A': [groove(k='X.......xxxxX...', s='............X...', n='X...........x...')], 'B': [groove(k='X..x..X..x..X.x.', s='....X.......X...', o='x...x...x...x...')], 'C': [BREAK[0], groove(k='X.xxxxX.xxxxX.X.', s='....X.......X...', n='x...x...x...x...')], 'D': [BLAST, DOUBLE], 'r': [groove(s='o.o.x.x.xxxxXXXX')]}, plain='qr',
                 stutter=[(15.5, .5, 16, 12), (23.5, .5, 20, -12)],
                 lead=[(28, 'G5:3 F5:1 E5:4 G5:3 C6:1 A5:4 C6:3 A5:1 F5:4 E5:2 A5:2 C6:4 D6:3 Bb5:1 F5:4 G#5:2 B5:2 D6:3 -:1', 60 / 144)]),
    # Deux guitares, une par main. Chacune finit la phrase de l'autre, puis elles frappent ensemble.
    'boss-envers': dict(orchestra=pr.boss_envers, gain=1.0, steps=16, step=60 / 138 / 4, marks=(16, 28), plan='Cm Cm Cm Cm Ab Ab Fm G Cm Eb Ab Bb Fm Cm Db G Eb Eb Bb Bb Cm Cm Fm G Cm Cm Fm Fm Db Db G G Cm Ab Eb Bb Fm Db G G', form='AAAA AAAA BBBB BBBB CCCC CCCC .... DDDD DDDD DDDD',
                 sides=lambda i, p: ('left', 'right') if p == 'D' else ('left',) if i % 2 == 0 else ('right',),
                 riffs={'A': ['0-xx0-xx3-5-7-5-', '7-xx7-xx5-3-1-0-'], 'B': ['0--x0--xx.xx3-5-', '5--x3--xx.xx1-0-'], 'C': ['xx0-xx3-xx5-xx7-', 'xx7-xx5-xx3-xx0-'], 'D': ['0-xx0-xx0-xx3-5-', '7-xx5-xx3-xx1-0-']},
                 beats={'A': [groove(k='X..x..X...x.x...', s='....X.......X...', h='x.x.x.x.x.x.x.x.')], 'B': [BREAK[0], BREAK[1]], 'C': [HALF, groove(k='x.x.x.x.x.x.x.x.', s='....X.......X...', n='x...x...x...x...')], 'D': [DOUBLE]},
                 lead=[(28, 'Db5:2 F5:2 Ab5:4 B5:2 G5:2 D5:4 Eb5:3 G5:1 Ab5:4 Bb5:3 G5:1 D5:4 C5:2 F5:2 Ab5:2 Db6:2 D6:4 B5:3 -:1', 60 / 138)]),
    # Un pas. Un pas. Un pas. Plus lent que tous les autres, et plus lourd que tous les autres ensemble.
    'boss-silence-1': dict(orchestra=pr.boss_silence_1, gain=1.15, steps=16, step=60 / 84 / 4, marks=(8, 16), deep=True, plan='Dm Dm Dm Dm Dm Bb F Gm Dm Dm Gm F Gm Eb A A Dm F C Gm Bb Eb A A Gm Bb Eb A', form='AAAA AAAA BBBB BBBB CCCC CCCC CCCC',
                 riffs={'A': ['0-------0-------', '0-------0---1---'], 'B': ['0-----xx0-----xx', '0-----xx0---3-1-'], 'C': ['0---xxxx0---xxxx', '0---xxxx7---5-3-']},
                 beats={'A': [groove(k='X.......X.....x.', s='....X.......X...', _3='X.......X.......')], 'B': [groove(k='X.....xxX.....xx', s='....X.......X...', n='x...x...x...x...')], 'C': [groove(k='X.x.xxxxX.x.xxxx', s='....X.......X...', b='x.x.x.x.x.x.x.x.')]}),
    # Il court. Tous ceux qu'il a pris courent avec lui.
    'boss-silence-2': dict(orchestra=pr.boss_silence_2, gain=1.05, steps=16, step=60 / 156 / 4, marks=(16, 32), plan='Dm Dm Dm Dm Bb Bb C C Dm Dm Gm Gm Eb Eb A A Dm C Bb F Gm Dm Eb A Am F C E Am F E E Dm Bb Gm A Dm F Eb A Bb C Dm F Gm Eb A A', form='AAAA AAAA BBBB BBBB CCCC CCCC BBBB BBBB DDDD DDDD EEEE EEEE',
                 riffs={'A': ['xxxx0-xxxx0-3-1-', 'xxxx0-xxxx0-5-3-'], 'B': ['0-xx.x0-xx.x3-5-', '0-xx.x0-xx.x7-5-'], 'C': ['0---xxxx0---xxxx', '0---xxxx7---5-3-'], 'D': ['0-xx0-xx0-xx0-xx', '0-xx0-xx7-xx5-3-'], 'E': ['0-------xxxx0-0-', '0-------xxxx5-3-']},
                 beats={'A': BREAK, 'B': [groove(k='X..x..X...X..x..', s='....X.......X...', g='.......x.x.....x', r='x.x.x.x.x.x.x.x.')], 'C': [groove(k='X...xxxxX...xxxx', s='....X.......X...', n='x...x...x...x...')], 'D': [DOUBLE, BLAST], 'E': [DOUBLE]},
                 stutter=[(7.5, .5, 14, 7), (15.5, .5, 16, -8), (31.5, .5, 20, 12)],
                 lead=[(32, 'F5:4 D6:4 Bb5:4 C#6:4 D6:4 A5:4 G5:4 E5:4 D6:3 F6:1 E6:4 F6:3 D6:1 C6:4 D6:2 Bb5:2 G5:4 A5:4 C#6:3 -:1', 60 / 156), (32, 'D5:1 F5:1 A5:2 D5:2 F5:2 Bb4:1 D5:1 G5:2 A5:1 E5:1 C#5:2 D5:1 F5:1 A5:2 C6:2 A5:2 G5:2 Bb5:2 A5:3 -:1', 60 / 156, 'second')]),
}


def score(name):
    sheet = {'name': name, **SHEETS[name]}
    band = play(sheet)
    return band.over(sheet['orchestra'](), sheet['gain'], duck=0.42)


if __name__ == '__main__':
    for name in sys.argv[2:] or SHEETS:
        write(name, master(score(name), -17), loop=True)
        bar = SHEETS[name]['steps'] * SHEETS[name]['step']
        print(name, 'reprises', [round(b * bar, 3) for b in SHEETS[name]['marks']], flush=True)
