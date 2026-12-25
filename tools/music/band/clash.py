# clash.py <id>...: held notes a half step apart in different hands (a wrong note, unless it is meant), by bar
import sys, os, importlib; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '../scores')]
from engine import *
LONG = float(os.environ.get('LONG', .7)) * 1
NAMES = 'C C# D Eb E F F# G Ab A Bb B'.split()
for id in sys.argv[1:]:
    for F, _ in importlib.import_module(id.replace('-', '_')).forms()['loops']:
        L = [(n[0], n[0] + n[1], n[2], t.name) for t in F.tracks if isinstance(t.ins, str) for n in t.notes]; L.sort(); out = {}; over = [t.name for t in F.tracks if isinstance(t.ins, str) for n in t.notes if n[0] + .01 > F.beats]
        for i, a in enumerate(L):
            for b in L[i + 1:]:
                if b[0] >= a[1] - LONG: break
                o = min(a[1], b[1]) - b[0]
                if o > LONG and abs(a[2] - b[2]) % 12 in (1, 11) and a[3] != b[3]: out.setdefault((int(b[0] // F.bar) + 1), set()).add(f'{a[3]} {NAMES[int(a[2]) % 12]}{int(a[2]) // 12 - 1}/{b[3]} {NAMES[int(b[2]) % 12]}{int(b[2]) // 12 - 1}@{b[0] % F.bar:g}')
        print('==', F.name, 'past the end:', set(over), 'tune lengths ok' if not over else ''); [print('  bar', k, '; '.join(sorted(v))) for k, v in sorted(out.items())]
