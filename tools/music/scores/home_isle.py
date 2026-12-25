# Home Isle. D dorian: 76 at rest, 100 when something is after them. A folk tune that starts low and climbs; the B natural keeps it
# open, and a low E flat in the basses, very soft, keeps coming back from the woods.
from desk import *
A = 'A4 .5 D5 1.5 E5 .5 F5 1.5 | G5 1 F5 .5 D5 .5 B4 2 / A4 .5 D5 1.5 E5 .5 F5 1.5 | G5 1.5 A5 .5 E5 2 / A5 1.5 G5 .5 F5 1 C5 1 | D5 1 G5 1 F5 .5 D5 .5 B4 1 / C5 1.5 D5 .5 E5 1 C5 1 | D5 3 r 1'
CA = 'Dm 4 | G/D 4 | Dm/F 4 | C/E 4 | F 4 | G 4 | Am 4 | Dm 4'
B = 'F5 1 Bb5 2 A5 1 | G5 1.5 A5 .5 G5 1 E5 1 / F5 1 A5 2 D6 1 | C6 2 A5 2 / D6 1.5 C6 .5 Bb5 1 F5 1 | E5 1 G5 1 C6 1 G5 1 / Bb5 1 A5 1 G5 1 D5 1 | E5 3 r 1'
CB = 'Bb 4 | C 4 | Dm 4 | Am/C 4 | Bb 4 | C 4 | Gm 4 | A7sus4 2 A 2'
LOW = 'F4 2 A4 2 | G4 2 D4 2 / F4 2 D4 2 | E4 2 G4 2 / A4 2 F4 2 | G4 2 D4 2 / E4 2 C4 2 | D4 3 r 1'       # a second voice under the tune
def calm():
    F = Form('home-calm', 76, 128); a, b = prog(CA), prog(CB); full = prog(' | '.join([CA, CA, CB, CA]))
    g = T(F, 'guitar', 'nylon', -6); arp(g, 0, full, 40, 74, [0, 2, 3, 4, 3, 2, 3, 1], .5, .5, ring=3)
    h = T(F, 'harp', 'fharp', -9); arp(h, 32, a, 50, 86, [None, 4, None, 5, None, 3, 6, None], .5, .5, ring=4); arp(h, 64, b, 43, 86, [0, 2, 3, 4, 5, 6, 5, 4], .5, .55, ring=4); arp(h, 96, a, 50, 88, [0, None, 4, 5, None, 6, 5, None], .5, .5, ring=4)
    r = T(F, 'recorder', 'rec_a', -5); r.tune(0, A, .6); r.tune(96, A, .62)
    o = T(F, 'clarinet', 'cl', -7); o.tune(32, A, .55); o.tune(96, LOW, .42)
    v = T(F, 'violin', 'vn', -4); v.tune(64, B, .62); v.tune(32, 'r 4 | D5 2 B4 2 | A4 4 | C5 2 E5 2 | F5 4 | D5 2 B4 2 | E5 3 C5 1 | A4 3 r 1', .33)
    vs = T(F, 'violins', 'vlns', -10); pad(vs, 64, b, 64, 77, 2, .4); pad(vs, 96, a, 64, 76, 2, .32)
    va = T(F, 'violas', 'vlas', -9); pad(va, 32, a, 55, 67, 2, .36); pad(va, 64, b, 55, 69, 2, .42); pad(va, 96, a, 55, 67, 2, .38)
    c = T(F, 'cellos', 'vcs', -8); bassline(c, 32, a, 38, .36); c.tune(64, 'Bb2 2 F3 2 | C3 2 G3 2 | D3 2 A3 2 | C3 2 E3 2 | Bb2 2 F3 2 | C3 2 E3 2 | G2 2 D3 2 | A2 4', .45); bassline(c, 96, a, 38, .4)
    p = T(F, 'basspluck', 'cb_pz', -3); bassline(p, 0, full, 28, .48, [(0, 1.8, 0), (2.5, 1, 7)])
    w = T(F, 'woods', 'cb_tr', -12); [w.note(q, 4, 'Eb2', .35, shape=.2) for q in (28, 60, 124)]; vb = T(F, 'glow', 'vib_b', -15); [vb.note(q, 4, n, .4) for q, n in [(12, 'G5'), (28, 'A5'), (44, 'G5'), (60, 'Bb5'), (92, 'E5'), (124, 'Eb5')]]
    k = T(F, 'fireflies', 'glk', -13); [k.note(q, 1, n, .4, ring=4) for q, n in [(3, 'D7'), (3.5, 'A6'), (15, 'E7'), (31, 'D7'), (31.5, 'F7'), (47, 'G6'), (62.5, 'A6'), (63, 'D7'), (79, 'A6'), (95, 'C#7'), (99, 'D7'), (111, 'E7'), (127, 'A6')]]
    return F
