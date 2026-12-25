# Mirrormere. A minor, a slow waltz: 84 on the still water, 116 when it pulls. The tune is always answered by its reflection.
from desk import *
A1 = 'E4 2 A4 1 | B4 1.5 C5 .5 B4 1 | A4 2 E4 1 | F4 3 / D4 2 G4 1 | A4 1.5 B4 .5 C5 1 | B4 3 | G#4 2 E4 1'; C1 = 'Am 3 | Em/G 3 | FM7 3 | Dm 3 | G/B 3 | Am/C 3 | E7sus4 3 | E 3'
A2 = 'E4 2 A4 1 | B4 1.5 C5 .5 B4 1 | A4 2 E4 1 | F4 3 / D4 2 G4 1 | C5 1.5 B4 .5 A4 1 | B4 1.5 A4 .5 G#4 1 | A4 3'; C2 = 'Am 3 | Em/G 3 | FM7 3 | Dm 3 | G/B 3 | Dm/F 3 | E7 3 | Am 3'
B = 'C5 2 E5 1 | D5 1.5 C5 .5 B4 1 | C5 2 G4 1 | A4 3 / F4 1 A4 1 D5 1 | C5 2 A4 1 | B4 1.5 C5 .5 D5 1 | E5 3'; CB = 'C 3 | G/B 3 | C7/Bb 3 | F/A 3 | Dm 3 | Am/C 3 | Bm7b5 3 | E7 3'
MIR = 'r 3 | E5 1 G5 1 E5 1 | r 3 | A5 1 F5 1 D5 1 | r 3 | r 3 | E6 1 B5 1 G#5 1 | r 3'; MIR2 = 'r 3 | E5 1 G5 1 E5 1 | r 3 | A5 1 F5 1 D5 1 | r 3 | r 3 | r 3 | C6 1 A5 1 E5 1'
ALL = ' | '.join([C1, C2, CB, C2])
def calm():
    F = Form('mirror-calm', 84, 96, 3); f = prog(ALL)
    h = T(F, 'harp', 'charp', -5, send={'hall': -8, 'glass': -12}); arp(h, 0, f, 38, 79, [0, 2, 3, 4, 3, 2], .5, .5, ring=4, acc=3)
    p = T(F, 'piano', 'stein', -7, send={'glass': -9, 'hall': -12}); bassline(p, 0, f, 33, .42); p.tune(0, MIR, .5, leg=False, ring=5); p.tune(24, MIR2, .48, leg=False, ring=5); p.tune(72, MIR2, .5, leg=False, ring=5); p.tune(48, 'r 3 | r 3 | E5 1 G5 1 C6 1 | r 3 | r 3 | E5 1 A5 1 C6 1 | r 3 | G#5 1 B5 1 E6 1', .48, leg=False, ring=5)
    c = T(F, 'cello', 'vcs', -2, pan=.12); c.tune(0, A1, .55); c.tune(24, A2, .62); c.tune(72, A2, .55)
    v = T(F, 'violin', 'vn', -4); v.tune(48, B, .58); v.tune(72, A2, .5, oct=1); r = T(F, 'reflection', 'vib_b', -10); r.tune(24, 'r 3 | r 1 E5 2 | r 3 | r 1 F5 2 | r 3 | r 1 A5 2 | r 3 | r 1 E5 2', .5); r.tune(0, 'A4 3 | r 3 | F4 3 | r 3 | G4 3 | r 3 | B4 3 | r 3', .4); r.tune(72, 'r 3 | r 1 E5 2 | r 3 | r 1 F5 2 | r 3 | r 1 A5 2 | r 3 | r 1 A5 2', .5)
    g = T(F, 'glass', 'glass', -13); g.tune(48, 'E5 6 | G5 3 | F5 3 | D5 6 | F5 3 | E5 3', .4); g.tune(0, 'E5 6 | C5 6 | D5 3 | E5 3 | E5 6', .32)
    va = T(F, 'violas', 'vlas', -8); pad(va, 24, prog(C2), 55, 67, 2, .32); pad(va, 48, prog(CB), 55, 69, 3, .36); pad(va, 72, prog(C2), 55, 67, 2, .36); b = T(F, 'bass', 'cb', -5); bassline(b, 24, prog(' | '.join([C2, CB, C2])), 28, .36)
    k = T(F, 'drops', 'cele', -13); [k.note(q, 1, n, .4, ring=4) for q, n in [(5, 'B6'), (11.5, 'A6'), (20, 'E7'), (35, 'F6'), (47, 'E7'), (53, 'D7'), (59.5, 'A6'), (71, 'B6'), (83, 'A6'), (95, 'E7')]]
    return F
