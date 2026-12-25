# desk.py: where each player sits and how they are miked, and small helpers for writing parts (chords, arpeggios, strings that
# move by the smallest step). Used by the scores.
from engine import *
import engine
CC = 'Chordophones/Composite Chordophones/'; MM = 'Membranophones/Struck Membranophones/'; SI = 'Idiophones/Struck Idiophones/'; P1 = '/home/claude/sgossner/vsco-2-ce/VSCO 1 Percussion/'
SEAT = {
 'vlns': dict(pan=-.38, eq=[('hp', 170), ('pk', 2600, -2.5, .9), ('hs', 8000, -2)], send={'hall': -7}), 'vlns_sp': dict(pan=-.35, eq=[('hp', 170), ('pk', 3000, -2, .8)], send={'hall': -9}), 'vlns_pz': dict(pan=-.35, eq=[('hp', 170)], send={'hall': -9}), 'vlns_tr': dict(pan=-.38, eq=[('hp', 180), ('hs', 7000, -3)], send={'hall': -7}),
 'vlas': dict(pan=.12, eq=[('hp', 120), ('pk', 2400, -2, .9)], send={'hall': -8}), 'vlas_sp': dict(pan=.1, eq=[('hp', 120)], send={'hall': -10}), 'vlas_tr': dict(pan=.12, eq=[('hp', 120)], send={'hall': -8}), 'vlas_pz': dict(pan=.12, eq=[('hp', 120)], send={'hall': -9}),
 'vcs': dict(pan=.36, eq=[('hp', 55), ('pk', 260, -1.5, .8), ('hs', 6000, -2)], send={'hall': -9}), 'vcs_sp': dict(pan=.32, eq=[('hp', 55), ('pk', 300, -1.5, .8)], send={'hall': -11}), 'vcs_tr': dict(pan=.36, eq=[('hp', 60)], send={'hall': -9}), 'vcs_pz': dict(pan=.34, eq=[('hp', 55)], send={'hall': -10}),
 'cb': dict(pan=.22, eq=[('hp', 36), ('pk', 220, -2, .8), ('lp', 5000)], send={'hall': -14}, width=.6), 'cb_sp': dict(pan=.2, eq=[('hp', 36)], send={'hall': -14}, width=.6), 'cb_pz': dict(pan=.15, eq=[('hp', 36), ('pk', 900, 1.5, .8)], send={'hall': -15}, width=.6),
 'vn': dict(pan=-.14, eq=[('hp', 190), ('pk', 3200, -3, .9), ('hs', 9000, -2)], send={'hall': -7}, width=.7), 'vc': dict(pan=.14, eq=[('hp', 65), ('pk', 2800, -2, .9)], send={'hall': -7}),
 'fl': dict(pan=.08, eq=[('hp', 230), ('hs', 8000, -2)], send={'hall': -7}, width=.6), 'fl_x': dict(pan=.08, eq=[('hp', 230)], send={'hall': -7}, width=.6), 'rec_a': dict(pan=.05, eq=[('hp', 300), ('pk', 1800, -1.5, 1)], send={'hall': -6}, width=.6), 'rec_t': dict(pan=.05, eq=[('hp', 230)], send={'hall': -6}, width=.6), 'rec_b': dict(pan=.05, eq=[('hp', 150)], send={'hall': -6}, width=.6),
 'oca': dict(pan=.05, eq=[('hp', 230)], send={'hall': -5}, width=.6), 'cl': dict(pan=.16, eq=[('hp', 130)], send={'hall': -8}, width=.6), 'bn': dict(pan=.22, eq=[('hp', 60)], send={'hall': -9}, width=.6), 'ob': dict(pan=-.05, eq=[('hp', 230), ('pk', 1200, -2, 1)], send={'hall': -7}), 'eh': dict(pan=.05, eq=[('hp', 170)], send={'hall': -6}),
 'hn': dict(pan=-.24, eq=[('hp', 80), ('hs', 5000, -1)], send={'hall': -4}), 'tb': dict(pan=.3, eq=[('hp', 60)], send={'hall': -6}), 'tb_st': dict(pan=.3, eq=[('hp', 60)], send={'hall': -8}), 'hn_st': dict(pan=-.24, eq=[('hp', 80)], send={'hall': -6}), 'tp': dict(pan=.12, eq=[('hp', 180), ('hs', 6000, -2)], send={'hall': -6}), 'tp_st': dict(pan=.12, eq=[('hp', 180), ('hs', 6000, -2)], send={'hall': -8}), 'tu': dict(pan=.2, eq=[('hp', 36)], send={'hall': -9}), 'tu_st': dict(pan=.2, eq=[('hp', 36)], send={'hall': -10}),
 'charp': dict(pan=-.42, eq=[('hp', 70), ('pk', 300, -2, .8), ('hs', 5000, 1.5)], send={'hall': -9}), 'fharp': dict(pan=.3, eq=[('hp', 70), ('pk', 280, -2, .8), ('hs', 5000, 1.5)], send={'hall': -9}), 'stein': dict(pan=-.05, eq=[('hp', 40), ('pk', 320, -2, .8), ('hs', 6000, 1)], send={'hall': -10}),
 'mbox': dict(pan=-.12, eq=[('hp', 300)], send={'hall': -8, 'glass': -16}), 'cele': dict(pan=-.3, eq=[('hp', 250)], send={'hall': -8}), 'glk': dict(pan=.35, eq=[('hp', 500), ('hs', 6000, -4), ('lp', 9500)], send={'hall': -8}), 'hch': dict(pan=.3, eq=[('hp', 250), ('lp', 7000)], send={'hall': -6}), 'vib_b': dict(pan=-.1, eq=[('hp', 150)], send={'glass': -7}), 'glass': dict(pan=.1, eq=[('hp', 300)], send={'glass': -7}),
 'tbell': dict(pan=-.3, eq=[('hp', 90)], send={'big': -5}), 'tbell2': dict(pan=-.3, eq=[('hp', 90)], send={'big': -5}), 'dulc': dict(pan=.38, eq=[('hp', 140), ('hs', 6000, -1)], send={'hall': -10}), 'nylon': dict(pan=-.2, eq=[('hp', 75), ('pk', 250, -1.5, .8), ('hs', 5000, 2)], send={'small': -12, 'hall': -13}), 'steel': dict(pan=.35, eq=[('hp', 110), ('pk', 250, -2, .8)], send={'small': -12, 'hall': -15}),
 'choir': dict(pan=0, eq=[('hp', 160), ('pk', 700, -1.5, .8), ('hs', 5000, -3)], send={'big': -4}, width=1.3), 'ooh': dict(pan=0, eq=[('hp', 160), ('hs', 5000, -3)], send={'big': -4}, width=1.3), 'kal': dict(pan=-.15, eq=[('hp', 140), ('hs', 2600, -6), ('lp', 5000)], send={'hall': -8}), 'psal': dict(pan=-.1, eq=[('hp', 300), ('pk', 3000, -3, 1), ('hs', 7000, -3)], send={'hall': -6}), 'psal_p': dict(pan=.3, eq=[('hp', 200)], send={'hall': -8}),
 'dan': dict(pan=.2, eq=[('hp', 110)], send={'hall': -9}), 'dan_v': dict(pan=.05, eq=[('hp', 110)], send={'hall': -8}), 'marim': dict(pan=.25, eq=[('hp', 60)], send={'hall': -10}), 'rorg': dict(pan=0, eq=[('hp', 60)], send={'hall': -8}), 'rorg_f': dict(pan=0, eq=[('hp', 60)], send={'big': -8}), 'porg': dict(pan=0, eq=[('hp', 45)], send={'big': -8}), 'porg_l': dict(pan=0, eq=[('hp', 45), ('hs', 5000, -2)], send={'big': -8}), 'ped': dict(eq=[('hp', 28), ('lp', 2500)], send={'big': -14}, width=.5), 'ped_l': dict(eq=[('hp', 28)], send={'big': -12}, width=.5),
 'acc': dict(pan=.2, eq=[('hp', 130), ('pk', 2500, -2, .9)], send={'hall': -9}), 'conc': dict(pan=-.1, eq=[('hp', 130), ('pk', 2500, -2, .9)], send={'hall': -8}), 'pno': dict(pan=.1, eq=[('hp', 60)], send={'small': -8, 'hall': -14}), 'bass': dict(eq=[('hp', 38)], send={'small': -20}, width=.3),
 'strum': dict(pan=.3, eq=[('hp', 100), ('hs', 5000, -5)], send={'small': -12, 'hall': -14}), 'hpsi': dict(pan=.25, eq=[('hp', 90)], send={'hall': -10}), 'whis': dict(pan=0, eq=[('hp', 400), ('hs', 7000, -3)], send={'hall': -6}), 'shaku': dict(pan=0, eq=[('hp', 200)], send={'big': -7}), 'harm': dict(pan=.1, eq=[('hp', 200), ('pk', 2800, -4, .8), ('hs', 4000, -10)], send={'hall': -8}), 'fid': dict(pan=-.1, eq=[('hp', 200), ('pk', 3000, -2.5, .9)], send={'hall': -9}),
}
KIT = {
 'boom': dict(f=MM + 'Bass Drum 1/*hit*', g=3, len=4), 'thud': dict(f=MM + 'Bass Drum 2/bassdrum_hit_*', g=2, len=4), 'frame': dict(f=MM + 'Frame Drum/HDrumL_Hit_*', g=0, pan=-.2), 'framel': dict(f=MM + 'Frame Drum/HDrumL_Hit_*', g=2, tune=-5, pan=.1), 'frames': dict(f=MM + 'Frame Drum/HDrumS_Hit_*', g=-2, pan=.3), 'tap': dict(f=MM + 'Frame Drum/HDrumS_HitMuted*', g=-6, pan=.35), 'tapl': dict(f=MM + 'Frame Drum/HDrumL_HitMuted*', g=-4, pan=-.3),
 'doum': dict(f=MM + 'Darbuka/Darbuka_1*', g=0, pan=.1), 'tek': dict(f=MM + 'Darbuka/Darbuka_3*', g=-4, pan=.25), 'ka': dict(f=MM + 'Darbuka/Darbuka_4*', g=-6, pan=-.15), 'slap': dict(f=MM + 'Darbuka/Darbuka_5*', g=-4, pan=.2),
 'giant': dict(f=P1 + 'drums/other/ethnic/giant/mallet/*hit*', g=3, pan=-.15), 'giants': dict(f=P1 + 'drums/other/ethnic/giant/sticks/*hit*', g=1, pan=.2), 'gianth': dict(f=P1 + 'drums/other/ethnic/giant/hand/*hit*', g=0, pan=.25), 'taiko': dict(f=P1 + 'drums/other/ethnic/giant/mallet/*hit*', g=3, tune=-7, pan=.2, len=4), 'rim': dict(f=P1 + 'drums/other/ethnic/giant/EthnicLargeStick_rimshot*', g=-5, pan=.35),
 'tomh': dict(f=MM + 'Legacy Toms/tenor_higher/*', g=-1, pan=-.35), 'toml': dict(f=MM + 'Legacy Toms/tenor_lower/*', g=0, pan=.35), 'snare': dict(f=MM + 'Snare Drum, Rope Tension/Low/*sn*', g=-3, pan=-.05), 'march': dict(f=MM + 'Legacy Snares/drum3_marching/snare3_[fmp]*', g=-4, pan=-.1),
 'crash': dict(f=SI + 'Clash Cymbals 1/*', g=-5, pan=.25), 'ride': dict(f=SI + 'Suspended Cymbal 1/susCymb1_hit_stick*', g=-12, pan=.35), 'splash': dict(f=SI + 'Suspended Cymbal 1/susCymb1_hit_[fmp]*', g=-6, pan=-.3), 'rise2': dict(f=SI + 'Suspended Cymbal 1/susCymb1_cresc_2s*', g=-8, lead=2.0, pan=-.2), 'rise4': dict(f=SI + 'Suspended Cymbal 1/susCymb1_cresc_4s*', g=-8, lead=4.0, pan=.2),
 'gong': dict(f=SI + 'Gong 1/gong_[fmp]*', g=-2, pan=-.1, len=9), 'shake': dict(f=SI + 'Shaker, Small/*_ShakerDouble_*', g=-14, pan=.45), 'shaked': dict(f=SI + 'Shaker, Small/*HighFaster*', g=-13, pan=.45), 'sleigh': dict(f=SI + 'Sleigh Bells/Sleighbells_Hit*', g=-13, pan=-.45), 'tamb': dict(f=SI + 'Tambourine 1/Tamb1_Hit*', g=-12, pan=-.4), 'wood': dict(f=SI + 'Woodblock/*', g=-10, pan=.4), 'clap': dict(f=SI + 'Claps/Clap_rr*', g=-6, pan=0), 'anvil': dict(f=SI + 'Anvil/Anvil_Hit1*', g=-10, pan=.3), 'clav': dict(f=SI + 'Claves/Claves*', g=-14, pan=-.4), 'tri': dict(f=SI + 'Triangles/Triangle3_Hit_*', g=-14, pan=.5), 'slit': dict(f=SI + 'Slit Drum/*', g=-6, pan=-.3), 'cajon': dict(f=SI + 'Cajon/*', g=-3), 'mark': dict(f=SI + 'Bell Tree/Stroke/*', g=-14, pan=.3), 'brake': dict(f=SI + 'Brake Drum/*', g=-12, pan=-.35),
}
def T(F, name, ins, gain=0, **k):
    o = dict(SEAT.get(ins, {}) if isinstance(ins, str) else dict(eq=[('hp', 34)], send={'hall': -12, 'small': -14})); o.update(k); return F.add(name, ins, gain=gain, **o)
