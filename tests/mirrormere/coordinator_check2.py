"""The coordinator's own check of Mirrormere step 2 (Dec 12), LAPTOP FIRST (1280 x 720), then the Phone setting.
Things the helper did not check: walking straight from the start to the lodge as a player would (no waypoints); what
happens standing on a missing plank of the jetty, and getting back; a Moonleap and glide from the start toward the
island (can the island be reached without swimming?); whether Kore keeps up; the view from inside the lodge; the Phone
setting opening with the places in."""
import json, math, os, re, sys
T = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, T)
from drive import Mere
WALK = re.search(r"WALK = '''(.*?)'''", open(os.path.join(T, 'places.py')).read(), re.S).group(1)
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-2/coordinator/'); os.makedirs(OUT, exist_ok=True)
P = json.load(open(os.path.join(T, 'results-places.json')))
R = {}
def gap(m): return m.js('() => { const M = __M(); return +M.player.pos.distanceTo(M.ally.pos).toFixed(1); }')
def here(m): return m.js('() => { const M = __M(), p = M.player, W = M.world; return { x: +p.pos.x.toFixed(1), z: +p.pos.z.toFixed(1), y: +p.pos.y.toFixed(2), water: +W.wlAt(p.pos.x, p.pos.z).toFixed(2), ground: p.ground, swimming: ((q) => { const W = __M().world, wl = W.wlAt(q.pos.x, q.pos.z); return q.pos.y < wl + 0.2 && W.h(q.pos.x, q.pos.z) < wl - 0.9; })(p), where: W.place.where(W, p.pos) }; }')
def look(m, yaw): m.js('([yaw]) => { const M = __M(); M.S.camYaw = yaw; M.S.snap = true; }', [yaw])
with Mere('laptop', (1280, 720)) as m:
    R['laptop_load_s'] = round(m.load, 1)
    st = P['start']; lo = P['lodge_spot']; isl = P['on_the_dais']['walk']['at']; jn = P['jetty_spots'][0]
    m.step(6); m.shot(OUT + 'k01-start.jpg'); R['start'] = here(m)
    look(m, st['yaw'] + math.pi); m.step(4); m.shot(OUT + 'k02-start-behind.jpg')
    # 1. straight to the lodge, as a player would: hold forward toward it, Jump at deep water
    m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [st['x'], st['z'], st['yaw']])
    r = m.js(WALK, [283.8, -50.4, 180, True, 3]); r.pop('trail', None); r['kore_gap_m'] = gap(m); R['straight_to_the_lodge'] = r; print('lodge', r, flush=True)
    m.step(8); look(m, lo['yaw']); m.step(4); m.shot(OUT + 'k03-in-the-lodge.jpg')
    look(m, lo['yaw'] + math.pi / 2); m.step(4); m.shot(OUT + 'k04-in-the-lodge-2.jpg')
    look(m, lo['yaw'] + math.pi); m.step(4); m.shot(OUT + 'k05-in-the-lodge-3.jpg')
    # 2. the missing plank at 24.5 m on the north jetty: stand on it; then try to get back to the jetty's root
    dx, dz = math.sin(jn['yaw']), math.cos(jn['yaw'])
    hx, hz = jn['x'] + dx * 24.5, jn['z'] + dz * 24.5
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); for (let i = 0; i < 60; i++) M.frame(1 / 30); }', [hx, hz, jn['yaw']])
    hole = here(m); m.step(3); m.shot(OUT + 'k06-on-the-missing-plank.jpg')
    back = m.js(WALK, [jn['x'] - dx * 3, jn['z'] - dz * 3, 120, True, 3]); back.pop('trail', None)
    R['missing_plank'] = {'stood_at': hole, 'back_to_shore': back}; print('plank', R['missing_plank'], flush=True)
    # and the same walking slowly along the deck: half speed (forward held every other frame), root to end
    slow = m.js('''([x0, z0, x1, z1, yaw]) => { const M = __M(), p = M.player; M.park(x0, z0, yaw); M.S.noDraw = true; let t = 0, fell = null, i = 0; while (t < 60) { M.S.camYaw = yaw; M.input.keys = (i++ % 2) ? { KeyW: true } : {}; M.frame(1 / 30); t += 1 / 30; if (!fell && ((q) => { const W = __M().world, wl = W.wlAt(q.pos.x, q.pos.z); return q.pos.y < wl + 0.2 && W.h(q.pos.x, q.pos.z) < wl - 0.9; })(p)) fell = { at_m: +Math.hypot(p.pos.x - x0, p.pos.z - z0).toFixed(1), t: +t.toFixed(1) }; if (Math.hypot(p.pos.x - x1, p.pos.z - z1) < 1.5) break; } M.input.keys = {}; M.S.noDraw = false; return { seconds: +t.toFixed(1), fell_in: fell, left_m: +Math.hypot(p.pos.x - x1, p.pos.z - z1).toFixed(1) }; }''', [jn['x'] + dx * 2, jn['z'] + dz * 2, jn['x'] + dx * 33, jn['z'] + dz * 33, jn['yaw']])
    R['jetty_walked_slowly'] = slow; print('slow', slow, flush=True)
    # 3. a Moonleap and glide from the start toward the island
    leap = m.js('''([sx, sz, ix, iz]) => { const M = __M(), p = M.player, W = M.world; const yaw = Math.atan2(ix - sx, iz - sz); M.park(sx, sz, yaw); M.S.noDraw = true; for (let i = 0; i < 20; i++) M.frame(1 / 30);
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30); let t = 0, top = -1e9;
      while (t < 60) { M.S.camYaw = yaw; M.input.keys = { KeyW: true }; M.input.jump = true; M.frame(1 / 30); t += 1 / 30; top = Math.max(top, p.pos.y); if (t > 1 && (p.ground || ((q) => { const W = __M().world, wl = W.wlAt(q.pos.x, q.pos.z); return q.pos.y < wl + 0.2 && W.h(q.pos.x, q.pos.z) < wl - 0.9; })(p))) break; }
      M.input.jump = false; M.input.keys = {}; M.S.noDraw = false; return { air_s: +t.toFixed(1), glided_m: +Math.hypot(p.pos.x - sx, p.pos.z - sz).toFixed(0), left_to_island_m: +Math.hypot(p.pos.x - ix, p.pos.z - iz).toFixed(0), landed_swimming: ((q) => { const W = __M().world, wl = W.wlAt(q.pos.x, q.pos.z); return q.pos.y < wl + 0.2 && W.h(q.pos.x, q.pos.z) < wl - 0.9; })(p), landed_in: W.place.where(W, p.pos) }; }''', [st['x'], st['z'], isl[0], isl[1]])
    R['moonleap_from_start_toward_island'] = leap; print('leap', leap, flush=True)
    m.step(4); m.shot(OUT + 'k07-after-the-glide.jpg')
    # 4. on to the dais; does Kore come too
    r = m.js(WALK, [isl[0], isl[1], 120, True, 1.5]); r.pop('trail', None)
    for i in range(3): m.js('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 150; i++) M.frame(1 / 30); M.S.noDraw = false; }')
    r['kore_gap_after_15s_m'] = gap(m); r['kore'] = m.js('() => { const a = __M().ally; return { ground: a.ground, swimming: ((q) => { const W = __M().world, wl = W.wlAt(q.pos.x, q.pos.z); return q.pos.y < wl + 0.2 && W.h(q.pos.x, q.pos.z) < wl - 0.9; })(a), y: +a.pos.y.toFixed(2) }; }'); R['to_the_dais'] = r; print('dais', r, flush=True)
    look(m, math.atan2(st['x'] - isl[0], st['z'] - isl[1])); m.step(6); m.shot(OUT + 'k08-on-the-dais-toward-the-start.jpg')
    look(m, math.atan2(-335 - isl[0], 105 - isl[1])); m.step(6); m.shot(OUT + 'k09-on-the-dais-toward-the-stones.jpg')
    R['laptop_errors'] = m.errors[:10]; R['laptop_requests'] = m.requests[:5]
with Mere('phone', (412, 915), touch=True, mobile=True) as m:
    R['phone_load_s'] = round(m.load, 1); m.step(6); m.shot(OUT + 'k10-phone-start.jpg')
    m.js('([x, z, yaw]) => { __M().park(x, z, yaw); }', [P['on_the_dais']['walk']['at'][0] - 6, P['on_the_dais']['walk']['at'][1] + 6, 2.4]); m.step(10); m.shot(OUT + 'k11-phone-altar.jpg')
    R['phone_errors'] = m.errors[:10]; R['phone_requests'] = m.requests[:5]
json.dump(R, open(os.path.join(T, 'results-coordinator-check2.json'), 'w'), indent=1)
print('done', R['laptop_errors'], R['phone_errors'])
