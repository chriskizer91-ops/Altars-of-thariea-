"""The coordinator's own check of Mirrormere look pass 4 (the lake bed), Dec 13. Laptop setting (1280 x 720) first.
Places the helper did not picture, with a player's own camera:
  1. above the water with no one under: how many weeds and stones are drawn (should be 0), at the start and swimming
     over the village;
  2. three dives the helper did not picture: off the north jetty's end, 25 m out from the standing stones' shore, and
     beside the lodge; what is drawn, the triangles, and a picture each;
  3. walking the bed 12 s straight through the thick weed by the village: how far she gets (do the stones hold her?);
  4. walking up out of the water with breath left: the pictures as the camera comes out, and what is drawn after;
  5. Phone setting: one dive by the village: what is drawn, a picture.
    python3 -I tests/mirrormere/coordinator_check_look4.py laptop|phone"""
import json, math, os, re, sys
sys.dont_write_bytecode = True
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
from drive import Mere
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/session-dec13/look4/'); os.makedirs(OUT, exist_ok=True)
RES = os.path.join(T, 'results-coordinator-check-look4.json'); R = json.load(open(RES)) if os.path.exists(RES) else {}
PART = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
WALK = re.search(r"WALK = r'''(.*?)'''", open(os.path.join(T, 'kore_swim.py')).read(), re.S).group(1)
LIB = r'''
window.__L = {
  S() { const M = __M(), p = M.player, a = M.ally, W = M.world, C = M.cast, B = C.under.bed, wl = W.wlAt(p.pos.x, p.pos.z), c = M.camera.position;
    return { drawn: B ? { ...B.drawn } : null, bed_on: B ? B.on : null, tris: M.renderer.info.render.triangles, calls: M.renderer.info.render.calls, at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)],
      water_deep_m: +(wl - W.h(p.pos.x, p.pos.z)).toFixed(1), feet_over_bed_m: +(p.pos.y - W.h(p.pos.x, p.pos.z)).toFixed(2), feet_over_water_m: +(p.pos.y - wl).toFixed(2), camera_over_water_m: +(c.y - W.wlAt(c.x, c.z)).toFixed(2),
      sink: +C.summary().sink.toFixed(2), breath: C.summary().breath, kore_m: +Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z).toFixed(1) }; },
  run(s) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < Math.round(s * 30); i++) M.frame(1 / 30); M.S.noDraw = false; },
  P() { const P = __M().marks.P, o = {}; for (const k of Object.keys(P)) { const v = P[k]; if (v && typeof v.x === 'number') o[k] = { x: v.x, z: v.z, yaw: v.yaw }; else if (Array.isArray(v) && v[0] && typeof v[0].x === 'number') o[k] = v.map(q => ({ x: q.x, z: q.z, yaw: q.yaw })); } return o; },
  // from a spot, the first place along a heading where the water is at least 'deep' m deep
  out(x, z, yaw, deep) { const W = __M().world; for (let s = 0; s < 120; s += 1) { const px = x + Math.sin(yaw) * s, pz = z + Math.cos(yaw) * s; if (W.wlAt(px, pz) - W.h(px, pz) > deep) return [px, pz, s]; } return null; },
  dive(x, z, yaw) { const M = __M(); M.park(x, z, yaw); M.cast.field.cd.reedbreath = 0; M.cast.pick('reedbreath'); },
  fwd(s) { const M = __M(), p = M.player, a = [p.pos.x, p.pos.z]; M.S.noDraw = true; let t = 0; while (t < s) { M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; } M.input.keys = {}; M.S.noDraw = false; return +Math.hypot(p.pos.x - a[0], p.pos.z - a[1]).toFixed(1); },
};'''
def shot(m, name, settle=4):
    m.step(settle); m.pg.screenshot(path=OUT + name, type='jpeg', quality=88, timeout=180000); print('shot', name, flush=True)
def S(m): return m.js('() => __L.S()')
def run(m, s): m.js('([s]) => __L.run(s)', [s])
def dive(m, x, z, yaw):
    m.js('([x, z, yaw]) => __L.dive(x, z, yaw)', [x, z, yaw]); run(m, 1.5); m.pg.keyboard.press('f') if PART == 'laptop' else m.pg.tap('#bCast'); t = 0
    while t < 20:
        run(m, 0.5); t += 0.5; k = S(m)
        if k['feet_over_bed_m'] < 0.3 and k['sink'] > 1: break
    m.step(3); return S(m)

