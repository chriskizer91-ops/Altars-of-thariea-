# prepare.py (Dec 23, 2026): turns finished songs (Christopher's MP3s from Suno, or the stand-ins) into the game's music pieces.
#   python3 prepare.py <folder of songs> <out folder> [--mark chris|stand-in] [ids...]
# A song goes in by its name: "Home Isle.mp3", "home-isle.wav", "Home Isle (2).mp3" are all the Home Isle's (songs.json has the names).
# For each one it finds the beat and the bars, picks the loops, cuts them on the bar with a hidden join, evens the loudness, and
# writes <id>.ogg (Opus) and <id>.json (where each loop starts and ends, its beat, and what was found, in plain numbers).
#   a land: the stretch with the least drums is the calm half, the one with the most is the driving half. The driving half is made
#   a little faster here (FASTER), with its pitch held by a good slow method (rubberband), so nothing has to be stretched while playing.
# "worries" in the json are what a person should listen for: a beat that wanders, halves that hardly differ, a rough join.
import json, os, re, subprocess, sys, tempfile, warnings
warnings.filterwarnings('ignore')
import numpy as np, librosa, soundfile as sf, pyloudnorm
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); SONGS = json.load(open(os.path.join(HERE, 'songs.json')))
SR = 48000; LR = 22050; HOP = 256; FASTER = 1.08; PAD = 0.15; FADE = 0.06
LANDS = {'home-isle', 'mirrormere', 'bogmire', 'heartwood', 'northwood', 'honeysuckle', 'harvest', 'stormwall', 'frostcrown', 'mesas', 'glass', 'heartisle'}
ONCE = {'altar': 80, 'ending': 210}; SHARP = {'battle', 'boss', 'cold-heart', 'altar'}
LONGEST = {'land': 56, 'title': 110, 'battle': 100, 'boss': 110, 'rite': 90, 'noi': 90, 'cold-heart': 50}      # seconds a loop may last
LOUD = {'calm': -21, 'drive': -17, 'battle': -16, 'boss': -15, 'cold-heart': -15.5, 'altar': -17, 'rite': -23, 'title': -20, 'noi': -18, 'ending': -18}
KBPS = {'land': 64}
slug = lambda s: re.sub(r'[^a-z0-9]+', '', re.sub(r'\(\d+\)|\bthe\b|\d+$', ' ', s.lower().replace('_', ' ').strip()))
AS = {}      # a song that came out at another speed or count than asked: 'stormwall': (96, 2)
NAMES = {}
for s in SONGS: NAMES[slug(s['name'])] = NAMES[slug(s['id'])] = s['id']
NAMES.update({'mirrormere': 'mirrormere', 'bogmire': 'bogmire', 'altarlit': 'altar', 'greatbeast': 'boss', 'theme': 'title', 'coldheart': 'cold-heart', 'litstar': 'ending', 'noisship': 'noi'})
def which(f): return NAMES.get(slug(os.path.splitext(os.path.basename(f))[0]))
def asked(id):
    p = next(s['p'] for s in SONGS if s['id'] == id); return int(re.search(r'(\d+) BPM', p).group(1)), 6 if '6/8' in p else 3 if '3/4' in p else 4
def ff(args, inp=None): return subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, input=inp, capture_output=True, check=True).stdout
def stretch(x, k):
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', x, SR, subtype='FLOAT'); ff(['-i', d + '/a.wav', '-af', 'rubberband=tempo=%.6f:transients=crisp:pitchq=quality' % k, '-c:a', 'pcm_f32le', d + '/b.wav']); return sf.read(d + '/b.wav', always_2d=True)[0]

