# The instruments of "עולם הטרולים": every sound of the game is computed here, from nothing but numbers (numpy only, no samples).
# One family of toy instruments for the music AND the effects, so the whole world sounds like one set:
#   marimba, glockenspiel, music box, kalimba     struck bars and tines: a few partials, each with its own decay (modal / additive synthesis)
#   ukulele, pizzicato                            plucked strings: Karplus-Strong (a noise burst going round a damped delay line)
#   bass                                          a soft plucked bass: harmonics with decays, the upper ones carry it on a phone speaker
#   pad                                           slow detuned sines, for warmth
#   whistle                                       a sine with a scoop and vibrato, and breath
#   shaker, woodblock, bongo, kick, rim           light percussion: filtered noise and damped sines, tuned to C and G
# plus the room (a synthetic stereo reverb), the mixer (which can render a loop as a circle, so the end flows into the start)
# and the loudness meter (ITU-R BS.1770 K-weighting).
# Everything is deterministic: the only randomness is numpy's seeded generator.
import numpy as np

SR = 44100
A4 = 440.0
_SEMI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    """'C5' -> 72, 'F#4' -> 66, 'Bb3' -> 58; a number passes through."""
    if not isinstance(name, str):
        return name
    p = _SEMI[name[0]]
    i = 1
    while name[i] in '#b':
        p += 1 if name[i] == '#' else -1
        i += 1
    return 12 * (int(name[i:]) + 1) + p


def hz(m):
    return A4 * 2.0 ** ((midi(m) - 69) / 12.0)


NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def name_of(m):
    return NAMES[int(m) % 12] + str(int(m) // 12 - 1)


def _t(n):
    return np.arange(n) / SR


def _fade_out(x, ms=8.0):
    k = min(len(x), int(SR * ms / 1000))
    if k > 1:
        x[-k:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, k)))
    return x


def _soft_roll(f, knee=5200.0, order=3):
    """A partial's level falls smoothly above the knee: nothing harsh above about 6 kHz on a small speaker."""
    return 1.0 / (1.0 + (f / knee) ** (2 * order)) ** 0.5


def _band_noise(n, lo, hi, rng, soft=0.25):
    """White noise kept between lo and hi Hz (smooth edges), by FFT."""
    m = max(64, int(2 ** np.ceil(np.log2(max(n, 8)))))
    X = np.fft.rfft(rng.standard_normal(m))
    f = np.fft.rfftfreq(m, 1 / SR)
    g = 1.0 / (1.0 + (lo / np.maximum(f, 1e-9)) ** 6) ** 0.5 / (1.0 + (f / hi) ** 6) ** 0.5
    x = np.fft.irfft(X * g, m)[:n]
    return x / (np.max(np.abs(x)) + 1e-12)


# ---------- struck bars and tines ----------
def _modal(f, n, partials, vel):
    """partials: (ratio, level, t60 seconds). Louder strokes are brighter: the upper partials get vel, the fundamental does not."""
    t = _t(n)
    x = np.zeros(n)
    for i, (r, a, t60) in enumerate(partials):
        fp = f * r
        if fp > 0.45 * SR:
            continue
        lvl = a * _soft_roll(fp) * (1.0 if i == 0 else 0.45 + 0.75 * vel)
        x += lvl * np.exp(-6.908 * t / t60) * np.sin(2 * np.pi * fp * t)
    return x


def marimba(f, dur, vel, rng, soft=False):
    """A rosewood bar over its tube: fundamental, a 2nd partial tuned to 4x (as real bars are), a short 3rd, and the knock of the mallet."""
    t60 = float(np.clip(1.05 * (440.0 / f) ** 0.55, 0.22, 1.7))
    n = int(SR * min(t60 * 1.15, 2.0))
    x = _modal(f, n, [(1.0, 1.0, t60), (4.0, 0.20 if not soft else 0.09, t60 * 0.20), (9.6, 0.07 if not soft else 0.02, t60 * 0.07)], vel)
    k = int(SR * 0.012)
    knock = _band_noise(k, min(f * 1.5, 1500), min(f * 5, 4200), rng) * np.exp(-_t(k) / 0.0028)
    x[:k] += knock * (0.10 if not soft else 0.04) * (0.4 + vel)
    x *= 1 - np.exp(-_t(n) / 0.0012)  # the mallet is felt, not a click
    return _fade_out(x * vel ** 1.25, 20)


