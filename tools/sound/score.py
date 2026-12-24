# The score of "עולם הטרולים": one motif, one key, one set of toy instruments, and every tune of the game as a variation of the theme.
#
# KEY      C major (the melodies keep to the five notes C D E G A; the shop is centred on F but uses the same white keys).
# MOTIF    "the troll hop":  E5 E5 A5 G5   (short, short, LONG, long: hop, hop, JUMP up a fourth, land one step down)
#          rhythm in beats:  1/2 1/2 1-1/2 1-1/2   (the landing falls between the beats, which is what makes it bounce)
# THEME    the motif, the motif one step lower (D D G E), again lower and running home (C C E D C A | C), then the answer that
#          jumps higher (G G C6 A) and walks down to C.
# The docs of the decisions are in docs/research/sound/score.md (local, not in the repository); this file is the score itself.
import numpy as np
from synth import Mix, midi, SR


def bars(text, shift=0):
    """'E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4' -> a list of bars, each a list of (midi or None, beats)."""
    out = []
    for b in text.split('|'):
        bar = []
        for tok in b.split():
            p, d = tok.split(':')
            bar.append((None if p == 'r' else midi(p) + shift, float(d)))
        out.append(bar)
    return out


MOTIF = 'E5:.5 E5:.5 A5:1.5 G5:1.5'
# the theme (A) and its middle part (B), 8 bars of 4/4 each
THEME_A = bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | D5:.5 D5:.5 G5:1.5 E5:1.5 | C5:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 | C5:2 r:1 G4:.5 A4:.5 |'
               'E5:.5 E5:.5 A5:1.5 G5:1.5 | G5:.5 G5:.5 C6:1.5 A5:1.5 | G5:1 E5:.5 D5:.5 C5:1 D5:1 | C5:3 r:1')
CH_A = ['C', 'G/B', 'Am7', 'F,G', 'C', 'Am7', 'F,G', 'C']
THEME_B = bars('A5:1.5 C6:1.5 A5:.5 G5:.5 | G5:1.5 E5:2.5 | F5:1.5 A5:1.5 F5:.5 E5:.5 | D5:2 r:.5 G4:.5 A4:.5 B4:.5 |'
               'C5:.5 C5:.5 F5:1.5 E5:1.5 | D5:.5 D5:.5 G5:1.5 A5:1.5 | C6:1 A5:.5 G5:.5 E5:1 D5:1 | C5:2 r:2')
CH_B = ['F', 'C/E', 'Dm7', 'G', 'F', 'G', 'F,G', 'C']
TAG = bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4 | D5:.5 D5:.5 G5:1.5 E5:1.5 | r:4')
CH_VAMP = ['C', 'Am7', 'F', 'G']
# the road: the motif, then running eighth notes (walking), on a longer harmony
MAP_A = bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 C5:1 | D5:.5 D5:.5 G5:1.5 E5:1.5 | D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 A4:1 |'
             'C5:.5 C5:.5 E5:1.5 D5:1.5 | C5:.5 D5:.5 E5:.5 G5:.5 A5:1 G5:1 | A5:.5 G5:.5 E5:.5 D5:.5 C5:1 D5:1 | C5:2.5 r:1.5')
CH_MAP_A = ['C', 'C', 'G', 'G', 'F', 'Am7', 'Dm7,G', 'C']
MAP_B = bars('A5:.5 A5:.5 D6:1.5 C6:1.5 | A5:.5 C6:.5 A5:.5 G5:.5 F5:1 A5:1 | G5:.5 G5:.5 C6:1.5 G5:1.5 | E5:.5 G5:.5 E5:.5 D5:.5 C5:1 E5:1 |'
             'D5:.5 D5:.5 A5:1.5 F5:1.5 | E5:.5 F5:.5 A5:.5 F5:.5 E5:1 D5:1 | D5:.5 D5:.5 G5:1.5 B5:1.5 | B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 r:1')
CH_MAP_B = ['F', 'F', 'C', 'C', 'Dm7', 'Dm7', 'G', 'G7']
# the night: the theme as a lullaby in 3/4 (hop, hop, jump, land: 1/2 1/2 1 1)
NIGHT_A = bars('E5:.5 E5:.5 A5:1 G5:1 | D5:.5 D5:.5 G5:1 E5:1 | C5:.5 C5:.5 E5:1 D5:1 | C5:2 A4:1 | G5:.5 G5:.5 C6:1 A5:1 | A5:1 G5:1 F5:1 | E5:1 D5:2 | C5:3')
CH_NIGHT_A = ['C', 'G/B', 'Am7', 'F', 'C/E', 'F', 'G', 'C']
NIGHT_B = bars('A5:2 C6:1 | G5:3 | F5:2 A5:1 | E5:3 | A5:.5 A5:.5 D6:1 C6:1 | G5:2 E5:1 | F5:1 E5:1 D5:1 | D5:2 G4:1')
CH_NIGHT_B = ['F', 'C/E', 'Dm7', 'C', 'F', 'C/E', 'Dm7', 'G']
NIGHT_TAG = bars('E5:.5 E5:.5 A5:1 G5:1 | r:3 | D5:.5 D5:.5 G5:1 E5:1 | r:3')
# the shop: the motif a fourth higher (A A D C), centred on F, swung
SHOP_A = bars('A5:.5 A5:.5 D6:1.5 C6:1.5 | G5:.5 G5:.5 C6:1.5 A5:1.5 | F5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1 | F5:2 r:1 C5:.5 D5:.5 |'
              'A5:.5 A5:.5 D6:1.5 C6:1.5 | C5:.5 C5:.5 F5:1.5 D5:1.5 | C6:1 A5:.5 G5:.5 F5:1 G5:1 | F5:3 r:1')
