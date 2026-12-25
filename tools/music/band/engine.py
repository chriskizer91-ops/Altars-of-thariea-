# engine.py (Dec 25, 2026): the band that plays the soundtrack. Christopher: "The music isn't working but you Opus 5.6 can make
# better music" ... "It sounded bad".
#
# It plays written notes on recordings of real instruments (VSCO 2 CE and VCSL, both by Versilian Studios / Sam Gossner and
# friends, both CC0; the organ by Simon Dalzell of Ivy Audio), with a few colours those don't have (choir, celesta, music box,
# dulcimer...) from the MuseScore General sound font (MIT). The recordings are not kept in this repo: index.py measures them and
# writes raw.json into the work folder ($BAND, /home/claude/work/band).
#
# A Form is one loop: a tempo, a number of beats, and tracks. Everything wraps round the loop's end (tails, echo, compressor), so
# the end runs into the start with nothing to hear.
import os, re, json, glob, subprocess, hashlib, numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000
WORK = os.environ.get('BAND', '/home/claude/work/band')
SF3 = '/usr/share/sounds/sf3/MuseScore_General.sf3'
V1 = '/home/claude/sgossner/vsco-2-ce/'; V2 = '/home/claude/sgossner/vcsl/'
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    m = re.fullmatch(r'([A-Ga-g])([#b]*)(-?\d)', s); return N[m[1].upper()] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)

# ------------------------------------------------------------------ the instruments
OFF = dict(vn=0, harp=0, charp=0, pno=0, stein=0, tbell2=0, porg_l=0, ped_l=0)      # how file names count octaves (12 for the rest)
LAY = [(r'_v(?:l)?(\d)', int)]
WORD = {'ppp': 0, 'pp': 1, 'quiet': 1, 'soft': 1, 'p': 2, 'mp': 3, 'mf': 4, 'mf1': 4, 'medium': 4, 'med': 4, 'normal': 4, 'f': 6, 'f1': 6, 'loud': 6, 'ff': 7, 'ff1': 7, 'fff': 8, 'fff1': 8, 'mp1': 3, 'mp2': 3, 'pp1': 1, 'pp2': 1, 'mf2': 4}
def layer(f):
    m = re.search(r'_vl?(\d)', f)
    if m: return int(m[1])
    for w in re.split(r'[_\-.]', f.lower()):
        if w in WORD: return WORD[w]
    m = re.search(r'(loud|medium|quiet)', f); return WORD[m[1]] if m else 4
# kind: s held (sections), o held (one player), p plucked or struck. a: how much of a slow start may be kept (seconds)
KIND = {}
for k in 'vlns vlas vcs cb vlns_tr vlas_tr vcs_tr cb_tr'.split(): KIND[k] = 's'
for k in 'vn fl fl_x fl_nv cl bn bn_s hn hn_m tb tb_v tp tp_v tu org org_l rec_a rec_t rec_b rec_s oca rorg rorg_f porg porg_l ped ped_l psal glass harm vib_b'.split(): KIND[k] = 'o'
class Smp: pass
_raw = None; _ban = {}; _wav = {}
def wav(path):
    if path not in _wav:
        x, sr = sf.read(path, dtype='float32', always_2d=True); x = x.T
        if len(x) == 1: x = np.vstack([x, x])
        # the two microphones evened out, so nothing leans to one side by accident
        r = np.sqrt((x ** 2).mean(1) + 1e-12); x = x * (r.mean() / r)[:, None] if r.min() > r.max() * .2 else np.vstack([x[r.argmax()]] * 2)
        if (x[0] * x[1]).mean() < .3 * r.mean() ** 2: x = x[int(r.argmax())][None].repeat(2, 0)      # two microphones that fight each other vanish on a phone's one speaker: keep one
        _wav[path] = (x.astype('float32'), sr)
    return _wav[path]
