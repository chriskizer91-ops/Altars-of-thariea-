"""measure_under_3b.py: Mirrormere step 3 stage B: what the view under the water costs, against the view above it.
At three spots under the lake (the drowned village's bed, the open lake bed between the start and the island, the island's
foot), with Reedbreath cast and both witches on the bed and the camera following her down (the game's own camera):
  - triangles and draw calls drawn a frame, facing four ways (as measure.py counts them);
  - the time one frame takes to draw (look3_cost.py's way: drawn N times, waiting each time until the picture is really
    finished with a one-dot read back, the middle time kept), under the water, and with the same camera 1.5 m over the
    surface at the same spot looking the same way (the view above it); and under the water with the water sheet hidden
    (what the pale ceiling itself costs).
On this machine (no graphics chip) the work done for each dot shows up directly in the time.
    python3 -I tests/mirrormere/measure_under_3b.py laptop|phone      writes tests/mirrormere/results-measure-under-3b.json"""
import json, math, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; N = 5
OUT = os.environ.get('ALTARS_RES') or os.path.join(HERE, 'results-measure-under%s.json' % os.environ.get('ALTARS_RES_TAG', '-3b'))      # (look pass 4: ALTARS_RES_TAG=-look4, or ALTARS_RES for a whole path)
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
size, kw = ((1280, 720), {}) if SET == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
TIME = '''([n]) => { const M = __M(), gl = M.renderer.getContext(), px = new Uint8Array(4), t = [];
  for (let i = 0; i < n; i++) { const a = performance.now(); M.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); }
  t.sort((a, b) => a - b); return +t[t.length >> 1].toFixed(1); }'''
DIVE = '''([x, z, yaw]) => { const M = __M(), W = M.world, C = M.cast; M.growth.quickRites(); C.field.cd.reedbreath = 0;
  M.park(x, z, yaw, 0.3); M.player.pos.y = W.wlAt(x, z) - 0.9; M.ally.pos.set(x - Math.sin(yaw) * 2.4 + Math.cos(yaw) * 1.6, W.wlAt(x, z) - 0.9, z - Math.cos(yaw) * 2.4 - Math.sin(yaw) * 1.6);
  M.S.noDraw = true; for (let i = 0; i < 6; i++) M.frame(1 / 30); C.pick('reedbreath'); C.cast(); for (let i = 0; i < 110; i++) M.frame(1 / 30); M.S.noDraw = false;
  return { sink: C.sink(), y: M.player.pos.y, bed: W.h(M.player.pos.x, M.player.pos.z), wl: W.wlAt(x, z) }; }'''