CH_SHOP_A = ['F', 'C/E', 'Dm7', 'F,C', 'F', 'Dm7', 'Dm7,C', 'F']
SHOP_B = bars('D5:.5 D5:.5 A5:1.5 F5:1.5 | C5:.5 C5:.5 G5:1.5 E5:1.5 | D5:.5 F5:.5 A5:.5 D6:.5 C6:1 A5:1 | G5:2 r:2 |'
              'D5:.5 D5:.5 A5:1.5 F5:1.5 | C5:.5 C5:.5 G5:1.5 E5:1.5 | D5:.5 G5:.5 B5:.5 D6:.5 B5:1 G5:1 | C6:1.5 G5:.5 E5:1 r:1')
CH_SHOP_B = ['Dm7', 'Am7', 'Dm7', 'C', 'Dm7', 'Am7', 'G7', 'C']

# a chord: the bass note, its fifth, the four strings of the ukulele (G C E A tuning, the G string is the high one), the notes of the pad
CH = {
    'C':   ('C3', 'G2', ['G4', 'C4', 'E4', 'C5'], ['G3', 'C4', 'E4']),
    'C/E': ('E3', 'G2', ['G4', 'C4', 'E4', 'C5'], ['G3', 'C4', 'E4']),
    'G':   ('G2', 'D3', ['G4', 'D4', 'G4', 'B4'], ['G3', 'B3', 'D4']),
    'G/B': ('B2', 'D3', ['G4', 'D4', 'G4', 'B4'], ['G3', 'B3', 'D4']),
    'G7':  ('G2', 'D3', ['G4', 'D4', 'F4', 'B4'], ['G3', 'B3', 'F4']),
    'Am':  ('A2', 'E3', ['A4', 'C4', 'E4', 'A4'], ['A3', 'C4', 'E4']),
    'Am7': ('A2', 'E3', ['G4', 'C4', 'E4', 'A4'], ['A3', 'C4', 'E4', 'G4']),
    'F':   ('F2', 'C3', ['A4', 'C4', 'F4', 'A4'], ['A3', 'C4', 'F4']),
    'Dm7': ('D3', 'A2', ['A4', 'D4', 'F4', 'C5'], ['A3', 'C4', 'D4', 'F4']),
    'Em7': ('E3', 'B2', ['G4', 'D4', 'E4', 'B4'], ['G3', 'B3', 'D4', 'E4']),
}
SCALE = [0, 2, 4, 5, 7, 9, 11]
PENTA = [0, 2, 4, 7, 9]
PAN = {'lead': -0.08, 'lead2': 0.22, 'bell': 0.34, 'uke': -0.36, 'bass': 0.0, 'shaker': 0.42, 'bongo': -0.2, 'wood': -0.44, 'kick': 0.0, 'rim': 0.3,
       'whistle': 0.12, 'sing': 0.12, 'arp': 0.3}


