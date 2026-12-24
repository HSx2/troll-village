# Makes every sound of "עולם הטרולים" that is not speech: the six tunes and the effects, from the score (score.py, sfx.py) and the
# instruments (synth.py). Nothing is recorded and nothing comes from outside: the files are computed, and the same command gives the
# same sound again (seeded randomness only).
#
#   python tools/sound/make.py               everything  ->  assets/snd/troll/*.mp3
#   python tools/sound/make.py camp tap      only these
#   python tools/sound/make.py options       the two other characters of the main theme (for listening only)  ->  tools/sound/build/options/
#
# Needs: Python 3 with numpy, and ffmpeg (libmp3lame) on the PATH for the MP3 files. Nothing else.
# Beside the MP3 files it keeps, in tools/sound/build/ (not in the repository): the lossless master of every file (24-bit WAV) and
# facts/<name>.json (tempo, bars, every note of the melody with its time), which tools/sound/measure.py checks against the audio.
#
# LEVELS. Music: -18 LUFS integrated (ITU-R BS.1770), peaks under -1.5 dBFS, 80 kbit/s joint stereo like the files before.
#         Effects: mono, 64 kbit/s; the loudest tenth of a second of every effect is at -12 LUFS (the tap: -18), peaks under -1.5 dBFS.
#         How loud the game plays each of them is decided in index.html (the volumes in the sound block).
import json
import os
import subprocess
import sys
import time
import wave

import numpy as np

import score
import sfx
import synth as S
from synth import SR

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'assets', 'snd', 'troll')
BUILD = os.path.join(HERE, 'build')
MUSIC_LUFS, FX_LUFS, CEILING = -18.0, -12.0, -1.5
FX_OWN = {'tap': -18.0, 'whoosh': -16.0, 'pop': -14.0}  # what is heard all the time is quieter: every button, every change of screen, every choice


def loud_max(x, win=0.1):
    """The loudest `win` seconds of a short sound, K-weighted (LUFS). For effects, which are too short for the gates of BS.1770."""
    if x.ndim == 1:
        x = x[:, None]
    y = S.k_weight(np.concatenate((x, np.zeros((SR, x.shape[1])))))
    p = np.sum(y ** 2, axis=1)
    k = int(win * SR)
    cs = np.concatenate(([0.0], np.cumsum(p)))
    return float(-0.691 + 10 * np.log10(np.max(cs[k:] - cs[:-k]) / k + 1e-20))


def write_wav(path, x):
    d = np.clip(x, -1, 1)
    i = np.round(d * (2 ** 23 - 1)).astype('<i4')
    b = i.astype('<i4').tobytes()
    raw = np.frombuffer(b, dtype=np.uint8).reshape(-1, 4)[:, :3].tobytes()
    with wave.open(path, 'wb') as w:
        w.setnchannels(1 if x.ndim == 1 else x.shape[1])
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(raw)


LAME_SCALE = 0.95  # at these bit rates LAME turns the sound down by this factor before it encodes; it is turned up by the same amount first


def write_mp3(path, x, kbps):
    """The file carries the encoder's delay and padding in its "Info" tag, so a player drops them and what is left is exactly the
    sound that was given (measure.py checks the length sample for sample). That is what lets a loop go round without a gap."""
    ch = 1 if x.ndim == 1 else x.shape[1]
    cmd = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', 'pipe:0',
           '-c:a', 'libmp3lame', '-b:a', '%dk' % kbps, '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact',
           '-id3v2_version', '0', '-write_xing', '1', path]
    subprocess.run(cmd, input=(x / LAME_SCALE).astype('<f4').tobytes(), check=True)


def make_track(name, fn, out_dir):
    t0 = time.time()
    song, levels, room = fn()
    x, facts = song.render(levels, room=room, target=MUSIC_LUFS, ceiling=CEILING)
    write_wav(os.path.join(BUILD, name + '.wav'), x)
    write_mp3(os.path.join(out_dir, name + '.mp3'), x, 80)
    facts.update(kind='music', bpm=song.bpm, meter=song.meter, bars=song.beats // song.meter, swing=song.swing, loop=song.loop,
                 seconds=song.mix.n / SR, lead=[(int(p), round(float(t) + song.lead_in, 4), float(d)) for p, t, d in song.lead_log], lead_in=song.lead_in,
                 stems={k: round(float(v), 2) for k, v in song.mix.stem_gain.items()}, notes=len(song.mix.log))
    print('%-14s %6.1f s  %4d notes  limiter %.1f dB on %.2f%% of the time  (%.0f s to make)' % (
        name, facts['seconds'], facts['notes'], facts['limiter_db'], 100 * facts['limiter_share'], time.time() - t0))
    return facts


def make_effect(name):
    fn, args = sfx.EFFECTS[name]
    m, levels, room, fade = fn(*args)
    other = sorted(m.used - set(sfx.ALLOWED))
    if other:
        sys.exit('%s: an effect is made of the pitched instruments of the tunes only, not of %s' % (name, ', '.join(other)))
    k = int(len(next(iter(m.stems.values()))) * fade)

    def closed(z):  # the room rings to the end of the file; the last part of the file fades out, so nothing is cut
        z = z.copy()
        z[-k:] *= (0.5 * (1 + np.cos(np.linspace(0, np.pi, k))))[:, None]
        return z
    x, facts = m.render(levels, room=room, target=FX_OWN.get(name, FX_LUFS), ceiling=CEILING, loud=lambda z: loud_max(closed(z).mean(axis=1)))
    mono = closed(x).mean(axis=1)
    write_wav(os.path.join(BUILD, name + '.wav'), mono)
    write_mp3(os.path.join(OUT, name + '.mp3'), mono, 64)
    facts.update(kind='effect', seconds=len(mono) / SR, notes=[(inst, int(p), round(float(t), 4)) for _, inst, p, t, _, _ in m.log if inst != 'pad'])
    print('%-14s %6.2f s  limiter %.1f dB' % (name, facts['seconds'], facts['limiter_db']))
    return facts


def main(argv):
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(BUILD, exist_ok=True)
    os.makedirs(os.path.join(BUILD, 'facts'), exist_ok=True)
    want = argv or list(score.TRACKS) + list(sfx.EFFECTS)
    if want == ['options']:
        want = list(score.OPTIONS)
    for name in want:
        if name in score.TRACKS:
            fa = make_track(name, score.TRACKS[name], OUT)
        elif name in score.OPTIONS:
            d = os.path.join(BUILD, 'options')
            os.makedirs(d, exist_ok=True)
            fa = make_track(name, score.OPTIONS[name], d)
        elif name in sfx.EFFECTS:
            fa = make_effect(name)
        else:
            sys.exit('unknown sound: ' + name)
        # one small file of facts per sound, so several sounds can be made at the same time
        json.dump(fa, open(os.path.join(BUILD, 'facts', name + '.json'), 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1:])