def beats_of(y, bpm):
    # one steady beat through the whole song: the comb (speed and start) whose beats land on the most onsets
    o = librosa.onset.onset_strength(y=y, sr=LR, hop_length=HOP); lo = librosa.onset.onset_strength(y=y, sr=LR, hop_length=HOP, n_mels=24, fmax=180); o = o / (o.mean() + 1e-9) + lo / (lo.mean() + 1e-9); o /= 2      # (low drums and bass count twice: they fall on the beat, light drums between)
    fps = LR / HOP; n = len(o); idx = np.arange(n)
    big = np.maximum(np.convolve(o, np.ones(int(4 * fps)) / int(4 * fps), 'same'), .15); sm = np.minimum(o / big, 6)      # (every stretch counts the same, loud or quiet)
    def score(b, ph):
        t = np.arange(ph, n / fps - .1, 60 / b); return np.interp(t * fps, idx, sm).mean() 
    best = (-1, bpm, 0)
    for b in np.arange(bpm * .8, bpm * 1.25, .5):
        ph = np.arange(0, 60 / b, .02); s = [score(b, p) for p in ph]; i = int(np.argmax(s)); w = s[i] * np.exp(-.5 * (np.log2(b / bpm) / .12) ** 2)      # (Suno keeps near the speed it was asked for)
        if w > best[0]: best = (w, b, ph[i])
    _, b, ph = best
    for step, span in ((.03, .015 * b), (.004, .036)):
        c = [(score(bb, pp), bb, pp) for bb in np.arange(b - span, b + span + 1e-9, step) for pp in np.arange(0, 60 / bb, .012)]; _, b, ph = max(c)
    # how far the real beats stray from it, stretch by stretch
    per = 60 / b; off = []
    for k in range(0, int(n / fps / per) - 16, 8):
        c = [(np.interp((ph + (k + np.arange(16)) * per + d) * fps, idx, sm).mean(), d) for d in np.arange(-.12, .121, .01)]; m = max(c)
        if m[0] > 2.2: off.append(m[1])      # (only where the beat is plain to hear)
    return b, ph, float(np.percentile(np.abs(off), 75)) if off else 0.0, o
def bars_of(y, b, ph, beats, o):
    per = 60 / b; low = librosa.feature.melspectrogram(y=y, sr=LR, hop_length=HOP, n_mels=40, fmax=200).sum(0); low = np.maximum(0, np.diff(np.log1p(low), prepend=0)); low /= low.mean() + 1e-9
    ch = librosa.feature.chroma_cqt(y=y, sr=LR, hop_length=512); fps = LR / HOP; T = np.arange(ph, len(y) / LR - per, per)
    at = lambda v, f, t: np.interp(t * f, np.arange(len(v)), v)
    fr = np.array([ch[:, int(t * LR / 512):max(int(t * LR / 512) + 1, int((t + per) * LR / 512))].mean(1) for t in T]); turn = np.r_[0, 1 - (fr[1:] * fr[:-1]).sum(1) / (np.linalg.norm(fr[1:], axis=1) * np.linalg.norm(fr[:-1], axis=1) + 1e-9)]; turn /= turn.mean() + 1e-9
    e = at(low, fps, T) + 1.5 * turn + .5 * at(o, fps, T); s = [e[k::beats].mean() for k in range(beats)]; return T[int(np.argmax(s))]
