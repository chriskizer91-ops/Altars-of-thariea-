# Bogmire Fen. E minor with a limp: long-short, long-short. 88 when sneaking, 120 when something on stilts is wading after them.
from desk import *
A = "E3 2/3 G3 1/3 B3 1 Bb3 2/3 A3 1/3 G3 1 | F#3 2/3 G3 1/3 E3 1 r 2 / E3 2/3 G3 1/3 B3 1 C4 2/3 B3 1/3 A3 1 | G3 2/3 F#3 1/3 D#3 2 r 1 / E3 2/3 G3 1/3 B3 1 E4 1 D4 2/3 B3 1/3 | C4 1 A3 2/3 F#3 1/3 C4 1 B3 1 / Bb3 2/3 A3 1/3 G3 2/3 F#3 1/3 G3 1 D#3 1 | E3 2 r 2"
CA = 'Em 4 | Em 2 B7 2 | Em 2 Am 2 | B7 4 | Em 4 | Am 4 | Em 2 B7 2 | Em 4'
B = "G3 1 C4 1 B3 2/3 C4 1/3 E4 1 | D#4 2 B3 2 / A3 1 C4 1 F4 2/3 E4 1/3 C4 1 | B3 3 r 1 / E4 2/3 D4 1/3 C4 1 G3 1 C4 1 | A3 2/3 C4 1/3 F4 2 E4 1 / D#4 1 F#4 1 B3 1 D#4 1 | B3 3 r 1"
CB = 'C 4 | B7 4 | Am 2 F 2 | Em/B 2 B7 2 | C 4 | F 4 | B7 4 | B7 4'
ALL = ' | '.join([CA, CA, CB, CA]); L3 = 1 / 3
def walk(t, at, pr, lo, v):      # a plucked bass that limps
    for b, d, pcs, r in pr:
        root = lo + (r - lo) % 12; f = root + (7 if (r + 7) % 12 in pcs else 6)
        for k, m in enumerate([root, f] * int(d // 2)): t.note(at + b + k, .8, m if k % 4 < 2 or f - root > 7 else m, v * (1 if k % 2 == 0 else .85), ring=1.2); 
        t.note(at + b + d - L3, L3, root + 1 if False else f, v * .6, ring=.4)
def calm():
    F = Form('bog-calm', 88, 128); f = prog(ALL)
    p = T(F, 'basspluck', 'cb_pz', 0); walk(p, 0, f, 28, .56); c = T(F, 'clarinet', 'cl', -2); c.tune(0, A, .6); c.tune(96, A, .62); bn = T(F, 'bassoon', 'bn', -2); bn.tune(32, A, .66, oct=0); bn.tune(96, 'E2 2 r 2 | r 2 B2 1 r 1 | E2 2 A2 2 | B2 2 r 2 | E2 2 r 2 | A2 2 F#2 2 | G2 2 B2 2 | E2 2 r 2', .5)
    v = T(F, 'violin', 'vn', -5); v.tune(64, B, .55, oct=1); v.tune(32, "r 4 | r 2 B4 2/3 C5 1/3 B4 1 | r 4 | r 1 D#5 2/3 E5 1/3 F#5 2 | r 4 | r 4 | r 4 | r 2 B4 2/3 G4 1/3 E4 1", .42)
    m = T(F, 'drips', 'marim', -4); [m.note(q, 1, n, .42, ring=2) for q, n in [(6, 'E5'), (6 + 2 * L3, 'B4'), (15, 'D#5'), (22.67, 'F#5'), (30, 'G5'), (30.67, 'E5'), (31, 'B4')]]; arp(m, 32, prog(CA), 52, 76, [0, None, 2, None, None, 1, None, None, 3, None, None, 2], L3, .4, ring=1.5, acc=3); arp(m, 64, prog(CB), 52, 76, [0, None, 2, 3, None, 2], L3, .42, ring=1.5, acc=3); arp(m, 96, prog(CA), 52, 76, [0, None, 2, None, None, 1, 4, None, 3, None, None, 2], L3, .42, ring=1.5, acc=3)
    o = T(F, 'pump organ', 'rorg', -13, fx={'vib': (5.2, 9)}); pad(o, 32, prog(CA), 52, 67, 3, .4); pad(o, 64, prog(CB), 52, 67, 3, .45); pad(o, 96, prog(CA), 52, 67, 3, .42)
    lb = T(F, 'lanterns', 'hch', -11); [lb.note(q, 2, n, .4, ring=5) for q, n in [(7, 'B5'), (14, 'F#6'), (28, 'E6'), (39, 'B5'), (47, 'D#6'), (60, 'G6'), (71, 'E6'), (95, 'F#6'), (103, 'B5'), (111, 'D#6'), (126, 'E6')]]; dr = T(F, 'mud', 'cb_tr', -12); [dr.note(q, 6, 'E1', .35, shape=.2) for q in (0, 60, 124)]
    d = drums(F, 3); d.beat(0, '..x..o..x..x' * 32, 'wood', L3, .42); d.beat(0, '.....x.....o' * 32, 'clav', L3, .4); d.beat(32, 'x.....x....o' * 24, 'slit', L3, .45)
    return F
def drive():
    F = Form('bog-drive', 120, 128); f = prog(ALL)
    p = T(F, 'basses', 'cb_sp', 1); walk(p, 0, f, 28, .78); tu = T(F, 'tuba', 'tu_st', -1); walk(tu, 0, f, 28, .7); lo = T(F, 'cellos', 'vcs_sp', -1); ost(lo, 0, f, 40, 59, [0, None, 0, 2, None, 1], L3, .66, acc=3)
    v = T(F, 'fiddle', 'vn', -2.5); v.tune(0, A, .76, oct=1); v.tune(32, "E5 1/3 G5 1/3 B5 1/3 G5 1/3 E5 1/3 B4 1/3 Bb5 1/3 A5 1/3 G5 1/3 E5 1 | F#5 1/3 G5 1/3 F#5 1/3 E5 1 D#5 1/3 F#5 1/3 A5 1/3 B5 1 | E5 1/3 G5 1/3 B5 1/3 G5 1/3 B5 1/3 E6 1/3 C6 1/3 B5 1/3 A5 1/3 E5 1 | D#5 1/3 F#5 1/3 B5 1/3 A5 1/3 F#5 1/3 D#5 1/3 B4 2 | E5 1/3 G5 1/3 B5 1/3 E6 1 D6 1/3 B5 1/3 G5 1/3 B5 1 | C6 1/3 A5 1/3 E5 1/3 A5 1/3 C6 1/3 E6 1/3 C6 1 B5 1/3 A5 1/3 F#5 1/3 | Bb5 1/3 A5 1/3 G5 1/3 F#5 1/3 E5 1/3 D#5 1/3 E5 1/3 F#5 1/3 A5 1/3 D#5 1 | E5 3 r 1", .66); v.tune(96, A, .84, oct=2)
    c = T(F, 'clarinet', 'cl', -2); c.tune(32, A, .78, oct=1); c.tune(96, A, .74, oct=1); bn = T(F, 'bassoon', 'bn', -1); bn.tune(0, A, .78); bn.tune(64, B, .72); vs = T(F, 'violins', 'vlns', -2); vs.tune(64, B, .8, oct=1); vs.tune(96, A, .74, oct=1); hn = T(F, 'horns', 'hn', -4); hn.tune(64, 'E4 4 | D#4 4 | C4 2 F4 2 | E4 2 D#4 2 | E4 4 | F4 4 | D#4 4 | B3 4', .68)
    va = T(F, 'violas', 'vlas_sp', -4); ost(va, 32, prog(' | '.join([CA, CB, CA])), 55, 74, [0, 1, 2, 3, 2, 1], L3, .52, acc=3); o = T(F, 'pump organ', 'rorg_f', -14); pad(o, 64, prog(' | '.join([CB, CA])), 52, 69, 3, .6); m = T(F, 'marimba', 'marim', -6); arp(m, 0, f, 52, 79, [0, None, 2, 3, None, 2, 4, None, 3, 2, None, 1], L3, .6, ring=1, acc=3)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X.....X..x..' * 32, 'giant', L3, .72); d.beat(0, '...X.....X..' * 32, 'framel', L3, .62); d.beat(0, 'x.xx.xx.xx.x' * 32, 'wood', L3, .5); d.beat(32, '..x..x..x..x' * 24, 'tapl', L3, .5); d.beat(64, 'X...........' * 16, 'boom', L3, .8); [d.beat(q, 'xxxXXX', 'toml', L3, .6) for q in (30, 62, 94, 126)]; [d.hit(q, 'splash', .55) for q in (0, 32, 64, 96)]; d.hit(64, 'rise2', .6); d.hit(0, 'rise2', .55); d.beat(0, '...x.....x..' * 32, 'shake', L3, .6)
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-18, master=[('ls', 100, 1), ('hs', 4500, 2)])), (drive(), dict(lufs=-15, master=[('hs', 4500, 1)]))])
