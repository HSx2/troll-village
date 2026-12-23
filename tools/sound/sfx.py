# The effects of "עולם הטרולים", made of the same instruments and the same five notes (C D E G A) as the music, so an effect never
# sounds out of tune over a tune. What a child hears a hundred times in a round (tap, right) is very short and soft; "wrong" is two
# low soft notes that step down (the "uh-oh" of a playground), never a buzzer. The four stingers are the motif of the theme.
import numpy as np
import synth as S
from synth import Mix, SR

P5 = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]  # C5 D5 E5 G5 A5 C6 D6 E6 G6 A6 C7: the ladder that "right" and the stars climb
ROOM = dict(rt60=0.7, seconds=0.9, seed=31)


def _mix(seconds, seed):
    return Mix(seconds, loop=False, seed=seed, tail=0.0)


def _end(m, at, fade=0.12):
    """The sound is over at `at` seconds: a soft fade, so a file is as short as the game needs."""
    k0, k1 = int((at - fade) * SR), int(at * SR)
    for buf in m.stems.values():
        buf[k0:k1] *= (0.5 * (1 + np.cos(np.linspace(0, np.pi, k1 - k0))))[:, None]
        buf[k1:] = 0


def tap(seed=101):
    """Every button: a small wooden 'tok' on G5, 60 ms."""
    m = _mix(0.07, seed)
    m.note('a', 'woodblock', 'G5', 0.0, 0.05, 0.55)
    m.put('a', S.marimba(S.hz('G5'), 0.1, 0.5, m.rng, soft=True)[:int(0.06 * SR)], 0.0, 0.5)
    m.log.append(('a', 'marimba', 79, 0.0, 0.06, 0.5))
    _end(m, 0.065, 0.03)
    return m, {'a': (0, None)}, None


def pop(seed=102):
    """A choice that takes you somewhere, a pet that hops: a bubble that jumps from E5 to A5 (the jump of the motif)."""
    m = _mix(0.17, seed)
    m.put('a', S.glide(S.hz('E5'), S.hz('A5'), 0.10, 0.8), 0.0)
    m.note('a', 'kalimba', 'A5', 0.075, 0.1, 0.3, gain=0.5)
    _end(m, 0.165, 0.06)
    return m, {'a': (0, None)}, None


