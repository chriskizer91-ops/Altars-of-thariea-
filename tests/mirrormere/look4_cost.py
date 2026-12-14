"""look4_cost.py: Mirrormere look pass 4 (Dec 13, 2026): what the lake bed's weed and stones and its net of light each cost
on their own. At measure_under_3b.py's three spots under the lake (the village's bed, the open bed, the island's foot),
with Reedbreath cast and the game's own camera following her down, one frame is drawn N times (waiting each time until the
picture is really finished, the middle time kept; look3_cost.py's way) four ways, in turns, R rounds:
  all      as the page draws it
  no-bed   the weed and stones hidden (the net of light on)
  no-light the net of light off (the weed and stones drawn)
  neither  both off (what the view under the water was before this pass, less two tiny sums)
and the triangles and draw calls of each. Then, above the water (the start), that the bed is not drawn at all.
    python3 -I tests/mirrormere/look4_cost.py laptop|phone       writes tests/mirrormere/results-look4-cost.json"""
import json, math, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; N = 5; ROUNDS = 2
OUT = os.path.join(HERE, 'results-look4-cost.json'); res = json.load(open(OUT)) if os.path.exists(OUT) else {}
size, kw = ((1280, 720), {}) if SET == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
src = open(os.path.join(HERE, 'measure_under_3b.py')).read()
grab = lambda name: src.split(name + " = '''")[1].split("'''")[0]
TIME, DIVE = grab('TIME'), grab('DIVE')
WAYS = {'all': [True, True], 'no-bed': [False, True], 'no-light': [True, False], 'neither': [False, False]}
SETW = '''([bed, light]) => { const M = __M(), u = M.cast.under, B = u.bed;
  for (const k in B.meshes) B.meshes[k].visible = bed && B.meshes[k].count > 0;
  if (!u._k) u._k = u.causU.value.x; u.causU.value.x = light ? u._k : 0;
  M.renderer.info.reset(); M.composer.render(); const r = M.renderer.info.render; return { tris: r.triangles, calls: r.calls }; }'''
out = {'setting': SET, 'size': size, 'N': N, 'rounds': ROUNDS, 'spots': []}
with Mere(SET, size, extra='&fresh', **kw) as m:
    spots = m.js('''() => { const M = __M(), P = M.marks.P, W = M.world, s = W.SPAWN, I = P.island;
      const mid = [s.x + (I.x - s.x) * 0.55, s.z + (I.z - s.z) * 0.55];
      let foot = null; const a = I.face + Math.PI + (2 - 4) * 0.62; for (let r = I.r + 4; r < I.r + 40; r += 0.5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (W.wlAt(x, z) - W.h(x, z) > 3.4) { foot = [I.x + Math.sin(a) * (r + 3), I.z + Math.cos(a) * (r + 3), a + Math.PI]; break; } }
      return [['the drowned village', P.village.x - 16, P.village.z + 2, Math.PI / 2], ['the open lake bed', mid[0], mid[1], Math.atan2(I.x - s.x, I.z - s.z)], ['the island\\'s foot', foot[0], foot[1], foot[2]]]; }''')
    for (name, x, z, yaw) in spots:
        d = m.js(DIVE, [x, z, yaw]); m.js('(y) => { const M = __M(); M.S.camYaw = y; M.player.yaw = y; M.S.snap = true; }', yaw); m.step(3)
        m.js('() => { __M().S.noDraw = true; }')
        row = {'name': name, 'bed_drawn': m.js('() => __M().cast.under.bed.drawn'), 'ways': {k: {'ms': []} for k in WAYS}}
        for r in range(ROUNDS):
            for k, (bed, light) in WAYS.items():
                info = m.js(SETW, [bed, light]); row['ways'][k].update(info); row['ways'][k]['ms'].append(m.js(TIME, [N]))
        m.js(SETW, [True, True]); m.js('() => { const M = __M(); M.S.noDraw = false; M.cast.under._k = 0; }')
        for k in WAYS: row['ways'][k]['ms_mean'] = round(sum(row['ways'][k]['ms']) / ROUNDS, 1)
        w = row['ways']; row['bed_ms'] = round(w['all']['ms_mean'] - w['no-bed']['ms_mean'], 1); row['light_ms'] = round(w['all']['ms_mean'] - w['no-light']['ms_mean'], 1); row['both_ms'] = round(w['all']['ms_mean'] - w['neither']['ms_mean'], 1)
        row['bed_tris'] = w['all']['tris'] - w['no-bed']['tris']; row['bed_calls'] = w['all']['calls'] - w['no-bed']['calls']
        print(SET, name, json.dumps({k: row[k] for k in ('bed_drawn', 'bed_ms', 'light_ms', 'both_ms', 'bed_tris', 'bed_calls')}), {k: w[k]['ms_mean'] for k in w}, flush=True)
        out['spots'].append(row)
    for k in ('bed_ms', 'light_ms', 'both_ms', 'bed_tris', 'bed_calls'): out[k + '_mean'] = round(sum(r[k] for r in out['spots']) / len(out['spots']), 1)
    for k in WAYS: out[k + '_ms_mean'] = round(sum(r['ways'][k]['ms_mean'] for r in out['spots']) / len(out['spots']), 1)
    # above the water, at the start, nobody under: the bed is not drawn and the light is off
    m.js('() => { const M = __M(), s = M.world.SPAWN; M.cast.under.update(M.camera, M.S, 0); M.park(s.x, s.z, s.yaw); M.S.snap = true; }'); m.step(40)
    out['above_at_the_start'] = m.js('''() => { const M = __M(), u = M.cast.under, B = u.bed; let shown = 0, inst = 0; for (const k in B.meshes) { if (B.meshes[k].visible) shown++; inst += B.meshes[k].count; }
      const r = M.renderer.info.render; return { bed_meshes_shown: shown, bed_instances: inst, light: u.causU.value.x, camera_under: u.under, tris: r.triangles, calls: r.calls, placed: B.info }; }''')
    print('above', out['above_at_the_start'], flush=True)
    out['errors'] = m.errors[:5]; out['requests'] = m.requests[:3]
res[SET] = out; json.dump(res, open(OUT, 'w'), indent=1)
print('done', SET, {k: out[k] for k in out if k.endswith('_mean')}, 'errors', m.errors[:3])
