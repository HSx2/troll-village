# The effects of "עולם הטרולים": every one of them is a small musical gesture, played by the instruments of the tunes (marimba,
# kalimba, glockenspiel, music box, ukulele) on the five notes of the tunes (C D E G A), in the room of the camp tune. There is no
# imitation of a real thing in the set (no air, no bubble, no crack of wood, no voice) and no burst of noise: the only noise is the
# few milliseconds of mallet or pluck that every instrument has under its note. So an effect and the tune it sounds over are one band.
# What a child hears a hundred times in a round (tap, right) is very short and soft; "wrong" is two low soft notes that step down
# (the "uh-oh" of a playground), never a buzzer. The four stingers are the motif of the theme.
import synth as S
from synth import Mix

P5 = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]  # C5 D5 E5 G5 A5 C6 D6 E6 G6 A6 C7: the ladder that "right" and the stars climb
ROOM = dict(rt60=1.15, seed=7)  # the room of camp.mp3 itself (score.camp): the same impulse response, so the same space
# how much of each instrument goes to the room: the numbers of the tunes (score.LEVELS: melody -13, kalimba -11, bells -8, ukulele -15)
BAR, TINE, BELL, UKE = -13, -11, -8, -15


def _mix(seconds, seed):
    return Mix(seconds, loop=False, seed=seed, tail=0.0)


def _strum(m, stem, notes, t, vel, ring=0.9, gap=0.016):
    for k, p in enumerate(notes):
        m.note(stem, 'ukulele', p, t + k * gap, ring, vel * (1 - 0.05 * k))


# Every function returns (the mix, the level and the room send of every voice, the room, the share of the file that fades out at its end:
# the room rings to the end of the file and the fade closes it).

def tap(seed=101):
    """Every button: one soft marimba note, G5, played with the soft mallet. The quietest file of the set."""
    m = _mix(0.3, seed)
    m.note('a', 'marimba', 'G5', 0.0, 0.16, 0.5, soft=True)
    return m, {'a': (0, BAR)}, ROOM, 0.5


def pop(seed=102):
    """A choice that takes you somewhere, a pet that hops: two kalimba notes, E5 and at once A5 (the jump of the motif)."""
    m = _mix(0.4, seed)
    m.note('a', 'kalimba', 'E5', 0.0, 0.12, 0.55)
    m.note('a', 'kalimba', 'A5', 0.055, 0.22, 0.75)
    return m, {'a': (0, TINE)}, ROOM, 0.5


def whoosh(seed=103):
    """One screen leaves and the next comes: the ukulele is stroked once, upwards, softly (G4 C5 E5 A5: a C chord with its sixth,
    which sits on every chord of the tunes). It was moving air before; now the band turns the page."""
    m = _mix(0.5, seed)
    _strum(m, 'u', ('G4', 'C5', 'E5', 'A5'), 0.0, 0.5, ring=0.4, gap=0.022)
    return m, {'u': (0, UKE)}, ROOM, 0.5


def giggle(seed=104):
    """A troll giggles: five quick notes of the music box that bounce (E6 G6 E6 G6 A6) over a kalimba an octave below. No voice."""
    m = _mix(0.6, seed)
    for k, p in enumerate(('E6', 'G6', 'E6', 'G6', 'A6')):
        m.note('a', 'musicbox', p, k * 0.07, 0.12, 0.6 + 0.05 * k)
        m.note('b', 'kalimba', S.midi(p) - 12, k * 0.07 + 0.004, 0.1, 0.4 + 0.04 * k)
    return m, {'a': (0, BELL), 'b': (-5, TINE)}, ROOM, 0.4


def right(c, seed=110):
    """A right answer: two marimba notes going up and a small bell above them. c (0 to 6) is how many in a row: every step the three
    notes start one step higher on the ladder C D E G A."""
    m = _mix(0.6, seed + c)
    m.note('a', 'marimba', P5[c], 0.0, 0.2, 0.62)
    m.note('a', 'marimba', P5[c + 2], 0.075, 0.2, 0.7)
    m.note('b', 'glock', P5[c + 4], 0.15, 0.3, 0.5)
    return m, {'a': (0, BAR), 'b': (-7, BELL)}, ROOM, 0.4