def drive():
    F = Form('home-drive', 100, 128); a, b = prog(CA), prog(CB); full = prog(' | '.join([CA, CA, CB, CA]))
    s = T(F, 'strum', 'strum', -9)
    for q, d, pcs, r in full:
        n = [m for m in range(50, 72) if m % 12 in pcs][:4]
        for st, vv in [(0, .75), (.75, .5), (1, .55), (1.5, .62), (2, .7), (2.75, .5), (3, .55), (3.5, .62)]:
            for j, m in enumerate(n if (st * 4) % 4 != 3 else n[::-1]): s.note(q + st + j * .018, .6, m, vv, ring=.9)
    c = T(F, 'cellos', 'vcs_sp', -2); ost(c, 0, full, 38, 58, [0, 0, 2, 0, 1, 0, 2, 1], .5, .62); c2 = T(F, 'bass', 'cb_sp', -1); bassline(c2, 0, full, 28, .7, [(0, .5, 0), (1.5, .5, 0), (2, .5, 7), (3, .5, 0)])
    va = T(F, 'violas', 'vlas_sp', -6); ost(va, 32, prog(' | '.join([CA, CB, CA])), 55, 72, [0, 1, 2, 1], .25, .5)
    v = T(F, 'fiddle', 'vn', -3); v.tune(0, A, .72); v.tune(32, 'D5 .5 E5 .5 F5 .5 A5 .5 F5 .5 E5 .5 D5 .5 A4 .5 | B4 .5 D5 .5 G5 .5 D5 .5 B5 1 G5 1 | A5 .5 F5 .5 D5 .5 F5 .5 A5 .5 G5 .5 F5 .5 D5 .5 | E5 .5 G5 .5 C6 .5 G5 .5 E5 1 C5 1 | F5 .5 A5 .5 C6 .5 A5 .5 F5 1 C5 1 | D5 .5 G5 .5 B5 .5 G5 .5 D5 1 B4 1 | C5 .5 E5 .5 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 | D5 .5 F5 .5 A5 .5 F5 .5 D5 1 r 1', .6); v.tune(96, A, .78)
    r = T(F, 'recorder', 'rec_a', -5); r.tune(32, A, .72); r.tune(96, A, .7)
    vs = T(F, 'violins', 'vlns', -3); vs.tune(64, B, .75); vs.tune(96, LOW, .6, oct=0); tr = T(F, 'shiver', 'vlns_tr', -10); pad(tr, 32, a, 66, 79, 2, .5); pad(tr, 96, a, 69, 81, 2, .55)
    h = T(F, 'horns', 'hn', -6); h.tune(64, 'Bb3 2 D4 2 | C4 2 E4 2 | D4 2 F4 2 | E4 2 C4 2 | D4 2 F4 2 | E4 2 G4 2 | D4 2 Bb3 2 | A3 2 C#4 2', .62); h.tune(96, 'D4 4 | B3 4 | A3 4 | C4 4 | C4 4 | B3 4 | C4 4 | A3 4', .5)
    lo = T(F, 'low', 'vcs', -8); bassline(lo, 64, b, 36, .6); bassline(lo, 96, a, 36, .55); w = T(F, 'woods', 'tb', -13); [w.note(q, 3.6, 'Eb2', .5, shape=.3) for q in (28, 60, 124)]
    d = drums(F, -1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X..x..x.X..x..xx' * 32, 'frame', .25, .58); d.beat(0, 'X.......x.X.....' * 32, 'giant', .25, .55); d.beat(0, '....X.......X...' * 32, 'tapl', .25, .6); d.beat(32, 'o.xoo.xoo.xoo.xx' * 24, 'tek', .25, .45); d.beat(0, 'x.o.x.o.x.o.x.oo' * 32, 'shake', .25, .5); d.beat(64, 'X.........x.....' * 16, 'boom', .25, .7)
    for q in (60, 92, 124): d.beat(q, 'x.x.xxXX', 'toml', .5 / 1, .55) if 0 else d.beat(q + 2, 'xxxxXXXX', 'toml', .25, .5)
    for q in (0, 64, 96): d.hit(q, 'splash', .5)
    d.hit(64, 'rise2', .5); d.hit(0, 'rise2', .45)
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-17.5, master=[('ls', 100, 1.5), ('hs', 4500, 2)])), (drive(), dict(lufs=-15, master=[('ls', 90, 1.5), ('hs', 4500, 1)]))])