import pickle, atexit
_pf = f'{WORK}/prep.pkl'; _pre = pickle.load(open(_pf, 'rb')) if os.path.exists(_pf) else {}; _new = {}
def _keep():
    if _new:
        d = pickle.load(open(_pf, 'rb')) if os.path.exists(_pf) else {}; d.update(_new); t = f'{_pf}.{os.getpid()}'; pickle.dump(d, open(t, 'wb')); os.replace(t, _pf)
atexit.register(_keep)
def prep(path, mid, lay, held):      # (measured once, then remembered)
    s = Smp(); k = (path, held)
    if k not in _pre: _pre[k] = _new[k] = {q: (float(v) if isinstance(v, np.floating) else int(v) if isinstance(v, np.integer) else v) for q, v in vars(prep1(path, held)).items()}
    s.__dict__.update(_pre[k]); s.mid = mid; s.lay = lay; return s
def prep1(path, held):
    s = Smp(); s.pk = float(np.abs(wav(path)[0]).max()); mid = lay = 0; s.path = path; s.mid = mid; s.lay = lay; x, sr = wav(path); s.sr = sr; m = np.abs(x).mean(0); w = max(1, int(.012 * sr))
    e = np.sqrt(np.maximum(uniform_filter1d((x.astype(float) ** 2).mean(0), w), 0)); pk = e.max(); s.n = x.shape[1]
    a = np.argmax(e > pk * .02)
    if held:
        b = e[int(a):int(a + 4 * sr)]; ref = np.percentile(b, 70); q = int(np.argmax(e > ref * .62)); ref = s.ref = np.sqrt((e[q:q + int(1.1 * sr)] ** 2).mean())
        s.on = max(0, a - int(.004 * sr)); s.t25 = int(np.argmax(e > ref * .25)); es = uniform_filter1d(e, int(.05 * sr)); s.t60 = int(np.argmax(es > ref * .72)); s.t90 = int(np.argmax(es > ref * .9))
        tail = np.where(e > ref * .4)[0]; s.end = int(tail[-1])      # where it starts to die away
    else:
        s.on = max(0, int(np.argmax(e > pk * .08)) - int(.003 * sr)); s.t60 = s.t90 = s.t25 = int(np.argmax(e > pk * .6)); s.on = max(s.on, s.t60 - int(.03 * sr)); s.ref = np.sqrt((e[s.t60:s.t60 + int(.25 * sr)] ** 2).mean()); s.end = s.n
    return s
def gm(prog, bank=0, lo=36, hi=96, step=3, vels=(45, 100), secs=7.0):
    # the sound font's own instruments, turned into recordings the same engine plays
    d = f'{WORK}/gm/{bank}-{prog}'; os.makedirs(d, exist_ok=True); out = []; ks = list(range(lo, hi + 1, step))
    if not os.path.exists(f'{d}/done'):
        import struct
        def vl(n):
            b = [n & 127]; n >>= 7
            while n: b.insert(0, n & 127 | 128); n >>= 7
            return bytes(b)
        for v in vels:
            tr = b''; tr += vl(0) + bytes([0xB0, 0, bank]) + vl(0) + bytes([0xC0, prog]); gap = 0
            for k in ks: tr += vl(gap) + bytes([0x90, k, v]) + vl(int(secs * 960)) + bytes([0x80, k, 0]); gap = int(1.5 * 960)
            tr += vl(2000) + b'\xff\x2f\0'; mid = b'MThd' + struct.pack('>IHHH', 6, 0, 1, 480) + b'MTrk' + struct.pack('>I', len(tr)) + tr; open(f'{d}/a.mid', 'wb').write(mid)
            subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '0.8', '-r', str(SR), '-F', f'{d}/a.wav', SF3, f'{d}/a.mid'], capture_output=True, check=True)
            x, _ = sf.read(f'{d}/a.wav', dtype='float32', always_2d=True); g = int((secs + 1.5) * SR)
            for i, k in enumerate(ks): sf.write(f'{d}/{k}_{v}.wav', x[i * g:i * g + g], SR, subtype='FLOAT')
        os.remove(f'{d}/a.wav'); open(f'{d}/done', 'w').write('1')
    for v in vels:
        for k in ks: out.append((f'{d}/{k}_{v}.wav', k, v))
    return out
