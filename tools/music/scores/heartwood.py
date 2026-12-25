# The Heartwood. G minor: 70, and 98 when the wood wakes up. A chapel bell tolls every fourth bar, in both.
from desk import *
A = 'G4 3 A4 1 | Bb4 2 A4 1 G4 1 / D5 3 C5 1 | Bb4 2 A4 2 / G4 1 Bb4 1 Eb5 2 | D5 2 C5 1 Bb4 1 / A4 2 F#4 2 | G4 4'; CA = 'Gm 4 | Eb 4 | Bb/D 2 F 2 | Gm 2 D/F# 2 | Eb 4 | Gm/D 2 Cm 2 | D7sus4 2 D 2 | Gm 4'.replace('D7sus4 2 D 2', 'D 4')
B = 'D5 2 G5 2 | F5 3 Eb5 1 / D5 2 Bb4 2 | C5 4 / Eb5 2 D5 1 C5 1 | D5 2 G4 2 / Ab4 2 C5 2 | A4 2 F#4 2'; CB = 'Gm 4 | F 3 Cm/Eb 1 | Bb/D 4 | F 4 | Cm 4 | Gm/D 4 | Ab 4 | D7 4'
ALL = ' | '.join([CA, CA, CB, CA]); UND = 'D4 3 F4 1 | G4 4 | F4 3 A4 1 | G4 2 F#4 2 | G4 4 | G4 2 Eb4 2 | D4 4 | D4 4'
def calm():
    F = Form('wood-calm', 70, 128); f = prog(ALL)
    be = T(F, 'chapel bell', 'tbell', -4); [be.note(q, 8, 'G4', .55, ring=12) for q in range(0, 128, 16)]; lb = T(F, 'bell under', 'porg', -14); [lb.note(q, 5, 'G3', .3) for q in range(0, 128, 16)]
    r = T(F, 'recorder', 'rec_t', -3); r.tune(0, A, .55); r.tune(96, A, .6); c = T(F, 'cello', 'vcs', -2, pan=.14); c.tune(32, A, .6, oct=-1); vn = T(F, 'violin', 'vn', -4.5); vn.tune(64, B, .56); vn.tune(96, UND, .4)
    o = T(F, 'organ', 'porg', -8); pad(o, 32, prog(CA), 50, 65, 3, .4); pad(o, 64, prog(CB), 53, 69, 3, .45); pad(o, 96, prog(CA), 50, 67, 3, .42); pd = T(F, 'organ low', 'ped', -7); bassline(pd, 0, f, 28, .45)
    h = T(F, 'harp', 'fharp', -5); arp(h, 0, f, 43, 82, [0, None, 2, 3, 4, None, 3, None], .5, .5, ring=5); vs = T(F, 'low strings', 'vlas', -6); pad(vs, 0, prog(CA), 50, 62, 2, .3); pad(vs, 64, prog(CB), 53, 67, 2, .42); pad(vs, 96, prog(CA), 50, 65, 2, .4); cs = T(F, 'cellos', 'vcs', -8); bassline(cs, 64, prog(' | '.join([CB, CA])), 38, .4)
    ch = T(F, 'voices', 'ooh', -13); pad(ch, 64, prog(' | '.join([CB, CA])), 50, 67, 3, .4); cr = T(F, 'creak', 'cb_tr', -13); [cr.note(q, 5, 'D2', .3, shape=.25) for q in (12, 44, 76, 108)]
    return F
def drive():
    F = Form('wood-drive', 98, 128); f = prog(ALL)
    be = T(F, 'chapel bell', 'tbell', 0); [be.note(q, 8, 'G4', .85, ring=12) for q in range(0, 128, 16)]
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 38, 57, [0, 0, 1, 0, 2, 0, 1, 0], .25, .62); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 28, .76, [(0, .5, 0), (1, .4, 0), (1.5, .4, 0), (2, .5, 0), (3, .4, 7), (3.5, .4, 0)]); va = T(F, 'violas', 'vlas_sp', -3); ost(va, 32, prog(' | '.join([CA, CB, CA])), 55, 74, [2, 1, 0, 1], .25, .52)
    vs = T(F, 'violins', 'vlns', -1); vs.tune(0, A, .74); vs.tune(32, A, .78, oct=1); vs.tune(64, B, .82, oct=0); vs.tune(96, A, .84, oct=1); v2 = T(F, 'violins2', 'vlns', -5, pan=-.1); v2.tune(64, B, .75, oct=1); v2.tune(96, A, .75); r = T(F, 'recorder', 'rec_t', -5); r.tune(0, A, .7, oct=0)
    hn = T(F, 'horns', 'hn', -2); hn.tune(32, UND, .7); hn.tune(64, 'Bb3 2 D4 2 | C4 4 | F4 2 D4 2 | C4 2 A3 2 | C4 2 Eb4 2 | D4 4 | C4 2 Eb4 2 | D4 4', .74); hn.tune(96, UND, .75); tb = T(F, 'trombones', 'tb', -4); bassline(tb, 64, prog(' | '.join([CB, CA])), 38, .7); o = T(F, 'organ', 'porg_l', -10); pad(o, 64, prog(' | '.join([CB, CA])), 55, 74, 4, .6, tie=False); pd = T(F, 'organ low', 'ped_l', -9); bassline(pd, 64, prog(' | '.join([CB, CA])), 26, .6); ch = T(F, 'choir', 'choir', -6); pad(ch, 32, prog(' | '.join([CA, CB, CA])), 53, 72, 4, .6)
    d = drums(F, 1, comp=dict(thr=-18, ratio=2.5, at=.012, rl=.09)); d.beat(0, 'X..xx..xX..xx.xx' * 32, 'framel', .25, .56); d.beat(0, 'X.......x.x.....' * 32, 'taiko', .25, .75); d.beat(32, 'x.xxx.xxx.xxx.xx' * 24, 'tapl', .25, .5); d.beat(64, 'X.....x.X.......' * 16, 'boom', .25, .78); [d.beat(q, 'xxxxXXXX', 'toml', .25, .6) for q in (14, 30, 46, 62, 78, 94, 110, 126)]; [d.hit(q, 'splash', .55) for q in (0, 32, 64, 96)]; d.hit(64, 'gong', .6); d.hit(64, 'rise4', .7); d.hit(0, 'rise2', .6)
    return F
def forms(): return dict(meta=dict(bar=4, keep=1), loops=[(calm(), dict(lufs=-18, master=[('hs', 4500, 2)])), (drive(), dict(lufs=-15, master=[('hs', 4500, 1.5)]))])