class Song:
    def __init__(self, bpm, nbars, meter=4, swing=0.0, seed=1, loop=True, tail=2.5):
        self.bpm, self.meter, self.swing, self.loop = bpm, meter, swing, loop
        self.beats = nbars * meter
        self.mix = Mix(self.beats * 60.0 / bpm, loop=loop, seed=seed, tail=tail)
        self.spb = self.mix.n / SR / self.beats  # the loop has a length that is quick to compute, a few samples from the round number: the tempo moves by less than 0.05%
        self.breath = max(1.0, 0.8 / self.spb)  # beats of breath before the loop begins again (0.8 s): the join falls where the music has stopped
        self.rng = np.random.default_rng(seed + 1000)  # the hand of the player: small differences of time and strength
        self.lead_log = []  # (midi, seconds, beats) of the melody notes, as written
        self.free = False

    def button(self, chord, vel=0.62):
        """The last sound before the breath: one strummed chord with its bass note and a bell, left to ring into the quiet,
        so the breath is a chord dying away and not a hole."""
        b = self.beats - self.breath
        self.free = True
        self.strum(chord, b, 'd', vel, self.breath + 0.6)
        self.play('bass', 'bass', CH[chord][0], b, 1.2, vel)
        self.play('bell', 'glock', midi(CH[chord][2][3]) + 12, b + 0.02, 1.0, vel * 0.7)
        self.free = False

    def time(self, beat):
        fr = beat - np.floor(beat)
        if self.swing and abs(fr - 0.5) < 1e-6:
            beat += self.swing  # a swung eighth note comes late
        return beat * self.spb

    def play(self, stem, inst, pitch, beat, dur, vel, human=5.0, pan=None, **kw):
        """dur in beats. human: how many ms the hand may be early or late (standard deviation)."""
        if self.loop and not self.free:  # a breath before the loop begins again: nothing new starts in it, and the long notes of the pad end where it starts
            edge = self.beats - self.breath
            if inst == 'pad':
                dur = min(dur, max(0.5, edge - beat))
            elif beat > edge + 1e-6:
                return
        t = self.time(beat) + self.rng.normal(0, human / 1000.0)
        v = vel * (1 + self.rng.normal(0, 0.06))
        p = PAN.get(stem, 0.0) if pan is None else pan
        self.mix.note(stem, inst, pitch, t, dur * self.spb, v, pan=p + self.rng.normal(0, 0.03), **kw)

    # ----- melody -----
    def line(self, stem, inst, mel, bar0, vel=0.7, shift=0, heads=False, log=False, human=6.0, **kw):
        """mel: bars of (midi, beats). heads=True plays only the hop (the first four notes of a bar that begins with two equal eighth notes)."""
        for b, bar in enumerate(mel):
            hop = len(bar) >= 3 and bar[0][0] is not None and bar[0][0] == bar[1][0] and bar[0][1] == 0.5
            if heads and not hop:
                continue
            pos = 0.0
            for k, (p, d) in enumerate(bar):
                if p is not None and not (heads and k >= 4):
                    acc = 0.07 if pos % self.meter == 0 else 0.03 if pos % 1 == 0 else -0.05
                    acc += 0.08 if d >= 1.5 else 0.0  # the jump of the motif is the loudest note
                    arc = 0.05 * np.sin(np.pi * (b % 4 + pos / self.meter) / 4)  # a phrase swells and falls over four bars
                    beat = (bar0 + b) * self.meter + pos
                    self.play(stem, inst, p + shift, beat, d, vel + acc + arc, human=human, **kw)
                    if log:
                        self.lead_log.append((p + shift, self.time(beat), d))
                pos += d

    # ----- the ukulele -----
    def chord_at(self, spec, beat_in_bar):
        parts = spec.split(',')
        return parts[min(len(parts) - 1, int(beat_in_bar * len(parts) / self.meter))]

    def strum(self, chord, beat, direction, vel, ring, strings=None):
        notes = CH[chord][2]
        order = strings if strings is not None else ([0, 1, 2, 3] if direction == 'd' else [3, 2, 1])
        gap = 0.014 / self.spb  # 14 ms between one string and the next
        for k, s in enumerate(order):
            self.play('uke', 'ukulele', notes[s], beat + k * gap * (1 + self.rng.normal(0, 0.15)), ring, vel * (1.0 - 0.05 * k), human=2.5)

    def uke(self, chords, bar0, style, vel=0.55):
        m = self.meter
        for b, spec in enumerate(chords):
            B = (bar0 + b) * m
            if style == 'pick':  # finger picking, eighth notes: C string, E string, G string, A string
                for k, s in enumerate([1, 2, 0, 3, 1, 2, 0, 3]):
                    c = self.chord_at(spec, k / 2)
                    self.play('uke', 'ukulele', CH[c][2][s], B + k / 2, 1.3, vel * [1.0, 0.72, 0.8, 0.9, 0.94, 0.72, 0.8, 0.86][k], human=5)
            elif style == 'chop':  # short strums off the beat: the island walk
                for k, bt in enumerate([0.5, 1.5, 2.5, 3.5]):
                    self.strum(self.chord_at(spec, bt), B + bt, 'u', vel * (1.0 if k % 2 else 0.85), 0.24)
            elif style == 'drive':  # down . down up . up down up
                for bt, d, a, r in [(0, 'd', 1.0, 0.8), (1, 'd', 0.82, 0.45), (1.5, 'u', 0.6, 0.4), (2.5, 'u', 0.66, 0.45), (3, 'd', 0.86, 0.45), (3.5, 'u', 0.6, 0.4)]:
                    self.strum(self.chord_at(spec, bt), B + bt, d, vel * a, r)
            elif style == 'swing':  # a short strum on 2 and on 4, with a swung up-stroke after it
                for bt, d, a, r in [(1, 'd', 0.9, 0.3), (1.5, 'u', 0.55, 0.3), (3, 'd', 0.95, 0.3), (3.5, 'u', 0.55, 0.3)]:
                    self.strum(self.chord_at(spec, bt), B + bt, d, vel * a, r)
            elif style == 'oompah':  # the "pah" of a march: 2 and 4
                for bt in (1, 3):
                    self.strum(self.chord_at(spec, bt), B + bt, 'd', vel, 0.28)
            elif style == 'slow':  # one slow stroke over all four strings, left to ring
                gap = 0.045 / self.spb
                for k, s in enumerate([1, 2, 0, 3]):
                    self.play('uke', 'ukulele', CH[self.chord_at(spec, 0)][2][s], B + k * gap, m - 0.3, vel * (1 - 0.06 * k), human=4)
            elif style == 'waltz':  # six eighth notes of a bar of 3/4, rocking
                for k, s in enumerate([1, 2, 3, 0, 3, 2]):
                    self.play('uke', 'ukulele', CH[self.chord_at(spec, k / 2)][2][s], B + k / 2, 1.5, vel * [1.0, 0.7, 0.8, 0.72, 0.78, 0.66][k], human=6)

    # ----- the bass -----
    def _approach(self, nxt):
        """A step of the scale that leads to the next root."""
        n = midi(nxt)
        for step in ((-1, -2) if self.rng.random() < 0.6 else (1, 2)):
            if (n + step) % 12 in SCALE:
                return n + step
        return n - 2

    def bass(self, chords, bar0, style, vel=0.7, inst='bass', nxt='C'):
        m = self.meter
        for b, spec in enumerate(chords):
            B = (bar0 + b) * m
            c0, c1 = self.chord_at(spec, 0), self.chord_at(spec, m / 2)
            following = self.chord_at(chords[b + 1], 0) if b + 1 < len(chords) else nxt
            lead = self._approach(CH[following][0])
            r0, f0, r1 = CH[c0][0], CH[c0][1], CH[c1][0]
            if style == 'calm':
                ev = [(0, r0, 1.4, 1.0), (1.5, r0 if c0 != c1 else f0, 0.5, 0.6), (2, r1, 1.3, 0.85), (3.5, lead, 0.5, 0.6)]
            elif style == 'walk':  # boom (root) ... boom (fifth), and a step into the next bar
                ev = [(0, r0, 0.9, 1.0), (2, f0 if c0 == c1 else r1, 0.9, 0.85), (3.5, lead, 0.5, 0.6)]
            elif style == 'drive':
                ev = [(0, r0, 0.5, 1.0), (0.5, r0, 0.4, 0.6), (1, midi(r0) + 12 if midi(r0) < 53 else r0, 0.4, 0.8), (1.5, r0, 0.4, 0.6),
                      (2, r1, 0.5, 0.95), (2.5, r1, 0.4, 0.6), (3, CH[c1][1], 0.4, 0.8), (3.5, lead, 0.45, 0.7)]
            elif style == 'swing':
                ev = [(0, r0, 0.7, 1.0), (2, f0 if c0 == c1 else r1, 0.7, 0.85), (3.5, lead, 0.4, 0.55)]
            elif style == 'oompah':
                ev = [(0, r0, 0.6, 1.0), (2, f0 if c0 == c1 else r1, 0.6, 0.9)]
            elif style == 'long':
                ev = [(0, r0, m - 0.2, 1.0)]
            elif style == 'waltz':
                ev = [(0, r0, 2.6, 1.0)]
            for bt, p, d, a in ev:
                self.play('bass', inst, p, B + bt, d, vel * a, human=4)

    # ----- the pad -----
    def pad(self, chords, bar0, vel=0.5, every=1):
        m = self.meter
        for b, spec in enumerate(chords):
            parts = spec.split(',')
            if every > 1 and b % every:
                continue
            for h, c in enumerate(parts):
                d = m * every / len(parts)
                for p in CH[c][3]:
                    for det, pan in ((-5.0, -0.6), (0.0, 0.0), (5.0, 0.6)):
                        self.play('pad', 'pad', p, (bar0 + b) * m + h * d, d, vel, human=12, pan=pan, detune=det)

    # ----- light percussion -----
    def perc(self, bar0, n, style, vel=0.6, fill_last=False):
        m = self.meter
        for b in range(n):
            B = (bar0 + b) * m
            if style in ('camp', 'map', 'race', 'soft'):
                for k in range(8):  # the shaker: eighth notes, stronger on 2 and on 4
                    a = [0.6, 0.42, 0.85, 0.45, 0.62, 0.42, 0.88, 0.5][k] * (0.6 if style == 'soft' else 1)
                    self.play('shaker', 'shaker', None, B + k / 2, 0.06 if k % 2 == 0 else 0.03, vel * a, human=4)
            if style == 'race':
                for k in (1, 3, 5, 7):  # sixteenth notes between: the hurry
                    self.play('shaker', 'shaker', None, B + k / 2 + 0.25, 0.02, vel * 0.3, human=4)
                for bt, a in ((0, 1.0), (1.5, 0.6), (2, 0.9)):
                    self.play('kick', 'kick', None, B + bt, 0.2, vel * a, human=3)
                for bt in (1, 3):
                    self.play('rim', 'rim', None, B + bt, 0.05, vel * 0.8, human=3)
                if b % 2 == 1:
                    for bt, p, a in ((2.5, 'G4', 0.6), (3, 'G4', 0.75), (3.5, 'C4', 0.7)):
                        self.play('bongo', 'bongo', p, B + bt, 0.2, vel * a, human=5)
            if style == 'camp':
                pat = [(0, 'C4', 0.8), (1.5, 'G4', 0.55), (2.5, 'G4', 0.6), (3, 'C4', 0.6)] if b % 2 == 0 else [(0, 'C4', 0.75), (1.5, 'G4', 0.55), (2, 'G4', 0.5), (3.5, 'G4', 0.5)]
                for bt, p, a in pat:
                    self.play('bongo', 'bongo', p, B + bt, 0.2, vel * a, human=6)
            if style == 'map':
                for bt, a in ((0, 0.9), (2, 0.75)):
                    self.play('kick', 'kick', None, B + bt, 0.2, vel * a, human=3)
                for bt, p, a in ((0.5, 'G5', 0.55), (1, 'C6', 0.8), (2.5, 'G5', 0.55), (3, 'C6', 0.75)):  # clip-clop: the walk of the road
                    self.play('wood', 'woodblock', p, B + bt, 0.08, vel * a, human=4)
            if style in ('shop', 'march'):
                for k in range(8):
                    self.play('shaker', 'shaker', None, B + k / 2, 0.05 if k % 2 == 0 else 0.025, vel * [0.5, 0.35, 0.8, 0.4, 0.5, 0.35, 0.8, 0.42][k], human=4)
                for bt in (1, 3):
                    self.play('rim', 'rim', None, B + bt, 0.05, vel * 0.7, human=3)
                if b % 4 == 3:
                    for bt, p in ((2, 'C6'), (2.5, 'G5'), (3, 'C6')):
                        self.play('wood', 'woodblock', p, B + bt, 0.08, vel * 0.7, human=4)
                if style == 'march':
                    for bt, a in ((0, 0.9), (2, 0.8)):
                        self.play('kick', 'kick', None, B + bt, 0.2, vel * a, human=3)
            if fill_last and b == n - 1 and m == 4:  # a small roll of the hand drums into the next part
                for bt, p, a in ((2, 'C4', 0.6), (2.5, 'G4', 0.65), (3, 'G4', 0.75), (3.25, 'C4', 0.6)):
                    self.play('bongo', 'bongo', p, B + bt, 0.2, vel * a, human=5)

    lead_in = 0.12  # seconds of the breath that the file begins with, before the first beat

    def render(self, levels, **kw):
        """The loop is a circle, so it may be cut anywhere. It is cut inside the breath, 0.12 s before the first beat: the last sample
        and the first one both lie where the music has stopped ringing, and if a player adds a gap of its own when it goes round
        (an <audio loop> on a phone may), the gap falls in the quiet."""
        out, facts = self.mix.render(levels, eq=EQ, balance=True, **kw)
        return (np.roll(out, int(round(self.lead_in * SR)), axis=0) if self.loop else out), facts


