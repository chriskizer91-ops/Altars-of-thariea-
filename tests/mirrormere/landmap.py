"""landmap.py: reads Mirrormere's land as the page built it (heights, water, forest, rock, sand, inside the border, the
trees, the start, the island) on a grid and saves it for pictures and numbers:
/home/claude/work/mirrormere-1/scratch/land.npz and trees.json.   python3 -I tests/mirrormere/landmap.py [samples a side]"""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-1/scratch')      # (step 2: ALTARS_SCRATCH=/home/claude/work/mirrormere-2/scratch)
G = int(sys.argv[1]) if len(sys.argv) > 1 else 307        # samples a side over the 1.23 km frame (4 m apart)
with Mere('phone', (480, 300)) as m:
    d = m.js('''(G) => { const W = __M().world, H = W.HALF, out = { h: [], w: [], f: [], r: [], s: [], i: [], sd: [], d: [] }, reg = W.edgeRegion;
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = -H + (i + 0.5) / G * 2 * H, z = -H + (j + 0.5) / G * 2 * H;
        out.h.push(+W.h(x, z).toFixed(2)); out.w.push(+W.wlAt(x, z).toFixed(2)); out.f.push(+W.b(x, z, 1).toFixed(2)); out.r.push(+W.b(x, z, 3).toFixed(2)); out.s.push(+W.b2(x, z, 3).toFixed(2));
        out.i.push(+W.wallDist(x, z).toFixed(1)); out.sd.push(+W.shoreAt(x, z).toFixed(1)); out.d.push(+reg.dist(x, z).toFixed(3)); }
      const trees = {}; for (const [k, v] of Object.entries(W.kinds)) { const keep = new Set(); for (const c of v.cells) for (const n of c) keep.add(n); trees[k] = v.items.filter((_, n) => keep.has(n)).map(t => [+t[0].toFixed(1), +t[2].toFixed(1)]); }
      const S = W.sites2, P = (p) => p && [+p.x.toFixed(1), +p.z.toFixed(1)];
      return { ...out, trees, half: H, spawn: [W.SPAWN.x, W.SPAWN.z, W.SPAWN.yaw], island: [S.island.x, S.island.z, S.island.r], landing: P(S.landing), border: W.D.border, lake: W.measure() }; }''', G)
    print('errors', m.errors[:5])
os.makedirs(SCR, exist_ok=True)
np.savez_compressed(os.path.join(SCR, 'land.npz'), **{k: np.array(d[k]).reshape(G, G) for k in ['h', 'w', 'f', 'r', 's', 'i', 'sd', 'd']}, half=d['half'])
json.dump({k: d[k] for k in ['trees', 'spawn', 'island', 'landing', 'border', 'lake']}, open(os.path.join(SCR, 'land.json'), 'w'))
h = np.array(d['h']).reshape(G, G); w = np.array(d['w']).reshape(G, G); ins = np.array(d['i']).reshape(G, G) > 0
cell = (2 * d['half'] / G) ** 2
print('heights %.1f..%.1f; inside the border %.3f km2; water inside %.3f km2; land inside %.3f km2' % (h.min(), h.max(), ins.sum() * cell / 1e6, ((h < w) & ins).sum() * cell / 1e6, ((h >= w) & ins).sum() * cell / 1e6))
print('measure', d['lake'])
print('trees', {k: len(v) for k, v in d['trees'].items() if v})