if PART == 'laptop':
    with Mere('laptop', (1280, 720), extra='&fresh&level=6') as m:
        m.js(LIB); r = {'load_s': round(m.load, 1)}
        m.step(3); r['at_the_start_no_one_under'] = S(m)
        P = m.js('() => __L.P()'); v, isl, st = P['village'], P['island'], P['stones']
        w = m.js(WALK, [v['x'], v['z'], 200]); m.step(3); k = S(m); r['swimming_over_the_village_no_one_under'] = {'drawn': k['drawn'], 'bed_on': k['bed_on'], 'water_deep_m': k['water_deep_m']}; shot(m, 'c-01-swimming-over-the-village.jpg')
        spots = {}
        jn = json.load(open(os.path.join(T, 'results-places-3a.json')))['jetty_spots'][0]
        o = m.js('([x, z, yaw, d]) => __L.out(x, z, yaw, d)', [jn['x'], jn['z'], jn['yaw'], 3]); spots['off the north jetty'] = (o, jn['yaw'])
        y2 = math.atan2(isl['x'] - st['x'], isl['z'] - st['z']); o = m.js('([x, z, yaw, d]) => __L.out(x, z, yaw, d)', [st['x'], st['z'], y2, 3]); spots['out from the standing stones'] = ([o[0] + math.sin(y2) * 15, o[1] + math.cos(y2) * 15, o[2] + 15], y2 + math.pi)
        lg = P.get('lodge'); 
        if lg:
            y3 = math.atan2(isl['x'] - lg['x'], isl['z'] - lg['z']); o = m.js('([x, z, yaw, d]) => __L.out(x, z, yaw, d)', [lg['x'], lg['z'], y3, 2])      # (2 m: the lodge's side of the lake is shallow)
            if o: spots['out from the lodge'] = ([o[0] + math.sin(y3) * 4, o[1] + math.cos(y3) * 4, o[2] + 4], y3 + math.pi)
            else: r['out_from_the_lodge'] = 'no water 2 m deep within 120 m on the line to the island'
        r['dives'] = {}
        for i, (name, (o, yaw)) in enumerate(spots.items()):
            k = dive(m, o[0], o[1], yaw); r['dives'][name] = {'water_deep_m': k['water_deep_m'], 'drawn': k['drawn'], 'triangles': k['tris'], 'draw_calls': k['calls'], 'kore_m': k['kore_m']}; print(name, r['dives'][name], flush=True)
            shot(m, 'c-02-dive-%d-%s.jpg' % (i, name.replace(' ', '-')))
            m.js('([yaw]) => { const S = __M().S; S.camYaw = yaw; S.snap = true; }', [yaw + math.pi]); shot(m, 'c-02-dive-%d-%s-other-way.jpg' % (i, name.replace(' ', '-')))
        # through the thick weed by the village, straight, 12 s
        dx, dz = v['x'] - isl['x'], v['z'] - isl['z']; d = math.hypot(dx, dz); yaw = math.atan2(dx, dz)
        k = dive(m, v['x'] - dx / d * 30, v['z'] - dz / d * 30, yaw); went = m.js('([s]) => __L.fwd(s)', [12]); k2 = S(m)
        r['walk_through_the_village_weed_12s'] = {'went_m': went, 'drawn_at_the_end': k2['drawn'], 'feet_over_bed_m': k2['feet_over_bed_m']}; shot(m, 'c-03-after-walking-through.jpg')
        # up out of the water with breath left: from the shallows by the start, toward the shore
        st0 = r['at_the_start_no_one_under']['at']; y4 = math.atan2(isl['x'] - st0[0], isl['z'] - st0[1]); o = m.js('([x, z, yaw, d]) => __L.out(x, z, yaw, d)', [st0[0], st0[1], y4, 2.5])
        k = dive(m, o[0], o[1], y4 + math.pi); seen = []
        for i in range(14):
            m.js('([s]) => __L.fwd(s)', [0.7]); m.step(2); k = S(m); seen.append({'feet_over_water_m': k['feet_over_water_m'], 'camera_over_water_m': k['camera_over_water_m'], 'drawn': k['drawn'], 'water_deep_m': k['water_deep_m']})
            if i in (2, 4, 6, 8, 10, 13): shot(m, 'c-04-walking-out-%02d.jpg' % i, 1)
            if k['water_deep_m'] < -0.5 and i > 8: break
        r['walking_out_of_the_water'] = seen
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['laptop'] = r; json.dump(R, open(RES, 'w'), indent=1); print(json.dumps(r, indent=1)[:5000])
if PART == 'phone':
    with Mere('phone', (412, 915), extra='&fresh&level=6', touch=True, mobile=True) as m:
        m.js(LIB); r = {}; m.step(3); r['at_the_start_no_one_under'] = S(m)['drawn']
        P = m.js('() => __L.P()'); v, isl = P['village'], P['island']; dx, dz = v['x'] - isl['x'], v['z'] - isl['z']; d = math.hypot(dx, dz)
        k = dive(m, v['x'] - dx / d * 18, v['z'] - dz / d * 18, math.atan2(dx, dz)); r['dive_by_the_village'] = {'drawn': k['drawn'], 'triangles': k['tris'], 'draw_calls': k['calls']}; shot(m, 'c-05-phone-village.jpg')
        r['errors'] = m.errors[:8]; r['requests'] = m.requests[:5]
        R['phone'] = r; json.dump(R, open(RES, 'w'), indent=1); print(json.dumps(r, indent=1))
print('done', PART)
