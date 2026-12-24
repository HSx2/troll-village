# Measures every sound that make.py made, from the MP3 files themselves (decoded by ffmpeg: what a phone gets), and checks them
# against the score. Whoever made these sounds could not hear them; this file is the ear that can be trusted for what can be measured.
#
#   python tools/sound/measure.py [folder for the report and the pictures]      (default: tools/sound/build/report)
#
# For every file: duration, sample peak and true peak, loudness (ITU-R BS.1770; music also by ffmpeg's own ebur128 meter), clipping,
# DC offset, where the energy is (under 300 Hz, 300 Hz to 4 kHz, 4 to 6 kHz, above 6 kHz).
# For every tune: is the loop a circle (length kept by the MP3, the jump and the bend at the loop point compared with the rest of the
# file, a click detector, the spectrum on both sides of the join), the tuning in cents, the key (which of the 24 keys the notes fit),
# and every note of the melody of the score looked for in the audio at its time and its pitch.
# For every effect: every note it was written with, looked for in the audio; are they all among C D E G A.
# Pictures: a spectrogram of every tune, of its first statement of the theme, of its loop point, and one sheet of all the effects.
# It ends with FAIL lines (and exit code 1) when a limit is broken. What it cannot tell is written at the end of the report.
import json
import os
import subprocess
import sys

import numpy as np

import score
import sfx
import synth as S
from synth import SR

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
NEW = os.path.join(ROOT, 'assets', 'snd', 'troll')
OLD = os.path.join(ROOT, 'assets', 'snd')
BUILD = os.path.join(HERE, 'build')
PENTA = {0, 2, 4, 7, 9}
MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]  # Krumhansl and Kessler: how well each note fits a major key
MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
FAILS = []


def decode(path, ch):
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), 'pipe:1'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64).reshape(-1, ch)


def read_wav(path):
    import wave
    with wave.open(path, 'rb') as w:
        ch, n = w.getnchannels(), w.getnframes()
        b = np.frombuffer(w.readframes(n), dtype=np.uint8).reshape(-1, 3)
    i = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int8).astype(np.int32) << 16))
    return (i / float(2 ** 23 - 1)).reshape(-1, ch)


