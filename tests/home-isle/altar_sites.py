"""altar_sites.py: Home Isle step 3. The full-size check for Eleven Altars' eight lesser altar sites and the great altar,
the same check step 2 made for the landmarks: each at its one-third spot, full size. For each: the ground (and how much
it slopes under the altar), the water, and how near it stands to every landmark, little altar, updraft well and other
site. Writes tests/home-isle/results-altar-sites.json and a picture of each site (scratch folder, ALTARS_SCRATCH).
    python3 -I tests/home-isle/altar_sites.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SCR = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/home-isle-3/sites/'); os.makedirs(SCR, exist_ok=True)
CHECK = r'''() => {
  const M = __M(), G = M.growth, W = M.world, out = [];
  const boxD = (it, x, z) => { const b = it.wbox; if (!b) return Math.hypot(it.x - x, it.z - z) - it.r; const dx = Math.max(b.min.x - x, 0, x - b.max.x), dz = Math.max(b.min.z - z, 0, z - b.max.z); return Math.hypot(dx, dz); };
  for (const s of G.sites) {
    const R = s.kind === 'great' ? 4.2 : 1.3, h0 = W.h(s.x, s.z); let lo = 1e9, hi = -1e9;
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * Math.PI; for (const r of [R * 0.5, R]) { const h = W.h(s.x + Math.cos(a) * r, s.z + Math.sin(a) * r); lo = Math.min(lo, h); hi = Math.max(hi, h); } }
    const near = [];
    for (const it of M.marks.list) { if (it.altar) continue; near.push({ what: it.name, m: +boxD(it, s.x, s.z).toFixed(1) }); }
    for (const it of M.marks.altars) near.push({ what: it.name, m: +(Math.hypot(it.x - s.x, it.z - s.z) - it.r).toFixed(1) });
    for (const w of M.marks.wells) near.push({ what: 'updraft well (' + w.of + ')', m: +(Math.hypot(w.x - s.x, w.z - s.z) - 2.9).toFixed(1) });
    for (const o of G.sites) if (o !== s) near.push({ what: o.id, m: +Math.hypot(o.x - s.x, o.z - s.z).toFixed(1) });
    near.sort((a, b) => a.m - b.m);
    out.push({ id: s.id, kind: s.kind, x: +s.x.toFixed(1), z: +s.z.toFixed(1), ground: +h0.toFixed(2), water: +W.wlAt(s.x, s.z).toFixed(2), aboveWater: +(h0 - W.wlAt(s.x, s.z)).toFixed(2),
      slope: +(hi - lo).toFixed(2), within: R, rot: +s.rot.toFixed(3), nudge: s.nudge, nearest: near.slice(0, 4), where: W.place.where(W, { x: s.x, z: s.z }), tris: s.model.tris });
  }
  return out;
}'''
with Isle('laptop', (960, 540)) as m:
    res = m.js(CHECK)
    m.js('() => { const G = __M().growth; G.haveAll(); }')
    for s in res:
        x, z, r = s['x'], s['z'], s['rot']
        import math
        d = 9 if s['kind'] == 'great' else 5
        cx, cz = x + math.sin(r) * d, z + math.cos(r) * d
        m.js('([x, z]) => { const M = __M(); M.park(x, z, 0); }', [cx + 3, cz + 3])
        m.free([cx, s['ground'] + (4 if s['kind'] == 'great' else 2.2), cz], [x, s['ground'] + 0.8, z])
        m.step(6); m.shot(os.path.join(SCR, s['id'] + '.jpg'))
    out = {'sites': res, 'errors': m.errors[:20], 'requests': m.requests[:20]}
    json.dump(out, open(os.path.join(HERE, 'results-altar-sites.json'), 'w'), indent=1)
    for s in res: print(s['id'], 'ground', s['ground'], 'above water', s['aboveWater'], 'slope', s['slope'], 'nearest', s['nearest'][:3], s['where'])
    print('errors', m.errors[:5], 'requests', m.requests[:5])
