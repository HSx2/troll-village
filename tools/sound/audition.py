# Puts the audition page and the audio it needs into one folder that opens from the disk:
#   python tools/sound/audition.py <folder>
# <folder>/audition.html           tools/sound/audition.html
# <folder>/audio/new/*.mp3         assets/snd/troll/        (our own set)
# <folder>/audio/old/*.mp3         assets/snd/*.mp3         (the set of before)
# <folder>/audio/options/*.mp3     tools/sound/build/options/   (the other characters of the main theme: python tools/sound/make.py options)
# <folder>/audio/v1/*.mp3          our own first set (the commit of v1.20.0's sound, e3743e3), read from git: what the effects were
#                                  before every one of them became notes (the group "one band" of the page)
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FIRST = 'e3743e3'  # the commit of our own first set


def main(out):
    pairs = [(os.path.join(ROOT, 'assets', 'snd', 'troll'), 'new'), (os.path.join(ROOT, 'assets', 'snd'), 'old'), (os.path.join(HERE, 'build', 'options'), 'options')]
    n = 0
    for src, name in pairs:
        dst = os.path.join(out, 'audio', name)
        os.makedirs(dst, exist_ok=True)
        for f in sorted(os.listdir(src)):
            if f.endswith('.mp3'):
                shutil.copyfile(os.path.join(src, f), os.path.join(dst, f))
                n += 1
    dst = os.path.join(out, 'audio', 'v1')
    os.makedirs(dst, exist_ok=True)
    for f in subprocess.run(['git', 'ls-tree', '--name-only', FIRST + ':assets/snd/troll'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split():
        open(os.path.join(dst, f), 'wb').write(subprocess.run(['git', 'show', FIRST + ':assets/snd/troll/' + f], cwd=ROOT, capture_output=True, check=True).stdout)
        n += 1
    shutil.copyfile(os.path.join(HERE, 'audition.html'), os.path.join(out, 'audition.html'))
    print('%d audio files and the page are in %s' % (n, out))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__ or 'usage: python tools/sound/audition.py <folder>')
    main(sys.argv[1])