def whoosh(seed=103):
    """One screen leaves and the next comes: air moving from low to high, a quarter of a second, very soft."""
    m = _mix(0.27, seed)
    n = int(0.26 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for (lo, hi), c in zip(((350, 800), (800, 1800), (1800, 4000)), (0.07, 0.12, 0.17)):
        x += S._band_noise(n, lo, hi, m.rng) * np.exp(-0.5 * ((t - c) / 0.05) ** 2)
    m.put('a', x * 0.5, 0.0)
    _end(m, 0.265, 0.04)
    return m, {'a': (0, None)}, None


def giggle(seed=104):
    """A troll giggles: four quick whistled notes that climb (C6 D6 E6 G6), each one sliding up onto its pitch, with a tiny kalimba under them."""
    m = _mix(0.46, seed)
    for k, p in enumerate(('C6', 'D6', 'E6', 'G6')):
        m.note('a', 'whistle', p, k * 0.085, 0.062, 0.75 + 0.05 * k, bend=-140)
        m.note('b', 'kalimba', p, k * 0.085 + 0.02, 0.1, 0.35)
    _end(m, 0.45, 0.08)
    return m, {'a': (0, -18), 'b': (-6, -18)}, ROOM


def right(c, seed=110):
    """A right answer: two marimba notes going up and a small bell above them. c (0 to 6) is how many in a row: every step the three
    notes start one step higher on the ladder C D E G A."""
    m = _mix(0.5, seed + c)
    m.note('a', 'marimba', P5[c], 0.0, 0.2, 0.62)
    m.note('a', 'marimba', P5[c + 2], 0.075, 0.2, 0.7)
    m.note('b', 'glock', P5[c + 4], 0.15, 0.3, 0.5)
    _end(m, 0.49, 0.2)
    return m, {'a': (0, -20), 'b': (-7, -16)}, ROOM


def wrong(seed=120):
    """A wrong answer, or a door that is still closed: G4 then E4 on a soft marimba, 'uh-oh'. Low, round, no buzz."""
    m = _mix(0.46, seed)
    m.note('a', 'marimba', 'G4', 0.0, 0.2, 0.55, soft=True)
    m.note('a', 'marimba', 'E4', 0.14, 0.3, 0.5, soft=True)
    _end(m, 0.45, 0.18)
    return m, {'a': (0, -20)}, ROOM


def star(i, seed=130):
    """One star lands, one firework, one number of the countdown: a single bell. i (0 to 9) is the step of the ladder, C5 to A6."""
    m = _mix(0.46, seed + i)
    m.note('a', 'glock', P5[i], 0.0, 0.3, 0.7)
    m.note('b', 'kalimba', P5[i], 0.0, 0.3, 0.5)
    _end(m, 0.45, 0.22)
    return m, {'a': (0, -15), 'b': (-5, -18)}, ROOM


def hatch(seed=140):
    """An egg opens: three small cracks of wood, the troll rises (E5 sliding up to A5, the jump of the motif), and lands with a sparkle."""
    m = _mix(0.95, seed)
    for t, p, v in ((0.0, 'G5', 0.6), (0.10, 'C6', 0.7), (0.17, 'G5', 0.55), (0.23, 'E6', 0.75)):
        m.note('c', 'woodblock', p, t, 0.05, v)
        m.note('c', 'shaker', None, t, 0.015, v * 0.6)
    m.put('a', S.glide(S.hz('E5'), S.hz('A5'), 0.20, 0.8, shape=1.6), 0.28)
    m.note('b', 'kalimba', 'A5', 0.48, 0.4, 0.75)
    m.note('b', 'glock', 'E6', 0.49, 0.4, 0.6)
    m.note('b', 'glock', 'C7', 0.57, 0.3, 0.4)
    _end(m, 0.94, 0.3)
    return m, {'a': (-3, -16), 'b': (0, -13), 'c': (-4, -18)}, ROOM


def _strum(m, stem, notes, t, vel, ring=0.9):
    for k, p in enumerate(notes):
        m.note(stem, 'ukulele', p, t + k * 0.016, ring, vel * (1 - 0.05 * k))


def win(seed=150):
    """A new troll, a race that starts, a victory: the whole motif, quick (E E A G), and home to C with a strummed chord."""
    m = _mix(1.5, seed)
    for t, p, v in ((0.0, 'E5', 0.7), (0.11, 'E5', 0.72), (0.22, 'A5', 0.85), (0.44, 'G5', 0.78)):
        m.note('a', 'marimba', p, t, 0.2, v)
        m.note('b', 'glock', S.midi(p) + 12, t + 0.004, 0.3, v * 0.7)
    for p in ('C5', 'E5', 'C6'):
        m.note('a', 'marimba', p, 0.66, 0.6, 0.8)
    m.note('b', 'glock', 'C6', 0.665, 0.6, 0.7)
    m.note('b', 'glock', 'G6', 0.70, 0.6, 0.55)
    _strum(m, 'u', ('G4', 'C4', 'E4', 'C5'), 0.655, 0.75)
    m.note('k', 'bass', 'C3', 0.66, 0.5, 0.7)
    _end(m, 1.49, 0.5)
    return m, {'a': (0, -14), 'b': (-6, -11), 'u': (-6, -15), 'k': (-8, None)}, ROOM


def levelup(seed=160):
    """A rank, a level, a new world: the hop climbing (C C G, E E C6: each jump higher than the one before) and a little rain of bells."""
    m = _mix(1.5, seed)
    for t, p, v in ((0.0, 'C5', 0.66), (0.09, 'C5', 0.68), (0.18, 'G5', 0.8), (0.36, 'E5', 0.7), (0.45, 'E5', 0.72), (0.54, 'C6', 0.88)):
        m.note('a', 'marimba', p, t, 0.2, v)
        m.note('b', 'glock', S.midi(p) + 12, t + 0.004, 0.3, v * 0.6)
    for k, p in enumerate(('E6', 'G6', 'C7')):
        m.note('b', 'glock', p, 0.74 + k * 0.065, 0.5, 0.6 - 0.04 * k)
    _strum(m, 'u', ('G4', 'C4', 'E4', 'C5'), 0.72, 0.72)
    m.note('k', 'bass', 'C3', 0.725, 0.5, 0.7)
    _end(m, 1.49, 0.5)
    return m, {'a': (0, -14), 'b': (-5, -11), 'u': (-6, -15), 'k': (-8, None)}, ROOM


def item(seed=170):
    """The chest opens, a thing is bought: the wooden lid (a small drum and a block), then bells run up G C E to A and land on G
    (the jump and the landing of the motif, high up)."""
    m = _mix(1.1, seed)
    m.note('c', 'bongo', 'C4', 0.0, 0.2, 0.8)
    m.note('c', 'woodblock', 'G5', 0.004, 0.05, 0.6)
    for t, p, v in ((0.10, 'G5', 0.6), (0.17, 'C6', 0.65), (0.24, 'E6', 0.7), (0.31, 'A6', 0.8), (0.47, 'G6', 0.7)):
        m.note('b', 'glock', p, t, 0.4, v)
        m.note('a', 'kalimba', S.midi(p) - 12, t + 0.004, 0.3, v * 0.8)
    _end(m, 1.09, 0.4)
    return m, {'a': (-4, -14), 'b': (0, -11), 'c': (-5, -18)}, ROOM


# name of the file -> (function, arguments). The level of each file is set by loudness (see make.py); how loud the game plays it is in index.html.
EFFECTS = {'tap': (tap, ()), 'pop': (pop, ()), 'whoosh': (whoosh, ()), 'giggle': (giggle, ()), 'wrong': (wrong, ()),
           'hatch': (hatch, ()), 'win': (win, ()), 'levelup': (levelup, ()), 'item': (item, ())}
for _c in range(7):
    EFFECTS['right_%d' % _c] = (right, (_c,))
for _i in range(10):
    EFFECTS['star_%d' % _i] = (star, (_i,))
