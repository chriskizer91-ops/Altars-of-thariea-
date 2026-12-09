"""landmap.py: reads the land as the page built it (heights, water, what grows) on a grid and saves it for pictures:
/home/claude/work/home-isle/scratch/land.npz (heights, water level, forest, rock, sand, inside-the-border, tree spots)."""
import json, os, sys
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/home-isle/scratch/')      # where land.npz and trees.json go
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
G = int(sys.argv[1]) if len(sys.argv) > 1 else 440        # samples a side over the 2.2 km frame (5 m apart)
with Isle('phone', (480, 300)) as m:
    d = m.js('''(G) => { const W = __M().world, H = W.HALF, out = { h: [], w: [], f: [], r: [], s: [], i: [], e: [], j: [] }, RAW = Object.getPrototypeOf(Object.getPrototypeOf(W)).mapH;   // j: where the join changed the map's height by more than 1 m
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = -H + (i + 0.5) / G * 2 * H, z = -H + (j + 0.5) / G * 2 * H;
        out.h.push(+W.h(x, z).toFixed(2)); out.w.push(+W.wlAt(x, z).toFixed(2)); out.f.push(+W.b(x, z, 1).toFixed(2)); out.r.push(+W.b(x, z, 3).toFixed(2)); out.s.push(+W.b2(x, z, 3).toFixed(2));
        out.i.push(W.wallDist(x, z) > 0 ? 1 : 0); out.e.push(+W.edgeAt(x, z).toFixed(3));
        const raw = RAW.call(W, x, z), e = W.vEdge(x, z); out.j.push(e > 1 && Math.abs(W.joined(x, z, raw) - raw) > 1 ? 1 : 0); }
      const trees = {}; for (const [k, v] of Object.entries(W.kinds)) trees[k] = v.items.filter((_, n) => n % 1 === 0).map(t => [+t[0].toFixed(1), +t[2].toFixed(1)]);
      return { ...out, trees, half: H }; }''', G)
    print('errors', m.errors[:5])
np.savez_compressed(SCR + 'land.npz', **{k: np.array(d[k]).reshape(G, G) for k in 'hwfrsiej'}, half=d['half'])
json.dump(d['trees'], open(SCR + 'trees.json', 'w'))
h = np.array(d['h']).reshape(G, G); w = np.array(d['w']).reshape(G, G); ins = np.array(d['i']).reshape(G, G)
print('heights %.1f..%.1f; water cells %d; inside border %.2f km2; land inside %.2f km2' % (h.min(), h.max(), (h < w).sum(), ins.sum() * 25 / 1e6, ((h >= w) & (ins > 0)).sum() * 25 / 1e6))
