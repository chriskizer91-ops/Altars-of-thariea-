# Battle. D minor, 148. The witches' tune, sharpened into a hook; fiddle on top, low strings and hand drums underneath.
from desk import *
CA = 'Dm 8 | Bb 4 | C 4 | Dm 4 | F/C 4 | Gm 4 | A 4'
A = 'D5 .5 E5 .5 F5 .5 A5 1 F5 .5 E5 .5 D5 .5 | A5 1.5 G5 .5 F5 .5 E5 .5 D5 1 / D5 .5 F5 .5 Bb5 1.5 A5 .5 G5 .5 F5 .5 | E5 .5 G5 .5 C6 1.5 Bb5 .5 A5 .5 G5 .5 / A5 .5 D6 1 C6 .5 A5 .5 F5 .5 D5 1 | C6 1.5 A5 .5 F5 1 C5 1 / Bb5 .5 A5 .5 G5 .5 D5 1 G5 .5 Bb5 .5 D6 .5 | C#6 1.5 A5 .5 E5 1 C#5 1'
CB = 'Bb 4 | C 4 | Dm 4 | Dm/A 4 | Bb 4 | C 4 | A7sus4 4 | A 4'
B = 'D4 3 F4 1 | E4 3 G4 1 / F4 2 A4 2 | D4 4 / D4 2 F4 1 Bb4 1 | A4 2 G4 1 E4 1 / E4 3 D4 1 | C#4 4'
CT = 'Dm 4 | Eb/D 4 | Dm 4 | Eb/D 4 | Gm/D 4 | Eb 4 | A7b9 4 | A7 4'
HOOK = 'D6 .5 F6 .5 E6 .5 D6 .5 A6 1 G6 .5 F6 .5 | Eb6 .5 G6 .5 F6 .5 Eb6 .5 Bb6 1 A6 .5 G6 .5 | D6 .5 F6 .5 E6 .5 D6 .5 D7 1 A6 1 | Bb6 .5 G6 .5 Eb6 .5 G6 .5 Bb6 1 G6 1 | Bb6 .5 A6 .5 G6 .5 F6 .5 G6 1 D6 1 | Eb6 .5 G6 .5 Bb6 .5 G6 .5 Eb6 1 r 1 | C#6 .5 E6 .5 G6 .5 Bb6 .5 A6 1 G6 1 | E6 .5 C#6 .5 A5 .5 C#6 .5 E6 1 r 1'
def forms():
    F = Form('battle', 148, 192); a, b, t = prog(CA), prog(CB), prog(CT); R = prog('Dm 16'); E = prog('Dm 4 | Bb 4 | Gm 4 | A 4')
    fig = [0, 0, 1, 0, 2, 0, 1, 0]
    lo = T(F, 'cellos', 'vcs_sp', 1, comp=dict(thr=-24, ratio=2.5, at=.01, rl=.1)); cb = T(F, 'basses', 'cb_sp', 2, comp=dict(thr=-24, ratio=2.5, at=.01, rl=.1)); vi = T(F, 'violas', 'vlas_sp', -4)
    riff = 'D3 .5 D3 .25 D3 .25 F3 .5 D3 .5 E3 .5 D3 .5 C#3 .5 D3 .5 '
    lo.tune(0, riff * 4, .85, leg=False); cb.tune(0, riff * 4, .85, oct=-1, leg=False)
    for at, p in [(16, a), (48, a), (80, b), (144, a), (176, E)]:
        ost(lo, at, p, 38, 57, [0, 0, 2, 0, 1, 0, 2, 0, 0, 0, 2, 0, 1, 2, 1, 0], .25, .62); bassline(cb, at, p, 28, .75, [(0, .4, 0), (.75, .3, 0), (1.5, .4, 0), (2, .4, 0), (2.75, .3, 0), (3.5, .4, 7), (4, .4, 0), (4.75, .3, 0), (5.5, .4, 0), (6, .4, 0), (6.75, .3, 0), (7.5, .4, 7)])
    ost(vi, 48, a, 55, 74, [0, 1, 2, 3, 2, 1], .25, .52); ost(vi, 144, a, 57, 76, [0, 1, 2, 3, 2, 1], .25, .58)
    pz = T(F, 'plucks', 'vcs_pz', -4); bassline(pz, 112, t, 38, .6, [(0, .5, 0), (1.5, .5, 0), (3, .5, 7)]); dp = T(F, 'low drone', 'cb', -4); bassline(dp, 112, t, 26, .5)
    fd = T(F, 'fiddle', 'vn', -2.5, eq=[('hp', 200), ('pk', 3000, -1.5, .9)]); fd.tune(16, A, .78, contour=.14); fd.tune(48, A, .82, contour=.14); fd.tune(144, A, .85, contour=.14)
    vs = T(F, 'violins', 'vlns', -4); vs.tune(144, A, .82, oct=1); vs.tune(80, 'F5 4 | G5 4 | A5 4 | F5 4 | Bb5 4 | C6 4 | D6 4 | C#6 4', .7); vs.tune(176, 'D6 2 A5 2 | D6 2 F5 2 | Bb5 2 G5 2 | A5 2 C#6 2', .78)
    v2 = T(F, 'runs', 'vlns_sp', -5); v2.tune(48, 'A5 .25 F5 .25 D5 .25 F5 .25 ' * 8 + 'Bb5 .25 F5 .25 D5 .25 F5 .25 ' * 4 + 'C6 .25 G5 .25 E5 .25 G5 .25 ' * 4 + 'A5 .25 F5 .25 D5 .25 F5 .25 ' * 4 + 'A5 .25 F5 .25 C5 .25 F5 .25 ' * 4 + 'Bb5 .25 G5 .25 D5 .25 G5 .25 ' * 4 + 'C#6 .25 A5 .25 E5 .25 A5 .25 ' * 4, .55, leg=False, contour=.04); v2.tune(80, ('D6 .25 C6 .25 Bb5 .25 F5 .25 ' * 4 + 'E6 .25 D6 .25 C6 .25 G5 .25 ' * 4 + 'F6 .25 E6 .25 D6 .25 A5 .25 ' * 4 + 'F6 .25 D6 .25 A5 .25 D6 .25 ' * 4 + 'D6 .25 C6 .25 Bb5 .25 F5 .25 ' * 4 + 'E6 .25 D6 .25 C6 .25 G5 .25 ' * 4 + 'E6 .25 D6 .25 A5 .25 D6 .25 ' * 4 + 'E6 .25 C#6 .25 A5 .25 C#6 .25 ' * 4), .5, leg=False, contour=.04)
    hn = T(F, 'horns', 'hn', -2); hn.tune(80, B, .82); hn.tune(144, 'D4 3 F4 1 | D4 4 | D4 3 F4 1 | E4 4 | F4 3 D4 1 | C4 4 | D4 2 Bb3 2 | A3 2 C#4 2', .62); tb = T(F, 'trombones', 'tb', -4); tb.tune(80, B, .8, oct=-1)
    bs = T(F, 'brass hits', 'tb_st', 0); hs = T(F, 'horn hits', 'hn_st', -1); tu = T(F, 'tuba', 'tu_st', -1)
    for at in (0, 4, 8, 12): bs.note(at, .3, 'D3', .8); bs.note(at, .3, 'A3', .7); hs.note(at, .3, 'D4', .75); tu.note(at, .3, 'D2', .8)
    for at, p in [(48, a), (144, a), (176, E)]:
        for q, d, pcs, r in p:
            ns = [m for m in range(50, 66) if m % 12 in pcs][:3]
            for st in ([0, 1.5, 3] if d == 4 else [0, 1.5, 3, 4, 5.5, 7]):
                for m in ns: (bs if m < 57 else hs).note(at + q + st, .3, m, .7 if st in (0, 4) else .58)
                tu.note(at + q + st, .3, 31 + (r - 31) % 12, .7)
    mb = T(F, 'music box', 'mbox', -4); mb.tune(112, HOOK, .66, leg=False, ring=2); mb.tune(0, 'r 1 A6 .5 G6 .5 F6 .5 E6 .5 D6 1 ' * 4, .5, leg=False, ring=2); ps = T(F, 'psaltery', 'psal_p', -5); ps.tune(112, HOOK, .6, oct=-1, leg=False, ring=2); ps.tune(16, 'D5 .5 F5 .5 A5 .5 F5 .5 ' * 4 + 'D5 .5 F5 .5 Bb5 .5 F5 .5 ' * 2 + 'E5 .5 G5 .5 C6 .5 G5 .5 ' * 2 + 'D5 .5 F5 .5 A5 .5 F5 .5 ' * 2 + 'C5 .5 F5 .5 A5 .5 F5 .5 ' * 2 + 'D5 .5 G5 .5 Bb5 .5 G5 .5 ' * 2 + 'C#5 .5 E5 .5 A5 .5 E5 .5 ' * 2, .5, leg=False, ring=1)
    tr = T(F, 'shiver', 'vlns_tr', -9); pad(tr, 112, t, 69, 82, 2, .5); tr.swell((0, 1), (112, .7), (143, 1.25), (144, 1), (191, 1)); ch = T(F, 'choir', 'choir', -10); pad(ch, 144, a, 57, 74, 3, .7); pad(ch, 80, b, 57, 74, 3, .55)
    d = drums(F, 3, comp=dict(thr=-16, ratio=2.5, at=.012, rl=.09)); m16 = 'X..x..X.x..x..X.'
    for at, n in [(0, 4), (16, 24), (144, 12)]: d.beat(at, m16 * n, 'frame', .25, .62); d.beat(at, 'X.......X.....x.' * n, 'giant', .25, .66); d.beat(at, '....X.......X..x' * n, 'slap', .25, .6); d.beat(at, 'x.xxx.xxx.xxx.xx' * n, 'shake', .25, .5)
    d.beat(48, 'oxoxoxoxoxoxoxxx' * 16, 'tek', .25, .5); d.beat(144, 'oxoxoxoxoxoxoxxx' * 12, 'tek', .25, .52); d.beat(80, 'X.....X...X.....' * 8, 'boom', .25, .75); d.beat(80, '....X.......X...' * 8, 'snare', .25, .7); d.beat(144, '....X.......X...' * 12, 'snare', .25, .74); d.beat(144, 'X.....X...X.....' * 12, 'boom', .25, .8)
    d.beat(112, 'x.....x.....x...' * 7, 'tapl', .25, .6); d.beat(112, '....x.......x.o.' * 7, 'wood', .25, .5); d.beat(112, 'X...............' * 4 + 'X.......X.......' * 2 + 'X...X...X...X...', 'taiko', .25, .7); d.beat(140, 'xxxxxxxxXXXXXXXX', 'toml', .25, .55); d.beat(140, 'xxxxxxxxXXXXXXXX', 'snare', .25, .42)
    for q in (14, 46, 78, 110, 174, 190): d.beat(q, 'xxXXxxXX', 'tomh', .25, .6)
    for q in (0, 48, 80, 144, 176): d.hit(q, 'crash', .62)
    d.hit(144, 'rise4', .7); d.hit(80, 'rise2', .6); d.hit(0, 'rise2', .6)
    return dict(meta=dict(bar=4, sharp=1), loops=[(F, dict(lufs=-14.5, glue=dict(thr=-20, ratio=2.2, at=.02, rl=.15), master=[('ls', 90, 1.5), ('hs', 5000, 1.5)]))])
