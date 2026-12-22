"""causeway_blocks: the stones that fell from the old causeway (run by causeway.py blocks): a slab, a slab broken across, a kerb stone, a squared block, a lump of the core.
One baked file; each stone stands alone in it (runtime cuts them apart by their place: kits/causeway.js). Baked with bakekit from sculpted blocks of about a quarter of a million triangles each."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bakekit as bk, sculptkit as sk, numpy as np, math
F = np.float32; OUT = '/home/claude/work/h/causeway/kits/'
SIZES = [(.98, .74, .20), (.66, .80, .19), (1.05, .44, .42), (.72, .58, .50), (.52, .46, .36)]      # each centred at x = 3 k, sitting round z = 0
def blocks():
    bk.start(7); hi, lo = [], []; g = np.random.default_rng(4); P = bk.PREVIEW
    m = bk.Mat('stone'); at = m.geo.outputs['Position']; a = m.math('DIVIDE', m.grey(m.photo('shared_rock_cliff', 1.1)), .085); b = m.math('DIVIDE', m.grey(m.photo('map_rock', .8)), .14); g1 = m.math('MULTIPLY', m.math('POWER', a, .55), m.math('POWER', b, .4))
    c = m.mix((.235, .205, .165), (.185, .172, .152), m.step(m.rand(), .3, .7)); c = m.mul(c, m.N('ShaderNodeCombineXYZ', **{'0': g1, '1': g1, '2': g1}).outputs[0]); c = m.mix(c, m.mul(c, (1.5, 1.46, 1.38)), m.math('MULTIPLY', m.edge(.52, .60), .6)); c = m.mix(c, m.mul(c, (.45, .44, .42)), m.math('MULTIPLY', m.edge(.48, .40), .7))
    l = m.math('MULTIPLY', m.step(m.noise(.11, 6), .56, .63), m.step(m.noise(.6, 2, 3), .45, .6)); c = m.mix(c, (.38, .37, .30), m.math('MULTIPLY', l, .6)); l2 = m.math('MULTIPLY', m.step(m.noise(.09, 6, 9), .58, .64), m.step(m.noise(.5, 2, 13), .48, .62)); c = m.mix(c, (.38, .22, .05), m.math('MULTIPLY', l2, .6)); mat = m.done(c, height=g1, bump=.004)
    for k, (x, y, z) in enumerate(SIZES):
        o = bk.box((x, y, z), bevel=.03, mat=mat, name='b%d' % k); bk.remesh(o, .012 if P else .0055); p = bk.points(o)
        for q in range(7):      # corners and edges knocked off
            n = g.normal(0, 1, 3) / np.array([x, y, z]) ** .6; n = n / np.linalg.norm(n); lim = (np.abs(n) * np.array([x, y, z]) / 2).sum() * g.uniform(.80, .97); d = np.maximum(p @ n - lim, 0); p = p - n * d[:, None] * .92
        if k == 1: n = np.array([.96, .25, .1]); n /= np.linalg.norm(n); s = p @ n - .10 - .05 * sk.fbm((p * (4, 4, 9)).astype(F), 1.0, 4, 5) * 2; p = p - n * np.maximum(s, 0)[:, None] * .95
        p = p + .008 * np.stack([sk.fbm((p + i * 9).astype(F), 2.2, 3, 40 + i) for i in range(3)], 1) * (6 if k == 4 else 3); bk.move(o, p); bk.rough(o, (.16, .012, 'fbm'), (.10, .010, 'chip'), (.03, .0035, 'fbm')); o.location = (3 * k, 0, 0); bk.bake_transform(o); hi.append(o)
        w = bk.low_from([o], 110, voxel=.045); lo.append(w)
    near = bk.join(lo, 'near'); bk.bake('causeway_blocks', hi, OUT + 'causeway_blocks.baked.js', near=near, far=110, atlas=512, cage=.06, crease=42, det=('thorn_rock_mossy', .55), src='places/causeway_blocks.py', q=(78, 70, 60, 40), ao_reach=.25)
