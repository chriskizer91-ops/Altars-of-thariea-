# standins.py (Dec 23, 2026): simple stand-in music, made in code, until Christopher's own Suno songs arrive. One WAV a song, laid
# out the way the prompts ask Suno for them (a calm half, then the same tune driving), so prepare.py and the player are tried on
# the real shape. Run: python3 standins.py <out folder> [ids...]
import json, os, sys, wave
import numpy as np
from concurrent.futures import ProcessPoolExecutor
SR = 32000; HERE = os.path.dirname(os.path.abspath(__file__))
MINOR = [0, 2, 3, 5, 7, 8, 10]; DORIAN = [0, 2, 3, 5, 7, 9, 10]; PHRYG = [0, 1, 3, 5, 7, 8, 10]; MAJOR = [0, 2, 4, 5, 7, 9, 11]
# the witches' tune, in steps of the scale (None: hold), a note a beat, 8 bars of 4; and other lands' tunes made from its shapes
WITCH = [4,None,2,1, 0,None,None,None, 2,None,3,4, 1,None,None,None, 4,None,5,4, 7,None,None,5, 4,2,1,2, 0,None,None,None]
def tune(seed, beats, bars=8):
    r = np.random.default_rng(seed); out = []; p = 4
    for b in range(bars):
        for i in range(beats):
            if b % 4 == 3 and i > 0: out.append(None); continue
            if i and r.random() < (0.3 if i % 2 == 0 else 0.45): out.append(None); continue
            p = int(np.clip(p + r.choice([-2, -1, -1, 1, 1, 2]), -1, 8)); out.append([0, 4][b % 8 == 3] if b % 4 == 3 else p)
    return out
#        root bpm  beats scale  lead   back   seed, halves
S = {
 'title':(50,72,4,MINOR,'box','pad',None,1),'home-isle':(50,76,4,DORIAN,'flute','pluck',11,2),'mirrormere':(57,84,3,MINOR,'glass','pluck',12,2),
 'bogmire':(52,88,4,MINOR,'reed','bass',13,2),'heartwood':(55,70,4,MINOR,'flute','pad',14,2),'northwood':(47,64,4,MINOR,'reed','pad',15,2),
 'honeysuckle':(53,72,4,MAJOR,'box','pluck',None,2),'harvest':(57,92,6,MINOR,'reed','pluck',17,2),'stormwall':(50,96,6,MINOR,'flute','pad',18,2),
 'frostcrown':(52,66,4,MINOR,'glass','pad',19,2),'mesas':(57,88,4,PHRYG,'pluck','pluck',20,2),'glass':(48,80,4,MINOR,'glass','bass',21,2),
 'heartisle':(50,78,4,MINOR,'box','pad',None,2),'battle':(50,148,4,MINOR,'pluck','bass',23,9),'boss':(50,156,4,PHRYG,'reed','bass',24,9),
 'cold-heart':(50,140,4,MINOR,'glass','bass',25,3),'altar':(50,72,4,MAJOR,'box','pad',None,5),'rite':(50,63,4,DORIAN,'glass','pluck',27,1),
 'noi':(50,104,4,MAJOR,'flute','pluck',28,8),'ending':(50,72,4,MAJOR,'box','pad',None,6)}
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def note(kind, f, sec, rng):
    n = int(sec * SR); t = np.arange(n) / SR; w = 2 * np.pi * f * t
    if kind == 'box': return env(n, .002, .7) * (np.sin(w) + .35 * np.sin(w * 3.01) * np.exp(-t * 6) + .15 * np.sin(w * 5.4) * np.exp(-t * 14))
    if kind == 'glass': return env(n, .02, 1.1) * (np.sin(w) + .3 * np.sin(2.005 * w) + .2 * np.sin(2.76 * w) * np.exp(-t * 5))
    if kind == 'pluck': return env(n, .003, .45) * sum(np.sin(w * k) / k * np.exp(-t * k * 2.2) for k in range(1, 7))
    rel = np.minimum(1, (n - np.arange(n)) / (.12 * SR))
    if kind == 'flute': v = w + .02 * f / 5.2 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(t * 2, 1); return np.minimum(t / .06, 1) * rel * (np.sin(v) + .25 * np.sin(2 * v) + .02 * rng.standard_normal(n)) * .8
    if kind == 'reed': return np.minimum(t / .05, 1) * rel * sum(np.sin(w * k + .004 * k * np.sin(33 * t)) / k ** 1.4 for k in (1, 2, 3, 4, 5, 7)) * .5
    if kind == 'bass': return env(n, .004, .6) * (np.sin(w) + .4 * np.sin(2 * w) + .2 * np.sin(3 * w))
    return np.minimum(t / .5, 1) * np.minimum(1, (n - np.arange(n)) / (.5 * SR)) * sum(np.sin(2 * np.pi * f * d * t) + .4 * np.sin(4 * np.pi * f * d * t) for d in (.997, 1, 1.004)) * .22