def glock(f, dur, vel, rng):
    """A small steel bar (free bar: partials 1, 2.76, 5.4), rings long and clear."""
    t60 = float(np.clip(1.5 * (1000.0 / f) ** 0.35, 0.6, 2.2))
    n = int(SR * min(t60 * 1.1, 2.2))
    x = _modal(f, n, [(1.0, 1.0, t60), (2.756, 0.26, t60 * 0.38), (5.404, 0.09, t60 * 0.13)], vel)
    k = int(SR * 0.004)
    x[:k] += _band_noise(k, 2000, 5000, rng) * np.exp(-_t(k) / 0.001) * 0.05 * vel
    x *= 1 - np.exp(-_t(n) / 0.0008)
    return _fade_out(x * vel ** 1.2, 30)


def musicbox(f, dur, vel, rng):
    """The comb of a music box: a clamped steel tine (partials 1, 6.27), a tiny plink, a long soft ring."""
    t60 = float(np.clip(1.9 * (800.0 / f) ** 0.4, 0.8, 2.6))
    n = int(SR * min(t60 * 1.05, 2.6))
    x = _modal(f, n, [(1.0, 1.0, t60), (2.0, 0.10, t60 * 0.5), (6.27, 0.11, t60 * 0.09)], vel)
    k = int(SR * 0.003)
    x[:k] += _band_noise(k, 2500, 5200, rng) * np.exp(-_t(k) / 0.0008) * 0.04 * vel
    x *= 1 - np.exp(-_t(n) / 0.001)
    return _fade_out(x * vel ** 1.15, 40)


def kalimba(f, dur, vel, rng):
    """A thumb piano: a tine with a quick bright 'tink' (5.9x) over a round fundamental, and the small wooden box under it."""
    t60 = float(np.clip(1.25 * (520.0 / f) ** 0.45, 0.45, 1.9))
    n = int(SR * min(t60 * 1.1, 2.0))
    x = _modal(f, n, [(1.0, 1.0, t60), (2.0, 0.16, t60 * 0.35), (3.0, 0.05, t60 * 0.2), (5.9, 0.14, t60 * 0.07)], vel)
    t = _t(n)
    x += 0.06 * vel * np.exp(-t / 0.035) * np.sin(2 * np.pi * 392.0 * t)  # the box answers on G4
    k = int(SR * 0.006)
    x[:k] += _band_noise(k, 1200, 4500, rng) * np.exp(-_t(k) / 0.0015) * 0.07 * vel
    x *= 1 - np.exp(-t / 0.0015)
    return _fade_out(x * vel ** 1.2, 30)


# ---------- plucked strings: Karplus-Strong ----------
def _hermite(y, pos):
    """4-point cubic interpolation of y at fractional positions pos."""
    i = np.floor(pos).astype(np.int64)
    fr = pos - i
    yp = np.concatenate(([y[0]], y, [y[-1], y[-1], y[-1]]))
    y0, y1, y2, y3 = yp[i], yp[i + 1], yp[i + 2], yp[i + 3]
    c1 = 0.5 * (y2 - y0)
    c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3
    c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2)
    return ((c3 * fr + c2) * fr + c1) * fr + y1


