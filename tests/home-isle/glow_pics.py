"""glow_pics.py: Home Isle, Dec 10 (step 3e): the highest island's glow (finds.json driftGlow), seen on the Phone setting
from the Sky Garden and from the valley floor (the island is always at dusk), each with its gold glimmer and without it (the
wider veins stay in both), so the difference can be seen. Pictures in
docs/home-isle/step-3e/screenshots/glow-*.jpg; numbers (distances, heights, triangles drawn) printed and saved in
tests/home-isle/results-glow.json."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3e', 'screenshots'); os.makedirs(SH, exist_ok=True)
D5 = "__M().marks.list.find(i => i.name === 'The Drift 5')"; G = "__M().marks.garden"
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; G.told.tip = 1; t.style.transition = 'none'; t.classList.remove('on'); }"
res = {}
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=4') as m:
    T = lambda c, a=None: m.js(c, a)
    T(QUIET)
    T("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'splinteredShards'); G.taken.delete(f); }")      # (the test level's plan took it; it waits on the island in play)
    # where to stand: 1. the Sky Garden's far side, looking up; 2. the valley floor: the lowest open ground 150 to 400 m
    # from the island, looking up at it
    spots = T("""() => { const M = __M(), g = %s, d = %s, W = M.world, u = Math.atan2(g.x - d.x, g.z - d.z);
      const gx = g.x + Math.sin(u) * 18, gz = g.z + Math.cos(u) * 18, gy = M.solids.floor(gx, 200, gz, 0.5, 200);
      let v = null; for (let r = 150; r <= 400; r += 10) for (let a = 0; a < 6.28; a += 0.13) { const x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r;
        if (W.wallDist(x, z) < 20 || M.marks.list.some(i => Math.hypot(i.x - x, i.z - z) < (i.r || 10) + 25)) continue; const h = W.h(x, z); if (h < W.wlAt(x, z) + 0.3 || h > W.wlAt(x, z) + 1.5) continue;      // the shore of the island's waters: open ground (no trees stand at the water)
        let clear = true; for (let k = 1; k < 60 && clear; k++) { const t = k / 60, px = x + (d.x - x) * t, pz = z + (d.z - z) * t, py = h + 1.6 + (d.y - 20 - h) * t; if (W.h(px, pz) > py - 3 || M.marks.list.some(i => i.name !== d.name && Math.hypot(i.x - px, i.z - pz) < (i.r || 10) && py < i.y + 40)) clear = false; }
        if (clear && (!v || h < v.h - 0.5)) v = { x, z, h, r }; }
      return { garden: { x: gx, z: gz, y: gy }, valley: v, island: { x: d.x, y: d.y, z: d.z } }; }""" % (G, D5))
    res['spots'] = spots
    def view(where, glow):
        T("(on) => { const M = __M(); M.growth.noShine = !on; if (!on) { const P = M.growth.p.parts; for (let i = 0; i < P.life.length; i++) P.life[i] = 0; } }", glow)
        s = spots[where]; y = s.get('y', s.get('h'))
        T("""([x, y, z]) => { const M = __M(), d = %s, p = M.player; p.pos.set(x, y, z); p.ground = true; p.vy = 0; const hx = d.x - x, hz = d.z - z, hl = Math.hypot(hx, hz);
          p.yaw = Math.atan2(hx, hz); M.S.camYaw = p.yaw; const e = Math.atan2(d.y - y, hl);
          M.S.freeCam = { pos: [x - hx / hl * 10, y + 1.6, z - hz / hl * 10], look: [x + hx / hl * 10, y + 1.6 + Math.tan(e) * 10 * 0.92, z + hz / hl * 10] }; M.S.snap = true; }""" % D5, [s['x'], y, s['z']])
        T("() => { const M = __M(); for (let i = 0; i < 90; i++) M.frame(1 / 30); }")      # three seconds of play (the headless phone draws slowly)
        T(QUIET)
        name = 'glow-%s-%s.jpg' % (where, 'on' if glow else 'off')
        m.shot(os.path.join(SH, name), 6)
        return {'tris': T("() => __M().renderer.info.render.triangles"), 'dist': round(((s['x'] - spots['island']['x']) ** 2 + (s['z'] - spots['island']['z']) ** 2) ** 0.5), 'below': round(spots['island']['y'] - y, 1)}
    res['motes'] = T("() => { const M = __M(), P = M.growth.p.parts, d = %s; let n = 0; for (let i = 0; i < P.life.length; i++) if (P.life[i] > 0 && P.size[i] > 1) n++; return { big: n, shards: M.growth.finds.find(f => f.id === 'splinteredShards').at }; }" % D5)
    for where in ('garden', 'valley'):
        for glow in (True, False):
            res['%s-%s' % (where, 'on' if glow else 'off')] = view(where, glow)
    m.nofree()
    res['errors'] = m.errors[:5]; res['requests'] = m.requests[:5]
print(json.dumps(res, indent=1))
json.dump(res, open(os.path.join(HERE, 'results-glow.json'), 'w'), indent=1)
