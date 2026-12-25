# Northwood. B minor, 64, nearly empty: a bowed drone, a cold fiddle over an open string, a low flute calling long and short. 104 when
# wolves run alongside.
from desk import *
A = 'F#4 3 B4 1 | C#5 2 D5 1 C#5 1 / B4 4 | r 2 A4 1 F#4 1 / G4 3 B4 1 | A4 2 F#4 2 / E4 1 F#4 1 G4 1 E4 1 | F#4 4'; CA = 'Bm 4 | F#m/A 4 | G 4 | D/F# 4 | Em 4 | D/F# 2 Bm 2 | Em 4 | F#m 4'
B = 'D5 3 C#5 1 | B4 2 F#5 2 / E5 3 D5 1 | C#5 4 / D5 1 E5 1 F#5 1 A5 1 | G5 2 E5 2 / C#5 2 A#4 2 | B4 4'; CB = 'G 4 | Bm 4 | A 4 | F#m 4 | D 4 | Em 4 | F#7 4 | Bm 4'
ALL = ' | '.join([CA, CA, CB, CA]); OWL = [(0, 'F#4', 1.7), (2.2, 'F#4', .4), (2.8, 'F#4', .4), (3.4, 'D4', 2.2)]
def calm():
    F = Form('north-calm', 66, 128); f = prog(ALL)
    dr = T(F, 'drone', 'cb', -5, send={'big': -8}); [dr.note(q, 8.2, 'B1', .38 + .06 * (q % 16 == 0), shape=.12) for q in range(0, 128, 8)]; d2 = T(F, 'drone fifth', 'vcs', -11, send={'big': -6}); [d2.note(q, 8.2, 'B2', .3, shape=.15) for q in range(4, 124, 8)]
    ow = T(F, 'calling flute', 'rec_b', -4, send={'big': -3}); [ow.note(q + b, d, n, .5, shape=-.1) for q in (4, 28, 52, 92, 124) for b, n, d in OWL]
    v = T(F, 'fiddle', 'vn', -3.5, send={'big': -7}); v.tune(32, A, .5); v.tune(64, B, .6); v.tune(96, A, .5); st = T(F, 'open string', 'vn', -13, send={'big': -7}, pan=-.3); [st.note(q, 7.8, 'B4', .28) for q in range(32, 64, 8)]; [st.note(q, 7.8, 'B3', .28) for q in range(96, 128, 8)]
    p = T(F, 'piano', 'stein', -4, send={'big': -7}); [p.note(q, 4, n, .42, ring=9) for q, n in [(0, 'B2'), (0.05, 'F#4'), (2, 'D5'), (8, 'G2'), (9, 'B4'), (11, 'D5'), (16, 'E3'), (17.5, 'G4'), (19, 'B4'), (24, 'E2'), (25, 'G4'), (28, 'F#3'), (29, 'C#5'), (30.5, 'A4')]]; arp(p, 32, f[8:] and [(q - 32, d, a, r) for q, d, a, r in f if q >= 32], 35, 78, [0, None, None, 3, None, 4, None, None], .5, .4, ring=6)
    va = T(F, 'violas', 'vlas', -7, send={'big': -7}); pad(va, 64, prog(CB), 54, 67, 3, .4); pad(va, 96, prog(CA), 54, 66, 2, .32); vh = T(F, 'high frost', 'vlns', -14, send={'glass': -6}); [vh.note(q, 8, n, .25) for q, n in [(8, 'F#6'), (20, 'D6'), (64, 'D6'), (72, 'E6'), (80, 'F#6'), (104, 'F#6')]]
    g = T(F, 'frost', 'glk', -10, send={'glass': -4}); [g.note(q, 1, n, .35, ring=4) for q, n in [(6, 'F#6'), (6.25, 'B6'), (22, 'D7'), (31, 'C#7'), (47.5, 'B6'), (47.75, 'F#6'), (63, 'E7'), (79.5, 'C#7'), (95, 'F#6'), (95.25, 'B6'), (95.5, 'D7'), (111, 'A6'), (127, 'C#7')]]
    return F