def drive():
    F = Form('mirror-drive', 118, 96, 3); f = prog(ALL)
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 38, 57, [0, 0, 2, 1, 2, 1], .5, .66, acc=3); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .72, [(0, .5, 0), (1.5, .4, 0), (2.5, .4, 7)]); bl = T(F, 'low', 'cb', -5); bassline(bl, 0, f, 28, .5)
    vi = T(F, 'swirl', 'vlas_sp', -4); ost(vi, 0, f, 57, 76, [0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1], .25, .5, acc=6); v2 = T(F, 'swirl high', 'vlns_sp', -6); ost(v2, 48, prog(' | '.join([CB, C2])), 69, 88, [3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 0], .25, .5, acc=6)
    vs = T(F, 'violins', 'vlns', -1); vs.tune(0, A1, .75, oct=1); vs.tune(24, A2, .78, oct=1); vs.tune(48, B, .8, oct=1); vs.tune(72, A2, .84, oct=1); c = T(F, 'cellos tune', 'vcs', -3, pan=.15); c.tune(24, A2, .72); c.tune(72, A2, .75); c.tune(48, 'E4 3 | D4 3 | E4 3 | F4 3 | A3 3 | C4 3 | D4 3 | B3 3', .6)
    hn = T(F, 'horns', 'hn', -3); hn.tune(48, 'E4 2 C4 1 | D4 3 | C4 2 E4 1 | C4 3 | D4 2 F4 1 | E4 3 | D4 2 F4 1 | E4 3', .7); hn.tune(72, 'C4 3 | B3 3 | A3 3 | A3 3 | B3 3 | A3 3 | G#3 3 | A3 3', .6); tb = T(F, 'trombones', 'tb', -5); bassline(tb, 48, prog(' | '.join([CB, C2])), 40, .66)
    h = T(F, 'harp', 'charp', -8); arp(h, 0, f, 50, 88, [0, 1, 2, 3, 4, 5], .5, .6, ring=2, acc=3); k = T(F, 'bells', 'glk', -9); k.tune(48, 'E6 3 | D6 3 | C6 3 | A6 3 | D6 3 | E6 3 | D6 3 | G#6 3 | A6 3 | B6 3 | A6 3 | F6 3 | D6 3 | F6 3 | E6 3 | A6 3', .5, leg=False, ring=3); ch = T(F, 'choir', 'choir', -9); pad(ch, 48, prog(' | '.join([CB, C2])), 57, 74, 3, .55)
    d = drums(F, 0, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X.....x...x.' * 32, 'boom', .25, .68); d.beat(0, '....x...x.x.' * 32, 'frame', .25, .5); d.beat(24, 'x.oxx.x.oxxo' * 24, 'tapl', .25, .45); d.beat(48, 'X...........' * 16, 'taiko', .25, .75); [d.beat(q, 'xxxxxxXXXXXX', 'toml', .25, .55) for q in (21, 45, 69, 93)]; [d.hit(q, 'splash', .6) for q in (0, 24, 48, 72)]; d.hit(48, 'rise2', .65); d.hit(0, 'rise2', .6); d.hit(48, 'gong', .5)
    return F
def forms(): return dict(meta=dict(bar=3, keep=1), loops=[(calm(), dict(lufs=-18, master=[('ls', 100, 1.5), ('hs', 4500, 2)])), (drive(), dict(lufs=-15, master=[('hs', 4500, 1)]))])