GM = {      # name: (program, held, lowest, highest)
 'choir': (52, 's', 43, 84), 'ooh': (53, 's', 43, 84), 'cele': (8, 'p', 48, 100), 'mbox': (10, 'p', 48, 102), 'dulc': (15, 'p', 40, 90), 'acc': (21, 'o', 41, 88), 'conc': (23, 'o', 41, 88), 'nylon': (24, 'p', 36, 88),
 'steel': (25, 'p', 36, 88), 'vc': (42, 'o', 34, 80), 'va': (41, 'o', 46, 86), 'ob': (68, 'o', 56, 90), 'eh': (69, 'o', 50, 82), 'pan': (75, 'o', 55, 90), 'shaku': (77, 'o', 55, 88), 'whis': (78, 'o', 60, 98), 'fid': (110, 'o', 54, 94),
 'gtr': (30, 'o', 28, 76), 'gtrm': (28, 'p', 28, 64), 'bass': (33, 'p', 24, 55), 'gbell': (14, 'p', 48, 84), 'pad': (89, 's', 36, 84), 'sitar': (104, 'p', 40, 84), 'banjo': (105, 'p', 40, 84), 'koto': (107, 'p', 40, 84), 'picc': (72, 'o', 70, 102)}
CENTS = {'dulc': 25}
LATE = dict(vlns=-60, vlas=-40, vcs=-25, cb=-20, vlns_tr=-70, vlas_tr=-80, vcs_tr=-60, cb_tr=-50, vlns_sp=-14, vlas_sp=-14, vcs_sp=-16, cb_sp=-16, vlns_pz=-8, vcs_pz=-10, cb_pz=-12, tb_st=-14, hn_st=-14, tp_st=-10, tu_st=-12, cl=-20, tu=-35, glass=-60, vc=-40, fid=-50, psal=-40, hn=-15, tb=-10, ped=-35, ped_l=-35, porg=-25, porg_l=-25, choir=-60, ooh=-20, shaku=-30, ob=-10, fl=-10, vn=-15)      # how late each one speaks (ms), so all land together
def bank(ins):
    global _raw
    if ins in _ban: return _ban[ins]
    L = []
    if ins in GM:
        p, k, lo, hi = GM[ins]; KIND[ins] = k
        for f, m, v in gm(p, 0, lo, hi): L.append(prep(f, m + (CENTS.get(ins, 0) / 100 if m < 72 else 0), 2 if v < 70 else 6, k != 'p'))
    else:
        if _raw is None: _raw = json.load(open(f'{WORK}/raw.json'))
        held = KIND.get(ins, 'p') != 'p'
        for r in _raw:
            if r['ins'] != ins or r['peak'] < 2e-3: continue
            if r['nom'] is None:
                if ins in ('org',) or not r['mid']: continue
                t = r['mid']
            else:
                t = r['nom'] + OFF.get(ins, 12)
                if ins == 'tglock': t = r['nom'] + 72
                if r['mid'] and abs(r['mid'] - t) < .6 and r['cf'] > .8: t = r['mid']      # the true pitch, as measured
                elif r['mid'] and abs(r['mid'] - t - 1) < .5 and r['cf'] > .95 and ins in ('glass', 'cl', 'hn'): t = r['mid']
                elif r['mid'] and abs(r['mid'] - t) < 2.5 and r['cf'] > .75 and ins in ('dan', 'dan_v', 'kal', 'mbira'): t = r['mid']
                elif held and r['mid'] and r['cf'] > .9 and abs(abs(r['mid'] - t) - 12) > .7 : continue      # a file that isn't the note it says
            if ins in ('kal', 'mbira') and not (r['mid'] and abs(r['mid'] - t) < 2.5 and r['cf'] > .75): continue
            p = r['file']; L.append(prep(p if p[0] == '/' else V1 + p, t, layer(os.path.basename(p)), held))
    ls = sorted({s.lay for s in L}); B = {l: sorted([s for s in L if s.lay == l], key=lambda s: s.mid) for l in ls}
    B = {l: v for l, v in B.items() if len(v) >= max(len(q) for q in B.values()) * .45}      # a layer with big holes is left out
    _ban[ins] = (sorted(B), B); return _ban[ins]
