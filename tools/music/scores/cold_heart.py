# Cold Heart, the last fight. D minor, 140, three loops, each bigger. A frozen heart; then a chase; then everyone, and the witches' tune
# fights its way up into D major.
from desk import *
CA = 'Dm 8 | Bb 8 | Gm 8 | A 8'; ICE = 'D5 8 | F5 6 D5 2 / Bb5 6 A5 2 | A5 4 C#5 4'
RIFF = 'D3! .5 D3 .25 D3 .25 A3 .5 D3 .5 Bb3 .5 D3 .5 A3 .5 G#3 .5 '
CB = 'Dm 4 | C 4 | Bb 4 | A 4 | Dm 4 | F 4 | Gm 4 | A 4'; M2 = 'D5 1.5 F5 .5 E5 1 D5 1 | G5 2 E5 1 C5 1 / D5 1.5 F5 .5 Bb5 2 | A5 2 E5 1 C#5 1 / D5 1.5 F5 .5 A5 1 D6 1 | C6 2 A5 1 F5 1 / Bb5 1.5 A5 .5 G5 1 D5 1 | E5 2 C#5 2'
MAJ = 'D5 3 F#5 1 | E5 2 D5 2 / A5 5 G5 1 | F#5 2 / G5 3 B5 1 | A5 2 G5 2 / F#5 2 E5 6 / D5 3 F#5 1 | E5 2 D5 2 / D6 5 C#6 1 | A5 2 / B5 3 D6 1 | C#6 2 E6 2 / D6 8'; CM = 'D 8 | A/C# 8 | G 4 Em 4 | D/A 2 A7 6 | Bm 8 | G 4 D/F# 4 | Em7 4 A7 4 | D 8'
def one():
    F = Form('cold-1', 140, 128); f = prog(' | '.join([CA] * 4))
    d = drums(F, 3, comp=dict(thr=-16, ratio=2.5, at=.012, rl=.12), send={'hall': -7}); d.beat(0, 'X...x...........' * 32, 'taiko', .25, .85); d.beat(0, 'X...x...........' * 32, 'boom', .25, .8); d.beat(0, 'x.o.x.o.x.o.x.o.' * 32, 'anvil', .25, .34); d.beat(64, '........X.......' * 16, 'giants', .25, .8); d.beat(96, 'x.xxx.xxx.xxx.xx' * 8, 'tapl', .25, .55); d.beat(124, 'xxxxxxxxXXXXXXXX', 'toml', .25, .7); [d.hit(q, 'gong', .6) for q in (0, 64)]; [d.hit(q, 'crash', .6) for q in (0, 32, 64, 96)]; [d.hit(q, 'rise4', .7) for q in (0, 64)]
    o = T(F, 'organ', 'porg_l', -4); pad(o, 0, f, 50, 69, 3, .6); pd = T(F, 'organ low', 'ped_l', -4); bassline(pd, 0, f, 26, .7); tr = T(F, 'ice', 'vlns_tr', -4); [tr.note(q, dd, m, .55, leg=q > 0, shape=.3) for q, dd, v in voices(f, 70, 86, 2) for m in v]
    vs = T(F, 'violins', 'vlns', -2); vs.tune(32, ICE, .75); vs.tune(96, ICE, .82, oct=0); hn = T(F, 'horns', 'hn', -1); hn.tune(64, 'D4 3 F4 1 E4 2 D4 2 | F4 6 D4 2 / G4 3 Bb4 1 A4 2 G4 2 | E4 4 C#4 4', .8); hn.tune(96, 'D4 3 F4 1 E4 2 D4 2 | F4 6 D4 2 / G4 3 Bb4 1 A4 2 G4 2 | E4 4 C#4 4', .85); tb = T(F, 'trombones', 'tb', -3); tb.tune(64, 'D3 8 | Bb2 8 | G2 8 | A2 8 | D3 8 | Bb2 8 | G2 8 | A2 8', .8)
    lo = T(F, 'cellos', 'vcs_sp', 0); ost(lo, 0, f, 38, 57, [0, None, 0, 0, None, 0, 1, 0], .5, .66); cb = T(F, 'basses', 'cb_sp', 1); bassline(cb, 0, f, 26, .8, [(0, .5, 0), (1, .5, 0), (4, .5, 0), (5, .5, 0)]); c = T(F, 'ice bells', 'cele', -4); ost(c, 0, f, 74, 95, [3, 1, 2, 0, 2, 1], .5, .55, d=1, acc=6); ch = T(F, 'choir', 'choir', -3); pad(ch, 32, prog(' | '.join([CA] * 3)), 50, 69, 4, .7); be = T(F, 'bell', 'tbell', -1); [be.note(q, 8, 'D4', .8, ring=14) for q in range(0, 128, 16)]
    return F