def work(a):
    f, id, out, mark = a; bpm0, beats = asked(id); bpm0, beats = AS.get(id, (bpm0, beats)); land = id in LANDS; kind = 'land' if land else id; worries = []
    raw = ff(['-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']); x = np.frombuffer(raw, '<f4').reshape(-1, 2).astype(np.float64)
    y = librosa.resample(x.mean(1).astype(np.float32), orig_sr=SR, target_sr=LR); lvl = librosa.amplitude_to_db(librosa.feature.rms(y=y, hop_length=HOP)[0], ref=np.max); on = np.flatnonzero(lvl > -45); a0, a1 = on[0] * HOP / LR, on[-1] * HOP / LR
    b, ph, stray, o = beats_of(y, bpm0); ph = (ph - .02) % (60 / b)      # (the finder hears a note about 20 thousandths late)
    down = bars_of(y, b, ph, beats, o); per = 60 / b; bar = per * beats
    if stray > .045: worries.append('the beat wanders by up to %d thousandths of a second' % round(stray * 1000))
    info = {'id': id, 'down': round(float(down % bar), 3), 'from': os.path.basename(f), 'mark': mark, 'bpm': round(b, 2), 'asked': bpm0, 'seconds': round(len(x) / SR, 1), 'stray_ms': round(stray * 1000)}; meta = {'bar': beats, 'loops': []}
    if id in SHARP: meta['sharp'] = 1
    if land: meta['keep'] = 1
    pieces = []; meter = pyloudnorm.Meter(SR); S = lambda t: int(round(t * SR))
    def level(p, want):
        g = 10 ** ((want - meter.integrated_loudness(p)) / 20); pk = np.abs(p).max() * g; over = max(1, pk / .84)
        p = p * g; return p if over <= 1 else np.tanh(p / .84 * .98) * .84 if over < 1.6 else p / over
    def add(p, want, beat):      # a loop, with a little of itself before and after, so the packing cannot be heard at its ends
        p = level(p, want); n = S(PAD); t = sum(len(q) for q in pieces) / SR; pieces.append(np.concatenate([p[-n:], p, p[:n]])); meta['loops'].append({'start': round(t + PAD, 6), 'end': round(t + PAD + len(p) / SR, 6), 'beat': beat})
    if id in ONCE:
        s, e = max(0, a0 - .02), min(a1 + .4, a0 + ONCE[id]); p = x[S(s):S(e)].copy(); n = S(min(2.5, (e - s) / 6)) if e < a1 else S(.3); p[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]; p = level(p, LOUD[id]); pieces.append(p)
        meta['loops'].append({'start': 0, 'end': round(len(p) / SR, 6), 'beat': per}); meta['once'] = 1
    else:
        # what each bar is like: how loud its drums are, and its notes
        H, P = librosa.effects.hpss(y); nb = int((a1 - down) / bar + .05); fm = librosa.feature.chroma_cqt(y=y, sr=LR, hop_length=512); mf = librosa.feature.mfcc(y=y, sr=LR, n_mfcc=13, hop_length=512); q = lambda t: int(t * LR / 512); B0 = max(0, int(np.ceil((a0 - down) / bar - .02)))
        cut = lambda v, k: v[int((down + k * bar) * LR):int((down + (k + 1) * bar) * LR)]; full = np.array([np.sqrt((cut(P, k) ** 2).mean() + 1e-12) for k in range(nb)]); loud = np.array([np.sqrt((cut(y, k) ** 2).mean() + 1e-12) for k in range(nb)])
        ft = np.array([np.r_[fm[:, q(down + k * bar):q(down + (k + 1) * bar)].mean(1) * 2, mf[1:, q(down + k * bar):q(down + (k + 1) * bar)].mean(1) / 40] for k in range(nb)])
        most = LONGEST[kind]; sizes = [n for n in (64, 48, 40, 32, 24, 16, 12, 8, 4) if n * bar <= most and n <= nb] or [min(nb, 4)]
        def pick(score, lo=0, hi=None, want=None):      # the best stretch: long, right for its part, and its end leads back into its start
            hi = hi or nb; best = None; mean = ft[max(lo, B0):hi].std() + 1e-9
            for n in sizes:
                for k in range(max(lo, B0), hi - n + 1):
                    join = np.abs(ft[k + n - 1] - ft[k - 1]).mean() / mean if k > 0 else .8; jump = abs(np.log(loud[k + n - 1] / loud[k])); s = score(k, n) - .5 * join - .25 * jump + .12 * np.log2(n)
                    if best is None or s > best[0]: best = (s, k, n, join)
            return best
        R = np.log(full); R = (R - R.min()) / (np.ptp(R) + 1e-9)
        def cutloop(k, n):
            s, e = down + k * bar - .004, down + (k + n) * bar - .004; p = x[S(s):S(e)].copy(); m = min(S(FADE), S(s)); w = np.linspace(0, 1, m)[:, None]
            if m > 8: p[-m:] = p[-m:] * np.cos(w * np.pi / 2) + x[S(s) - m:S(s)] * np.sin(w * np.pi / 2)
            else: m = S(.01); p[-m:] *= np.linspace(1, 0, m)[:, None]; p[:m] *= np.linspace(0, 1, m)[:, None]
            return p
        found = []
        if land:
            c = pick(lambda k, n: -3 * R[k:k + n].mean() - 1.5 * R[k:k + n].max()); d = pick(lambda k, n: 3 * R[k:k + n].mean() + 1.2 * R[k:k + n].min())
            diff = 20 * np.log10(full[d[1]:d[1] + d[2]].mean() / full[c[1]:c[1] + c[2]].mean()); info['drums_db'] = round(float(diff), 1)
            if diff < 6: worries.append('the calm and driving halves hardly differ')
            pc = cutloop(c[1], c[2]); pd = cutloop(d[1], d[2]); want = len(pd) / FASTER      # stretched as a ring, so its ends still meet
            ring = np.concatenate([pd[-S(1):], pd, pd[:S(1)]]); st = stretch(ring, FASTER); i = int(round(S(1) / FASTER)); pd = st[i:i + int(round(want))]
            # the driving half may start at another place in the tune than the calm one: how many bars to turn it so they agree
            fit = [sum(np.dot(ft[c[1] + i % c[2], :12], ft[d[1] + (i + r) % d[2], :12]) for i in range(max(c[2], d[2]))) for r in range(d[2])]; turn = int(np.argmax(fit)); info['turn_bars'] = turn
            add(pc, LOUD['calm'], per); add(pd, LOUD['drive'], len(pd) / SR / (d[2] * beats)); meta['loops'][1]['turn'] = turn * beats; found = [c, d]
        elif id == 'cold-heart':
            third = max(4, nb // 3)
            for j in range(3): r = pick(lambda k, n: R[k:k + n].mean(), j * third, nb if j == 2 else (j + 1) * third); add(cutloop(r[1], r[2]), LOUD[id] + j, per); found.append(r)
        else: r = pick(lambda k, n: (2 * R[k:k + n].mean() if id in SHARP else 0)); add(cutloop(r[1], r[2]), LOUD[id], per); found = [r]
        info['bars'] = [[int(r[1]), int(r[2])] for r in found]; info['join'] = [round(float(r[3]), 2) for r in found]
        if max(info['join']) > 1.6: worries.append('a loop does not lead back into itself smoothly')
        if min(r[2] * bar for r in found) < 14: worries.append('a loop is short and may tire')
    z = np.concatenate(pieces); k = KBPS.get(kind, 64); os.makedirs(out, exist_ok=True); og = os.path.join(out, id + '.ogg')
    with tempfile.TemporaryDirectory() as d: sf.write(d + '/z.wav', z, SR, subtype='PCM_24'); ff(['-i', d + '/z.wav', '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '%dk' % (k if mark == 'chris' else 40), '-vbr', 'on', '-application', 'audio', og])
    info['packed_seconds'] = round(len(z) / SR, 1); info['bytes'] = os.path.getsize(og); info['worries'] = worries; json.dump({'song': meta, 'found': info}, open(os.path.join(out, id + '.json'), 'w'), indent=1); return info
if __name__ == '__main__':
    args = sys.argv[1:]; mark = 'chris'
    if '--mark' in args: i = args.index('--mark'); mark = args[i + 1]; del args[i:i + 2]
    src, out, only = args[0], args[1], set(args[2:]); todo = []
    for f in sorted(os.listdir(src)):
        if not f.lower().endswith(('.mp3', '.wav', '.m4a', '.ogg', '.flac')): continue
        id = which(f)
        if not id: print('no song is called', f); continue
        if not only or id in only: todo.append((os.path.join(src, f), id, out, mark))
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(work, todo): print(json.dumps(r))