# relative loudness of every voice (LU under the melody) and how much of it goes to the room (dB)
LEVELS = {'lead': (0.0, -13), 'lead2': (-1.0, -11), 'whistle': (-2.5, -10), 'sing': (-2.5, -10), 'bell': (-7.5, -8), 'uke': (-5.5, -15), 'bass': (-6.0, None), 'pad': (-11.0, -10),
          'shaker': (-14.0, -20), 'bongo': (-10.5, -16), 'wood': (-11.5, -14), 'kick': (-8.0, None), 'rim': (-13.0, -14), 'arp': (-7.0, -11)}
EQ = {'uke': 'uke_body', 'pad': 'pad'}


def _levels(song, over=None):
    lv = {k: LEVELS[k] for k in song.mix.stems}
    lv.update(over or {})
    return lv


def camp(seed=11, bpm=100):
    """The camp and the village (and the main theme, option A): calm and bouncy. Ukulele picking, the marimba sings, a kalimba answers."""
    s = Song(bpm, 40, seed=seed)
    # intro (bars 0-3): the ukulele alone, the shaker, then the bass
    s.uke(CH_VAMP, 0, 'pick', 0.72)
    s.perc(0, 4, 'soft', 0.5)
    s.bass(CH_VAMP, 0, 'calm', 0.64)
    s.pad(CH_VAMP, 0, 0.45)
    s.line('bell', 'glock', bars('r:4 | r:4 | E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4'), 0, 0.46, shift=12)
    # A (4-11): the theme on the marimba
    s.line('lead', 'marimba', THEME_A, 4, 0.7, log=True)
    s.uke(CH_A, 4, 'pick', 0.55)
    s.bass(CH_A, 4, 'calm', 0.7)
    s.perc(4, 8, 'camp', 0.55, fill_last=True)
    # A' (12-19): the glockenspiel doubles the hops an octave higher, the pad comes in
    s.line('lead', 'marimba', THEME_A, 12, 0.74, log=True)
    s.line('bell', 'glock', THEME_A, 12, 0.5, shift=12, heads=True)
    s.uke(CH_A, 12, 'pick', 0.58)
    s.bass(CH_A, 12, 'calm', 0.72, nxt='F')
    s.pad(CH_A, 12, 0.45)
    s.perc(12, 8, 'camp', 0.6, fill_last=True)
    # B (20-27): the kalimba takes the middle part, softer
    s.line('lead2', 'kalimba', THEME_B, 20, 0.68, log=True)
    s.uke(CH_B, 20, 'slow', 0.6)
    s.bass(CH_B, 20, 'calm', 0.62)
    s.pad(CH_B, 20, 0.5)
    s.perc(20, 8, 'soft', 0.5, fill_last=True)
    # A'' (28-35): everybody
    s.line('lead', 'marimba', THEME_A, 28, 0.76, log=True)
    s.line('bell', 'glock', THEME_A, 28, 0.5, shift=12, heads=True)
    s.line('lead2', 'kalimba', bars('r:4 | r:4 | r:4 | r:2.5 E5:.5 G5:.5 A5:.5 | r:4 | r:4 | r:4 | r:1 G5:.5 E5:.5 C5:1 r:1'), 28, 0.5)
    s.uke(CH_A, 28, 'pick', 0.6)
    s.bass(CH_A, 28, 'calm', 0.74)
    s.pad(CH_A, 28, 0.45)
    s.perc(28, 8, 'camp', 0.62)
    # tag (36-39): the hop rings twice from far away, and a breath
    s.line('bell', 'glock', TAG, 36, 0.56, shift=12)
    s.line('lead2', 'kalimba', TAG, 36, 0.55)
    s.uke(CH_VAMP, 36, 'pick', 0.68)
    s.bass(CH_VAMP, 36, 'calm', 0.66)
    s.pad(CH_VAMP, 36, 0.45)
    s.perc(36, 4, 'soft', 0.45)
    return s, _levels(s), dict(rt60=1.15, seed=7)


