# Witches Theme. D minor, 72. The tune: up a third, a step back, then a reach; a sly bend (E flat) before it comes home.
from desk import *
TUNE = 'D5 1.5 F5 .5 E5 1 D5 1 | A5 2.5 G5 .5 F5 1 / G5 1.5 Bb5 .5 A5 1 G5 1 | F5 1 E5 2 C#5 1 / D5 1.5 F5 .5 E5 1 D5 1 | D6 2.5 C6 .5 A5 1 / Bb5 1.5 G5 .5 F5 1 Eb5 1 | E5 1 C#5 1 D5 2'
CH = 'Dm 4 | F/C 4 | Gm/Bb 4 | A 4 | Dm 4 | BbM7 4 | Eb/G 4 | A7 2 Dm 2'
BT = 'A4 2 C5 1 A4 1 | G4 3 E4 1 / F4 1.5 G4 .5 A4 1 D4 1 | F4 3 r 1 / Bb4 2 A4 1 G4 1 | A4 2 F4 1 C4 1 / D4 1 E4 1 F4 1 G4 1 | A4 3 r 1'
BH = 'F 4 | C/E 4 | Dm 4 | Bb 4 | Gm 4 | F/A 4 | Bb 2 Gm 2 | A7sus4 2 A 2'
HORN = 'A3 2 F3 2 | A3 2 C4 2 / D4 2 Bb3 2 | C#4 3 E4 1 / F4 2 D4 2 | D4 2 F4 2 / Eb4 3 Bb3 1 | C#4 1 E4 1 D4 2'
def forms():
    F = Form('title', 72, 144); A, B, G = prog(CH), prog(BH), prog('Dm 4 | BbM7 4 | Gm 4 | A7 4')
    mb = T(F, 'box', 'mbox', -2); mb.tune(0, TUNE, .62, oct=1, leg=False, ring=5)
    for b, n in [(3, 'A5'), (7, 'C6'), (11, 'D6'), (15, 'A5'), (19, 'A5'), (23, 'F6'), (27, 'G5')]: mb.note(b, 1, n, .3, ring=4)
    mb.tune(64 + 32, 'D6 .5 A5 .5 F5 .5 A5 .5 ' * 4 + 'D6 .5 Bb5 .5 G5 .5 Bb5 .5 ' * 2 + 'C#6 .5 A5 .5 E5 .5 A5 .5 ' * 2 + 'D6 .5 A5 .5 F5 .5 A5 .5 ' * 2 + 'D6 .5 A5 .5 F5 .5 A5 .5 ' * 2 + 'Eb6 .5 Bb5 .5 G5 .5 Bb5 .5 ' * 2 + 'C#6 .5 A5 .5 G5 .5 A5 .5 D6 1 r 1', .38, leg=False, ring=3)
    mb.tune(128, 'r 2 D6 1.5 F6 .5 | E6 1 D6 1 r 2 | r 2 D6 1.5 F6 .5 | E6 2 C#6 2', .42, leg=False, ring=5)
    hp = T(F, 'harp', 'charp', -6); P = [0, 2, 4, 3, 5, 4, 3, 2]
    arp(hp, 0, A, 38, 74, [(0, 2), None, None, None, 3, None, None, None], .5, .45, ring=5); arp(hp, 32, A, 38, 79, P, .5, .5); arp(hp, 64, B, 38, 81, [0, 1, 2, 3, 4, 5, 4, 3], .5, .55); arp(hp, 96, A, 38, 86, [0, 2, 3, 4, 5, 6, 5, 4], .5, .62); arp(hp, 128, G, 38, 79, P, .5, .42)
    dl = T(F, 'dulcimer', 'dulc', -10); arp(dl, 32, A, 62, 86, [None, None, 3, None, None, 2, None, 4], .5, .45, ring=2); arp(dl, 96, A, 62, 89, [3, 1, 2, 0], .25, .42, ring=1)
    fl = T(F, 'flute', 'fl', -4); fl.tune(32, TUNE, .58); fl.tune(96, TUNE, .62, oct=1); fl.tune(64 + 16, 'r 2 D5 1 E5 1 | F5 2 A5 1 F5 1 | r 4 | E5 2 C#5 2', .42)
    vc = T(F, 'cello', 'vcs', -3, pan=.15); vc.tune(64, BT, .62); vc.tune(32, 'r 4 | r 2 A3 1 C4 1 | D4 3 Bb3 1 | A3 2 G3 2 | F3 3 A3 1 | D4 3 A3 1 | Bb3 3 G3 1 | A3 2 D3 2', .42); vc.tune(128, 'F4 3 E4 1 | D4 3 C4 1 | Bb3 3 A3 1 | G3 2 A3 2', .45)
    vs = T(F, 'violins', 'vlns', -5); pad(vs, 80, B[4:] and [(b - 16, d, p, r) for b, d, p, r in B[4:]], 65, 79, 2, .4); vs.tune(96, TUNE, .74); vs.swell((0, 1), (80, .7), (95, 1), (120, 1.08), (128, .9), (143, .8))
    v2 = T(F, 'violins2', 'vlns', -10, pan=-.12); pad(v2, 96, A, 62, 77, 2, .55); pad(v2, 128, G, 62, 74, 2, .35)
    va = T(F, 'violas', 'vlas', -9); pad(va, 16, [(b - 16, d, p, r) for b, d, p, r in A[4:]], 55, 69, 2, .3); pad(va, 32, A, 55, 69, 2, .4); pad(va, 64, B, 57, 72, 3, .42); pad(va, 96, A, 53, 69, 2, .6); pad(va, 128, G, 55, 69, 2, .38)
    cs = T(F, 'cellos', 'vcs', -9); pad(cs, 16, [(b - 16, d, p, r) for b, d, p, r in A[4:]], 45, 57, 1, .28); bassline(cs, 32, A, 43, .38); bassline(cs, 64, B, 41, .42); bassline(cs, 96, A, 41, .62); bassline(cs, 128, G, 43, .38)
    cb = T(F, 'bass', 'cb', -3); bassline(cb, 96, A, 31, .6); bassline(cb, 128, G, 31, .36); bz = T(F, 'basspluck', 'cb_pz', -3); bassline(bz, 32, A, 31, .5, [(0, 2, 0), (2, 1.5, 7)]); bassline(bz, 64, B, 31, .5, [(0, 2, 0), (2, 1, 7), (3, 1, 12)])
    hn = T(F, 'horns', 'hn', -9); hn.tune(96, HORN, .6); hn.tune(80, 'D4 4 | C4 4 | Bb3 4 | A3 4', .35)
    ch = T(F, 'choir', 'choir', -13); pad(ch, 96, A, 57, 74, 3, .55); oo = T(F, 'ooh', 'ooh', -16); pad(oo, 64, B, 60, 74, 2, .4); pad(oo, 128, G, 57, 69, 2, .35)
    be = T(F, 'bells', 'glk', -12); be.tune(96, 'D6 4 | A6 4 | Bb6 4 | A6 4 | D6 4 | D7 4 | Bb6 4 | A6 2 D6 2', .5, leg=False, ring=4); tb = T(F, 'chime', 'tbell2', -11); [tb.note(b, 4, n, .5, ring=8) for b, n in [(0, 'D4'), (96, 'D4'), (112, 'D5'), (128, 'D4')]]
    d = drums(F, -5); d.beat(96, 'X....... x...x... ' * 7 + 'X...x...xxxxX...', 'boom', .25, .6); d.beat(96, '....x.x.....x.x. ' * 7 + '....x.x.xxxxx...', 'frame', .25, .5); d.hit(96, 'splash', .45); d.hit(96, 'rise4', .45); d.hit(112, 'splash', .4); d.beat(96, 'x.o.x.o.x.o.x.oo' * 8, 'shake', .25, .5)
    return dict(meta=dict(bar=4), loops=[(F, dict(lufs=-17, master=[('ls', 100, 1.5), ('hs', 4500, 2)]))])
