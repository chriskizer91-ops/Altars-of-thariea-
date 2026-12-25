# Glass Desert. C minor, 80 and 112. An old clock ticks on every beat. Seven notes go round inside the four.
from desk import *
A = 'G4 3 Ab4 1 | G4 2 Eb4 2 / F4 3 G4 1 | D4 4 / Eb4 2 G4 1 C5 1 | Bb4 2 Ab4 1 G4 1 / F4 1 Ab4 1 G4 1 F4 1 | G4 4'; CA = 'Cm 4 | AbM7 4 | Fm 4 | G 4 | Cm 4 | Eb 4 | Fm 4 | G7 4'
A2 = 'G4 3 Ab4 1 | G4 2 Eb4 2 / F4 3 G4 1 | D4 4 / Eb4 2 G4 1 C5 1 | Bb4 2 Ab4 1 G4 1 / F4 1 Ab4 1 D4 1 B3 1 | C4 4'; C2 = 'Cm 4 | AbM7 4 | Fm 4 | G 4 | Cm 4 | Eb 4 | Fm 2 G7 2 | Cm 4'
B = 'C5 3 D5 1 | Eb5 2 D5 1 C5 1 / Db5 3 C5 1 | Ab4 4 / G4 1 C5 1 F5 2 | Eb5 2 C5 2 / B4 2 D5 2 | G4 4'; CB = 'Ab 4 | Cm/G 4 | Db/F 4 | Db 4 | Fm 4 | Cm 4 | G 4 | G7 4'
ALL = ' | '.join([CA, C2, CB, C2])
def seven(t, at, pr, lo, v, step=.5, fig=(0, 2, 1, 3, 2, 4, 3), ring=2.5):
    k = 0
    for b, d, pcs, r in pr:
        ns = [m for m in range(lo, lo + 32) if m % 12 in pcs]
        for i in range(int(d / step)): t.note(at + b + i * step, step, ns[fig[k % 7]], v * (1.2 if k % 7 == 0 else .85), ring=ring); k += 1
def calm():
    F = Form('glass-calm', 80, 128); f = prog(ALL)
    m = T(F, 'marimba', 'marim', -5, send={'glass': -9}); seven(m, 0, f, 55, .46); vb = T(F, 'bowed metal', 'vib_b', -12, send={'glass': -4}); vb.tune(0, 'C5 8 | Ab4 4 G4 4 | G4 8 | F4 4 D5 4', .4); vb.tune(64, 'C5 8 | F5 8 | C5 8 | D5 8', .4); g = T(F, 'glass', 'glass', -11); g.tune(32, 'G5 8 | F5 4 D5 4 | Eb5 8 | F5 4 Eb5 4', .4); g.tune(96, 'G5 8 | F5 4 D5 4 | Eb5 8 | F5 4 Eb5 4', .4)
    l = T(F, 'muted lute', 'dan', -4, send={'hall': -7}); l.tune(16, A.split(' / ')[2] + ' / ' + A.split(' / ')[3], .55, leg=False, ring=3); l.tune(64, B, .5, leg=False, ring=3); c = T(F, 'cello', 'vcs', -2, pan=.1, send={'big': -7}); [c.note(b, d, mm, v, leg=lg, shape=.12, bend=[(0, -1.0 if d >= 2 else 0), (.12, 0), (1, 0)]) for b, d, mm, v, lg in [(32 + q[0], q[1], q[2], q[3], q[4]) for q in (lambda t: t.tune(0, A2, .56, oct=-1).notes)(Track(F, 'tmp', 'vcs'))]]; v = T(F, 'violin', 'vn', -4, send={'big': -7}); v.tune(64, B, .5); v.tune(96, A2, .54)
    k = T(F, 'thumb piano', 'kal', -6); seven(k, 64, prog(CB), 63, .42, 1, (2, 0, 3, 1, 4, 2, 1)); va = T(F, 'violas', 'vlas', -9); pad(va, 32, prog(' | '.join([C2, CB, C2])), 53, 67, 2, .32); b = T(F, 'low', 'cb', -4); bassline(b, 0, f, 28, .36)
    d = drums(F, 9, send={'hall': -10}, loose=2); d.beat(0, 'x...o...x...o...' * 32, 'clav', .25, .42); d.beat(32, '..x...x...x...xo' * 24, 'shake', .25, .5); [d.hit(q + 2.7, 'shaked', .5) for q in range(0, 128, 8)]
    return F
def drive():
    F = Form('glass-drive', 112, 128); f = prog(ALL)
    m = T(F, 'marimba', 'marim', -3); seven(m, 0, f, 55, .66, .25, ring=1); c = T(F, 'spinning violas', 'vlas_sp', -2); seven(c, 32, [(q - 32, d, a, r) for q, d, a, r in f if q >= 32], 55, .55, .25, ring=None); v2 = T(F, 'spinning violins', 'vlns_sp', -4); seven(v2, 64, prog(' | '.join([CB, C2])), 67, .55, .25, ring=None)
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 36, 55, [0, 0, 2, 0, 1, 0, 2, 0], .25, .62); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .78, [(0, .4, 0), (1, .4, 0), (1.75, .3, 0), (2.5, .4, 0), (3, .4, 7)]); vs = T(F, 'violins', 'vlns', -1); vs.tune(0, A, .76, oct=0); vs.tune(32, A2, .8, oct=1); vs.tune(64, B, .84, oct=0); vs.tune(96, A2, .86, oct=1); hn = T(F, 'horns', 'hn', -1); hn.tune(32, 'Eb4 4 | C4 4 | C4 4 | B3 4 | C4 4 | Eb4 4 | C4 2 D4 2 | Eb4 4', .7); hn.tune(64, 'C4 4 | Eb4 4 | F4 4 | Db4 4 | C4 4 | Eb4 4 | D4 4 | B3 4', .76); hn.tune(96, A2, .82, oct=0); tb = T(F, 'trombones', 'tb', -4); bassline(tb, 32, prog(' | '.join([C2, CB, C2])), 36, .7)
    dl = T(F, 'lute', 'dan', -3); seven(dl, 0, f, 60, .6, .5, ring=1.5); tr = T(F, 'sand', 'vlns_tr', -7); [tr.note(q, d, m2, .5, leg=q > 0, shape=.35) for q, d, vv in voices(f, 68, 84, 2) for m2 in vv]; ch = T(F, 'choir', 'choir', -7); pad(ch, 64, prog(' | '.join([CB, C2])), 55, 75, 4, .62)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09), loose=3); d.beat(0, 'x.o.x.o.x.o.x.o.' * 32, 'clav', .25, .75); d.beat(0, 'X...x.....X...x.' * 32, 'taiko', .25, .74); d.beat(0, '....X.......X...' * 32, 'giants', .25, .62); d.beat(32, 'x.xxx.xxx.xxx.xx' * 24, 'tek', .25, .5); d.beat(32, 'xxxxxxxxxxxxxxxx' * 24, 'shaked', .25, .45); d.beat(64, 'X.......X.......' * 16, 'boom', .25, .8); [d.beat(q, 'xxxxXXXX', 'toml', .25, .6) for q in (30, 62, 94, 126)]; [d.hit(q, 'splash', .55) for q in (0, 32, 64, 96)]; [d.hit(q, 'rise2', .6) for q in (0, 64)]; d.hit(64, 'gong', .6); d.hit(96, 'rise4', .7)
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-18.5, master=[('ls', 100, 1), ('hs', 4500, 2)])), (drive(), dict(lufs=-14.8, master=[('hs', 4500, 1)]))])
