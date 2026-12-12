"""shots2.py: Mirrormere step 2's pictures (docs/mirrormere/step-2/screenshots/), each from inside the page. Most on the
Laptop setting (a 1280 x 720 window: Christopher, Dec 12: "our main focus is that it runs smoothly and looks great on the
laptop"), four on the Phone setting (412 x 915, touch).
    python3 -I tests/mirrormere/shots2.py [laptop|phone] [names...]
Each view: the witch you play (Io) stands where a player would first see the place, or beside it, with the game's own
follow camera; or a fixed camera where it says so. Writes screenshots/spots.json (for the map) and results-shots2.json."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SH = os.path.join(REPO, 'docs', 'mirrormere', 'step-2', 'screenshots'); os.makedirs(SH, exist_ok=True)
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
want = set(sys.argv[2:])
def on(n): return not want or n in want
SPOTS = os.path.join(SH, 'spots.json'); spots = json.load(open(SPOTS)) if os.path.exists(SPOTS) else {}
RES = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results-shots2.json'); res = json.load(open(RES)) if os.path.exists(RES) else {}
# put her at (x, z) facing (tx, tz) (or yaw), on the ground, on a solid floor, or at the swimming level; Kore beside her
PUT = '''([x, z, tx, tz, pitch, dist, yaw, side]) => { const M = __M(), W = M.world, p = M.player; const yw = yaw != null ? yaw : Math.atan2(tx - x, tz - z);
  M.S.freeCam = null; M.S.hideWitches = false; M.park(x, z, yw, pitch); const fl = M.solids.floor(x, Math.max(W.h(x, z), 3) + 2, z, 0.5, 6);
  p.pos.y = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9, fl ?? -1e9); const a = M.ally, s = side ?? 1; a.pos.set(x - Math.sin(yw) * 1.6 + Math.cos(yw) * 1.4 * s, 0, z - Math.cos(yw) * 1.6 - Math.sin(yw) * 1.4 * s);
  const fa = M.solids.floor(a.pos.x, p.pos.y + 1, a.pos.z, 0.5, 4); a.pos.y = Math.max(W.h(a.pos.x, a.pos.z), W.wlAt(a.pos.x, a.pos.z) - 0.9, fa ?? -1e9); a.yaw = yw; a.ground = true; a.vy = 0; M.S.camDist = dist || 6.5; M.S.snap = true; M.S.hold = true; }'''
FREE = '''([pos, look]) => { const M = __M(); M.S.freeCam = { pos, look }; M.S.snap = true; M.S.hold = true; }'''
# a spot d0 to d1 metres from (px, pz) where she stands clear of trees, the camera behind her is clear of trees, and the
# camera sees (px, ty, pz) over the land; nearest in direction to (prefX, prefZ). needDry: on land only
FIND = '''([px, pz, ty, d0, d1, prefX, prefZ, needDry]) => { const M = __M(), W = M.world, trees = [];
  for (const [k, v] of Object.entries(W.kinds)) { if (!/^c_|oak|birch|willow|pine|cap/.test(k)) continue; for (const c of v.cells) for (const n of c) { const x = v.pos[n * 4], z = v.pos[n * 4 + 2]; if (Math.hypot(x - px, z - pz) < d1 + 20) trees.push([x, z]); } }
  const near = (x, z, r) => trees.some(t => Math.hypot(t[0] - x, t[1] - z) < r);
  const clear = (ax, ay, az, bx, by, bz) => { for (let k = 1; k < 80; k++) { const t = k / 80, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t; if (t < 0.92 && Math.max(W.h(x, z), W.wlAt(x, z)) > y - 0.3) return false; if (t < 0.85 && near(x, z, 2.4)) return false; } return true; };
  const pa = Math.atan2(prefX - px, prefZ - pz); let best = null;
  for (let a = 0; a < 6.283; a += 0.087) for (let d = d0; d <= d1; d += 1.5) { const x = px + Math.sin(a) * d, z = pz + Math.cos(a) * d;
    if (needDry && W.h(x, z) < W.wlAt(x, z) + 0.2) continue; if (W.wallDist(x, z) < 45 || near(x, z, 3)) continue;
    const g = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9), cx = x + Math.sin(a) * 6.5, cz = z + Math.cos(a) * 6.5, cy = Math.max(g, W.h(cx, cz)) + 2.9;
    if (near(cx, cz, 3.5) || !clear(cx, cy, cz, px, ty, pz)) continue;
    let da = Math.abs(((a - pa) + 9 * Math.PI) % (2 * Math.PI) - Math.PI); const sc = da + Math.abs(d - (d0 + d1) / 2) * 0.03;
    if (!best || sc < best[2]) best = [x, z, sc]; }
  return best; }'''
def find(m, p, ty, d0, d1, pref, dry=False):
    b = m.js(FIND, [p['x'], p['z'], ty, d0, d1, pref['x'], pref['z'], dry])
    if not b: print('no clear spot for', p, flush=True); return along(p, pref, (d0 + d1) / 2)
    return b[0], b[1]
def P(m): return m.js('() => { const K = __M().marks; return { P: K.P, start: K.start, camps: K.camps.spots }; }')
def shot(m, name, settle=5):
    r = m.step(settle); path = os.path.join(SH, name + '.jpg')
    m.pg.screenshot(path=path, type='jpeg', quality=90, timeout=180000)
    w = m.js('() => { const M = __M(), p = M.player.pos, c = M.camera.position; return { at: [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1)], cam: [+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1)], where: M.world.place.where(M.world, p) }; }')
    spots[name] = [w['at'][0], w['at'][2]] if not m.js('() => !!__M().S.freeCam') else [w['cam'][0], w['cam'][2]]
    res[name] = {**r, **w, 'setting': which}; print(name, r, w, flush=True)
def along(p, q, d):      # the point d metres from p toward q
    dx, dz = q['x'] - p['x'], q['z'] - p['z']; l = math.hypot(dx, dz) or 1; return p['x'] + dx / l * d, p['z'] + dz / l * d
def side(p, yaw, a, b):  # a metres along yaw's right, b along yaw
    return p['x'] + math.cos(yaw) * a + math.sin(yaw) * b, p['z'] - math.sin(yaw) * a + math.cos(yaw) * b
VIEWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots2_views.json')))
if which == 'laptop':
    with Mere('laptop', (1280, 720)) as m:
        print('load', round(m.load, 1), flush=True); D = P(m)
        for v in VIEWS['laptop']:
            if not on(v['name']): continue
            if v.get('start'):
                m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; M.S.hold = false; M.S.camPitch = 0.22; M.S.camDist = 6.5; M.S.snap = true; }')
                m.step(40); shot(m, v['name']); continue
            exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math, 'find': find})
            shot(m, v['name'], v.get('settle', 5))
        res['errors_laptop'] = m.errors[:5]; res['requests_laptop'] = m.requests[:5]
else:
    with Mere('phone', (412, 915), touch=True, mobile=True) as m:
        print('load', round(m.load, 1), flush=True); D = P(m)
        for v in VIEWS['phone']:
            if not on(v['name']): continue
            if v.get('start'):
                m.step(40); shot(m, v['name']); continue
            exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math, 'find': find})
            shot(m, v['name'], v.get('settle', 5))
        res['errors_phone'] = m.errors[:5]; res['requests_phone'] = m.requests[:5]
json.dump(spots, open(SPOTS, 'w'), indent=1); res['when'] = time.strftime('%Y-%m-%d %H:%M'); json.dump(res, open(RES, 'w'), indent=1)