def drive():
    F = Form('north-drive', 104, 128); f = prog(ALL); G8 = [0, None, 0, 0]
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 38, 57, [0, None, 0, 0, 2, None, 0, 0, 1, None, 0, 0, 2, None, 1, 0], .25, .66); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .76, [(0, .4, 0), (.5, .3, 0), (.75, .3, 0), (2, .4, 0), (2.5, .3, 0), (2.75, .3, 0), (3.5, .3, 7)]); gr = T(F, 'growl', 'vcs', -7, drive=2.5); bassline(gr, 0, f, 35, .6)
    v = T(F, 'fiddle', 'vn', -2.5); v.tune(0, A, .75); v.tune(32, 'B4 .5 C#5 .25 D5 .25 F#5 .5 D5 .5 B4 .5 F#5 .5 B5 1 | A5 .5 F#5 .5 C#5 .5 F#5 .5 A5 1 C#6 1 | B5 .5 G5 .5 D5 .5 G5 .5 B5 1 D6 1 | A5 .5 F#5 .5 D5 .5 F#5 .5 A5 1 F#5 1 | G5 .5 E5 .5 B4 .5 E5 .5 G5 1 B5 1 | A5 .5 F#5 .5 D5 .5 F#5 .5 B5 1 F#5 1 | G5 .5 F#5 .5 E5 .5 B4 .5 E5 .5 G5 .5 B5 1 | A5 .5 F#5 .5 C#5 .5 A4 .5 C#5 2', .66); v.tune(96, A, .85, oct=1)
    ow = T(F, 'calling flute', 'rec_t', -3); [ow.note(q + b, d, midi(n) + 12, .75, shape=-.1) for q in (28, 60) for b, n, d in OWL]; hn = T(F, 'horns', 'hn', -1); [hn.note(q + b, d, n, .8, shape=-.1) for q in (12, 44, 108, 124) for b, n, d in OWL]; hn.tune(64, 'B3 3 A3 1 | D4 4 | C#4 4 | A3 4 | D4 2 F#4 2 | E4 4 | C#4 2 E4 2 | D4 4', .72)
    vs = T(F, 'violins', 'vlns', -2); vs.tune(64, B, .82); vs.tune(96, A, .76); v2 = T(F, 'violins2', 'vlns', -6, pan=-.12); v2.tune(64, B, .72, oct=1); tr = T(F, 'shiver', 'vlns_tr', -7); pad(tr, 32, prog(CA), 66, 81, 2, .5); pad(tr, 96, prog(CA), 69, 83, 2, .55); va = T(F, 'violas', 'vlas_sp', -3); ost(va, 32, prog(' | '.join([CA, CB, CA])), 54, 74, [0, 1, 2, 1], .25, .5); tb = T(F, 'trombones', 'tb', -5); bassline(tb, 64, prog(' | '.join([CB, CA])), 38, .66)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X.xxx.xxX.xxx.xx' * 32, 'frame', .25, .55); d.beat(0, 'X.......X.......' * 32, 'giant', .25, .7); d.beat(32, '..x...x...x...xx' * 24, 'tapl', .25, .55); d.beat(64, 'X.....x.X.....x.' * 16, 'taiko', .25, .74); [d.beat(q, 'xxxxXXXX', 'toml', .25, .6) for q in (30, 62, 94, 126)]; [d.hit(q, 'splash', .5) for q in (0, 32, 64, 96)]; d.hit(64, 'rise2', .6); d.hit(0, 'rise2', .6); d.beat(0, 'x...x...x...x...' * 32, 'sleigh', .25, .5)
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-19, master=[('ls', 100, 1), ('hs', 4500, 1.5)])), (drive(), dict(lufs=-15, master=[('hs', 4500, 1)]))])
