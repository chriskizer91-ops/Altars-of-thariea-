"""Shared by the woodland animals (boar, badger, otter, marten, vole): a small-animal eye with real lids, whiskers, a head frame, brush strokes."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from sculptkit import *
PRE = '--preview' in sys.argv
def frame(H0, H1):
    "a head frame: h(t, u, x) = t of the way from the back of the skull to the nose, u metres up, x metres to the left"
    H0, H1 = np.array(H0, float), np.array(H1, float); L = np.linalg.norm(H1 - H0); hx = (H1 - H0) / L; up = np.cross(hx, [1., 0, 0]); up = up if up[1] > 0 else -up
    h = lambda t, u=0., x=0.: (H0 + hx * t * L + up * u + np.array([x, 0, 0])).tolist()
    return h, hx, up, H0, L
def eye(b, c, r, out, fwd, bone='head', iris='#3a2414', rim='#0d0a09', white=None, tris=420, res=None, lid=.24, up=.62, lo=.60, k=.35, brow=.9, tex=3., socket=1.25, under=0):
    "cuts a socket, lays an upper and a lower lid round it and returns the eyeball as its own body"
    c = np.array(c, float); o = np.array(out, float); o /= np.linalg.norm(o); f = np.array(fwd, float); f -= o * (f @ o); f /= np.linalg.norm(f); u = np.cross(f, o); u = u if u[1] > 0 else -u
    if brow: b.ball((c + u * r * 1.05 - o * r * .15).tolist(), [r * 1.0, r * .75, r * 1.7], bone, k=r * 1.1, axis=f)
    if under: b.ball((c - u * r * 1.0 - o * r * .30).tolist(), [r * under, r * .85, r * 1.7], bone, k=r * 1.0, axis=f)                      # cheekbone under the eye
    b.ball((c + o * r * .15).tolist(), r * socket, bone, k=r * .55, op='cut')
    for lift, w in ((up, lid), (-lo, lid * .85)):
        P = []
        for a in np.linspace(-1, 1, 7):
            d = o * np.cos(a * 1.35) + f * np.sin(a * 1.35) + u * lift * (np.cos(a * 1.5) + .02) - (u * .18 * a if lift > 0 else u * .18 * a); P.append((c + unit(d) * r * 1.10).tolist() + [r * w * (1 - .3 * abs(a))])
        b.tube(P, bone, k=r * k)
    e = Body('eye', mat='eye', res=res or max(r / 15, .0002), tris=tris, tex=tex); e.ball(c.tolist(), r, bone); e.veins = False; I, R0 = hexc(iris), hexc(rim); W = hexc(white) if white else R0
    def paint(q):
        d = unit(np.stack([q.ax, q.y, q.z], 1) - c); a, v, n = d @ f, d @ u, d @ o; rr = np.sqrt(a * a + v * v) + (n < 0) * 1.; col = mix(I * 1.25, I * .75, sst(.35, .72, rr)); col = mix(col, hexc('#050404'), sst(.46, .38, rr)); return mix(col, W, sst(.70, .80, rr))
    e.paint = paint; return e
def whiskers(rows, r, res, bone='head', col='#d8d2c6', tris=700):
    "rows: [(root, direction, length, droop), ...] on the left side"
    w = Body('whiskers', mat='skin', res=r * .74, tris=tris, tex=.6 if not PRE else 5)
    for p, d, L, g in rows:
        p, d = np.array(p, float), unit(np.array(d, float)); w.tube([(p - d * r * 2).tolist() + [r * 1.15], (p + d * L * .35 + V(0, -g * .1, 0)).tolist() + [r * 1.1], (p + d * L * .7 + V(0, -g * .45, 0)).tolist() + [r], (p + d * L + V(0, -g, 0)).tolist() + [r * .8]], bone, k=r * .2, n=7)
    w.veins = False; C = hexc(col); w.paint = lambda c: np.tile(C, (len(c.P), 1)); return w
def strokes(c, name, amt, s=.35, l=.8):
    "Chris's own brush strokes, one per lock"
    return (1 + amt * (swatch(name, c.t * s + c.id * 7, c.s * l + c.id * 3) - .6))[:, None]
def jitter(P, f, a): return a * np.stack([noise(P, f, i) for i in range(3)], 1)
def dist(c, p): return np.linalg.norm(np.stack([c.ax, c.y, c.z], 1) - np.array(p, float), axis=1)
def lump(b, x, y, z, *r): b.ball([x, y, z], *r)