def road(seed=12, bpm=116):
    """The maps: travelling. A walking bass, the ukulele off the beat, a wooden clip-clop, the melody keeps running."""
    s = Song(bpm, 40, seed=seed)
    s.uke(['C', 'C', 'G', 'G'], 0, 'chop', 0.7)
    s.bass(['C', 'C', 'G', 'G'], 0, 'walk', 0.76)
    s.perc(0, 4, 'map', 0.62, fill_last=True)
    s.line('lead2', 'kalimba', bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4 | D5:.5 D5:.5 G5:1.5 E5:1.5 | r:4'), 0, 0.68)
    s.line('bell', 'glock', bars('r:4 | r:4 | D5:.5 D5:.5 G5:1.5 E5:1.5 | r:4'), 0, 0.45, shift=12)
    for k, (mel, ch, b0) in enumerate([(MAP_A, CH_MAP_A, 4), (MAP_A, CH_MAP_A, 12), (MAP_B, CH_MAP_B, 20), (MAP_A, CH_MAP_A, 28)]):
        s.line('lead', 'marimba', mel, b0, 0.72 if k != 3 else 0.68, log=True)
        if k >= 1:
            s.line('bell', 'glock', mel, b0, 0.48 if k != 3 else 0.42, shift=12, heads=True)
        if k == 3:
            s.line('sing', 'musicbox', mel, b0, 0.3, human=9)
        if k == 2:
            s.pad(ch, b0, 0.45)
        s.uke(ch, b0, 'chop', 0.58)
        s.bass(ch, b0, 'walk', 0.74)
        s.perc(b0, 8, 'map', 0.58 if k != 3 else 0.54, fill_last=True)
    s.line('lead2', 'kalimba', TAG, 36, 0.72)
    s.line('bell', 'glock', TAG, 36, 0.5, shift=12)
    s.uke(CH_VAMP, 36, 'chop', 0.66)
    s.bass(CH_VAMP, 36, 'walk', 0.74)
    s.perc(36, 4, 'map', 0.58)
    s.button('G')
    return s, _levels(s), dict(rt60=1.0, seed=8)


def race(seed=13, bpm=138):
    """A race between children: the same theme, quicker, with a drum, a driving ukulele and a bass in eighth notes. Fun, not fear."""
    s = Song(bpm, 40, seed=seed)
    s.uke(CH_VAMP, 0, 'drive', 0.6)
    s.bass(CH_VAMP, 0, 'drive', 0.7)
    s.perc(0, 4, 'race', 0.6, fill_last=True)
    s.line('bell', 'glock', bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4 | E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4'), 0, 0.5, shift=12)
    s.line('lead', 'marimba', bars('E5:.5 E5:.5 A5:1.5 G5:1.5 | r:4 | E5:.5 E5:.5 A5:1.5 G5:1.5 | r:2 G4:.5 A4:.5 C5:.5 D5:.5'), 0, 0.72)
    for k, (mel, ch, b0) in enumerate([(THEME_A, CH_A, 4), (MAP_A, CH_MAP_A, 12), (THEME_B, CH_B, 20), (THEME_A, CH_A, 28)]):
        if k == 2:
            s.line('lead2', 'kalimba', mel, b0, 0.7, log=True)
            s.line('sing', 'musicbox', mel, b0, 0.34, human=8)
        else:
            s.line('lead', 'marimba', mel, b0, 0.76 + 0.02 * k, log=True)
            s.line('bell', 'glock', mel, b0, 0.5, shift=12, heads=(k != 3))
        s.uke(ch, b0, 'drive', 0.62)
        s.bass(ch, b0, 'drive', 0.74)
        s.perc(b0, 8, 'race', 0.62, fill_last=True)
    s.line('lead', 'marimba', TAG, 36, 0.76, log=True)
    s.line('bell', 'glock', TAG, 36, 0.52, shift=12)
    s.uke(CH_VAMP, 36, 'drive', 0.66)
    s.bass(CH_VAMP, 36, 'drive', 0.74)
    s.perc(36, 4, 'race', 0.62)
    s.button('G')
    return s, _levels(s, {'uke': (-6.5, -16)}), dict(rt60=0.85, seed=9)


def night(seed=14, bpm=84):
    """The camp at night: the theme as a lullaby in 3/4. A music box sings, the ukulele rocks, a pad holds the dark."""
    s = Song(bpm, 40, meter=3, seed=seed)
    s.uke(CH_VAMP, 0, 'waltz', 0.52)
    s.pad(CH_VAMP, 0, 0.5)
    s.bass(CH_VAMP, 0, 'waltz', 0.52)
    s.line('lead', 'musicbox', NIGHT_TAG, 0, 0.52, human=8)
    for k, (mel, ch, b0) in enumerate([(NIGHT_A, CH_NIGHT_A, 4), (NIGHT_A, CH_NIGHT_A, 12), (NIGHT_B, CH_NIGHT_B, 20), (NIGHT_A, CH_NIGHT_A, 28)]):
        if k == 2:
            s.line('lead2', 'kalimba', mel, b0, 0.56, log=True, human=8)
        else:
            s.line('lead', 'musicbox', mel, b0, 0.6, log=True, human=8)
        if k == 1:
            s.line('bell', 'glock', mel, b0, 0.34, shift=12, heads=True, human=9)
        s.uke(ch, b0, 'waltz', 0.42 if k != 2 else 0.36)
        s.pad(ch, b0, 0.5)
        s.bass(ch, b0, 'waltz', 0.52)
    s.line('lead', 'musicbox', NIGHT_TAG, 36, 0.5, shift=12, human=8)
    s.uke(CH_VAMP, 36, 'waltz', 0.38)
    s.pad(CH_VAMP, 36, 0.48)
    s.bass(CH_VAMP, 36, 'waltz', 0.48)
    return s, _levels(s, {'pad': (-8.0, -9), 'uke': (-7.5, -12), 'bass': (-8.0, None), 'bell': (-10.0, -7)}), dict(rt60=1.6, seconds=2.0, seed=10)


def shop(seed=15, bpm=108):
    """The dressing room and the shop: the motif a fourth higher, around F, swung. A kalimba, a pizzicato bass, a music box in the middle
    (a whistle sang there in the first version: the band has no voices now, only struck bars and plucked strings)."""
    s = Song(bpm, 32, swing=0.14, seed=seed)
    for k, (mel, ch, b0) in enumerate([(SHOP_A, CH_SHOP_A, 0), (SHOP_A, CH_SHOP_A, 8), (SHOP_B, CH_SHOP_B, 16), (SHOP_A, CH_SHOP_A, 24)]):
        if k == 2:
            s.line('sing', 'musicbox', mel, b0, 0.62, log=True, human=8)
            s.line('lead', 'marimba', mel, b0, 0.4, shift=-12, heads=True)
        else:
            s.line('lead2', 'kalimba', mel, b0, 0.72, log=True)
            if k >= 1:
                s.line('bell', 'glock', mel, b0, 0.46, shift=0, heads=True)
        s.uke(ch, b0, 'swing', 0.56)
        s.bass(ch, b0, 'swing', 0.72, inst='pizz', nxt='F' if k != 1 else 'Dm7')
        s.perc(b0, 8, 'shop', 0.5 + 0.03 * k)
        if k in (1, 3):
            s.pad(ch, b0, 0.4)
    s.button('F', 0.55)
    return s, _levels(s, {'sing': (-1.0, -10), 'lead': (-6.0, -12), 'bass': (-4.5, None)}), dict(rt60=0.95, seed=11)


def play(seed=16, bpm=80):
    """Music for a round of exercises: almost no melody, no drum, long harmonies, a few kalimba notes with air between them.
    The hop comes once in eight bars, twice as slow, from far away. (The game plays no tune on a screen of exercises today: this
    track is ready for the day the owner wants one.)"""
    s = Song(bpm, 40, seed=seed)
    prog = ['C', 'C', 'Am7', 'Am7', 'F', 'F', 'G', 'G', 'C', 'C', 'Em7', 'Em7', 'F', 'F', 'G', 'G', 'Am7', 'Am7', 'F', 'F', 'C', 'C', 'G', 'G',
            'C', 'C', 'Am7', 'Am7', 'Dm7', 'Dm7', 'G', 'G', 'F', 'F', 'C/E', 'C/E', 'Dm7', 'Dm7', 'G', 'G']
    s.pad(prog, 0, 0.5, every=2)
    for b in range(0, 40, 2):
        s.uke([prog[b]], b, 'slow', 0.42)
        s.bass([prog[b]], b, 'long', 0.5)
        s.bass([prog[b]], b + 1, 'long', 0.38)
    rng = np.random.default_rng(seed + 5)
    hop_bars = {4, 12, 28}  # where the slow hop is (over F going to G)
    for b in hop_bars:
        for bt, p, d in ((2, 'E5', 1), (3, 'E5', 1), (4, 'A5', 3), (7, 'G5', 3)):
            s.play('bell', 'glock', p, b * 4 + bt, d, 0.42, human=10)
            s.lead_log.append((midi(p), s.time(b * 4 + bt), d))
    for b in range(40):
        if b in hop_bars or b - 1 in hop_bars or rng.random() < 0.22:
            continue  # air
        tones = [m for m in range(midi('G4'), midi('E6') + 1) if m % 12 in PENTA and m % 12 in {midi(x) % 12 for x in CH[prog[b]][3]} | {midi(CH[prog[b]][0]) % 12}]
        k = int(rng.integers(2, 4))
        start = float(rng.choice([0, 0.5, 1]))
        cur = int(rng.choice(tones))
        for j in range(k):
            s.play('arp', 'kalimba', cur, b * 4 + start + j * float(rng.choice([1, 1, 1.5])), 2, 0.4 + 0.1 * rng.random(), human=9, pan=0.3 * (1 if j % 2 else -1))
            near = [m for m in tones if 0 < abs(m - cur) <= 7]
            cur = int(rng.choice(near)) if near else cur
    return s, _levels(s, {'pad': (-4.0, -8), 'uke': (-6.0, -12), 'bass': (-7.0, None), 'bell': (-3.0, -7), 'arp': (0.0, -9)}), dict(rt60=1.7, seconds=2.2, seed=12)


def theme_march(seed=21, bpm=96):
    """Main theme, option B: a toy march. A music box sings the theme (a whistle in the first version), a pizzicato bass goes oom, the ukulele goes pah."""
    s = Song(bpm, 20, swing=0.12, seed=seed)
    for k, b0 in enumerate((0, 8)):
        s.line('sing', 'musicbox', THEME_A, b0, 0.66, log=True, human=8)
        if k:
            s.line('bell', 'glock', THEME_A, b0, 0.46, shift=12, heads=True)
            s.line('lead', 'marimba', THEME_A, b0, 0.45, shift=-12, heads=True)
        s.uke(CH_A, b0, 'oompah', 0.6)
        s.bass(CH_A, b0, 'oompah', 0.8, inst='pizz')
        s.perc(b0, 8, 'march', 0.55)
    s.line('bell', 'glock', TAG, 16, 0.5, shift=12)
    s.line('sing', 'musicbox', TAG, 16, 0.62, human=8)
    s.uke(CH_VAMP, 16, 'oompah', 0.64)
    s.bass(CH_VAMP, 16, 'oompah', 0.8, inst='pizz')
    s.perc(16, 4, 'march', 0.55)
    s.button('G')
    return s, _levels(s, {'sing': (0.0, -10), 'lead': (-6.0, -12), 'bass': (-4.5, None)}), dict(rt60=0.9, seed=13)


def theme_box(seed=22, bpm=88):
    """Main theme, option C: a toy box. A kalimba sings the theme, a music box doubles it high, a pad and a quiet ukulele under it."""
    s = Song(bpm, 20, seed=seed)
    for k, b0 in enumerate((0, 8)):
        s.line('lead2', 'kalimba', THEME_A, b0, 0.7, log=True, human=7)
        s.line('lead', 'musicbox', THEME_A, b0, 0.44, shift=12, heads=(k == 0), human=8)
        s.uke(CH_A, b0, 'pick', 0.44)
        s.bass(CH_A, b0, 'calm', 0.56)
        s.pad(CH_A, b0, 0.5)
        if k:
            s.perc(b0, 8, 'soft', 0.4)
    s.line('lead', 'musicbox', TAG, 16, 0.46, shift=12, human=8)
    s.line('lead2', 'kalimba', TAG, 16, 0.66, human=7)
    s.uke(CH_VAMP, 16, 'pick', 0.5)
    s.bass(CH_VAMP, 16, 'calm', 0.56)
    s.pad(CH_VAMP, 16, 0.48)
    return s, _levels(s, {'lead2': (0.0, -10), 'lead': (-6.0, -8), 'pad': (-8.5, -9), 'uke': (-7.0, -13)}), dict(rt60=1.4, seconds=1.8, seed=14)


TRACKS = {'camp': camp, 'road': road, 'race': race, 'night': night, 'shop': shop, 'play': play}
OPTIONS = {'theme_b_march': theme_march, 'theme_c_box': theme_box}
