# Frostcrown Peaks. E minor, 66 and 104. A clockwork of ice bells turns in fives against the beat; a horn, far off.
from desk import *
A = 'B3 4 | E4 3 D4 1 / C4 2 B3 2 | G3 4 / A3 3 B3 1 | C4 2 E4 2 / D#4 4 | B3 4'; CA = 'Em 4 | C 4 | Am 4 | Em/G 4 | F#m7b5 4 | Am 4 | B 4 | B7 4'
B = 'E4 3 F#4 1 | G4 2 F#4 2 / D4 2 B3 2 | C4 4 / A3 1 C4 1 E4 2 | D4 2 B3 2 / C4 2 A3 2 | B3 4'; CB = 'C 4 | Em/B 4 | G 4 | Am 4 | FM7 4 | G 4 | F 4 | B7 4'
A2 = 'B3 4 | E4 3 D4 1 / C4 2 B3 2 | G3 4 / A3 3 B3 1 | C4 2 E4 2 / F#4 2 D#4 2 | E4 4'; C2 = 'Em 4 | C 4 | Am 4 | Em/G 4 | F#m7b5 4 | Am 4 | B7 4 | Em 4'
ORDER = [CA, C2, CB, C2]; ALL = ' | '.join(ORDER)
def clock(t, at, pr, lo, v, step=.5, fig=(4, 2, 3, 1, 2)):
    k = 0
    for b, d, pcs, r in pr:
        ns = [m for m in range(lo, lo + 30) if m % 12 in pcs]
        for i in range(int(d / step)): j = fig[k % len(fig)]; t.note(at + b + i * step, step, ns[j], v * (1.15 if k % len(fig) == 0 else .85), ring=3); k += 1
def calm():
    F = Form('frost-calm', 66, 128); f = prog(ALL)
    c = T(F, 'clockwork', 'cele', -6, send={'glass': -7, 'hall': -12}); clock(c, 0, f, 71, .46); c2 = T(F, 'clockwork low', 'hch', -9, send={'glass': -7}); clock(c2, 32, [(q - 32, d, a, r) for q, d, a, r in f if q >= 32], 64, .4, 1, (3, 1, 2, 0, 2))
    hn = T(F, 'far horn', 'hn', -5, send={'big': 0}); hn.tune(32, A2, .42); hn.tune(96, A2, .44); vb = T(F, 'bowed metal', 'vib_b', -7, send={'glass': -4}); vb.tune(0, A, .45, oct=1); g = T(F, 'glass', 'glass', -14); g.tune(64, 'E5 8 | D5 8 | E5 4 D5 4 | C5 4 D#5 4', .4); g.tune(16, 'E5 8 | F#5 8', .35)
    v = T(F, 'violin', 'vn', -4, send={'big': -5}); v.tune(64, B, .5, oct=1); v.tune(96, 'r 4 | r 2 G5 2 | E5 4 | r 2 E5 2 | C5 4 | A5 2 G5 2 | F#5 4 | G5 2 E5 2', .4); vh = T(F, 'thin air', 'vlns', -12, send={'glass': -8}); pad(vh, 32, prog(C2), 76, 86, 1, .28); pad(vh, 64, prog(CB), 74, 86, 2, .3); pad(vh, 96, prog(C2), 76, 86, 1, .28)
    va = T(F, 'violas', 'vlas', -8); pad(va, 64, prog(' | '.join([CB, C2])), 52, 66, 3, .34); ic = T(F, 'ice', 'cb', -5, send={'big': -9}); [ic.note(q, 7.5 if q != 80 else 3.8, 'E1' if q != 80 else 'F1', .42, shape=.2) for q in range(0, 128, 16)]; [ic.note(q, 7, 'B1', .34, shape=.2) for q in (24, 92)]; p = T(F, 'piano', 'stein', -8, send={'glass': -8}); bassline(p, 0, f, 28, .4)
    return F
def drive():
    F = Form('frost-drive', 104, 128); f = prog(ALL)
    c = T(F, 'clockwork', 'cele', -4); clock(c, 0, f, 71, .62, .25); g = T(F, 'clockwork bells', 'glk', -8); clock(g, 32, [(q - 32, d, a, r) for q, d, a, r in f if q >= 32], 76, .5, .5)
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 38, 57, [0, 0, 1, 0, 0, 2, 0, 1], .25, .64); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .78, [(0, .4, 0), (.75, .4, 0), (1.5, .4, 0), (2, .4, 0), (3, .4, 7), (3.5, .4, 0)]); ic = T(F, 'racing violins', 'vlns_sp', -2); ost(ic, 0, f, 64, 86, [3, 2, 1, 2, 4, 2, 1, 2], .25, .52)
    hn = T(F, 'horns', 'hn', 0); hn.tune(0, A, .8); hn.tune(32, A2, .84); hn.tune(64, B, .84); hn.tune(96, A2, .88); tb = T(F, 'trombones', 'tb', -3); tb.tune(32, A2, .78, oct=-1); tb.tune(96, A2, .84, oct=-1); bassline(tb, 64, prog(CB), 40, .74); tp = T(F, 'trumpets', 'tp', -6); tp.tune(96, A2, .72, oct=1); vs = T(F, 'violins', 'vlns', -1); vs.tune(32, 'B5 4 | G5 4 | E5 4 | B5 4 | C6 4 | E6 4 | D#6 4 | E6 4', .7); vs.tune(64, B, .82, oct=1); vs.tune(96, A2, .85, oct=2)
    ch = T(F, 'choir', 'choir', -5); pad(ch, 32, prog(' | '.join([C2, CB, C2])), 57, 76, 4, .66); tr = T(F, 'whiteout', 'vlns_tr', -6); [tr.note(q, d, m, .52, leg=q > 0, shape=.3) for q, d, vv in voices(f, 71, 86, 2) for m in vv]; tu = T(F, 'tuba', 'tu', -6); bassline(tu, 64, prog(' | '.join([CB, C2])), 28, .7)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X.....x.X...x...' * 32, 'taiko', .25, .78); d.beat(0, '....X.......X..x' * 32, 'giants', .25, .62); d.beat(32, 'x.xxx.xxx.xxx.xx' * 24, 'tapl', .25, .5); d.beat(64, 'X.......X.......' * 16, 'boom', .25, .8); d.beat(0, 'x.......x.......' * 32, 'anvil', .25, .5); [d.beat(q, 'xxxxXXXX', 'toml', .25, .65) for q in (30, 62, 94, 126)]; [d.hit(q, 'crash', .55) for q in (0, 32, 64, 96)]; [d.hit(q, 'rise4', .7) for q in (32, 96)]; [d.hit(q, 'rise2', .6) for q in (0, 64)]
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-19, master=[('ls', 100, 2), ('hs', 4500, 1)])), (drive(), dict(lufs=-14.8, master=[('hs', 4500, 1)]))])
