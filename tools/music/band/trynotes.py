# trynotes.py: every instrument plays a scale through its whole range, and each note's pitch, start and loudness is measured.
import sys; from desk import *; sys.path.insert(0, WORK); from index import f0
R = {'vlns': (55, 86), 'vlas': (48, 79), 'vcs': (36, 72), 'cb': (28, 52), 'vn': (55, 93), 'fl': (60, 93), 'rec_a': (65, 88), 'rec_t': (60, 83), 'rec_b': (53, 76), 'oca': (69, 84), 'cl': (50, 86), 'bn': (36, 70), 'hn': (38, 69), 'tb': (36, 65), 'tp': (55, 82), 'tu': (30, 55), 'psal': (70, 89), 'charp': (38, 90), 'fharp': (40, 90), 'stein': (36, 90), 'mbox': (60, 98), 'cele': (60, 96), 'dulc': (50, 86), 'nylon': (40, 82), 'choir': (48, 79), 'ooh': (48, 79), 'vc': (36, 76), 'ob': (58, 86), 'eh': (52, 78), 'kal': (59, 82), 'dan': (47, 82), 'dan_v': (47, 82), 'marim': (41, 90), 'glk': (79, 105), 'hch': (60, 94), 'vib_b': (57, 86), 'glass': (72, 88), 'rorg': (38, 86), 'porg_l': (36, 84), 'ped_l': (26, 50), 'vlns_sp': (55, 86), 'vlas_sp': (48, 79), 'vcs_sp': (36, 70), 'cb_sp': (28, 52), 'vlns_pz': (55, 84), 'vcs_pz': (36, 70), 'cb_pz': (28, 52), 'tb_st': (36, 65), 'hn_st': (38, 69), 'tp_st': (55, 82), 'tu_st': (34, 55), 'vlns_tr': (55, 86), 'vcs_tr': (36, 72), 'vlas_tr': (48, 79), 'acc': (48, 84), 'conc': (48, 84), 'steel': (45, 80), 'whis': (72, 96), 'shaku': (60, 84), 'fid': (56, 90), 'strum': (50, 80), 'hpsi': (36, 82), 'harm': (55, 90), 'psal_p': (70, 89), 'pno': (36, 88), 'tbell2': (60, 77), 'tbell': (60, 76), 'gtr': (36, 64), 'gtrm': (36, 64)}
def go(ins):
    lo, hi = R[ins]; ks = list(range(lo, hi + 1)); F = Form('t' + ins, 60, len(ks) * 2 + 2); t = F.add('x', ins, send={}, loose=0); held = bank(ins) and KIND.get(ins, 'p') != 'p'
    for i, k in enumerate(ks): t.note(1 + i * 2, 1.2 if held else .9, k, .65, shape=0)
    x = t.render(); m = np.nan_to_num(x.mean(0)); bad = []; L = []; on = []
    for i, k in enumerate(ks):
        a = int((1 + i * 2) * SR); s = m[a + int(.25 * SR):a + int(.8 * SR)] if held else m[a + int(.06 * SR):a + int(.36 * SR)]
        if k < 40: s = m[a + int(.1 * SR):a + int(1.0 * SR)]
        h, c = f0(s, SR, 440 * 2 ** ((k - 69 - 4) / 12), 440 * 2 ** ((k - 69 + 4) / 12)); e = (69 + 12 * np.log2(h / 440) - k) * 100 if h else 999
        L.append(10 * np.log10((m[a:a + SR] ** 2).mean() + 1e-12)); w = np.sqrt(np.maximum(uniform_filter1d(m[a - int(.3 * SR):a + SR] ** 2, 480), 0)); on.append(np.argmax(w > .5 * w.max()) / SR * 1000 - 300)
        if abs(e) > 18 and c > .8: bad.append((k, int(e)))
        elif not h or c < .5: bad.append((k, '?'))
    L = np.array(L); return f'{ins:8} level {np.median(L):.0f} spread {L.min() - np.median(L):.0f}..{L.max() - np.median(L):+.0f}  half-way up at {np.median(on):.0f} ms ({min(on):.0f}..{max(on):.0f})  off pitch: {bad[:9]}'
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(go, sys.argv[1:] or list(R)): print(r, flush=True)
