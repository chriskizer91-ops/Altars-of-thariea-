# Harvest Downs. A minor, 6/8. A village dance with nobody left to dance it: 92 at rest, 122 and far too cheerful when chased.
from desk import *
A = 'A4 2 B4 1 C5 2 E5 1 | D5 2 C5 1 B4 3 / C5 2 D5 1 E5 2 A5 1 | G5 3 E5 3 / F5 2 E5 1 D5 2 F5 1 | E5 2 C5 1 A4 3 / B4 2 C5 1 D5 2 B4 1 | A4 5 r 1'; CA = 'Am 6 | G 6 | Am 6 | Em 6 | Dm 6 | Am 6 | E7 6 | Am 6'
B = 'E5 3 A5 3 | G5 2 A5 1 G5 2 E5 1 / F5 2 G5 1 F5 2 D5 1 | E5 5 r 1 / C5 2 D5 1 E5 2 C5 1 | D5 2 E5 1 F5 2 D5 1 / E5 2 D5 1 C5 2 B4 1 | G#4 3 B4 3'; CB = 'Am 6 | Em 6 | Dm 6 | Am 6 | C 6 | Dm 6 | Am/E 3 E7 3 | E7 6'
C = 'E5 5 D5 1 | C5 3 A4 3 / D5 5 C5 1 | B4 5 r 1 / C5 5 B4 1 | A4 3 F4 3 / G#4 3 B4 3 | A4 5 r 1'; CC = 'Am 6 | F 6 | G 6 | Em 6 | Am 6 | F 6 | E7 6 | Am 6'
ORDER = [CA, CA, CB, CA, CC, CC, CB, CA]; ALL = ' | '.join(ORDER); at = lambda i: i * 48; UND = 'C4 6 | B3 6 | A3 3 C4 3 | B3 6 | A3 3 D4 3 | C4 6 | D4 3 B3 3 | C4 6'
def calm():
    F = Form('harvest-calm', 276, 384, 6); f = prog(ALL)
    d1 = T(F, 'hurdy drone', 'vlas', -13, fx={'vib': (5.5, 6)}); [d1.note(q, d + .5, 'B3' if r == 4 else 'A3', .4, leg=q > 0, shape=.02) for q, d, z, r in f]; d2 = T(F, 'hurdy drone low', 'vcs', -13); [d2.note(q, d + .5, 'E3', .4, leg=q > 0, shape=.02) for q, d, z, r in f]; o = T(F, 'reed drone', 'rorg', -17); [o.note(q, d, n, .4, leg=q > 0) for q, d, z, r in f for n in (('B3' if r == 4 else 'A3'), 'E4')]
    p = T(F, 'barn piano', 'pno', -1, fx={'post': lambda x: x}); p.tune(at(0), A, .5, leg=False, ring=5); p.tune(at(3), A, .48, leg=False, ring=5); p.tune(at(5), C, .46, oct=1, leg=False, ring=6); p2 = T(F, 'barn piano, out of tune', 'pno', -7, pan=.2); [p2.note(n[0], n[1], n[2] + .16, n[3], ring=n[6]) for n in list(p.notes)]
    w = T(F, 'whistle', 'rec_a', -4); w.tune(at(1), A, .56); w.tune(at(7), A, .56); v = T(F, 'fiddle', 'vn', -3); v.tune(at(2), B, .56); v.tune(at(4), C, .56); v.tune(at(6), B, .6); v.tune(at(7), UND, .4, oct=1)
    dl = T(F, 'dulcimer', 'dulc', -8); arp(dl, 48, f[8:] and [(q - 48, d, a, r) for q, d, a, r in f if q >= 48], 57, 81, [0, None, 2, 3, None, 2], 1, .48, ring=3, acc=3); h = T(F, 'harp', 'fharp', -7); arp(h, 0, f, 45, 76, [0, None, None, 2, None, 3], 1, .46, ring=6, acc=3); b = T(F, 'basspluck', 'cb_pz', -2); bassline(b, 48, [(q - 48, d, a, r) for q, d, a, r in f if q >= 48], 28, .46, [(0, 3, 0), (3, 2.5, 7)])
    va = T(F, 'strings', 'vlns', -12); pad(va, at(4), prog(' | '.join([CC, CC, CB, CA])), 60, 74, 2, .35); d = drums(F, 2, send={'hall': -8}); [d.hit(q + 2.6, 'shaked', .7) for q in range(48, 384, 12)]; [d.hit(q + 8.6, 'shake', .6) for q in range(48, 384, 12)]
    return F