def drums(F, gain=0, name='drums', **k): return T(F, name, KIT, gain, loose=k.pop('loose', 5), **k)

Q = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11), 'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), 'add9': (0, 4, 7, 14), 'madd9': (0, 3, 7, 14), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'm9': (0, 3, 7, 10, 14), '5': (0, 7), 'aug': (0, 4, 8), 'M9': (0, 4, 7, 11, 14), 'm7b5': (0, 3, 6, 10), '7sus4': (0, 5, 7, 10), '9': (0, 4, 7, 10, 14), '7b9': (0, 4, 7, 10, 13)}
def chord(c):
    c, _, b = c.partition('/'); m = re.fullmatch(r'([A-G][#b]?)(.*)', c); r = midi(m[1] + '0') % 12; pcs = [(r + i) % 12 for i in Q[m[2]]]; return pcs, (midi(b + '0') % 12 if b else r)
def prog(s):      # "Dm 4 | Bb 2 C 2" to [(beat, length, pitch classes, bass)]
    w = s.replace('|', ' ').split(); out = []; b = 0
    for i in range(0, len(w), 2): d = float(w[i + 1]); p, r = chord(w[i]); out.append((b, d, p, r)); b += d
    return out
def voices(pr, lo, hi, n=3, wide=False):      # each chord laid out so that every voice moves as little as it can
    import itertools; out = []; prev = None
    for b, d, pcs, r in pr:
        cand = [m for m in range(lo, hi + 1) if m % 12 in pcs]; best = None
        for v in itertools.combinations(cand, n):
            sp = np.diff(v)
            if len(sp) and (sp.min() < 3 and n < 4 or sp.max() > (12 if wide else 9)): continue
            miss = len(set(pcs[:3]) - {m % 12 for m in v}) if n >= 3 else len({pcs[min(1, len(pcs) - 1)]} - {m % 12 for m in v}); c = miss * 7 + (sum(abs(a - q) for a, q in zip(v, prev)) if prev else abs(np.mean(v) - (lo + hi) / 2) * n) + .15 * abs(np.mean(v) - (lo + hi) / 2) * n
            if best is None or c < best[0]: best = (c, v)
        v = best[1] if best else tuple(cand[:n]); prev = v; out.append((b, d, v))
    return out
