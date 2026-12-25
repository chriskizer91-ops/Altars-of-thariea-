# Red Mesas. A phrygian, 88 and 116. A call of three notes, and the canyon gives it back.
from desk import *
CALL = [('A3', 0, .5), ('Bb3', .5, .5), ('E4', 1, 2.6)]; CALL2 = [('G3', 0, .5), ('A3', .5, .5), ('D4', 1, 2.6)]
T2 = 'F4 1 E4 1 D4 1 C4 1 | D4 1.5 C4 .5 Bb3 2 / A3 .5 Bb3 .5 C4 1 Bb3 1 G3 1 | A3 4'; CA = 'A5 8 | Gm/A 8 | Dm 4 | Gm 2 Bb 2 | C 2 Gm 2 | A5 4'
B = 'E4 2 F4 1 G4 1 | A4 3 G4 1 / F4 1.5 G4 .5 F4 1 E4 1 | D4 4 / C4 1 D4 1 E4 1.5 F4 .5 | E4 1 D4 1 C4 2 / Bb3 1 C4 1 D4 1 F4 1 | E4 4'; CB = 'Am 4 | F 4 | Dm 4 | Bb 4 | C 4 | Am 4 | Bb 4 | A 4'
ALL = ' | '.join([CA, CA, CB, CA])
def call(t, at, which, v, tr=0, pan=None):
    for n, b, d in which: t.note(at + b, d, midi(n) + tr, v, leg=b > 0)
def calm():
    F = Form('mesa-calm', 88, 128); f = prog(ALL); at = (0, 32, 96)
    h = T(F, 'horn call', 'hn', -1, send={'big': -4}); e = T(F, 'canyon answers', 'hn', -10, pan=.7, send={'big': 4}); e2 = T(F, 'and again', 'hn', -18, pan=-.8, send={'big': 5})
    for q in at:
        call(h, q, CALL, .6); call(e, q + 4, CALL, .5); call(e2, q + 6.5, CALL, .45); call(h, q + 8, CALL2, .6); call(e, q + 12, CALL2, .5); call(e2, q + 14.5, CALL2, .45)
    fl = T(F, 'low flute', 'rec_b', -4, send={'big': -5}); fl.tune(16, T2, .55, oct=0, tr=12); fl.tune(112, T2, .55, tr=12); fl.tune(64, B, .56, tr=12 if 0 else 12); vc = T(F, 'cello', 'vcs', -3, pan=.1); vc.tune(48, T2, .58); vc.tune(64, 'A3 4 | C4 4 | A3 4 | F3 4 | G3 4 | A3 4 | F3 4 | C#4 4', .42)
    l = T(F, 'lute', 'dan', -4, send={'big': -9}); arp(l, 0, f, 45, 74, [0, None, 2, 1, None, 3, 2, None], .5, .5, ring=3); l2 = T(F, 'lute low', 'strum', -8, send={'big': -9}); [l2.note(q, 3, n, .5, ring=4) for q in range(0, 128, 8) for n in ('A3',)]
    dr = T(F, 'drone', 'cb', -6, send={'big': -9}); [dr.note(q, 16.2, 'A1', .38, shape=.1) for q in range(0, 128, 16)]; d5 = T(F, 'drone fifth', 'vlas', -14); [d5.note(q, 16.2, 'E3', .32, shape=.1) for q in (32, 48, 96, 112)]; pad(d5, 64, prog(CB), 52, 65, 2, .34)
    s = T(F, 'stone chimes', 'marim', -8, send={'big': -4}); [s.note(q, 2, n, .45, ring=4) for q, n in [(7, 'E6'), (7.5, 'A5'), (23, 'F5'), (39, 'E6'), (39.33, 'Bb5'), (39.67, 'A5'), (55, 'D6'), (79, 'D6'), (95, 'E6'), (95.5, 'C#6'), (103, 'E6'), (119, 'F5'), (127, 'A5')]]
    d = drums(F, -3, send={'big': -8}); d.beat(0, 'x.....o...x.....' * 32, 'tap', .25, .5); d.beat(32, 'X.........x.....' * 24, 'framel', .25, .4); d.beat(64, '......x...o.x...' * 8, 'ka', .25, .4); d.hit(0, 'gong', .3); d.hit(64, 'gong', .34)
    return F