def _karplus(f, ring, vel, rng, t60, damp, pluck=0.22, soft=3):
    """A noise burst going round a delay line of one period. On every trip a 3-tap filter [damp, 1-2*damp, damp] takes a little
    brightness away, as a real string does. The line is a ring of L samples and the filter has no delay, so one trip multiplies
    harmonic k of the stored period by g * (1 - 2*damp*(1 - cos(2*pi*k/L))): trip m is the burst with harmonic k multiplied by that
    number to the power m. So all the trips are computed at once from the spectrum of the burst (the same sound as the sample by
    sample loop, in one step). The line has a whole number of samples; the exact pitch comes from resampling the result by
    f/(SR/L), so every note is in tune to a fraction of a cent."""
    L = max(8, int(round(SR / f)))
    f_line = SR / L
    burst = rng.standard_normal(L)
    w = soft + int(round((1 - vel) * 5))  # a softer pluck is duller
    if w > 1:
        ker = np.hanning(w + 2)[1:-1]
        burst = np.convolve(np.concatenate((burst[-w:], burst, burst[:w])), ker / ker.sum(), 'same')[w:-w]
    burst -= np.roll(burst, max(1, int(round(L * pluck))))  # where the finger plucks: a comb, like a real string
    burst -= burst.mean()
    burst /= np.max(np.abs(burst)) + 1e-12
    h1 = 1 - 2 * damp * (1 - np.cos(2 * np.pi / L))
    g = min(0.99995, 10 ** (-3.0 / (f_line * t60)) / h1)
    n = int((ring + 0.05) * SR)
    trips = int(np.ceil((n * f / f_line + 8) / L))
    B = np.fft.rfft(burst)
    per_trip = g * (1 - 2 * damp * (1 - np.cos(2 * np.pi * np.arange(len(B)) / L)))
    out = np.fft.irfft(B[None, :] * per_trip[None, :] ** np.arange(trips)[:, None], L, axis=1).ravel()
    return _hermite(out, np.arange(n) * (f / f_line))


def ukulele(f, dur, vel, rng):
    """A nylon string of a ukulele; dur is how long it rings before the hand damps it. The wooden body is added on the bus (UKE_BODY)."""
    ring = min(max(dur, 0.08), 2.4)
    t60 = float(np.clip(1.5 * (330.0 / f) ** 0.5, 0.7, 2.2))
    y = _karplus(f, ring, vel, rng, t60, damp=0.16, pluck=0.21, soft=3)
    n = len(y)
    rel = int(SR * 0.05)
    env = np.ones(n)
    k = int(ring * SR)
    env[k:] = 0
    env[max(0, k - rel):k] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, k - max(0, k - rel))))
    return y * env * vel ** 1.2


def pizz(f, dur, vel, rng):
    """A pizzicato string (a cello or a bass played with the finger): short, round, a little 'thup'."""
    ring = min(max(dur, 0.1), 0.9)
    y = _karplus(f, ring, vel, rng, t60=float(np.clip(0.55 * (130.0 / f) ** 0.3, 0.3, 0.8)), damp=0.24, pluck=0.3, soft=5)
    return _fade_out(y[:int(ring * SR)] * vel ** 1.2, 40)


def bass(f, dur, vel, rng):
    """A soft plucked bass. The fundamental is under what a phone speaker can play, so harmonics 2 to 6 are kept strong enough to carry the line."""
    ring = min(max(dur, 0.12), 1.6)
    n = int((ring + 0.06) * SR)
    t = _t(n)
    drop = 1 + 0.012 * np.exp(-t / 0.02)  # the string is a little sharp when it is let go
    ph = 2 * np.pi * np.cumsum(f * drop) / SR
    x = np.zeros(n)
    for k, a in enumerate([1.0, 0.62, 0.40, 0.22, 0.12, 0.06], 1):
        x += a * np.exp(-6.908 * t / (1.1 / k ** 0.7)) * np.sin(k * ph)
    k2 = int(SR * 0.01)
    x[:k2] += _band_noise(k2, 300, 1500, rng) * np.exp(-_t(k2) / 0.003) * 0.08
    x *= 1 - np.exp(-t / 0.003)
    env = np.ones(n)
    k = int(ring * SR)
    env[k:] = np.exp(-_t(n - k) / 0.02)
    return _fade_out(x * env * vel ** 1.1 * 0.6, 10)


def pad(f, dur, vel, rng, detune=0.0):
    """One slow voice of the pad (the mixer plays three, a few cents apart, left and right)."""
    att, rel = 0.45, 0.9
    n = int((dur + rel) * SR)
    t = _t(n)
    fd = f * 2 ** (detune / 1200.0)
    x = np.zeros(n)
    for k, a in enumerate([1.0, 0.32, 0.14, 0.06, 0.025], 1):
        x += a * _soft_roll(fd * k, 3500, 2) * np.sin(2 * np.pi * fd * k * t + rng.uniform(0, 6.283))
    env = np.minimum(1.0, t / att) ** 1.5
    k = int(dur * SR)
    env[k:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, n - k)))
    trem = 1 + 0.05 * np.sin(2 * np.pi * 0.31 * t + rng.uniform(0, 6.283))
    return x * env * trem * vel * 0.5