INFO = '''() => { const M = __M(), r = M.renderer.info.render; return { tris: r.triangles, calls: r.calls, under: M.cast.dive.under, cam: M.camera.position.toArray().map(v => +v.toFixed(2)) }; }'''
out = {'setting': SET, 'size': size, 'spots': []}
with Mere(SET, size, extra='&fresh', **kw) as m:
    spots = m.js('''() => { const M = __M(), P = M.marks.P, W = M.world, s = W.SPAWN, I = P.island, L = Math.hypot(I.x - s.x, I.z - s.z);
      const mid = [s.x + (I.x - s.x) * 0.55, s.z + (I.z - s.z) * 0.55];
      let foot = null; const a = I.face + Math.PI + (2 - 4) * 0.62; for (let r = I.r + 4; r < I.r + 40; r += 0.5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (W.wlAt(x, z) - W.h(x, z) > 3.4) { foot = [I.x + Math.sin(a) * (r + 3), I.z + Math.cos(a) * (r + 3), a + Math.PI]; break; } }
      return [['the drowned village (its bed, 16 m west of its middle, facing it)', P.village.x - 16, P.village.z + 2, Math.PI / 2], ['the open lake bed (between the start and the island)', mid[0], mid[1], Math.atan2(I.x - s.x, I.z - s.z)], ['the island\\'s foot (facing the island)', foot[0], foot[1], foot[2]]]; }''')
    for (name, x, z, yaw) in spots:
        d = m.js(DIVE, [x, z, yaw]); row = {'name': name, 'x': round(x, 1), 'z': round(z, 1), 'dive': d, 'faces': []}
        for k in range(4):
            yw = yaw + k * math.pi / 2
            m.js('(y) => { const M = __M(); M.S.camYaw = y; M.player.yaw = y; M.S.snap = true; }', yw); m.step(3); f = m.js(INFO); f['yaw'] = round(yw, 3); row['faces'].append(f)
        m.js('(y) => { const M = __M(); M.S.camYaw = y; M.player.yaw = y; M.S.snap = true; }', yaw); m.step(3)
        m.js('() => { __M().S.noDraw = true; }')
        row['under_ms'] = m.js(TIME, [N]); row['under_info'] = m.js(INFO)
        m.js('() => { __M().world.water.visible = false; }'); row['under_no_water_ms'] = m.js(TIME, [N]); m.js('() => { __M().world.water.visible = true; }')
        # the same camera, 1.5 m over the surface, looking the same way (the view above it)
        m.js('() => { const M = __M(), c = M.camera, W = M.world, q = c.position.clone(), look = new (q.constructor)(); c.getWorldDirection(look); const wl = W.wlAt(q.x, q.z); M.S.freeCam = { pos: [q.x, wl + 1.5, q.z], look: [q.x + look.x * 10, wl + 1.5 + Math.max(look.y, -0.3) * 10, q.z + look.z * 10] }; M.S.noDraw = false; }')
        m.step(3); m.js('() => { __M().S.noDraw = true; }')
        row['above_ms'] = m.js(TIME, [N]); row['above_info'] = m.js(INFO)
        m.js('() => { __M().world.water.visible = false; }'); row['above_no_water_ms'] = m.js(TIME, [N]); m.js('() => { __M().world.water.visible = true; }')
        m.js('() => { const M = __M(); M.S.freeCam = null; M.S.noDraw = false; M.S.snap = true; }')
        row['water_ms_under'] = round(row['under_ms'] - row['under_no_water_ms'], 1); row['water_ms_above'] = round(row['above_ms'] - row['above_no_water_ms'], 1)
        print(SET, name, {k: row[k] for k in ('under_ms', 'under_no_water_ms', 'above_ms', 'above_no_water_ms')}, [f['tris'] for f in row['faces']], [f['under'] for f in row['faces']], flush=True)
        out['spots'].append(row)
    allf = [f for r in out['spots'] for f in r['faces']]
    out['tris_mean'] = round(sum(f['tris'] for f in allf) / len(allf)); out['tris_max'] = max(f['tris'] for f in allf); out['all_under'] = all(f['under'] for f in allf)
    out['calls_mean'] = round(sum(f['calls'] for f in allf) / len(allf))
    px = size[0] * size[1]
    out['ms_under_mean'] = round(sum(r['under_ms'] for r in out['spots']) / 3, 1); out['ms_above_mean'] = round(sum(r['above_ms'] for r in out['spots']) / 3, 1)
    out['water_ms_under_mean'] = round(sum(r['water_ms_under'] for r in out['spots']) / 3, 1); out['water_ms_above_mean'] = round(sum(r['water_ms_above'] for r in out['spots']) / 3, 1)
    out['ns_per_dot_under_vs_above'] = round((out['ms_under_mean'] - out['ms_above_mean']) * 1e6 / px, 1)
    out['errors'] = m.errors[:5]; out['requests'] = m.requests[:3]
res[SET] = out; json.dump(res, open(OUT, 'w'), indent=1)
print(SET, 'tris mean', out['tris_mean'], 'max', out['tris_max'], 'ms under', out['ms_under_mean'], 'above', out['ms_above_mean'], 'water under', out['water_ms_under_mean'], 'above', out['water_ms_above_mean'], 'errors', m.errors[:3])