G = dict(drive=3.0, comp=dict(thr=-22, ratio=3, at=.008, rl=.09))
def engine_room(F, f, at, n):      # the low end of the second and third loops
    lo = T(F, 'cellos', 'vcs_sp', 0, **G); cb = T(F, 'basses', 'cb_sp', 1, **G); gr = T(F, 'growl', 'bass', -11, drive=6, eq=[('hp', 45), ('pk', 700, 4, .8), ('lp', 3800)], send={'small': -14}, width=1); st = T(F, 'low brass', 'tb_st', -2); tu = T(F, 'tuba', 'tu_st', -2)
    for b, d, pcs, r in f:
        k = 38 + (r - 38) % 12; k -= 12 if k > 46 else 0
        for q in range(int(d // 4)):
            z = at + b + q * 4
            for s, l, iv in [(0, .4, 0), (.5, .2, 0), (.75, .2, 0), (1, .4, 12), (1.5, .4, 0), (2, .4, 0), (2.5, .2, 0), (2.75, .2, 0), (3, .4, 7 if (r + 7) % 12 in pcs else 12), (3.5, .4, 0)]:
                a = .82 if s in (0, 2) else .68; lo.note(z + s, l, k + iv, a); cb.note(z + s, l, k - 12 + (iv if iv != 12 else 0), a); gr.note(z + s, l, k - 12 + (iv if iv != 12 else 0), a * .85)
            for s in (0, 1.5, 3): st.note(z + s, .3, k + 12 if k < 40 else k, .8); st.note(z + s, .3, (k + 12 if k < 40 else k) + 7, .66) if (r + 7) % 12 in pcs else 0; tu.note(z + s, .3, k - 12 if k - 12 >= 28 else k, .8)
def kitdrums(F, at, n, big):
    d = drums(F, 5, comp=dict(thr=-15, ratio=3, at=.012, rl=.09)); d.beat(at, 'X...x.x.X..xx.x.' * n, 'boom', .25, .74); d.beat(at, '....X.......X...' * n, 'snare', .25, .84); d.beat(at, '....X.......X...' * n, 'giants', .25, .7); d.beat(at, 'xoxoxoxoxoxoxoxo' * n, 'tapl', .25, .5); d.beat(at, 'X.......X.......' * n, 'taiko', .25, .85); d.beat(at, 'x...x...x...x...' * n, 'ride', .25, .6)
    for q in range(at + 14, at + n * 4, 16): d.beat(q, 'xxXXXXXX', 'toml', .25, .7)
    for q in range(at, at + n * 4, 32): d.hit(q, 'crash', .75); d.hit(q, 'rise2', .6)
    return d
def two():
    F = Form('cold-2', 140, 128); f = prog(' | '.join([CB] * 4)); engine_room(F, f, 0, 32); kitdrums(F, 0, 32, 0)
    vs = T(F, 'violins', 'vlns', -1); vs.tune(0, M2, .8); vs.tune(32, M2, .86, oct=1); vs.tune(64, 'A5 4 | G5 4 | F5 4 | E5 4 | A5 4 | C6 4 | D6 4 | C#6 4', .76); vs.tune(96, M2, .88, oct=1); fr = T(F, 'racing violins', 'vlns_sp', -3); ost(fr, 32, prog(' | '.join([CB] * 3)), 67, 88, [3, 2, 1, 0, 1, 2, 3, 4], .25, .56); va = T(F, 'racing violas', 'vlas_sp', -3); ost(va, 0, f, 55, 75, [0, 1, 2, 3, 2, 1, 2, 1], .25, .56)
    hn = T(F, 'horns', 'hn', 0); hn.tune(32, 'D4 4 | C4 4 | D4 4 | C#4 4 | D4 4 | F4 4 | D4 4 | E4 4', .74); hn.tune(64, 'A3 1.5 D4 .5 F4 2 | E4 3 G4 1 | F4 2 D4 2 | E4 4 | F4 1.5 D4 .5 A4 2 | A4 3 C5 1 | Bb4 2 G4 2 | A4 4', .86); hn.tune(96, 'D4 4 | C4 4 | D4 4 | C#4 4 | D4 4 | F4 4 | D4 4 | E4 4', .8); tp = T(F, 'trumpets', 'tp', -5); tp.tune(64, 'A3 1.5 D4 .5 F4 2 | E4 3 G4 1 | F4 2 D4 2 | E4 4 | F4 1.5 D4 .5 A4 2 | A4 3 C5 1 | Bb4 2 G4 2 | A4 4', .74, oct=0); ch = T(F, 'choir', 'choir', -5); pad(ch, 0, f, 53, 74, 4, .74); o = T(F, 'organ', 'porg_l', -7); pad(o, 64, prog(' | '.join([CB] * 2)), 57, 77, 4, .66, tie=False); be = T(F, 'bell', 'tbell', -2); [be.note(q, 8, 'D4', .8, ring=12) for q in range(0, 128, 32)]
    return F
def three():
    F = Form('cold-3', 140, 128); f = prog(' | '.join([CB, CB, CM])); engine_room(F, f, 0, 32); kitdrums(F, 0, 32, 1)
    vs = T(F, 'violins', 'vlns', 0); vs.tune(0, M2, .86, oct=1); vs.tune(32, 'A5 4 | G5 4 | F5 4 | E5 4 | A5 4 | C6 4 | D6 4 | E6 4', .84); vs.tune(64, MAJ, .92, oct=0); v2 = T(F, 'violins up', 'vlns', -3, pan=-.1); v2.tune(64, MAJ, .86, oct=1); fr = T(F, 'racing violins', 'vlns_sp', -4); ost(fr, 0, f, 67, 88, [3, 2, 1, 0, 1, 2, 3, 4], .25, .58); va = T(F, 'racing violas', 'vlas_sp', -4); ost(va, 0, f, 55, 75, [0, 1, 2, 3, 2, 1, 2, 1], .25, .58)
    mb = T(F, 'music box', 'mbox', 1); mb.tune(32, 'D6 1.5 F6 .5 E6 1 D6 1 | A6 3 G6 1 | F6 1.5 A6 .5 G6 1 F6 1 | E6 2 C#6 2 | D6 1.5 F6 .5 E6 1 D6 1 | C7 3 A6 1 | Bb6 1.5 A6 .5 G6 1 D6 1 | E6 2 C#6 2', .75, leg=False, ring=3); mb.tune(64, MAJ, .72, oct=1, leg=False, ring=4); g = T(F, 'bells high', 'glk', -4); g.tune(64, MAJ, .6, oct=1, leg=False, ring=4)
    hn = T(F, 'horns', 'hn', 1); hn.tune(0, 'A3 1.5 D4 .5 F4 2 | E4 3 G4 1 | F4 2 D4 2 | E4 4 | F4 1.5 D4 .5 A4 2 | A4 3 C5 1 | Bb4 2 G4 2 | A4 4', .88); hn.tune(32, 'D4 4 | C4 4 | D4 4 | C#4 4 | D4 4 | F4 4 | D4 4 | E4 4', .8); hn.tune(64, 'A3 4 D4 4 | E4 6 C#4 2 | D4 4 G4 4 | F#4 2 E4 6 | F#4 4 D4 4 | G4 4 A4 4 | G4 4 E4 4 | F#4 8', .86); tp = T(F, 'trumpets', 'tp', -4); tp.tune(64, MAJ, .8, oct=0); tb = T(F, 'trombones', 'tb', -3); pad(tb, 64, prog(CM), 43, 61, 3, .78)
    ch = T(F, 'choir', 'choir', -5); pad(ch, 0, f, 55, 77, 4, .82); o = T(F, 'organ', 'porg_l', -6); pad(o, 0, f, 57, 78, 4, .72, tie=False); be = T(F, 'bell', 'tbell', 0); [be.note(q, 8, n, .85, ring=12) for q, n in [(0, 'D4'), (16, 'D4'), (32, 'D4'), (64, 'D5'), (72, 'E5'), (80, 'B4'), (96, 'D5'), (104, 'D5'), (112, 'E5'), (120, 'D5')]]; h = T(F, 'harp', 'charp', -3); arp(h, 64, prog(CM), 50, 90, [0, 1, 2, 3, 4, 5, 6, 7], .25, .7, ring=1)
    return F
def forms(): m = dict(glue=dict(thr=-20, ratio=2.4, at=.02, rl=.15)); return dict(meta=dict(bar=4, sharp=1), loops=[(one(), dict(lufs=-15, master=[('hs', 4500, 1.5)], **m)), (two(), dict(lufs=-13.8, master=[('hs', 4000, 3)], **m)), (three(), dict(lufs=-13, master=[('hs', 4000, 2.5)], **m))])