def pick(B, l, m, rng, last):
    far = lambda q: max(0, min(abs(z.mid - m) for z in B[q]) - 2.5)      # a layer with no note near this one: the nearest layer that has
    if far(l) > 0: l = min(B, key=lambda q: (far(q), abs(q - l)))
    c = B[l]; d = min(abs(s.mid - m) for s in c); near = [s for s in c if abs(s.mid - m) < d + .35]; fresh = [s for s in near if s is not last.get(l)]
    s = (fresh or near)[rng.integers(len(fresh or near))]; last[l] = s; return s

@njit(cache=True, fastmath=True)
def read(x, pos, out, g):
    n = x.shape[1]
    for i in range(len(pos)):
        p = pos[i]; k = int(p); f = p - k
        if k < 1 or k + 2 >= n: continue
        for c in range(2):
            a, b, d, e = x[c, k - 1], x[c, k], x[c, k + 1], x[c, k + 2]
            out[c, i] += g[i] * (b + .5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))))

# ------------------------------------------------------------------ the desk
def biq(kind, f, g=0, q=.707):
    A = 10 ** (g / 40); w = 2 * np.pi * min(f, SR * .49) / SR; c, s = np.cos(w), np.sin(w); al = s / 2 / q
    if kind == 'pk': b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    elif kind == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == 'lp': b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == 'ls': r = 2 * np.sqrt(A) * al; b = [A * (A + 1 - (A - 1) * c + r), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - r)]; a = [A + 1 + (A - 1) * c + r, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - r]
    elif kind == 'hs': r = 2 * np.sqrt(A) * al; b = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r)]; a = [A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r]
    return np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1, a[1] / a[0], a[2] / a[0]]])
@njit(cache=True)
def _run(x, S):
    y = np.empty_like(x); m = S.shape[0]
    for c in range(x.shape[0]):
        z1 = np.zeros(m); z2 = np.zeros(m)
        for i in range(x.shape[1]):
            v = x[c, i] + 1e-18
            for k in range(m):
                o = S[k, 0] * v + z1[k]; z1[k] = S[k, 1] * v - S[k, 4] * o + z2[k]; z2[k] = S[k, 2] * v - S[k, 5] * o; v = o
            y[c, i] = v
    return y
def eq(x, L):
    if not L: return x
    return _run(np.ascontiguousarray(x, dtype=np.float64), np.vstack([biq(*e) for e in L]))
def room(rt, bright=.5, pre=.018, seed=1, early=1.0):
    # an echo made from noise that dies away faster the higher it is, with a few first bounces off the walls
    rng = np.random.default_rng(seed); n = int(SR * min(rt * 1.25, 7)); t = np.arange(n) / SR; out = np.zeros((2, n)); ed = [0, 180, 400, 900, 2000, 4200, 8000, 16000]
    k = [1.05, 1.15, 1.05, 1, .85, .62 + .2 * bright, .38 + .25 * bright]
    for i in range(7):
        s = butter(2, ed[i + 1], 'low', fs=SR, output='sos') if i == 0 else butter(2, [ed[i], ed[i + 1]], 'band', fs=SR, output='sos')
        out += sosfilt(s, rng.standard_normal((2, n))) * 10 ** (-3 * t / (rt * k[i])) * [1, 1, 1, .95, .8, .5 + .3 * bright, .22 + .3 * bright][i]
    out *= np.clip(t / .03, 0, 1) ** .6; p = int(pre * SR); h = np.zeros((2, n + p)); h[:, p:] = out / np.sqrt((out ** 2).sum(1, keepdims=True))
    for c in range(2):
        for j in range(9): d = int(SR * (.007 + .055 * ((j + rng.random()) / 9))); h[c, d] += early * .16 * (1 - j / 11) * rng.choice([-1, 1])
    return eq(h, [('hp', 110)])
