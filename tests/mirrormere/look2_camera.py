"""look2_camera.py: Mirrormere look pass 2 (Dec 12, 2026): the camera in the forest. The coordinator's measure of pass 1's
rule (coordinator_check_look1.py: 40 dry spots spread over the land, from a seeded shuffle, each facing four ways, Laptop
1280 x 720) taken again, with what pass 2's rule does in each view: how often the camera stood inside a tree's crown (and
that tree was left out of the picture), and how far the camera is from her (pass 2's rule never moves it). Then pictures
of the first three views where the camera stood inside a crown, with the rule off (S.noCamTrees) and on.
    python3 -I tests/mirrormere/look2_camera.py [--page page.html] [out-folder]
Writes tests/mirrormere/results-look2-camera.json (with --page: into the out folder)."""
import json, os, sys
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
import drive
from drive import Mere
args = sys.argv[1:]; page = None
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
if page: drive.PAGE = page
OUT = args[0] if args else os.path.join(os.path.dirname(T), '..', 'docs', 'mirrormere', 'look-2', 'camera')
OUT = os.path.abspath(OUT); os.makedirs(OUT, exist_ok=True)
SPOTS = '''() => { const M = __M(), W = M.world; let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const spots = []; let guard = 0; while (spots.length < 40 && guard++ < 20000) { const x = (rnd() * 2 - 1) * W.HALF, z = (rnd() * 2 - 1) * W.HALF; if (W.wallDist(x, z) < 60 || W.shoreAt(x, z) < 8 || W.h(x, z) <= W.wlAt(x, z)) continue; spots.push([x, z]); } return spots; }'''
VIEW = '''([x, z, k, off]) => { const M = __M(), p = M.player, c = M.camera, yaw = k * Math.PI / 2; M.S.noCamTrees = off; M.S.freeCam = null; M.S.hold = false; M.park(x, z, yaw);
  for (let i = 0; i < 45; i++) { M.S.camYaw = yaw; M.frame(1 / 30); }
  return { x: Math.round(x), z: Math.round(z), k, d: +Math.hypot(c.position.x - p.pos.x, c.position.y - (p.pos.y + 1.4), c.position.z - p.pos.z).toFixed(2), hidden: M.camTrees.hidden.size, which: [...M.camTrees.hidden.keys()] }; }'''
with Mere('laptop', (1280, 720)) as m:
    spots = m.js(SPOTS); rows = []
    m.js('() => { __M().S.noDraw = true; }')
    for (x, z) in spots:
        for k in range(4): rows.append(m.js(VIEW, [x, z, k, False]))
    m.js('() => { __M().S.noDraw = false; }')
    ds = sorted(r['d'] for r in rows); n = len(ds)
    R = {'page': os.path.basename(drive.PAGE), 'views': n, 'views_closer_than_3m': sum(d < 3 for d in ds), 'views_closer_than_2m': sum(d < 2 for d in ds),
         'camera_m_from_her': {'closest': ds[0], 'middle': ds[n // 2], 'farthest': ds[-1]}, 'views_camera_inside_a_crown': sum(r['hidden'] > 0 for r in rows),
         'trees_left_out_most_in_one_view': max(r['hidden'] for r in rows), 'load_s': round(m.load, 1)}
    print(json.dumps(R), flush=True)
    pics = []
    for r in [r for r in rows if r['hidden'] > 0][:3]:
        for off in (True, False):
            m.js(VIEW, [r['x'], r['z'], r['k'], off]); m.step(4)
            f = 'forest-%d-%d-%d-rule-%s.jpg' % (r['x'], r['z'], r['k'], 'off' if off else 'on'); m.pg.screenshot(path=os.path.join(OUT, f), type='jpeg', quality=88, timeout=180000); pics.append(f)
    m.js('() => { __M().S.noCamTrees = false; }')
    R['pictures'] = pics; R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]; R['rows'] = rows
json.dump(R, open(os.path.join(T, 'results-look2-camera.json') if not page else os.path.join(OUT, 'results-look2-camera.json'), 'w'), indent=1)
print('errors', R['errors'], 'requests', R['requests'], 'pictures', pics)