def whistle(f, dur, vel, rng, bend=0.0):
    """A whistling troll: a sine that scoops into the note, a late vibrato, and breath around the pitch. bend: the note starts this
    many cents away and slides onto its pitch in the first 45% of its length (a giggle starts low and jumps up to the note)."""
    n = int((dur + 0.07) * SR)
    t = _t(n)
    vib = 11.0 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - 0.14) / 0.2, 0, 1)
    scoop = -45.0 * np.exp(-t / 0.02) if not bend else 0.0
    glide = bend * (1 - np.clip(t / max(dur * 0.45, 1e-3), 0, 1)) ** 2
    fi = f * 2 ** ((vib + scoop + glide) / 1200.0)
    ph = 2 * np.pi * np.cumsum(fi) / SR
    x = np.sin(ph) + 0.07 * np.sin(2 * ph) + 0.025 * np.sin(3 * ph)
    x += 0.05 * _band_noise(n, f * 0.8, min(f * 1.6, 5000), rng)
    env = np.minimum(1.0, t / 0.035)
    k = int(dur * SR)
    env[k:] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, n - k)))
    return x * env * vel * 0.55


# ---------- light percussion ----------
def shaker(f, dur, vel, rng):
    """Seeds in a small gourd: noise between 2.2 and 5.5 kHz with a soft front. dur: how long the seeds slide."""
    n = int(SR * (0.03 + dur))
    t = _t(n)
    x = _band_noise(n, 2200, 5500, rng)
    env = np.minimum(1.0, t / 0.009) * np.exp(-np.maximum(0, t - 0.009) / (0.012 + dur * 0.35))
    return _fade_out(x * env * vel * 0.5, 5)


def woodblock(f, dur, vel, rng):
    """A small wooden block, tuned (f): two short partials and a click."""
    n = int(SR * 0.09)
    t = _t(n)
    x = np.exp(-t / 0.014) * np.sin(2 * np.pi * f * t) + 0.35 * np.exp(-t / 0.007) * np.sin(2 * np.pi * f * 2.71 * t) * _soft_roll(f * 2.71)
    k = int(SR * 0.003)
    x[:k] += _band_noise(k, 1500, 4500, rng) * np.exp(-_t(k) / 0.0008) * 0.15
    x *= 1 - np.exp(-t / 0.0006)
    return _fade_out(x * vel, 5)


def bongo(f, dur, vel, rng):
    """A small hand drum, tuned (f): the skin drops a little in pitch as it rings; the hand adds a soft slap."""
    n = int(SR * 0.22)
    t = _t(n)
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.10 * np.exp(-t / 0.012))) / SR
    x = np.exp(-t / 0.05) * np.sin(ph) + 0.3 * np.exp(-t / 0.025) * np.sin(1.59 * ph) + 0.12 * np.exp(-t / 0.015) * np.sin(2.14 * ph)
    k = int(SR * 0.008)
    x[:k] += _band_noise(k, 700, 3500, rng) * np.exp(-_t(k) / 0.002) * 0.22 * vel
    x *= 1 - np.exp(-t / 0.0008)
    return _fade_out(x * vel, 10)


def kick(f, dur, vel, rng):
    """A soft low drum, felt more than heard. Its second layer (around 200 Hz) is what a phone speaker shows of it."""
    n = int(SR * 0.26)
    t = _t(n)
    sweep = 52 + 70 * np.exp(-t / 0.022)
    ph = 2 * np.pi * np.cumsum(sweep) / SR
    x = np.exp(-t / 0.075) * np.sin(ph) + 0.35 * np.exp(-t / 0.03) * np.sin(3 * ph)
    k = int(SR * 0.006)
    x[:k] += _band_noise(k, 600, 2200, rng) * np.exp(-_t(k) / 0.0015) * 0.12
    x *= 1 - np.exp(-t / 0.001)
    return _fade_out(x * vel, 10)