def ebur128(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = out[out.rfind('Summary:'):]

    def num(key):
        i = tail.find(key)
        return float(tail[i + len(key):].split()[0]) if i >= 0 else float('nan')
    return num('I:'), num('LRA:'), num('Peak:')


def true_peak(x):
    """The highest point of the wave between the samples too (4 times oversampled), in dBFS."""
    best = 0.0
    for c in range(x.shape[1]):
        v = x[:, c]
        i = int(np.argmax(np.abs(v)))
        seg = v[max(0, i - 2048):i + 2048]
        X = np.fft.rfft(seg)
        up = np.fft.irfft(np.concatenate((X, np.zeros(3 * (len(seg) // 2)))), 4 * len(seg)) * 4
        best = max(best, float(np.max(np.abs(up))), float(np.max(np.abs(v))))
    return 20 * np.log10(best + 1e-12)


def pow2(n):
    return 1 << int(np.ceil(np.log2(max(n, 2))))


def bands(x):
    m = x.mean(axis=1)
    n = pow2(len(m))
    P = np.abs(np.fft.rfft(m, n)) ** 2
    f = np.fft.rfftfreq(n, 1 / SR)
    tot = P[f >= 20].sum() + 1e-30
    return [float(P[(f >= lo) & (f < hi)].sum() / tot) for lo, hi in ((20, 300), (300, 4000), (4000, 6000), (6000, SR))]


def basics(x):
    peak = float(np.max(np.abs(x)))
    return dict(seconds=len(x) / SR, peak=20 * np.log10(peak + 1e-12), tp=true_peak(x), clipped=int(np.sum(np.abs(x) >= 0.999)),
                dc=float(np.max(np.abs(x.mean(axis=0)))), bands=bands(x))


def loud_max(x, win=0.1):
    y = S.k_weight(np.concatenate((x, np.zeros((SR, x.shape[1])))))
    p = np.sum(y ** 2, axis=1)
    k = int(win * SR)
    cs = np.concatenate(([0.0], np.cumsum(p)))
    return float(-0.691 + 10 * np.log10(np.max(cs[k:] - cs[:-k]) / k + 1e-20))


# ---------- pitch ----------
def peak_near(seg, f_expect, cents=70.0):
    """The strongest spectral peak within `cents` of f_expect in a windowed piece: (frequency, how many dB it stands above its surroundings)."""
    n = 1 << 16
    X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n))
    f = np.fft.rfftfreq(n, 1 / SR)
    lo, hi = f_expect * 2 ** (-cents / 1200), f_expect * 2 ** (cents / 1200)
    idx = np.where((f >= lo) & (f <= hi))[0]
    i = idx[np.argmax(X[idx])]
    a, b, c = np.log(X[i - 1] + 1e-20), np.log(X[i] + 1e-20), np.log(X[i + 1] + 1e-20)
    d = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) != 0 else 0.0
    around = X[(f >= f_expect * 2 ** (-7 / 12)) & (f <= f_expect * 2 ** (7 / 12)) & ((f < f_expect * 2 ** (-1.5 / 12)) | (f > f_expect * 2 ** (1.5 / 12)))]
    return (i + d) * SR / n, 20 * np.log10(X[i] / (np.median(around) + 1e-20))


def notes_check(mono, notes, loop_n=None, win=0.085, late=0.012, above=6.0):
    """notes: (midi, seconds) or (midi, seconds, window, how late the window starts). Each is looked for in the audio.
    Returns (found, total, median |cents|, worst |cents|, the misses)."""
    devs, miss = [], []
    for note in notes:
        p, t = note[0], note[1]
        k = int((note[2] if len(note) > 2 else win) * SR)
        i = int((t + (note[3] if len(note) > 2 else late)) * SR)
        if loop_n:
            seg = mono[(i + np.arange(k)) % loop_n]
        else:
            seg = mono[max(0, i):max(0, i) + k]
            if len(seg) < k // 2:
                miss.append((p, t, 'outside'))
                continue
        fx = S.hz(p)
        f, prom = peak_near(seg, fx)
        dev = 1200 * np.log2(f / fx)
        if abs(dev) <= 20 and prom >= above:
            devs.append(abs(dev))
        else:
            miss.append((S.name_of(p), round(t, 2), '%+.0f cents, %.0f dB' % (dev, prom)))
    return len(devs), len(notes), float(np.median(devs)) if devs else float('nan'), float(np.max(devs)) if devs else float('nan'), miss


def chroma_and_tuning(mono, lo=200.0, hi=1100.0):
    """All spectral peaks between lo and hi over the whole file: how far they are from the notes of A = 440 Hz (cents), and how much
    energy each of the twelve notes has."""
    n, hop = 8192, 4096
    w = np.hanning(n)
    f = np.fft.rfftfreq(n, 1 / SR)
    sel = np.where((f >= lo) & (f <= hi))[0]
    chroma = np.zeros(12)
    dev_w, dev_v = [], []
    for s in range(0, len(mono) - n, hop):
        X = np.abs(np.fft.rfft(mono[s:s + n] * w))
        top = X[sel].max()
        if top < 1e-4:
            continue
        m = X[sel]
        pk = sel[1:-1][(m[1:-1] > m[:-2]) & (m[1:-1] >= m[2:]) & (m[1:-1] > top * 0.1)]
        for i in pk:
            a, b, c = np.log(X[i - 1] + 1e-20), np.log(X[i]), np.log(X[i + 1] + 1e-20)
            fr = (i + 0.5 * (a - c) / (a - 2 * b + c)) * SR / n
            semis = 69 + 12 * np.log2(fr / 440.0)
            near = int(round(semis))
            chroma[near % 12] += X[i] ** 2
            dev_w.append(X[i] ** 2)
            dev_v.append(100 * (semis - near))
    dev_w, dev_v = np.array(dev_w), np.array(dev_v)
    ang = np.angle(np.sum(dev_w * np.exp(2j * np.pi * dev_v / 100)))
    tuning = ang * 100 / (2 * np.pi)
    order = np.argsort(dev_v)
    cum = np.cumsum(dev_w[order]) / dev_w.sum()
    within10 = float(dev_w[np.abs(dev_v - tuning) <= 10].sum() / dev_w.sum())
    return chroma / chroma.sum(), float(tuning), within10


def key_of(chroma):
    best = []
    for k in range(12):
        for name, prof in (('major', MAJOR), ('minor', MINOR)):
            r = np.corrcoef(np.roll(prof, k), chroma)[0, 1]
            best.append((r, S.NAMES[k] + ' ' + name))
    best.sort(reverse=True)
    return best[:3]


# ---------- the loop ----------
def loop_check(x, label):
    """x: the whole decoded file. Is the step from the last sample to the first one like any other step of the file?"""
    d = np.diff(x, axis=0)
    jump = float(np.max(np.abs(x[0] - x[-1])))
    step_p = np.percentile(np.abs(d), [50, 99, 99.9])
    w = np.concatenate((x[-2:], x[:2]))
    bend = float(np.max(np.abs(w[2] - 2 * w[1] + w[0])))  # the second difference across the join: a corner in the wave is a click
    bend2 = float(np.max(np.abs(w[3] - 2 * w[2] + w[1])))
    d2 = np.abs(np.diff(x, 2, axis=0))
    bend_p = np.percentile(d2, [50, 99, 99.9])
    # click detector: energy above 3 kHz in 3 ms windows; the window on the join against every window of the file
    m = np.concatenate((x[-SR // 2:], x[:SR // 2])).mean(axis=1)
    whole = x.mean(axis=1)

    def hf(v):
        n = pow2(len(v))
        X = np.fft.rfft(v, n)
        X[np.fft.rfftfreq(n, 1 / SR) < 3000] = 0
        return np.fft.irfft(X, n)[:len(v)]
    k = int(0.003 * SR)
    e_join = hf(m)[SR // 2 - k // 2:SR // 2 + k // 2]
    e_join = float(np.mean(e_join ** 2))
    h = hf(whole[:len(whole) // k * k]) ** 2
    e_all = h.reshape(-1, k).mean(axis=1)
    rank = float(np.mean(e_all < e_join))
    # the spectrum just before the end against the spectrum just after the start, compared with neighbours everywhere in the file
    n = 4096
    win = np.hanning(n)

    def spec(v):
        return np.log(np.abs(np.fft.rfft(v * win))[:400] + 1e-4)
    j = float(np.mean((spec(whole[-n:]) - spec(whole[:n])) ** 2))
    dist = [float(np.mean((spec(whole[s:s + n]) - spec(whole[s + n:s + 2 * n])) ** 2)) for s in range(0, len(whole) - 2 * n, n * 16)]
    lvl = 20 * np.log10(np.sqrt(np.mean(m[SR // 2 - 2205:SR // 2 + 2205] ** 2)) + 1e-12)
    r = dict(jump=jump, step_median=float(step_p[0]), step_p99=float(step_p[1]), bend=max(bend, bend2), bend_p99=float(bend_p[1]),
             click_rank=rank, spec_rank=float(np.mean(np.array(dist) < j)), level_at_join=float(lvl))
    if jump > step_p[2] or max(bend, bend2) > bend_p[2]:
        FAILS.append('%s: the loop point has a step or a corner larger than 99.9%% of the file (%s)' % (label, r))
    if lvl > -35:
        FAILS.append('%s: the loop point is not in a breath (%.1f dBFS there)' % (label, lvl))
    return r


# ---------- pictures ----------
def tonality(mono, lo=150.0, hi=8000.0):
    """Is this a note or a noise? Three numbers, from frames of 93 ms (weighted by their energy):
    tonal: the share of the energy between lo and hi that stands in narrow lines above the floor of the spectrum. The floor is the
           median of the power in the 300 Hz around every frequency; what is more than three times the floor counts as a line.
           A played note is nearly all lines (0.9 and more), air or a hiss is nearly all floor (about 0.1 to 0.3).
    flat:  spectral flatness between lo and hi (geometric mean / arithmetic mean of the power): near 0 for notes, towards 1 for noise.
    centroid: where the middle of the energy is, in Hz (how bright the sound is)."""
    n = 4096
    if len(mono) < n:
        mono = np.concatenate((mono, np.zeros(n - len(mono))))
    frames = np.lib.stride_tricks.sliding_window_view(mono, n)[::n // 2]
    f = np.fft.rfftfreq(n * 2, 1 / SR)
    sel = (f >= lo) & (f <= hi)
    f = f[sel]
    P = np.concatenate([np.abs(np.fft.rfft(frames[i:i + 256] * np.hanning(n), n * 2, axis=1)[:, sel]) ** 2 for i in range(0, len(frames), 256)])
    e = P.sum(axis=1)
    keep = e > e.max() * 1e-3  # (frames 30 dB under the loudest one are the tail: they are not what the sound is)
    P, e = P[keep], e[keep]
    half = int(150.0 / (f[1] - f[0]))
    tonal = np.zeros(len(P))
    for i in range(0, len(P), 128):
        pad = np.pad(P[i:i + 128], ((0, 0), (half, half)), mode='reflect')
        floor = np.median(np.lib.stride_tricks.sliding_window_view(pad, 2 * half + 1, axis=1)[:, :, ::3], axis=2)
        tonal[i:i + 128] = np.maximum(P[i:i + 128] - 3.0 * floor, 0).sum(axis=1) / e[i:i + 128]
    flat = np.exp(np.mean(np.log(P + 1e-20), axis=1)) / (np.mean(P, axis=1) + 1e-20)
    cen = (P * f).sum(axis=1) / e
    w = e / e.sum()
    return float((tonal * w).sum()), float((flat * w).sum()), float((cen * w).sum())


def spectro(ax, mono, t0=0.0, fmax=8000, title=''):
    n, hop = 2048, 256
    w = np.hanning(n)
    frames = np.lib.stride_tricks.sliding_window_view(np.concatenate((np.zeros(n // 2), mono, np.zeros(n // 2))), n)[::hop]
    X = 20 * np.log10(np.abs(np.fft.rfft(frames * w, axis=1)) + 1e-6)
    f = np.fft.rfftfreq(n, 1 / SR)
    k = f <= fmax
    ax.imshow(X[:, k].T, origin='lower', aspect='auto', extent=[t0, t0 + len(mono) / SR, 0, f[k][-1]], vmin=X.max() - 75, vmax=X.max(), cmap='magma')
    ax.set_yscale('symlog', linthresh=400, linscale=0.6)
    ax.set_yticks([100, 200, 400, 800, 1600, 3200, 6000])
    ax.set_yticklabels(['100', '200', '400', '800', '1.6k', '3.2k', '6k'])
    ax.set_ylim(60, fmax)
    ax.axhline(6000, color='w', lw=0.5, ls=':')
    ax.set_title(title, fontsize=9)


def pictures(out, tracks, effects, facts):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    for name, x in tracks.items():
        mono = x.mean(axis=1)
        fa = facts[name]
        bar = 60.0 / fa['bpm'] * fa['meter']
        fig, ax = plt.subplots(3, 1, figsize=(15, 11))
        spectro(ax[0], mono, title=name + ': the whole tune (seconds; dotted line: 6 kHz)')
        for b in range(4, fa['bars'], 4):
            ax[0].axvline(b * bar, color='w', lw=0.3, alpha=0.5)
        ax[0].set_xlim(0, len(mono) / SR)
        first = fa['lead'][0][1] if fa['lead'] else 0.0
        a, b = int(max(0, first - 0.3) * SR), int((first + 4 * bar) * SR)
        spectro(ax[1], mono[a:b], t0=a / SR, fmax=4000, title='the first four bars of the melody (green ticks: the notes of the score at their pitch)')
        for p, t, d in fa['lead']:
            if a / SR <= t < b / SR:
                ax[1].plot([t, min(b / SR, t + d * 60.0 / fa['bpm'] * 0.9)], [S.hz(p)] * 2, color='#39ff14', lw=1.2)
        ax[1].set_xlim(a / SR, b / SR)
        k = int(3.0 * SR)
        spectro(ax[2], np.concatenate((mono[-k:], mono[:k])), t0=-3.0, title='the loop point: the last 3 seconds, then the first 3 seconds (white line: the join)')
        ax[2].axvline(0, color='w', lw=0.8)
        fig.tight_layout()
        fig.savefig(os.path.join(out, 'spectro_' + name + '.png'), dpi=80)
        plt.close(fig)
    names = list(effects)
    cols = 5
    rows = int(np.ceil(len(names) / cols))
    fig, ax = plt.subplots(rows, cols, figsize=(16, 2.6 * rows))
    for i, a in enumerate(ax.flat):
        if i < len(names):
            spectro(a, effects[names[i]].mean(axis=1), title=names[i])
        else:
            a.axis('off')
    fig.tight_layout()
    fig.savefig(os.path.join(out, 'spectro_effects.png'), dpi=80)
    plt.close(fig)


EAR = [
    'The files are in tune, in key, not clipped, even in loudness and continuous at the loop point, and no effect is a noise. None of that says the music is good, or that it sounds like one band. Only a listener can decide:',
    '',
    '- whether the theme is pleasant, and whether the hop (E E A G) stays in the head or gets on the nerves after twenty minutes;',
    '- whether the computed instruments sound like friendly toys or like a cheap keyboard (the ukulele is the riskiest);',
    '- whether the effects and the tunes now sound like one band. Every effect is notes of the same instruments in the same room, but "the same character" is heard, not measured. The soft percussion inside the tunes (a shaker, wood blocks, a hand drum) is still there: if it is what sounds like a noise, it is one line per tune to take out;',
    '- whether a stroke of the ukulele at every change of screen is pleasant or too much (it was air before), and whether the tap is still felt as a tap;',
    '- whether "wrong" feels kind, and whether "right" is still welcome the fiftieth time in a row;',
    '- whether the effects sit well over the music at the volumes of the game (music 0.2, effects 0.3 to 0.6) on the small speaker of a phone;',
    '- whether the breath at the end of every tune sounds like a breath or like a stop. The join itself is measured on the decoded file; how a browser repeats an MP3 was not measured, and a phone may add a short silence there (which is why the join lies in a quiet moment);',
    '- which of the three characters of the main theme (A, B, C) fits the island, and whether exercises should stay silent or get the quiet tune.',
]


def game_volumes():
    """How loud the game plays every file of our own set: the numbers of playFile('troll/...', volume) in index.html; a tune plays at 0.2."""
    import re
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    block = src[src.index('var sfxOwn = {'):src.index('var sfx = OWN')]
    vols = {}
    for name, vol in re.findall(r"playFile\('troll/([a-z_]+)'(?: \+ [^;]*?\)\))?, ([0-9.]+)\)", block):
        vols[name] = float(vol)
    return vols


def main(out):
    os.makedirs(out, exist_ok=True)
    order = list(score.TRACKS) + list(score.OPTIONS) + list(sfx.EFFECTS)
    facts = {n: json.load(open(os.path.join(BUILD, 'facts', n + '.json'), encoding='utf-8')) for n in order}
    music = [n for n in facts if facts[n]['kind'] == 'music']
    fx = [n for n in facts if facts[n]['kind'] == 'effect']
    rows, loops, keys, fxk, audio_m, audio_f = [], [], [], [], {}, {}
    for name in music:
        opt = name.startswith('theme_')
        path = os.path.join(BUILD, 'options', name + '.mp3') if opt else os.path.join(NEW, name + '.mp3')
        x = decode(path, 2)
        audio_m[name] = x
        b = basics(x)
        I, lra, tp = ebur128(path)
        b.update(name=name, size=os.path.getsize(path), lufs=I, lufs_own=float(S.lufs(x)), lra=lra, tp_ffmpeg=tp)
        b['tonal'], b['flat'], b['centroid'] = tonality(x.mean(axis=1))
        rows.append(b)
        master = read_wav(os.path.join(BUILD, name + '.wav'))
        lp = loop_check(x, name)
        lm = loop_check(master, name + ' (master)')
        lp.update(name=name, same_length=len(x) == len(master), n=len(x), n_master=len(master), master_jump=lm['jump'], master_bend=lm['bend'])
        if not lp['same_length']:
            FAILS.append(name + ': the MP3 does not decode to the length of the master (%d and %d samples), so the loop would have a gap' % (len(x), len(master)))
        loops.append(lp)
        mono = x.mean(axis=1)
        chroma, tuning, within = chroma_and_tuning(mono)
        found, total, med, worst, miss = notes_check(mono, [(p, t) for p, t, d in facts[name]['lead']], loop_n=len(mono))
        scale = float(sum(chroma[i] for i in (0, 2, 4, 5, 7, 9, 11)))
        keys.append(dict(name=name, key=key_of(chroma), tuning=tuning, within10=within, white=scale, penta=float(sum(chroma[i] for i in PENTA)), f=float(chroma[5]), fs=float(chroma[6]), bb=float(chroma[10]),
                         found=found, total=total, med=med, worst=worst, miss=miss[:8]))
        if abs(tuning) > 5:
            FAILS.append('%s: tuned %.1f cents away from A = 440 Hz' % (name, tuning))
        if found < 0.95 * total:
            FAILS.append('%s: only %d of the %d notes of the melody were found in the audio' % (name, found, total))
        if scale < 0.97:
            FAILS.append('%s: %.1f%% of the tonal energy is outside the seven notes of C major' % (name, 100 * (1 - scale)))
    for name in fx:
        path = os.path.join(NEW, name + '.mp3')
        x = decode(path, 1)
        audio_f[name] = x
        b = basics(x)
        b.update(name=name, size=os.path.getsize(path), lufs=loud_max(x), lufs_whole=float(S.lufs(x, gated=False)))
        b['tonal'], b['flat'], b['centroid'] = tonality(x[:, 0])
        if b['tonal'] < 0.85 or b['flat'] > 0.03:
            FAILS.append('%s: sounds like a noise, not like a note (tonal share %.2f, flatness %.3f)' % (name, b['tonal'], b['flat']))
        rows.append(b)
        # (a whistled note of the giggle slides onto its pitch: it is looked for in its second half. The strings of a strummed chord
        # sound together with the bars and ring for half a second: they get a window of 120 ms, long enough to tell the notes of the chord apart)
        notes = [(p, t, 0.03, 0.034) if inst == 'whistle' else (p, t, 0.12, 0.02) if inst == 'ukulele' else (p, t, 0.06, 0.008) for inst, p, t in facts[name]['notes'] if inst not in ('woodblock', 'bongo', 'bass')]
        found, total, med, worst, miss = notes_check(x[:, 0], notes, above=3.0) if notes else (0, 0, float('nan'), float('nan'), [])
        pcs = sorted({p % 12 for inst, p, t in facts[name]['notes']})
        ok = all(pc in PENTA for pc in pcs)
        fxk.append(dict(name=name, notes=' '.join(S.name_of(p) for inst, p, t in facts[name]['notes']), found=found, total=total, med=med, worst=worst, penta=ok, miss=miss))
        if not ok:
            FAILS.append(name + ': a note outside C D E G A')
        if found < total:
            FAILS.append('%s: %d of its %d notes were not found at their pitch (%s)' % (name, total - found, total, miss))
    old_rows = []
    for fn in sorted(os.listdir(OLD)):
        if fn.endswith('.mp3'):
            path = os.path.join(OLD, fn)
            ch = 2 if os.path.getsize(path) > 200000 else 1
            x = decode(path, ch)
            b = basics(x)
            if ch == 2:
                I, lra, tp = ebur128(path)
                b.update(lufs=I, lra=lra)
            else:
                b.update(lufs=loud_max(x))
            b.update(name=fn[:-4], size=os.path.getsize(path))
            b['tonal'], b['flat'], b['centroid'] = tonality(x.mean(axis=1))
            old_rows.append(b)
    first_rows = []  # the first version of our own set (v1.20.0), when a copy of it is kept in build/v1: what the effects were before they became notes
    V1 = os.path.join(BUILD, 'v1')
    for name in (fx if os.path.isdir(V1) else []):
        path = os.path.join(V1, name + '.mp3')
        if os.path.exists(path):
            x = decode(path, 1)
            b = dict(name=name, lufs=loud_max(x), seconds=len(x) / SR)
            b['tonal'], b['flat'], b['centroid'] = tonality(x[:, 0])
            first_rows.append(b)
    vols = game_volumes()
    for b in rows:
        if b['clipped']:
            FAILS.append('%s: %d clipped samples' % (b['name'], b['clipped']))
        if b['tp'] > -1.0:
            FAILS.append('%s: true peak %.2f dBFS' % (b['name'], b['tp']))
        if b['dc'] > 0.002:
            FAILS.append('%s: DC offset %.4f' % (b['name'], b['dc']))
        if b['bands'][3] > 0.02:
            FAILS.append('%s: %.1f%% of the energy is above 6 kHz' % (b['name'], 100 * b['bands'][3]))
        if b['bands'][1] < 0.5 and b['name'] != 'whoosh':
            FAILS.append('%s: only %.0f%% of the energy is between 300 Hz and 4 kHz' % (b['name'], 100 * b['bands'][1]))
    pictures(out, {k: v for k, v in audio_m.items()}, audio_f, facts)
    json.dump(dict(files=rows, loops=loops, keys=keys, effects=fxk, old=old_rows, fails=FAILS), open(os.path.join(out, 'measure.json'), 'w', encoding='utf-8'), indent=1, default=str)

    def pct(v):
        return '%.0f%%' % (100 * v) if v >= 0.01 else '%.1f%%' % (100 * v)
    L = ['# Measurements of the sound set (made by tools/sound/measure.py from the MP3 files, decoded by ffmpeg)', '',
         'Nobody heard these files while they were made. Everything below is measured; what only an ear can tell is at the end.', '',
         '## Every file', '',
         '| file | size | seconds | peak dBFS | true peak | loudness | clipped | DC | < 300 Hz | 300 Hz - 4 kHz | 4 - 6 kHz | > 6 kHz |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
    for b in rows:
        loud = '%.1f LUFS (LRA %.1f)' % (b['lufs'], b['lra']) if 'lra' in b else '%.1f LUFS*' % b['lufs']
        L.append('| %s | %d | %.2f | %.1f | %.1f | %s | %d | %.4f | %s | %s | %s | %s |' % ((b['name'], b['size'], b['seconds'], b['peak'], b['tp'], loud, b['clipped'], b['dc']) + tuple(pct(v) for v in b['bands'])))
    L += ['', 'Music: integrated loudness by ffmpeg ebur128 (LRA = loudness range). *Effects are too short for that meter: the number is the loudest 0.1 s, K-weighted (the same weighting).',
          'Total size of the new set in the game: %d bytes (music %d, effects %d). The set before: %d bytes.' % (
              sum(b['size'] for b in rows if not b['name'].startswith('theme_')), sum(b['size'] for b in rows if 'lra' in b and not b['name'].startswith('theme_')),
              sum(b['size'] for b in rows if 'lra' not in b), sum(b['size'] for b in old_rows)), '',
          '## The loop point of every tune', '',
          '| tune | MP3 length = master | step at the join | median step / 99% step in the file | corner at the join | 99% corner in the file | click detector (rank of the join) | spectrum across the join (rank) | level at the join |', '|---|---|---|---|---|---|---|---|---|']
    for r in loops:
        L.append('| %s | %s (%d) | %.5f | %.5f / %.5f | %.5f | %.5f | quieter than %.0f%% of the file | more alike than %.0f%% of neighbours | %.1f dBFS |' % (
            r['name'], 'yes' if r['same_length'] else 'NO', r['n'], r['jump'], r['step_median'], r['step_p99'], r['bend'], r['bend_p99'], 100 * (1 - r['click_rank']), 100 * (1 - r['spec_rank']), r['level_at_join']))
    L += ['', 'Step: the difference between the last sample and the first one (full scale = 1). Corner: the second difference across the join. Both are compared with the same numbers inside the file: a click would be a step or a corner far above the 99% line.',
          'Click detector: the energy above 3 kHz in the 3 ms on the join, ranked among all 3 ms windows of the file.', '',
          '## Key and tuning of every tune', '',
          '| tune | key the notes fit best (correlation) | next | tuning against A = 440 Hz | energy within 10 cents of a note | on the white keys | F / F# / Bb | on C D E G A | melody notes found at their pitch | median / worst error |', '|---|---|---|---|---|---|---|---|---|---|']
    for k in keys:
        L.append('| %s | %s (%.2f) | %s (%.2f) | %+.1f cents | %s | %s | %.1f%% / %.2f%% / %.2f%% | %s | %d of %d | %.1f / %.1f cents |' % (
            k['name'], k['key'][0][1], k['key'][0][0], k['key'][1][1], k['key'][1][0], k['tuning'], pct(k['within10']), '%.1f%%' % (100 * k['white']), 100 * k['f'], 100 * k['fs'], 100 * k['bb'], pct(k['penta']), k['found'], k['total'], k['med'], k['worst']))
    L += ['', 'Key: the twelve notes of the audio are compared with the 24 key profiles of Krumhansl and Kessler. C major, G major and A minor share six or seven notes, so they come out close; what tells them apart is F against F sharp (G major needs F sharp) and B flat (F major needs it): the column shows how much of each the audio has.',
          'Melody notes: every note of the melody in the score, looked for in the audio at its time (a window of 85 ms) within 20 cents of its pitch and at least 6 dB above its surroundings.', '',
          '## Every effect against the score', '',
          '| effect | written notes | all among C D E G A | found at their pitch | median / worst error |', '|---|---|---|---|---|']
    for k in fxk:
        L.append('| %s | %s | %s | %s | %s |' % (k['name'], k['notes'] or '(no pitch: air)', 'yes' if k['penta'] else 'NO', '%d of %d' % (k['found'], k['total']) if k['total'] else '-', '%.1f / %.1f cents' % (k['med'], k['worst']) if k['found'] else '-'))
    L += ['', 'The bass note of a stinger is too low to measure this way; it is not counted.', '',
          '## A note or a noise, and how an effect sits on a tune', '',
          '| file | tonal share | flatness | middle of the energy | loudest moment in the game | above the tune |', '|---|---|---|---|---|---|']
    tune_level = -18.0 + 20 * np.log10(0.2)
    for b in rows:
        if 'lra' in b:
            L.append('| %s | %.2f | %.3f | %.0f Hz | %.1f dB (integrated) | - |' % (b['name'], b['tonal'], b['flat'], b['centroid'], b['lufs'] + 20 * np.log10(0.2)))
        else:
            v = vols.get(b['name'], vols.get(b['name'].rstrip('0123456789')))
            lev = b['lufs'] + 20 * np.log10(v)
            L.append('| %s | %.2f | %.3f | %.0f Hz | %.1f dB (volume %.2g) | %+.1f dB |' % (b['name'], b['tonal'], b['flat'], b['centroid'], lev, v, lev - tune_level))
    L += ['', 'Tonal share: how much of the energy between 150 Hz and 8 kHz stands in narrow lines above the floor of the spectrum (frames of 93 ms; the floor is the median of the 300 Hz around every frequency, a line is more than three times the floor). White noise gives 0.12, a single ringing note 1.00. Flatness: geometric mean / arithmetic mean of the power, near 0 for notes, 0.56 for white noise.',
          'An effect fails under a tonal share of 0.85 or over a flatness of 0.03. A tune has soft percussion in it (a shaker, a drum), so its share is lower than that of an effect; that is the band, not an effect.',
          'Loudest moment in the game: the loudest 0.1 s of the file (K-weighted) times the volume the game plays it at; a tune is its integrated loudness times 0.2 (%.1f dB). Every effect is made in the room of camp.mp3 (the same impulse response) and with the sends of the tunes.' % tune_level, '']
    if first_rows:
        L += ['### The effects before they became notes (the first own set, v1.20.0)', '', '| file | tonal share | flatness | middle of the energy | what it was |', '|---|---|---|---|---|']
        was = {'tap': 'a wood block and a marimba, no room', 'pop': 'a sliding sine ("bubble"), no room', 'whoosh': 'filtered noise ("air"), no room', 'giggle': 'a whistle that slides, a kalimba',
               'hatch': 'wood blocks and a shaker ("cracks"), a sliding sine, bells', 'item': 'a hand drum and a wood block ("lid"), bells'}
        for b in first_rows:
            L.append('| %s | %.2f | %.3f | %.0f Hz | %s |' % (b['name'], b['tonal'], b['flat'], b['centroid'], was.get(b['name'], 'notes of the marimba, the bells, the kalimba, the ukulele (as now)')))
        L += ['', 'The meter tells a noise from a note. It cannot tell a wood block, a sliding sine or a whistle from a marimba: those are pitched too. What they were is known from the score that made them, and make.py now refuses an effect that uses anything but the pitched instruments of the tunes.', '']
    L += ['### The set of before that (third party), for comparison', '', '| file | tonal share | flatness | middle of the energy |', '|---|---|---|---|']
    for b in old_rows:
        L.append('| %s | %.2f | %.3f | %.0f Hz |' % (b['name'], b['tonal'], b['flat'], b['centroid']))
    L += ['',
          '## The set before, for comparison', '', '| file | size | seconds | peak dBFS | loudness | < 300 Hz | 300 Hz - 4 kHz | 4 - 6 kHz | > 6 kHz |', '|---|---|---|---|---|---|---|---|---|']
    for b in old_rows:
        loud = '%.1f LUFS (LRA %.1f)' % (b['lufs'], b['lra']) if 'lra' in b else '%.1f LUFS*' % b['lufs']
        L.append('| %s | %d | %.2f | %.1f | %s | %s | %s | %s | %s |' % ((b['name'], b['size'], b['seconds'], b['peak'], loud) + tuple(pct(v) for v in b['bands'])))
    L += ['', '## Result', '', ('All limits kept.' if not FAILS else 'FAILED:')] + ['- ' + f for f in FAILS]
    print('\n'.join(L[-(len(FAILS) + 2):]))
    L += ['', '## What these numbers cannot tell', ''] + EAR
    open(os.path.join(out, 'measurements.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print('report: ' + os.path.join(out, 'measurements.md'))
    return 1 if FAILS else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(BUILD, 'report')))
