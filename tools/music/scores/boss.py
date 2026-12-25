# Great Beastie. D minor with a flat second, 156, felt half as fast. Real basses, cellos and low brass pushed until they growl.
from desk import *
RIFF = "D2! 1 D2 .5 Eb2 .5 D2 .5 F2 .5 Eb2 .5 D2 .5 | D2! 1 D2 .5 Ab2 .5 G2 .5 F2 .5 Eb2 1 | D2! 1 D2 .5 Eb2 .5 D2 .5 F2 .5 Eb2 .5 D2 .5 | Bb1! 1 C2 1 C#2 1 A1 1 "
MEL = 'D4 3 F4 1 | Eb4 4 / D4 2 A4 2 | F4 1 G4 1 E4 2 / D4 3 F4 1 | Ab4 4 / F4 2 A4 2 | D4 1 E4 1 C#4 2'
CC1 = 'Dm 4 | Eb/D 4 | Dm 4 | Bb 1 C 1 A/C# 1 A 1 | Dm 4 | Ddim 4 | Dm 4 | Bb 1 C 1 A/C# 1 A 1'
CHO = 'Dm 4 | Bb/D 4 | Gm/D 4 | A/C# 4 | Dm 4 | Eb 4 | Gm 4 | A 4'
HYM = 'D5 4 | F5 3 D5 1 / Bb5 4 | A5 4 / D6 4 | Bb5 3 G5 1 / G5 2 Bb5 2 | A5 4'
def forms():
    F = Form('boss', 156, 192); c1, ch, br = prog(CC1), prog(CHO), prog('Dm 8 | Eb/D 8 | Dm 8 | A 8')
    G = dict(drive=3.2, comp=dict(thr=-22, ratio=3, at=.008, rl=.09)); lo = T(F, 'cellos', 'vcs_sp', -1, **G); cb = T(F, 'basses', 'cb_sp', 1, **G); gr = T(F, 'growl', 'bass', -12, drive=6, eq=[('hp', 45), ('pk', 700, 4, .8), ('lp', 3800)], send={'small': -14}, width=1); st = T(F, 'low brass', 'tb_st', -3); tu = T(F, 'tuba', 'tu_st', -3)
    for at in list(range(0, 64, 16)) + [128, 144, 160, 176]:
        lo.tune(at, RIFF, .78, oct=1, leg=False); cb.tune(at, RIFF, .78, leg=False); gr.tune(at, RIFF, .7, leg=False)
        for q in (0, 4, 8, 12, 13, 14, 15): n = {12: 'Bb', 13: 'C', 14: 'C#', 15: 'A'}.get(q, 'D'); st.note(at + q, .4, n + ('2' if n in ('Bb', 'A') else '3'), .82); tu.note(at + q, .4, n + ('1' if n in ('Bb', 'A') else '2'), .82)
    ost(lo, 64, ch, 38, 58, [0, 0, 1, 0, 2, 0, 1, 0], .5, .72); bassline(cb, 64, ch, 26, .8, [(0, 1, 0), (1.5, .5, 0), (2, 1, 0), (3, .5, 7), (3.5, .5, 0)])
    tb = T(F, 'trombones', 'tb', -1); hn = T(F, 'horns', 'hn', -1); tb.tune(32, MEL, .85, oct=-1); hn.tune(32, MEL, .85); tb.tune(160, MEL, .88, oct=-1); hn.tune(160, MEL, .88); tp = T(F, 'trumpets', 'tp', -7); tp.tune(160, MEL, .7, oct=1)
    og = T(F, 'organ', 'porg_l', -7); pad(og, 64, ch, 57, 77, 4, .75, tie=False); pad(og, 160, c1, 57, 77, 4, .7, tie=False); pd = T(F, 'organ low', 'ped_l', -6); bassline(pd, 64, ch, 26, .7); bassline(pd, 160, c1, 26, .7); bassline(pd, 96, br, 26, .6)
    co = T(F, 'choir', 'choir', -6); pad(co, 64, ch, 55, 74, 4, .8); pad(co, 160, c1, 57, 74, 4, .85); pad(co, 96, br, 50, 62, 3, .5)
    vs = T(F, 'violins', 'vlns', -3); vs.tune(64, HYM, .85); vs.tune(160, 'D6 4 | Eb6 4 | D6 2 A5 2 | Bb5 1 C6 1 C#6 2 | D6 4 | Ab5 4 | D6 2 A5 2 | F5 1 G5 1 A5 2', .8)
    fr = T(F, 'frantic', 'vlns_sp', -2); fr.tune(128, ('D5 .25 F5 .25 A5 .25 D6 .25 ' * 4 + 'Eb5 .25 G5 .25 Bb5 .25 Eb6 .25 ' * 4 + 'D6 .25 C6 .25 Bb5 .25 A5 .25 G5 .25 F5 .25 Eb5 .25 D5 .25 ' * 2 + 'Bb5 .25 A5 .25 G5 .25 F5 .25 E5 .25 F5 .25 G5 .25 A5 .25 ' * 2) * 2, .72, leg=False, contour=.05); f2 = T(F, 'frantic violas', 'vlas_sp', -3); f2.tune(128, ('D4 .25 F4 .25 A4 .25 D5 .25 ' * 4 + 'Eb4 .25 G4 .25 Bb4 .25 Eb5 .25 ' * 4 + 'D5 .25 C5 .25 Bb4 .25 A4 .25 G4 .25 F4 .25 Eb4 .25 D4 .25 ' * 2 + 'Bb4 .25 A4 .25 G4 .25 F4 .25 E4 .25 F4 .25 G4 .25 A4 .25 ' * 2) * 2, .7, leg=False, contour=.05)
    sh = T(F, 'shiver', 'vlns_tr', -7); pad(sh, 96, br, 68, 81, 2, .55); pad(sh, 32, c1, 69, 81, 2, .6)
    mb = T(F, 'broken music box', 'mbox', 0, fx={'vib': (4.3, 0)}); mb.tune(96, 'D6 3 F6 1 | E6 2 D6 2 | A6 5 G6 1 | F6 2 / G6 3 Bb6 1 | Ab6 2 G6 2 | F6 2 E6 4 | C#6 2', .62, leg=False, ring=6)
    be = T(F, 'bell', 'tbell', 0); [be.note(q, 8, n, .8, ring=14) for q, n in [(0, 'D4'), (32, 'D4'), (64, 'D4'), (96, 'D4'), (104, 'Eb4'), (112, 'D4'), (120, 'D4'), (160, 'D4')]]
    d = drums(F, 3, comp=dict(thr=-15, ratio=3, at=.012, rl=.09))
    for at, n in [(0, 16), (128, 16)]: d.beat(at, 'X.......' + '....X...', 'taiko', .25, .85, times=n // 1 // 1 if 0 else n); d.beat(at, '....x.xx....x...', 'giants', .25, .6, times=n)
    for at, n in [(0, 16), (64, 8), (128, 16)]: d.beat(at, 'X...x.x.X...xxx.', 'boom', .25, .72, times=n); d.beat(at, '........X.......', 'snare', .25, .9, times=n); d.beat(at, '........X.......', 'toml', .25, .85, times=n); d.beat(at, 'x...x...x...x...', 'ride', .25, .6, times=n)
    d.beat(64, 'X.....x.X.......', 'taiko', .25, .85, times=8); d.beat(96, 'X...............' * 2 + 'X.......x.......', 'taiko', .25, .9, times=2); d.beat(96, '..x...x...x...x.', 'tapl', .25, .5, times=6); d.beat(120, 'x.x.x.x.x.x.x.x.xxxxxxxxXXXXXXXX', 'toml', .25, .7); d.beat(124, 'xxxxxxxxXXXXXXXX', 'snare', .25, .6)
    for q in (30, 62, 158, 190): d.beat(q, 'XxXxXXXX', 'tomh', .25, .8)
    for q in (0, 32, 64, 128, 160): d.hit(q, 'crash', .8)
    for q in (0, 96, 160): d.hit(q, 'gong', .7)
    d.hit(128, 'rise4', .8); d.hit(64, 'rise2', .7); d.hit(0, 'rise2', .7); d.hit(160, 'rise2', .7)
    return dict(meta=dict(bar=4, sharp=1), loops=[(F, dict(lufs=-13.5, glue=dict(thr=-20, ratio=2.5, at=.02, rl=.15), master=[('ls', 80, 1.5), ('hs', 4000, 4)]))])
