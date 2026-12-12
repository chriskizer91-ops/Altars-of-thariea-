"""measure.py: triangles drawn a frame, by Home Isle's step-1 method (tests/home-isle/measure.py, the test meadow's): window
640 x 400, 30 spots on the land facing four ways (120 views), the start, and from the air; and what the witches add.
    python3 -I tests/mirrormere/measure.py phone 0      (spots 0 to 14)    python3 -I tests/mirrormere/measure.py phone 1  (15 to 29)
Each run is one Chrome, a few minutes. Results gather in tests/mirrormere/results-measure.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results-measure.json')
pr, part = sys.argv[1], int(sys.argv[2])
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
PART = """() => { const M = __M(), W = M.world, r = M.renderer.info.render;
  return { tris: r.triangles, calls: r.calls, witches: (M.player.m.shown ? M.player.m.tris : 0) + (M.ally.m.shown ? M.ally.m.tris : 0) }; }"""
# 30 spots: a 40 m grid over the crater, on dry land at least 25 m inside the border, spread evenly (every n-th)
SPOTS = """() => { const W = __M().world, o = []; for (let z = -600; z <= 600; z += 40) for (let x = -600; x <= 600; x += 40) if (W.wallDist(x, z) > 25 && W.h(x, z) > W.wlAt(x, z) + 0.5) o.push([x, z, W.place.where(W, { x, z })]); const k = o.length / 30; return Array.from({ length: 30 }, (_, i) => o[Math.floor(i * k)]); }"""
with Mere(pr, (640, 400)) as m:
    out = res.get(pr, {'rows': []}); out['load_s'] = round(m.load, 1)
    spots = m.js(SPOTS); out['spots'] = spots
    if part == 0:
        m.step(4); out['start'] = m.js(PART)
        m.js('() => { __M().S.hideWitches = true; }'); m.step(2); out['start_no_witches'] = m.js(PART); m.js('() => { __M().S.hideWitches = false; }')
        # in the air: 40 m over the lake south of the drowned island, looking north across it
        m.js("""() => { const M = __M(), p = M.player, I = M.world.island; p.pos.set(I.x, 3 + 40, I.z + 120); p.ground = false; p.soar = true; p.vy = 0; M.S.camYaw = Math.PI; M.S.camPitch = 0.35; M.S.snap = true; M.S.hold = true; }""")
        m.step(3); out['air'] = m.js(PART); m.js('() => { __M().S.hold = false; }')
        out['rows'] = [r for r in out['rows'] if r.get('part') != 0]
    else:
        out['rows'] = [r for r in out['rows'] if r.get('part') != 1]
    t0 = time.time()
    for (x, z, where) in spots[part * 15:(part + 1) * 15]:
        for yaw in (0, 1.5708, 3.14159, 4.71239):
            m.park(x, z, yaw); m.step(3); d = m.js(PART); d.update({'x': x, 'z': z, 'yaw': yaw, 'where': where, 'part': part}); out['rows'].append(d)
    out['secs_part%d' % part] = round(time.time() - t0)
    out['errors_part%d' % part] = m.errors[:5]
    rows = out['rows']
    if rows:
        out['views'] = len(rows); out['mean'] = round(sum(r['tris'] for r in rows) / len(rows)); out['calls_mean'] = round(sum(r['calls'] for r in rows) / len(rows))
        s = sorted(rows, key=lambda r: -r['tris']); out['heaviest'] = s[:3]; out['lightest'] = s[-1]
    res[pr] = out
    print(pr, part, 'views', len(rows), 'mean', out.get('mean'), 'heaviest', s[0] if rows else None, 'start', out.get('start'), 'air', out.get('air'), 'errors', m.errors[:3], flush=True)
json.dump(res, open(OUT, 'w'), indent=1)