def rim(f, dur, vel, rng):
    """A stick on the rim: two very short partials on G6 and D7 and a tick."""
    n = int(SR * 0.06)
    t = _t(n)
    x = np.exp(-t / 0.007) * np.sin(2 * np.pi * 1568.0 * t) + 0.5 * np.exp(-t / 0.005) * np.sin(2 * np.pi * 2349.3 * t)
    k = int(SR * 0.004)
    x[:k] += _band_noise(k, 1500, 5000, rng) * np.exp(-_t(k) / 0.001) * 0.3
    x *= 1 - np.exp(-t / 0.0005)
    return _fade_out(x * vel * 0.8, 5)


def glide(f0, f1, dur, vel, shape=0.35):
    """A sine that slides from f0 to f1: the 'bloop' of a bubble, the rise of an egg that opens."""
    n = int(SR * (dur + 0.03))
    t = _t(n)
    u = np.clip(t / dur, 0, 1) ** shape
    fi = f0 * (f1 / f0) ** u
    ph = 2 * np.pi * np.cumsum(fi) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph)
    env = np.minimum(1.0, t / 0.006) * np.exp(-np.maximum(0, t - dur * 0.55) / (dur * 0.35))
    return _fade_out(x * env * vel, 12)


INSTR = {'marimba': marimba, 'glock': glock, 'musicbox': musicbox, 'kalimba': kalimba, 'ukulele': ukulele, 'pizz': pizz, 'bass': bass,
         'pad': pad, 'whistle': whistle, 'shaker': shaker, 'woodblock': woodblock, 'bongo': bongo, 'kick': kick, 'rim': rim}


# ---------- tone of a whole voice (on its bus), by FFT: the same for every repeat of a loop, so a loop stays a loop ----------
def eq_curve(freqs, kind):
    f = np.maximum(freqs, 1e-6)
    if kind == 'uke_body':  # the small wooden body: two resonances, and nylon has little above 5 kHz
        g = 1 + 0.9 * np.exp(-0.5 * (np.log2(f / 380.0) / 0.30) ** 2) + 0.5 * np.exp(-0.5 * (np.log2(f / 800.0) / 0.25) ** 2)
        return g / (1 + (f / 4800.0) ** 4) ** 0.5 / (1 + (150.0 / f) ** 4) ** 0.5
    if kind == 'pad':
        return 1 / (1 + (f / 2600.0) ** 4) ** 0.5 / (1 + (140.0 / f) ** 4) ** 0.5
    if kind == 'master':  # nothing under 35 Hz (no DC, no rumble), a gentle slope above 7 kHz
        return 1 / (1 + (35.0 / f) ** 8) ** 0.5 / (1 + (f / 7500.0) ** 4) ** 0.5
    if kind == 'send':  # what goes into the room: no bass, no hiss
        return 1 / (1 + (220.0 / f) ** 4) ** 0.5 / (1 + (f / 5200.0) ** 4) ** 0.5
    raise KeyError(kind)


def apply_eq(x, kind):
    n = x.shape[0]
    X = np.fft.rfft(x, axis=0)
    g = eq_curve(np.fft.rfftfreq(n, 1 / SR), kind)
    return np.fft.irfft(X * g[:, None], n, axis=0)