ROOMS = {'hall': dict(rt=2.6), 'big': dict(rt=4.6, bright=.35, pre=.03, seed=2), 'small': dict(rt=1.1, bright=.6, pre=.008, seed=3), 'glass': dict(rt=5.5, bright=.95, pre=.04, seed=4)}
_rooms = {}
def wrapconv(x, h):
    n = x.shape[1]; y = fftconvolve(x, h, axes=1)
    while y.shape[1] > n: a, b = y[:, :n].copy(), y[:, n:]; q = min(n, b.shape[1]); a[:, :q] += b[:, :q]; y = np.concatenate([a, b[:, n:]], 1) if b.shape[1] > n else a
    return y
@njit(cache=True)
def squeeze(env, thr, ratio, at, rl, knee):
    g = np.empty(len(env)); s = 0.0
    for i in range(len(env)):
        o = env[i] - thr
        w = 0.0 if o < -knee else (o * (1 - 1 / ratio) if o > knee else (o + knee) ** 2 / (4 * knee) * (1 - 1 / ratio)); k = at if w > s else rl; s = k * s + (1 - k) * w; g[i] = s
    return g
def comp(x, thr=-18, ratio=2, at=.02, rl=.2, knee=4, side=None):
    B = 32; s = side if side is not None else x; m = eq(s, [('hp', 90)]); n = x.shape[1]; k = (n + B - 1) // B; p = np.zeros(k * B); p[:n] = (m ** 2).mean(0); e = 10 * np.log10(p.reshape(k, B).mean(1) + 1e-10)
    g = squeeze(e, thr, ratio, np.exp(-B / SR / at), np.exp(-B / SR / rl), knee); return x * 10 ** (-np.interp(np.arange(n), np.arange(k) * B + B / 2, g) / 20)
def limit(x, top=.84):
    n = int(.004 * SR); need = np.minimum(1, top / np.maximum(np.abs(x).max(0), 1e-9)); g = uniform_filter1d(minimum_filter1d(need, 2 * n + 1), n); return x * g
def loud(x):
    import pyloudnorm; return pyloudnorm.Meter(SR).integrated_loudness(x.T)
def tanh(x, d): return np.tanh(x * d) / np.tanh(d)

