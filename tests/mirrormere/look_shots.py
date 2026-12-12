"""look_shots.py: Mirrormere's look pass 1 (Dec 12, 2026): the same fixed views before and after, from look_views.json.
    python3 -I tests/mirrormere/look_shots.py before|after laptop|phone [--page path/to/page.html] [names...]
Pictures go to docs/mirrormere/look-1/<before|after>/<name>.jpg. The 'before' pictures were taken on the page as step 2
left it (a copy of build/mirrormere.html, sha256 ba719cec3ca21ec6). Uses shots2.py's way of standing her somewhere
(PUT), with the game's own follow camera. Writes results-look-shots.json (triangles, draw calls, where she stood)."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import drive
from drive import Mere
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
args = sys.argv[1:]; page = None
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
which, setting, want = args[0], args[1], set(args[2:])
if page: drive.PAGE = page
OUT = os.path.join(REPO, 'docs', 'mirrormere', 'look-1', which) if which in ('before', 'after') else os.path.join('/home/claude/work/mirrormere-look', which)      # trial runs go to the work folder
os.makedirs(OUT, exist_ok=True)
RES = os.path.join(HERE, 'results-look-shots.json'); res = json.load(open(RES)) if os.path.exists(RES) else {}
VIEWS = json.load(open(os.path.join(HERE, 'look_views.json')))
PUT = '''([x, z, tx, tz, pitch, dist, yaw, side]) => { const M = __M(), W = M.world, p = M.player; const yw = yaw != null ? yaw : Math.atan2(tx - x, tz - z);
  M.S.freeCam = null; M.S.hideWitches = false; M.park(x, z, yw, pitch); const fl = M.solids.floor(x, Math.max(W.h(x, z), 3) + 2, z, 0.5, 6);
  p.pos.y = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9, fl ?? -1e9); const a = M.ally, s = side ?? 1; a.pos.set(x - Math.sin(yw) * 1.6 + Math.cos(yw) * 1.4 * s, 0, z - Math.cos(yw) * 1.6 - Math.sin(yw) * 1.4 * s);
  const fa = M.solids.floor(a.pos.x, p.pos.y + 1, a.pos.z, 0.5, 4); a.pos.y = Math.max(W.h(a.pos.x, a.pos.z), W.wlAt(a.pos.x, a.pos.z) - 0.9, fa ?? -1e9); a.yaw = yw; a.ground = true; a.vy = 0; M.S.camDist = dist || 6.5; M.S.snap = true; M.S.hold = true; }'''
# what the views need from the page: the places (mere_marks.js), the landing, the start, the way step 1's start looked
# (up the north arm), and a spot on the west side where the wind holds her (40 m inside the ridge line, as checks.py)
INFO = '''() => { const M = __M(), K = M.marks, W = M.world, I = K.P.island; let wb = null;
  for (let r = 0; r < 900; r += 1) { const x = I.x - r, z = I.z; if (W.wallDist(x, z) < 40) { wb = [x, z]; break; } }
  return JSON.parse(JSON.stringify({ P: K.P, start: K.start, landing: W.sites2.landing, openView: W.openView(K.start), westBorder: wb })); }'''
def along(p, q, d):
    dx, dz = q['x'] - p['x'], q['z'] - p['z']; l = math.hypot(dx, dz) or 1; return p['x'] + dx / l * d, p['z'] + dz / l * d
def side(p, yaw, a, b):
    return p['x'] + math.cos(yaw) * a + math.sin(yaw) * b, p['z'] - math.sin(yaw) * a + math.cos(yaw) * b
size, kw = ((1280, 720), {}) if setting == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
key = which + '-' + setting; res[key] = res.get(key, {}) if want else {}
with Mere(setting, size, **kw) as m:
    print('load', round(m.load, 1), 'page', drive.PAGE, 'errors', m.errors[:3], flush=True); D = m.js(INFO)
    for v in VIEWS[setting]:
        if want and v['name'] not in want: continue
        if v.get('start'):
            m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; M.S.hold = false; M.S.camPitch = 0.22; M.S.camDist = 6.5; M.S.snap = true; }')
            m.step(40)
        else:
            exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'along': along, 'side': side, 'math': math})
        r = m.step(v.get('settle', 6))
        m.js('() => { const t = document.querySelector("#toast"); if (t) { t.classList.remove("on"); t.style.visibility = "hidden"; } }')      # the arrival line is not part of the look
        m.step(1)
        path = os.path.join(OUT, v['name'] + '.jpg'); m.pg.screenshot(path=path, type='jpeg', quality=90, timeout=180000)
        w = m.js('() => { const M = __M(), p = M.player.pos, c = M.camera.position; return { at: [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1)], cam: [+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1)] }; }')
        res[key][v['name']] = {**r, **w}; print(v['name'], r, w, flush=True)
    res[key]['errors'] = m.errors[:5]; res[key]['requests'] = m.requests[:5]; res[key]['load_s'] = round(m.load, 1)
res['when'] = time.strftime('%Y-%m-%d %H:%M')
if which in ('before', 'after'): json.dump(res, open(RES, 'w'), indent=1)
