import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, math, numpy as np
bk.start(3)
m = bk.Mat('stone'); ph = m.photo('wilds_boulder_stone', 1.1); c = m.tint(ph, (1, .97, .92), 1.1); c = m.mix(c, m.photo('thorn_moss_ground', .6), m.up(.6, .95)); mat = m.done(c, mask=m.up(.6, .95), height=ph, bump=.02)
o = bk.box((2, 1.6, 1.2), (0, 0, .5), bevel=.3, mat=mat); bk.remesh(o, .012); bk.rough(o, (.9, .25, 'fbm'), (.5, .12, 'chip'), (.12, .02, 'ridge')); bk.bake_transform(o)
bk.bake('testrock', [o], sys.argv[1], tris=900, far=120, atlas=512, ground=True, det=('wilds_boulder_stone', .6), src='places/_test.py')
a = bk.Atlas(512); g = bk.Mat('leaf'); lm = g.done(g.tint(g.photo('wick_leaf_canopy', .3), (.8, 1, .5), 1.2)); R = np.random.default_rng(1); L = []
for i in range(60):
    x = R.uniform(-.4, .4); n = 8; h = R.uniform(.4, 1); t = np.linspace(0, 1, n); w = .012 * (1 - t ** 2); cx = x + R.uniform(-.2, .2) * t ** 2; V = [(cx[k] + s * w[k], R.uniform(-.1, .1) * 0 + i * .003, h * t[k]) for k in range(n) for s in (-1, 1)]; L.append(bk.obj(V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n - 1)], mat=lm))
r = a.shoot(L, (-.5, .5), (0, 1), (256, 256)); lv = []
for n in (6, 2):
    l = bk.Leaves()
    for i in range(n): th = i / n * math.pi; l.card(r, [(0, 0, 0), (0, .05, .5), (0, .15, 1)], 1.0, side=(math.cos(th), math.sin(th), 0), normal=(0, 0, 1))
    lv.append(l)
bk.plant('testgrass', a, [lv], sys.argv[2], src='places/_test.py')