def room_ir(rt60=1.1, seconds=1.5, seed=7, predelay=0.012):
    """The room: a few early echoes and a tail of noise that dies away, slower in the low mids than in the highs. Left and right differ, which gives width."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = _t(n)
    ir = np.zeros((n, 2))
    f = np.fft.rfftfreq(n, 1 / SR)
    for ch in range(2):
        X = np.fft.rfft(rng.standard_normal(n))
        tail = np.zeros(n)
        for lo, hi, k in ((200, 800, 1.15), (800, 2500, 1.0), (2500, 6000, 0.6)):
            band = 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 6) ** 0.5 / (1 + (f / hi) ** 6) ** 0.5
            tail += np.fft.irfft(X * band, n) * np.exp(-6.908 * t / (rt60 * k))
        tail *= np.minimum(1.0, t / 0.02)
        pd = int(predelay * SR)
        ir[pd:, ch] = tail[:n - pd]
        for ms, a in ((7, 0.5), (13, 0.38), (19, 0.3), (29, 0.22)) if ch == 0 else ((9, 0.5), (15, 0.36), (23, 0.3), (31, 0.2)):
            ir[int(ms * SR / 1000) + pd, ch] += a * np.sqrt(np.sum(tail ** 2)) * 0.12
    ir /= np.sqrt(np.sum(ir ** 2) / 2)
    return ir


# ---------- loudness: ITU-R BS.1770 (K-weighting, 400 ms blocks, gates at -70 LUFS and -10 LU) ----------
def fast_len(n):
    """The whole number nearest to n whose only prime factors are 2, 3, 5, 7 and 11 (looked for within a quarter of a percent):
    an FFT of that length is quick."""
    def smooth(m):
        for p in (2, 3, 5, 7, 11):
            while m % p == 0:
                m //= p
        return m == 1
    for d in range(n // 400):
        for m in (n + d, n - d):
            if m > 0 and smooth(m):
                return m
    return n


def k_curve(f):
    """The K-weighting of BS.1770 as a frequency response: its two analog prototypes, a high shelf (+4 dB above 1.7 kHz) and a 38 Hz high-pass."""
    s = 1j * f
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = 10 ** (G / 20)
    Vh, Vb = K, K ** 0.4996667741545416
    shelf = (Vh * s ** 2 + Vb * f0 / Q * s + f0 ** 2) / (s ** 2 + f0 / Q * s + f0 ** 2)
    f1, Q1 = 38.13547087602444, 0.5003270373238773
    return shelf * s ** 2 / (s ** 2 + f1 / Q1 * s + f1 ** 2)


def k_weight(x):
    n0 = x.shape[0]
    n = 1 << int(np.ceil(np.log2(max(n0, 2))))  # zeros after the end: the same loudness, a quick FFT
    H = k_curve(np.fft.rfftfreq(n, 1 / SR))
    X = np.fft.rfft(x, n, axis=0)
    return np.fft.irfft(X * (H[:, None] if x.ndim == 2 else H), n, axis=0)[:n0]


def _gated(y):
    """BS.1770 integrated loudness of a signal that is already K-weighted: 400 ms blocks, gates at -70 LUFS and at -10 LU."""
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    cs = np.concatenate((np.zeros((1, y.shape[1])), np.cumsum(y ** 2, axis=0)))
    starts = np.arange(0, y.shape[0] - blk + 1, hop)
    z = np.sum((cs[starts + blk] - cs[starts]) / blk, axis=1)
    l = -0.691 + 10 * np.log10(z + 1e-20)
    keep = l > -70
    if not keep.any():
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(z[keep])) - 10
    keep &= l > rel
    return float(-0.691 + 10 * np.log10(np.mean(z[keep])))


def lufs(x, gated=True):
    """Integrated loudness of x (n,) or (n,2). gated=False: the plain K-weighted level of the whole signal (for sounds too short for the gates)."""
    if x.ndim == 1:
        x = x[:, None]
    y = k_weight(x)
    if not gated or y.shape[0] < int(0.4 * SR) * 2:
        return float(-0.691 + 10 * np.log10(np.sum(np.mean(y ** 2, axis=0)) + 1e-20))
    return _gated(y)


def voice_loudness(X, buf, w2):
    """How loud one voice is WHILE IT PLAYS, from its spectrum X (rfft of buf, n by 2): the K-weighted power of the whole line
    (Parseval, so no second transform is needed), divided by the share of the time the voice is sounding (400 ms blocks within
    40 dB of its loudest block). A glockenspiel that plays in two parts of a tune out of five is balanced as loud as it is there."""
    n = buf.shape[0]
    ms = (2 * np.sum(np.abs(X) ** 2 * w2[:, None]) - np.sum(np.abs(X[0]) ** 2 * w2[0])) / float(n) ** 2
    blk = int(0.4 * SR)
    e = np.sum(buf[:n // blk * blk] ** 2, axis=1).reshape(-1, blk).sum(axis=1)
    active = float(np.mean(e > e.max() * 1e-4)) if e.max() > 0 else 1.0
    return float(-0.691 + 10 * np.log10(ms / max(active, 1e-3) + 1e-20))


def limit(x, ceiling_db, loop, window_ms=40.0):
    """A look-ahead limiter: where a peak would pass the ceiling, the level is turned down smoothly around it (a 40 ms bell), so nothing
    is ever clipped. On a loop the gain curve is computed on the circle, so the loop stays a loop.
    Returns (signal, the deepest gain reduction in dB, the share of the time the limiter was working)."""
    from numpy.lib.stride_tricks import sliding_window_view
    lim = 10 ** (ceiling_db / 20)
    a = np.abs(x).max(axis=1)
    if a.max() <= lim:
        return x, 0.0, 0.0
    need = np.minimum(1.0, lim / np.maximum(a, 1e-9))
    w = int(SR * window_ms / 1000) | 1
    h = w // 2

    def around(v, fill):
        return np.concatenate((v[-h:], v, v[:h])) if loop else np.concatenate((np.full(h, fill), v, np.full(h, fill)))
    low = sliding_window_view(around(need, 1.0), w).min(axis=1)
    ker = np.hanning(w + 2)[1:-1]
    g = np.convolve(around(low, 1.0), ker / ker.sum(), 'valid')
    return x * g[:, None], float(20 * np.log10(g.min())), float(np.mean(g < 0.999))


# ---------- the mixer ----------
class Mix:
    """Voices (stems) on a common time line. loop=True: the line is a circle, a note that rings past the end goes on at the start, and
    the room and the tone are computed on the circle too. So the last sample flows into the first one with no seam, by construction."""

    def __init__(self, seconds, loop=False, seed=1, tail=0.0):
        self.loop = loop
        self.n = fast_len(int(round(seconds * SR))) if loop else int(round(seconds * SR))
        self.total = self.n if loop else self.n + int(tail * SR)
        self.rng = np.random.default_rng(seed)
        self.stems = {}
        self.kept = {}
        self.used = set()  # every instrument that played, and 'raw' for a signal that was put in as it is
        self.log = []  # (stem, instrument, midi, seconds, dur, vel) of every pitched note, for the tuning check against the audio

    def put(self, stem, sig, t, gain=1.0, pan=0.0, inst='raw'):
        self.used.add(inst)
        if stem not in self.stems:
            self.stems[stem] = np.zeros((self.total, 2))
        buf = self.stems[stem]
        a = np.pi / 4 * (1 + float(np.clip(pan, -1, 1)))
        gl, gr = np.cos(a) * gain * 1.4142, np.sin(a) * gain * 1.4142
        i = int(round(t * SR))
        n = len(sig)
        if self.loop:
            idx = (i + np.arange(n)) % self.total
            if n <= self.total:
                buf[idx, 0] += sig * gl
                buf[idx, 1] += sig * gr
            else:
                np.add.at(buf[:, 0], idx, sig * gl)
                np.add.at(buf[:, 1], idx, sig * gr)
        else:
            if i < 0:
                sig, n, i = sig[-i:], n + i, 0
            n = min(n, self.total - i)
            if n > 0:
                buf[i:i + n, 0] += sig[:n] * gl
                buf[i:i + n, 1] += sig[:n] * gr

    def note(self, stem, inst, pitch, t, dur, vel, pan=0.0, gain=1.0, **kw):
        f = hz(pitch) if pitch is not None else 0.0
        vel = float(np.clip(vel, 0.05, 1.0))
        if inst == 'pad':  # the same long chord comes back many times: one voice of the pad is computed once and kept
            key = (round(f, 3), round(dur, 3), kw.get('detune', 0.0))
            if key not in self.kept:
                self.kept[key] = pad(f, dur, 1.0, self.rng, **kw)
            sig = self.kept[key] * vel
        else:
            sig = INSTR[inst](f, dur, vel, self.rng, **kw)
        self.put(stem, sig, t, gain, pan, inst)
        if pitch is not None and inst not in ('shaker', 'kick', 'rim'):
            self.log.append((stem, inst, midi(pitch), t, dur, vel))

    def render(self, levels, room=None, target=-18.0, ceiling=-1.5, eq=None, gated=True, loud=None, balance=False):
        """levels: stem -> (level dB, send to the room dB or None). balance=True: the level is the LOUDNESS the voice gets (LU, relative to
        the other voices), measured, so the balance of a mix is a decision written in the score and not a guess about gains.
        Returns (stereo float array, facts)."""
        if self.loop:
            return self._render_loop(levels, room, target, ceiling, eq, balance)
        dry = np.zeros((self.total, 2))
        send = np.zeros((self.total, 2))
        self.stem_gain = {}
        for name, buf in self.stems.items():
            g_db, s_db = levels[name]
            if eq and name in eq:
                buf = apply_eq(buf, eq[name])
            if balance:
                g_db = g_db - lufs(buf)
            self.stem_gain[name] = g_db
            g = 10 ** (g_db / 20)
            dry += buf * g
            if s_db is not None:
                send += buf * g * 10 ** (s_db / 20)
        out = dry
        if room is not None:
            ir = room_ir(**room)
            send = apply_eq(send, 'send')
            if self.loop:
                m = self.total
                assert ir.shape[0] <= m
                pad_ir = np.zeros((m, 2))
                pad_ir[:ir.shape[0]] = ir
                wet = np.fft.irfft(np.fft.rfft(send, axis=0) * np.fft.rfft(pad_ir, axis=0), m, axis=0)
            else:
                m = self.total + ir.shape[0]
                wet = np.fft.irfft(np.fft.rfft(send, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:self.total]
            out = dry + wet
        out = apply_eq(out, 'master') if self.loop else apply_eq(np.concatenate((out, np.zeros((2048, 2)))), 'master')[:self.total]
        out = out - out.mean(axis=0)
        meter = loud if loud is not None else (lambda z: lufs(z, gated))
        out = out * 10 ** ((target - meter(out)) / 20)
        peak = np.max(np.abs(out))
        facts = {'peak_before': float(20 * np.log10(peak + 1e-12))}
        out, facts['limiter_db'], facts['limiter_share'] = limit(out, ceiling, self.loop)
        if not self.loop:
            k = min(self.total, int(0.03 * SR))
            out[-k:] *= (0.5 * (1 + np.cos(np.linspace(0, np.pi, k))))[:, None]
        return out, facts

    def _render_loop(self, levels, room, target, ceiling, eq, balance):
        """The same mix for a loop, done in the frequency domain of the circle: one transform per voice, one back for the whole tune.
        Tone, balance, the room and the master curve are all products there, and a product on the circle keeps the loop a loop."""
        n = self.total
        f = np.fft.rfftfreq(n, 1 / SR)
        H = k_curve(f)
        w2 = np.abs(H) ** 2
        DRY = np.zeros((len(f), 2), dtype=complex)
        SEND = np.zeros((len(f), 2), dtype=complex)
        self.stem_gain = {}
        for name, buf in self.stems.items():
            g_db, s_db = levels[name]
            X = np.fft.rfft(buf, axis=0)
            if eq and name in eq:
                X *= eq_curve(f, eq[name])[:, None]
            if balance:
                g_db = g_db - voice_loudness(X, buf, w2)
            self.stem_gain[name] = g_db
            g = 10 ** (g_db / 20)
            DRY += X * g
            if s_db is not None:
                SEND += X * (g * 10 ** (s_db / 20))
        if room is not None:
            ir = room_ir(**room)
            assert ir.shape[0] <= n
            pad_ir = np.zeros((n, 2))
            pad_ir[:ir.shape[0]] = ir
            DRY += SEND * eq_curve(f, 'send')[:, None] * np.fft.rfft(pad_ir, axis=0)
        DRY *= eq_curve(f, 'master')[:, None]
        DRY[0] = 0  # no DC
        out = np.fft.irfft(DRY, n, axis=0)
        loud = _gated(np.fft.irfft(DRY * H[:, None], n, axis=0))
        out *= 10 ** ((target - loud) / 20)
        facts = {'peak_before': float(20 * np.log10(np.max(np.abs(out)) + 1e-12))}
        out, facts['limiter_db'], facts['limiter_share'] = limit(out, ceiling, True)
        return out, facts