def wrong(seed=120):
    """A wrong answer, or a door that is still closed: G4 then E4 on a soft marimba, 'uh-oh'. Low, round, no buzz."""
    m = _mix(0.6, seed)
    m.note('a', 'marimba', 'G4', 0.0, 0.2, 0.55, soft=True)
    m.note('a', 'marimba', 'E4', 0.14, 0.3, 0.5, soft=True)
    return m, {'a': (0, BAR)}, ROOM, 0.4


def star(i, seed=130):
    """One star lands, one firework, one number of the countdown: a single bell. i (0 to 9) is the step of the ladder, C5 to A6."""
    m = _mix(0.6, seed + i)
    m.note('a', 'glock', P5[i], 0.0, 0.3, 0.7)
    m.note('b', 'kalimba', P5[i], 0.0, 0.3, 0.5)
    return m, {'a': (0, BELL), 'b': (-5, TINE)}, ROOM, 0.4


def hatch(seed=140):
    """An egg opens: four knocks on the marimba (G5 C6 G5 E6), the troll climbs out on the kalimba (E5 G5 and up to A5, the jump of
    the motif) and lands with two bells. It was cracking wood and a slide before; now it is a tune of nine notes."""
    m = _mix(1.1, seed)
    for t, p, v in ((0.0, 'G5', 0.6), (0.10, 'C6', 0.7), (0.17, 'G5', 0.55), (0.23, 'E6', 0.75)):
        m.note('a', 'marimba', p, t, 0.1, v)
    for t, p, v in ((0.31, 'E5', 0.55), (0.385, 'G5', 0.62), (0.46, 'A5', 0.78)):
        m.note('b', 'kalimba', p, t, 0.3, v)
    m.note('c', 'glock', 'E6', 0.465, 0.4, 0.6)
    m.note('c', 'glock', 'C7', 0.56, 0.3, 0.4)
    return m, {'a': (-2, BAR), 'b': (0, TINE), 'c': (-3, BELL)}, ROOM, 0.35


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
    return m, {'a': (0, BAR), 'b': (-6, BELL), 'u': (-6, UKE), 'k': (-8, None)}, ROOM, 0.33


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
    return m, {'a': (0, BAR), 'b': (-5, BELL), 'u': (-6, UKE), 'k': (-8, None)}, ROOM, 0.33


def item(seed=170):
    """The chest opens, a thing is bought: two low soft marimba notes together (C4 and G4, the lid), then bells run up G C E to A and
    land on G (the jump and the landing of the motif, high up). The lid was a drum and a wood block before."""
    m = _mix(1.2, seed)
    m.note('c', 'marimba', 'C4', 0.0, 0.25, 0.75, soft=True)
    m.note('c', 'marimba', 'G4', 0.006, 0.2, 0.6, soft=True)
    for t, p, v in ((0.10, 'G5', 0.6), (0.17, 'C6', 0.65), (0.24, 'E6', 0.7), (0.31, 'A6', 0.8), (0.47, 'G6', 0.7)):
        m.note('b', 'glock', p, t, 0.4, v)
        m.note('a', 'kalimba', S.midi(p) - 12, t + 0.004, 0.3, v * 0.8)
    return m, {'a': (-4, TINE), 'b': (0, BELL), 'c': (-5, BAR)}, ROOM, 0.35


# name of the file -> (function, arguments). The level of each file is set by loudness (see make.py); how loud the game plays it is in index.html.
EFFECTS = {'tap': (tap, ()), 'pop': (pop, ()), 'whoosh': (whoosh, ()), 'giggle': (giggle, ()), 'wrong': (wrong, ()),
           'hatch': (hatch, ()), 'win': (win, ()), 'levelup': (levelup, ()), 'item': (item, ())}
for _c in range(7):
    EFFECTS['right_%d' % _c] = (right, (_c,))
for _i in range(10):
    EFFECTS['star_%d' % _i] = (star, (_i,))

# The instruments an effect may use: the pitched ones of the tunes. make.py refuses anything else (no noise maker, no imitation).
ALLOWED = ('marimba', 'kalimba', 'glock', 'musicbox', 'ukulele', 'bass')
