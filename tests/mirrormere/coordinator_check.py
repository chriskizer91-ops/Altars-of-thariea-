"""The coordinator's own check of Mirrormere step 1 (Dec 11, night), on the Phone setting, 412 x 915, touch.
Things the helper did not check: what the player sees from the start in every direction; getting OUT of the lake from the
island in 16 directions; the east, south and west borders on foot; the view while swimming beside a cliff; Kore keeping up."""
import json, math, os, re, sys
T = '/home/claude/altars-of-thariea-/tests/mirrormere'
sys.path.insert(0, T)
from drive import Mere
src = open(os.path.join(T, 'checks.py')).read()
WALK = re.search(r"WALK = '''(.*?)'''", src, re.S).group(1)
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-1/coordinator/'); os.makedirs(OUT, exist_ok=True)
R = {}
with Mere('phone', (412, 915), touch=True, mobile=True) as m:
    R['load_s'] = round(m.load, 1)
    S0 = m.js('() => { const W = __M().world, S = W.SPAWN, I = W.island; return [S.x, S.z, S.yaw, I.x, I.z, I.r, W.HALF]; }')
    sx, sz, syaw, ix, iz, ir, H = S0
    R['start'] = S0
    m.step(5); m.shot(OUT + 'c01-start.jpg')
    for k, name in enumerate(['right', 'behind', 'left']):
        yaw = syaw + (k + 1) * math.pi / 2
        m.park(sx, sz, yaw); m.step(4); m.shot(OUT + 'c02-start-%s.jpg' % name)
    # toward the island from the start
    m.park(sx, sz, math.atan2(ix - sx, iz - sz)); m.step(4); m.shot(OUT + 'c03-start-toward-island.jpg')
    # getting out of the lake: from the island, 16 directions, to dry ground 12 m or more from the water
    outs = []
    for k in range(16):
        a = k * math.pi / 8
        tgt = m.js('''([ix, iz, a]) => { const W = __M().world; for (let r = 10; r < 700; r += 2) { const x = ix + Math.sin(a) * r, z = iz + Math.cos(a) * r; if (W.wallDist(x, z) < 45) return null; if (W.shoreAt(x, z) >= 12 && W.h(x, z) > W.wlAt(x, z)) return [x, z, r]; } return null; }''', [ix, iz, a])
        if not tgt: outs.append({'deg': round(math.degrees(a)), 'target': None}); continue
        m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [ix, iz, a])
        r = m.js(WALK, [tgt[0], tgt[1], 150]); r.pop('trail', None)
        gap = m.js('() => { const M = __M(); return +M.player.pos.distanceTo(M.ally.pos).toFixed(1); }')
        outs.append({'deg': round(math.degrees(a)), 'dist_m': round(tgt[2]), 'reached': r['reached'], 'seconds': r['seconds'], 'jumps': r['jumps'], 'stuck_s': r['stuckSeconds'], 'swim_s': r['swimSeconds'], 'at': r['at'], 'kore_gap_m': gap})
        print('out', outs[-1], flush=True)
        if not r['reached']:
            m.step(3); m.shot(OUT + 'c04-stuck-%03d.jpg' % round(math.degrees(a)))
    R['out_of_the_lake'] = outs
    # borders: east, south, west on foot (20 s each, from 70 m inside)
    bord = {}
    for name, (dx, dz) in {'east': (1, 0), 'south': (0, 1), 'west': (-1, 0), 'north': (0, -1)}.items():
        b = m.js('''([ix, iz, dx, dz]) => { const M = __M(), p = M.player, W = M.world; let x = ix, z = iz; for (let r = 0; r < 900; r += 2) { x = ix + dx * r; z = iz + dz * r; if (W.wallDist(x, z) < 70) break; }
          const yaw = Math.atan2(dx, dz); M.park(x, z, yaw); M.S.noDraw = true; let t = 0, closest = 1e9; while (t < 20) { M.S.camYaw = yaw; M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; closest = Math.min(closest, W.wallDist(p.pos.x, p.pos.z)); }
          M.input.keys = {}; M.S.noDraw = false; return { from: [Math.round(x), Math.round(z)], closest_m_inside: +closest.toFixed(1), ended_m_inside: +W.wallDist(p.pos.x, p.pos.z).toFixed(1), on_ground: p.ground, height: +p.pos.y.toFixed(1), toast: document.querySelector('#toast').textContent }; }''', [ix, iz, dx, dz])
        bord[name] = b; print('border', name, b, flush=True)
        m.step(4); m.shot(OUT + 'c05-border-%s.jpg' % name)
    R['borders'] = bord
    # swimming beside a cliff: from the start walk toward the island 12 s then picture; and looking back at the shore
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [sx, sz, syaw])
    m.js(WALK, [ix, iz, 14]); m.step(4); m.shot(OUT + 'c06-swimming-out.jpg')
    p = m.js('() => { const p = __M().player.pos; return [p.x, p.z]; }')
    m.js('([x, z, yaw]) => { const M = __M(); M.S.camYaw = yaw; M.S.snap = true; }', [p[0], p[1], math.atan2(sx - p[0], sz - p[1])]); m.step(6); m.shot(OUT + 'c07-swimming-look-back.jpg')
    # on the island, four ways
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [ix, iz, 0]); m.step(20)
    for k in range(4):
        m.js('([yaw]) => { const M = __M(); M.S.camYaw = yaw; M.S.snap = true; }', [k * math.pi / 2]); m.step(4); m.shot(OUT + 'c08-island-%d.jpg' % k)
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]
json.dump(R, open(OUT + 'coord-check.json', 'w'), indent=1)
print(json.dumps({k: R[k] for k in ('load_s', 'errors', 'requests')}))