def drive():
    F = Form('harvest-drive', 366, 384, 6); f = prog(ALL)
    lo = T(F, 'cellos', 'vcs_sp', -1); ost(lo, 0, f, 40, 59, [0, None, 1, 2, None, 1], 1, .66, acc=3); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .76, [(0, 1.2, 0), (2, .8, 0), (3, 1.2, 7), (5, .8, 0)])
    v = T(F, 'fiddle', 'vn', -2.5); [v.tune(at(i), t, .78, oct=o) for i, t, o in [(0, A, 0), (1, A, 0), (2, B, 0), (3, A, 1), (6, B, 0), (7, A, 1)]]; v.tune(at(4), 'E5 1 A5 1 C6 1 E6 1 C6 1 A5 1 | F5 1 A5 1 C6 1 A5 1 F5 1 C5 1 | D5 1 G5 1 B5 1 D6 1 B5 1 G5 1 | E5 1 G5 1 B5 1 G5 1 E5 1 B4 1 | C5 1 E5 1 A5 1 C6 1 A5 1 E5 1 | F5 1 A5 1 C6 1 A5 1 F5 1 C5 1 | G#4 1 B4 1 D5 1 E5 1 D5 1 B4 1 | A4 1 C5 1 E5 1 A5 2 r 1', .66); v.tune(at(5), 'E5 1 A5 1 C6 1 E6 1 C6 1 A5 1 | F5 1 A5 1 C6 1 A5 1 F5 1 C5 1 | D5 1 G5 1 B5 1 D6 1 B5 1 G5 1 | E5 1 G5 1 B5 1 G5 1 E5 1 B4 1 | C5 1 E5 1 A5 1 C6 1 A5 1 E5 1 | F5 1 A5 1 C6 1 A5 1 F5 1 C5 1 | G#4 1 B4 1 D5 1 E5 1 D5 1 B4 1 | A4 1 C5 1 E5 1 A5 2 r 1', .7)
    w = T(F, 'whistle', 'rec_a', -5); w.tune(at(1), A, .72); w.tune(at(3), A, .72); w.tune(at(7), A, .74); vs = T(F, 'violins', 'vlns', -2); vs.tune(at(4), C, .8); vs.tune(at(5), C, .82, oct=0); vs.tune(at(7), A, .8); vs.tune(at(2), 'C5 6 | B4 6 | A4 6 | C5 6 | E5 6 | F5 6 | E5 6 | D5 6', .6); hn = T(F, 'horns', 'hn', -4); hn.tune(at(4), UND, .7); hn.tune(at(5), 'C4 6 | C4 6 | B3 6 | B3 6 | C4 6 | A3 6 | B3 6 | C4 6', .74); hn.tune(at(7), UND, .72)
    s = T(F, 'strum', 'strum', -6)
    for q, d, pcs, r in f:
        n = [m for m in range(50, 72) if m % 12 in pcs][:4]
        for st, vv in ([(0, .72), (2, .5), (3, .66), (5, .5)] if d == 6 else [(0, .72), (2, .5)]):
            for j, m in enumerate(n): s.note(q + st + j * .06, 1.5, m, vv, ring=2)
    dl = T(F, 'dulcimer', 'dulc', -8); arp(dl, 48, [(q - 48, d, a, r) for q, d, a, r in f if q >= 48], 60, 84, [3, 1, 2, 3, 2, 1], 1, .5, ring=1.5, acc=3); va = T(F, 'violas', 'vlas', -7); pad(va, at(4), prog(' | '.join([CC, CC, CB, CA])), 55, 70, 3, .55)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X..x.x' * 64, 'framel', 1, .62); d.beat(0, 'X.....' * 64, 'giant', 1, .72); d.beat(0, '...X..' * 64, 'clap', 1, .6); d.beat(48, 'xoxxox' * 56, 'tapl', 1, .5); d.beat(48, '...x..' * 56, 'tamb', 1, .6); d.beat(at(4), 'X..X..' * 32, 'boom', 1, .7); [d.beat(q - 6, 'xxxXXX', 'toml', 1, .6) for q in range(48, 385, 48)]; [d.hit(q, 'splash', .5) for q in range(0, 384, 96)]; d.hit(at(4), 'rise2', .6); d.hit(0, 'rise2', .55)
    return F
def forms(): return dict(meta=dict(bar=6, keep=1), loops=[(calm(), dict(lufs=-18, master=[('ls', 100, 1.5), ('hs', 4500, 1.5)])), (drive(), dict(lufs=-15, master=[('hs', 4500, .5)]))])