def drum(kind, rng):
    n = int(.5 * SR); t = np.arange(n) / SR
    if kind == 'kick': return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 9) * 1.3
    if kind == 'tom': return np.sin(2 * np.pi * (92 * t + 6 * (1 - np.exp(-t * 20)))) * np.exp(-t * 11)
    x = rng.standard_normal(n); x = x - np.convolve(x, np.ones(6) / 6, 'same'); return x * np.exp(-t * (30 if kind == 'hat' else 14)) * .35
def song(id):
    root, bpm, beats, sc, lead, back, seed, shape = S[id]; rng = np.random.default_rng(7); b = 60 / bpm; bars = 8
    T = WITCH if seed is None else tune(seed, beats, bars); deg = lambda d, o=0: root + 12 * (d // 7 + o) + sc[d % 7]
    prog = [0, 5, 3, 4, 0, 5, 6, 0]
    # a part: how full it is. 0 calm, 1 with a light beat, 2 driving, 3 everything
    parts = {1: [0, 0], 2: [0, 0, 2, 2], 3: [1, 1, 2, 2, 3, 3], 9: [2, 2, 2], 8: [1, 1, 1], 5: [0, 1], 6: [0, 0, 1, 1]}[shape]
    lead_in, total = 0.35, len(parts) * bars * beats * b; N = int((lead_in + total + 3) * SR); out = np.zeros((N, 2))
    def put(x, at, g, pan=0.0):
        i = int((lead_in + at) * SR); x = x[:max(0, N - i)]; out[i:i + len(x), 0] += x * g * (1 - max(0, pan)); out[i:i + len(x), 1] += x * g * (1 + min(0, pan))
    for p, full in enumerate(parts):
        t0 = p * bars * beats * b
        for bar in range(bars):
            tb = t0 + bar * beats * b; c = prog[bar]
            for k, d in enumerate((0, 2, 4)): put(note('pad', hz(deg(c + d) - (12 if k == 0 else 0)), beats * b * 1.08, rng), tb, .11 + .03 * full, (-.4, 0, .4)[k])
            for i in range(beats):
                if back == 'pluck' or full >= 2: put(note('pluck', hz(deg(c + (0, 4, 2, 4, 7, 4)[i % 6])), b * 1.6, rng), tb + i * b, .12, .35)
                if back == 'bass' or full: put(note('bass', hz(deg(c) - 24 if deg(c) > 52 else deg(c) - 12), b * .9, rng), tb + i * b, .2 if i % 2 == 0 else (.12 if full else 0))
                if full >= 1 and i == 0: put(drum('kick', rng), tb, .5)
                if full >= 2:
                    put(drum('kick' if i % 2 == 0 else 'tom', rng), tb + i * b, .55); put(drum('hat', rng), tb + (i + .5) * b, .4, -.3); put(drum('snare', rng), tb + i * b, .35 if i % 2 else 0)
                    put(drum('tom', rng), tb + (i + .5) * b, .3 if i % 3 == 2 else 0, .3)
                if full >= 3: [put(drum('kick', rng), tb + (i + q / 4) * b, .35) for q in (1, 2, 3)]
        for i, d in enumerate(T):
            if d is None: continue
            hold = 1
            while i + hold < len(T) and T[i + hold] is None and hold < 4: hold += 1
            put(note(lead, hz(deg(d, 1)), b * hold + .25, rng), t0 + i * b, .26 + .05 * full)
            if full >= 2: put(note('reed', hz(deg(d, 0)), b * min(hold, 2), rng), t0 + i * b, .14, -.3)
    # a small room
    for d, g in ((.031, .22), (.047, .18), (.083, .14), (.127, .1), (.191, .07)): k = int(d * SR); out[k:] += out[:-k][:, ::-1] * g
    f = int(2.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; out *= .7 / np.abs(out).max(); return out
def main(a):
    d, id = a; x = (song(id) * 32767).astype('<i2'); os.makedirs(d, exist_ok=True)
    with wave.open(os.path.join(d, id + '.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
    return id, len(x) / SR
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: print(dict(ex.map(main, [(sys.argv[1], i) for i in (sys.argv[2:] or S)])))
