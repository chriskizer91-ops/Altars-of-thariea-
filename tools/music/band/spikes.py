# spikes.py <id>...: the steepest single step in every part, against its loudness: a very steep one in a soft part is a click or a harsh pluck
import sys, os, importlib; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scores')]
from engine import *; import desk
for id in sys.argv[1:]:
    for F, _ in importlib.import_module(id.replace('-', '_')).forms()['loops']:
        for t in F.tracks:
            x = t.render(); d = np.abs(np.diff(x)).max(); pk = np.abs(x).max(); r = np.sqrt((x ** 2).mean())
            if pk > 0 and (d / pk > .6 or pk / r > 40): print(f'{F.name:12} {t.name:20} step/peak {d / pk:.2f}  peak/rms {pk / r:.0f}  peak {pk:.2f}')