def drive():
    F = Form('mesa-drive', 116, 128); f = prog(ALL); at = (0, 32, 96)
    h = T(F, 'horn call', 'hn', 1); tb = T(F, 'trombone call', 'tb', -2); e = T(F, 'canyon answers', 'tp', -8, pan=.6, send={'big': 0})
    for q in at:
        for w, o in ((CALL, 0), (CALL2, 8)): call(h, q + o, w, .85); call(tb, q + o, w, .8, -12); call(e, q + o + 4, w, .66, 12)
    vs = T(F, 'violins', 'vlns', -1); vs.tune(16, T2, .8, oct=1); vs.tune(48, T2, .82, oct=1); vs.tune(64, B, .85, oct=1); vs.tune(112, T2, .88, oct=1); vs.tune(96, 'A5 8 | G5 8', .66); hn2 = T(F, 'horns', 'hn', -3); hn2.tune(64, 'C4 4 | A3 4 | D4 4 | F4 4 | E4 4 | C4 4 | D4 4 | C#4 4', .78); fl = T(F, 'flute', 'fl', -5); fl.tune(48, T2, .72, oct=2); fl.tune(112, T2, .72, oct=2)
    l = T(F, 'lute', 'dan', 0); ost(l, 0, f, 52, 74, [0, 2, 1, 2, 0, 2, 1, 3], .25, .6, d=.5); st = T(F, 'strum', 'strum', -5)
    for q, d, pcs, r in f:
        n = [m for m in range(50, 72) if m % 12 in pcs][:4]
        for i in range(int(d)):
            for z, vv in ((0, .72), (.75, .5)):
                for j, m in enumerate(n): st.note(q + i + z + j * .015, .5, m, vv, ring=.8)
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 40, 58, [0, 0, 0, 1, 0, 0, 2, 0], .25, .62); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .78, [(0, .4, 0), (.75, .4, 0), (1.5, .4, 0), (2, .4, 0), (2.75, .4, 0), (3.5, .4, 7), (4, .4, 0), (4.75, .4, 0), (5.5, .4, 0), (6, .4, 0), (6.75, .4, 0), (7.5, .4, 7)]); bz = T(F, 'low brass', 'tb_st', -3); bassline(bz, 64, prog(CB), 40, .75, [(0, .3, 0), (1.5, .3, 0), (3, .3, 7)]); ch = T(F, 'low voices', 'choir', -6); pad(ch, 64, prog(' | '.join([CB, CA])), 45, 64, 3, .66)
    d = drums(F, 2, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X..x..X...X.x...' * 32, 'doum', .25, .7); d.beat(0, '..xo.xo.xo.xo.xx' * 32, 'tek', .25, .52); d.beat(0, 'X.....X...X.....' * 32, 'giant', .25, .72); d.beat(32, '....X.......X...' * 24, 'gianth', .25, .7); d.beat(64, 'X...............' * 16, 'taiko', .25, .85); d.beat(32, 'x.xxx.xxx.xxx.xx' * 24, 'shaked', .25, .55); [d.beat(q, 'xxxxXXXX', 'tomh', .25, .65) for q in (30, 62, 94, 126)]; [d.hit(q, 'gong', .6) for q in (0, 64)]; [d.hit(q, 'splash', .55) for q in (32, 96)]; [d.hit(q, 'rise2', .6) for q in (0, 64)]
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-18.5, master=[('hs', 4500, 2)])), (drive(), dict(lufs=-14.8, master=[('hs', 4500, 1)]))])