# ------------------------------------------------------------------ a loop of music
class Track:
    def __init__(s, form, name, ins, gain=0, pan=0, eq=(), send=None, width=1, comp=None, drive=0, late=0, loose=6, fx=None, layerfix=None):
        s.F = form; s.name = name; s.ins = ins; s.gain = gain; s.pan = pan; s.eq = list(eq); s.send = send or {'hall': -12}; s.width = width; s.comp = comp; s.drive = drive; s.late = late + (LATE.get(ins, 0) if isinstance(ins, str) else 0); s.loose = loose; s.fx = fx; s.notes = []; s.dyn = None
        s.rng = np.random.default_rng(int(hashlib.md5((form.name + name).encode()).hexdigest()[:8], 16)); s.last = {}
    # one held or plucked note. v 0..1; shape: how it swells through its length; leg: slides out of the note before
    def note(s, beat, dur, m, v=.6, leg=False, shape=None, ring=None, bend=None, short=1.0):
        s.notes.append((beat, dur * short, midi(m) if isinstance(m, str) else m, v, leg, shape, ring, bend)); return s
    # a tune: "D5 1.5 E5 .5 | F5 2 r 1" from a beat. Slurred unless a note ends in ' . Louder up high and in the middle of a phrase (split by / )
    def tune(s, beat, text, v=.6, oct=0, leg=True, tr=0, short=None, contour=.10, ring=None, shape=None):
        for ph in text.replace('|', ' ').split(' / '):
            w = ph.split(); ev = []; b = 0
            for i in range(0, len(w), 2):
                d = eval(w[i + 1]); a = w[i]
                if a != 'r': st = a.endswith("'"); ac = a.count('!'); so = a.count('?'); ev.append((b, d, [midi(z) + tr + 12 * oct for z in a.strip("'!?").split('+')], st, ac - so))
                b += d
            if ev:
                top = [max(e[2]) for e in ev]; lo, hi = min(top), max(top); prev = None
                for (q, d, ms, st, ac), t in zip(ev, top):
                    pos = q / max(b, 1e-6); vv = v + contour * ((t - lo) / max(hi - lo, 5) - .45) + contour * .8 * (np.sin(np.pi * min(1, pos * .9 + .1)) - .6) + .12 * ac
                    for mm in ms: s.note(beat + q, d, mm, float(np.clip(vv, .05, 1)), leg=leg and prev is not None and abs(prev - q) < 1e-6, shape=shape, short=.55 if st else short or 1, ring=ring)
                    prev = q + d if not st else None
            beat += b
        s.at = beat; return s
    def swell(s, *pts): s.dyn = pts; return s      # (beat, level) ...
    def render(s):
        F = s.F; n = F.n; out = np.zeros((2, n)); spb = F.spb; kind = None
        if callable(s.ins): out = s.ins(F, s)
        elif isinstance(s.ins, dict): return s.finish(s.drums(out))
        else:
            ls, B = bank(s.ins); kind = KIND.get(s.ins, 'p'); held = kind != 'p'; lo, hi = ls[0], ls[-1]
            for (beat, dur, m, v, leg, shape, ring, bend) in sorted(s.notes, key=lambda q: q[0]):
                rng = s.rng; t = (beat * spb) + s.late / 1000 + rng.normal(0, s.loose / 1000) * (.4 if leg else 1); v = float(np.clip(v + rng.normal(0, .018), .03, 1))
                if held: s.held(out, B, ls, kind, t, dur * spb, m, v, leg, shape, beat, bend)
                else:
                    d = v * (s.level(beat) if s.dyn else 1); l = ls[int(np.clip(round(d * (len(ls) - 1) * 1.08), 0, len(ls) - 1))]; sm = pick(B, l, m, rng, s.last); x, sr = wav(sm.path)
                    r = 2 ** ((m - sm.mid) / 12) * sr / SR; ln = min(int((sm.n - sm.on) / r) - 4, int((ring if ring else max(dur, .1) * 1.0) * spb * SR + .25 * SR), n * 2); 
                    if ln < 64: continue
                    p = sm.on + 1 + np.arange(ln) * r; g = np.full(ln, .1 / sm.ref * 10 ** ((d - .75) * 26 / 20)); rel = min(ln, int(.24 * SR)); g[-rel:] *= np.linspace(1, 0, rel) ** 2
                    s.put(out, x, p, g, int(t * SR))
        return s.finish(out)
    def level(s, beat): return float(np.interp(beat % s.F.beats, [p[0] for p in s.dyn], [p[1] for p in s.dyn]))
    def put(s, out, x, p, g, at):
        n = out.shape[1]; o = np.zeros((2, len(p))); read(x, p, o, g); i = at % n; k = 0
        while k < len(p): q = min(n - i, len(p) - k); out[:, i:i + q] += o[:, k:k + q]; k += q; i = 0
    def held(s, out, B, ls, kind, t, dur, m, v, leg, shape, beat, bend):
        rng = s.rng; at = .055 if leg else .02; rel = .16 if kind == 'o' else .32; over = .05 if kind == 'o' else .1; ln = int((dur + over + rel) * SR); tt = np.arange(ln) / SR; u = np.clip(tt / max(dur, .05), 0, 1)
        sh = shape if shape is not None else (.10 if dur > .5 else 0); d = v + sh * (np.sin(np.pi * u ** .8) - .5)
        if s.dyn: d = d * np.interp((beat + tt / s.F.spb) % s.F.beats, [p[0] for p in s.dyn], [p[1] for p in s.dyn])
        d = np.clip(d, .02, 1); amp = .1 * 10 ** ((d - .75) * 24 / 20)
        if len(ls) > 1 and kind == 's': f = np.clip((d - .3) / .5, 0, 1); mix = [(ls[0], np.cos(f * np.pi / 2)), (ls[-1], np.sin(f * np.pi / 2))]
        else: mix = [(ls[int(np.clip(round(d.max() * (len(ls) - 1)), 0, len(ls) - 1))], 1.0)]
        for l, w in mix:
            if np.max(w) < .02: continue
            sm = pick(B, l, m, rng, s.last); x, sr = wav(sm.path); r = 2 ** ((m - sm.mid) / 12) * sr / SR
            slow = (sm.t60 - sm.on) / sr; keep = .05 if leg else min(slow, .16 if dur > .35 else .07); st = max(sm.on, sm.t60 - int(keep * sr)) if not leg else sm.t60
            early = keep * .55 if not leg else .03; rate = np.full(ln, r)
            if leg and kind == 'o' and s.prevm is not None and 0 < abs(s.prevm - m) <= 5: k = int(.045 * SR); rate[:k] *= 2 ** ((s.prevm - m) * .35 * np.linspace(1, 0, k) ** 2 / 12)
            if bend: rate *= 2 ** (np.interp(u, [b[0] for b in bend], [b[1] for b in bend]) / 12)
            if s.fx and 'vib' in s.fx: sp, dep = s.fx['vib']; rate *= 2 ** (dep / 1200 * np.sin(2 * np.pi * sp * tt + rng.random() * 6) * np.clip((tt - .25) / .5, 0, 1))
            p = st + 1 + np.concatenate([[0], np.cumsum(rate)[:-1]]); g = amp * w / sm.ref
            a = int((at if leg or slow > .03 else .003) * SR); g = g * np.clip(np.arange(ln) / max(a, 1), 0, 1) ** .7; R = int(rel * SR); g[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 1.6
            end = sm.end - int(.15 * sr); b0 = sm.t90 + int(.35 * sr)
            if p[-1] > end and end - b0 > sr:      # longer than the recording: go round its steady middle, blending
                X = int(.35 * sr); span = end - b0 - X; q = p.copy(); hit = q > end - X; 
                k = np.where(hit, np.floor((q - (end - X)) / span) + 1, 0); q1 = q - k * span; q2 = q1 + span; fr = np.where(hit, np.clip((q1 - b0 + (0)) / X, 0, 1), 1.0)
                fr = np.where(k > 0, np.clip((q1 - (end - X - span)) / X, 0, 1), 1.0)
                s.put(out, x, q1, g * np.sin(fr * np.pi / 2), int((t - early) * SR)); s.put(out, x, np.where((k > 0) & (fr < 1), q2, 0), g * np.cos(fr * np.pi / 2), int((t - early) * SR))
            else: s.put(out, x, p, g, int((t - early) * SR))
        s.prevm = m
    prevm = None
    # drums: "x" soft "X" loud "o" very soft "." nothing, each a step long
    def beat(s, at, text, drum, step=.25, v=.6, times=1, swing=0):
        t = text.replace(' ', '').replace('|', '')
        for r in range(times):
            for i, c in enumerate(t):
                if c != '.': s.notes.append((at + (r * len(t) + i) * step + (swing * step if i % 2 else 0), drum, {'x': v, 'X': min(1, v + .22), 'o': v * .62, 'O': min(1, v + .1)}[c]))
        return s
    def hit(s, at, drum, v=.7): s.notes.append((at, drum, v)); return s
    def drums(s, out):
        for beat, drum, v in sorted(s.notes, key=lambda q: q[0]):
            K = s.ins[drum]; L = kit(K['f']); v = float(np.clip(v * (s.level(beat) if s.dyn else 1) + s.rng.normal(0, .03), .03, 1)); ls = sorted(L); l = ls[int(np.clip(round(v * (len(ls) - 1)), 0, len(ls) - 1))]; c = L[l]; fresh = [q for q in c if q is not s.last.get(drum)] or c; sm = fresh[s.rng.integers(len(fresh))]; s.last[drum] = sm
            x, sr = wav(sm.path); r = 2 ** ((K.get('tune', 0) + s.rng.normal(0, .12)) / 12) * sr / SR; ln = min(int((sm.n - sm.on) / r) - 4, int(K.get('len', 6) * SR))
            if ln < 64: continue
            p = sm.on + 1 + np.arange(ln) * r; g = np.full(ln, 10 ** (K.get('g', 0) / 20) * .5 / sm.pk * 10 ** ((v - 1) * 26 / 20)); R = min(ln, int(K.get('rel', .1) * SR)); g[-R:] *= np.linspace(1, 0, R) ** 2
            if K.get('rev'): g[:200] *= np.linspace(0, 1, 200)
            pn = K.get('pan', 0); o = np.zeros_like(out); s.put(o, x, p, g, int((beat * s.F.spb + s.late / 1000 + s.rng.normal(0, s.loose / 1000) - K.get('lead', 0)) * SR)); th = (pn + 1) * np.pi / 4; o[0] *= np.cos(th) * 1.414; o[1] *= np.sin(th) * 1.414; out += o
        return out
    def finish(s, x):
        n = x.shape[1]; w = min(n, 3 * SR); d = eq(np.concatenate([x[:, -w:], x], 1), s.eq)
        if s.drive: r = np.abs(d).max() + 1e-9; d = tanh(d / r, s.drive) * r
        if s.comp: d = comp(d, **s.comp)
        if s.fx and 'post' in s.fx: d = s.fx['post'](d)
        x = d[:, w:]; m = x.mean(0); sd = (x[0] - x[1]) / 2 * s.width; x = np.vstack([m + sd, m - sd]); th = (s.pan + 1) * np.pi / 4; x = x * np.array([[np.cos(th)], [np.sin(th)]]) * 1.414
        return x * 10 ** (s.gain / 20)
_kits = {}
def kit(f):
    if f not in _kits:
        L = {}
        for p in sorted(glob.glob(f) if f[0] == '/' else glob.glob(V2 + f) or glob.glob(V1 + f)):
            s = prep(p, 0, layer(os.path.basename(p)), False)
            if s.pk > 1e-3: L.setdefault(s.lay, []).append(s)
        assert L, f; _kits[f] = L
    return _kits[f]
class Form:
    def __init__(s, name, bpm, beats, bar=4): s.name = name; s.bpm = bpm; s.beats = beats; s.bar = bar; s.spb = 60 / bpm; s.n = int(round(beats * s.spb * SR)); s.tracks = []; s.stems = {}
    def add(s, name, ins, **k): t = Track(s, name, ins, **k); s.tracks.append(t); return t
    def mix(s, lufs=-16, glue=dict(thr=-20, ratio=1.8, at=.03, rl=.25), master=(), solo=None, rooms=None, sat=0):
        dry = np.zeros((2, s.n)); sends = {}
        from concurrent.futures import ThreadPoolExecutor
        L = [t for t in s.tracks if not solo or t.name in solo]
        for t, x in zip(L, ThreadPoolExecutor(3).map(lambda t: t.render(), L)):
            s.stems[t.name] = loud(x) if np.abs(x).max() > 1e-5 else -99; dry += x
            for r, g in t.send.items(): sends[r] = sends.get(r, 0) + x * 10 ** (g / 20)
        R = dict(ROOMS); R.update(rooms or {})
        for r, x in sends.items():
            key = json.dumps(R[r], sort_keys=True); _rooms.setdefault(key, room(**R[r])); dry += wrapconv(x, _rooms[key])
        w = min(s.n, 4 * SR); x = np.concatenate([dry[:, -w:], dry], 1); x = eq(x, [('hp', 28)] + list(master)); x = x * 10 ** ((-20 - loud(x)) / 20)
        if glue: x = comp(x, **glue)
        if sat: x = tanh(x, sat) 
        x = x * 10 ** ((lufs - loud(x)) / 20); x = limit(np.concatenate([x[:, -SR:], x], 1))[:, SR:]; return x[:, w:]
