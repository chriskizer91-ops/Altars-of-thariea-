# Noi's Ship. D major, 104. The one place that feels safe: strums, squeezebox, fiddle, and a big tune straight away.
from desk import *
A = 'D5 1 F#5 .5 A5 1.5 F#5 .5 E5 .5 | D5 1 B4 .5 D5 2 r .5 / E5 1 G5 .5 B5 1.5 A5 .5 G5 .5 | F#5 1.5 E5 .5 E5 2 / D5 1 F#5 .5 A5 1.5 B5 .5 C#6 .5 | D6 1.5 B5 .5 A5 2 / B5 1 A5 .5 G5 .5 F#5 1 E5 1 | D5 3 r 1'; CA = 'D 4 | G 4 | Em 4 | D/F# 2 A 2 | D 4 | G 2 D 2 | Em 2 A 2 | D 4'
B = 'B5 2 A5 1 G5 1 | F#5 1.5 G5 .5 A5 2 / G5 2 F#5 1 E5 1 | F#5 1 D5 1 B4 2 / B4 1 D5 1 G5 1 B5 1 | A5 2 F#5 2 / E5 1 F#5 1 G5 1 C#6 1 | A5 3 r 1'; CB = 'G 4 | D/F# 4 | Em 4 | Bm 4 | G 4 | D 4 | Em 2 A7 2 | A 4'
ORDER = [CA, CA, CB, CA, CB, CA]; ALL = ' | '.join(ORDER); UND = 'A4 2 F#4 2 | G4 2 D4 2 | G4 2 E4 2 | A4 2 C#4 2 | A4 2 F#4 2 | B4 2 F#4 2 | G4 2 C#4 2 | A4 3 r 1'
def forms():
    F = Form('noi', 104, 192); f = prog(ALL)
    for nm, ins, g, lo, pn in [('strum', 'strum', -5, 50, .4), ('guitar', 'steel', -5, 52, -.4)]:
        s = T(F, nm, ins, g, pan=pn)
        for q, d, pcs, r in f:
            n = [m for m in range(lo, lo + 22) if m % 12 in pcs][:5]
            for i in range(0, int(d), 2):
                for st, v, up in [(0, .7, 0), (.75, .45, 1), (1, .6, 0), (1.5, .5, 1)] if nm == 'strum' else [(0, .66, 0), (.5, .42, 1), (1, .58, 0), (1.5, .46, 1), (1.75, .4, 0)]:
                    for j, m in enumerate(n[::-1] if up else n): s.note(q + i + st + j * .017, .6, m, v, ring=1)
    v = T(F, 'fiddle', 'vn', -2); v.tune(0, A, .7); v.tune(64, B, .7); v.tune(96, A, .74, oct=0); v.tune(160, A, .76, oct=1); ac = T(F, 'squeezebox', 'conc', -6); ac.tune(32, A, .62); ac.tune(160, UND, .6); [ac.note(64 + q + s + .5, .35, m, .42) for q, d, vv in voices(prog(' | '.join([CB, CA, CB])), 57, 72, 3) for s in range(int(d)) for m in vv]
    w = T(F, 'whistle', 'rec_a', -6); w.tune(32, A, .62); w.tune(128, B, .66); vs = T(F, 'violins', 'vlns', -2); vs.tune(96, A, .76, oct=0); vs.tune(128, B, .8); vs.tune(160, A, .82, oct=0); vs.tune(64, 'D5 4 | D5 4 | E5 4 | D5 4 | B4 4 | A4 4 | B4 2 C#5 2 | C#5 4', .5); hn = T(F, 'horns', 'hn', -1); hn.tune(64, 'D4 4 | D4 4 | B3 4 | D4 4 | D4 4 | F#4 4 | G4 2 E4 2 | E4 4', .66); hn.tune(96, UND, .74); hn.tune(128, B, .82, oct=-1); hn.tune(160, UND, .8)
    va = T(F, 'violas', 'vlas', -7); pad(va, 64, prog(' | '.join([CB, CA, CB, CA])), 55, 69, 3, .5); c = T(F, 'cellos', 'vcs', -6); bassline(c, 64, prog(' | '.join([CB, CA, CB, CA])), 38, .55); b = T(F, 'basspluck', 'cb_pz', 1); bassline(b, 0, f, 28, .62, [(0, .9, 0), (1, .9, 7), (2, .9, 0), (3, .9, 7)]); g = T(F, 'bells', 'glk', -6); g.tune(96, A, .5, oct=1, leg=False, ring=2); g.tune(160, A, .54, oct=1, leg=False, ring=2); h = T(F, 'harp', 'charp', -8); arp(h, 64, prog(CB), 50, 86, [0, 1, 2, 3, 4, 5, 4, 3], .25, .55, ring=1.5); arp(h, 128, prog(CB), 50, 86, [0, 1, 2, 3, 4, 5, 4, 3], .25, .6, ring=1.5)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2, at=.012, rl=.09)); d.beat(0, 'X..xx.x.X..xx.xx' * 48, 'frame', .25, .5); d.beat(0, 'X.......X.......' * 48, 'cajon', .25, .5); d.beat(0, '....x.......x...' * 48, 'tamb', .25, .55); d.beat(32, 'x.o.x.o.x.o.x.oo' * 40, 'shake', .25, .5); d.beat(96, 'X.....x.X.......' * 24, 'boom', .25, .62); [d.beat(q, 'xxxxXXXX', 'framel', .25, .5) for q in (30, 62, 94, 126, 158, 190)]; [d.hit(q, 'splash', .5) for q in (0, 64, 96, 128, 160)]; [d.hit(q, 'rise2', .55) for q in (0, 96, 160)]
    return dict(meta=dict(bar=4, keep=1), loops=[(F, dict(lufs=-16, master=[('hs', 4500, 1.5)]))])