def pad(t, at, pr, lo, hi, n=3, v=.45, tie=True, shape=.08, wide=False):      # held chords; a voice that stays on its note is one long note
    V = voices(pr, lo, hi, n, wide)
    for i in range(n):
        run = None
        for b, d, vs in V:
            if run and tie and vs[i] == run[2] and run[1] + d <= 8: run[1] += d
            else:
                if run: t.note(at + run[0], run[1], run[2], v, leg=run[0] > 0, shape=shape)
                run = [b, d, vs[i]]
        t.note(at + run[0], run[1], run[2], v, leg=run[0] > 0, shape=shape)
    return V
def bassline(t, at, pr, lo, v=.55, pat=None):      # pat: [(beat in chord, length, step)]: 0 root, 7 fifth, 12 octave
    for b, d, pcs, r in pr:
        root = lo + (r - lo) % 12; fifth = root + (7 if (r + 7) % 12 in pcs or len(pcs) < 3 else 6 if (r + 6) % 12 in pcs else 12)
        for (q, l, s) in pat or [(0, d, 0)]:
            if q < d - 1e-6: t.note(at + b + q, min(l, d - q), {0: root, 7: fifth, 12: root + 12, -5: fifth - 12}[s], v * (1 if q == 0 else .88), leg=False)
def arp(t, at, pr, lo, hi, pat, step=.5, v=.5, ring=2.5, n=5, acc=2):      # pat: numbers into the chord laid out from low to high; '.' rests
    for b, d, pcs, r in pr:
        ns = [m for m in range(lo, hi + 1) if m % 12 in pcs]; k = min(ns, key=lambda m: (m % 12 != r, m)); ns = ns[ns.index(k):] if k - lo < 9 else ns
        for i in range(int(round(d / step))):
            p = pat[int(round(b / step) + i) % len(pat)]
            if p is None: continue
            for q in (p if isinstance(p, tuple) else (p,)): t.note(at + b + i * step, step, ns[min(q, len(ns) - 1)], v * (1 if i % acc == 0 else .84), ring=ring)
def stab(t, at, text, notes, v=.7, step=.25, d=.2):
    for i, c in enumerate(text.replace(' ', '').replace('|', '')):
        if c != '.':
            for m in notes(at + i * step) if callable(notes) else notes: t.note(at + i * step, d, m, v + (.18 if c == 'X' else 0))
def ost(t, at, pr, lo, hi, fig, step=.25, v=.55, d=None, acc=4):      # a running figure that follows the chords: fig of numbers into chord notes
    for b, dd, pcs, r in pr:
        ns = [m for m in range(lo, hi + 1) if m % 12 in pcs]
        for i in range(int(round(dd / step))):
            p = fig[int(round(b / step) + i) % len(fig)]
            if p is None: continue
            t.note(at + b + i * step, d or step * .8, ns[p % len(ns)] + 12 * (p // len(ns)), v * (1.18 if i % acc == 0 else .9 if i % 2 == 0 else .8))
def stems(F, lufs=None):      # how loud each player is while playing, beside the loudest
    m = max(F.stems.values()); print(F.name, f'{F.n / SR:.1f}s', ' '.join(f'{k}:{v - m:.0f}' for k, v in sorted(F.stems.items(), key=lambda q: -q[1])))
