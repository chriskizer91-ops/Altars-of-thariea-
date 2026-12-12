"""The coordinator's own check of look pass 1 (Dec 12), Laptop setting, 1280 x 720.
The helper's new rule keeps the follow camera out of tree crowns by bringing it in toward her. In a crater that is mostly
pine forest, how often does that leave the camera close behind her? 40 dry spots spread over the land (a fixed list from
a seeded shuffle), each facing four ways: how far the camera ends up from her, with the rule and (for comparison) on
step 2's page given as the first argument. Also: the page opens with 0 errors."""
import json, os, sys
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, T)
import drive
from drive import Mere
if len(sys.argv) > 1: drive.PAGE = sys.argv[1]
OUT = os.environ.get('ALTARS_SCRATCH', '/home/claude/work/mirrormere-look/coordinator/'); os.makedirs(OUT, exist_ok=True)
JS = '''() => { const M = __M(), W = M.world, p = M.player, c = M.camera; let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const spots = []; let guard = 0; while (spots.length < 40 && guard++ < 20000) { const x = (rnd() * 2 - 1) * W.HALF, z = (rnd() * 2 - 1) * W.HALF; if (W.wallDist(x, z) < 60 || W.shoreAt(x, z) < 8 || W.h(x, z) <= W.wlAt(x, z)) continue; spots.push([x, z]); }
  const rows = []; M.S.noDraw = true;
  for (const [x, z] of spots) for (let k = 0; k < 4; k++) { const yaw = k * Math.PI / 2; M.park(x, z, yaw); for (let i = 0; i < 45; i++) { M.S.camYaw = yaw; M.frame(1 / 30); }
    rows.push({ x: Math.round(x), z: Math.round(z), k, d: +Math.hypot(c.position.x - p.pos.x, c.position.y - (p.pos.y + 1.4), c.position.z - p.pos.z).toFixed(2) }); }
  M.S.noDraw = false; return rows; }'''
with Mere('laptop', (1280, 720)) as m:
    rows = m.js(JS); ds = sorted(r['d'] for r in rows); n = len(ds)
    R = {'page': os.path.basename(drive.PAGE), 'load_s': round(m.load, 1), 'views': n, 'camera_m_from_her': {'closest': ds[0], 'one_in_ten_closer_than': ds[n // 10], 'middle': ds[n // 2], 'farthest': ds[-1]},
         'views_closer_than_3m': sum(d < 3 for d in ds), 'views_closer_than_2m': sum(d < 2 for d in ds), 'errors': m.errors[:10], 'requests': m.requests[:5]}
    worst = min(rows, key=lambda r: r['d']); R['closest_view'] = worst
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); for (let i = 0; i < 45; i++) { M.S.camYaw = yaw; M.frame(1 / 30); } }', [worst['x'], worst['z'], worst['k'] * 1.5707963])
    m.step(3); m.shot(OUT + 'closest-camera-' + R['page'].replace('.html', '') + '.jpg')
    R['rows'] = rows
tag = 'step2' if len(sys.argv) > 1 else 'look1'
json.dump(R, open(os.path.join(T, 'results-coordinator-check-look1-%s.json' % tag), 'w'), indent=1)
print(json.dumps({k: v for k, v in R.items() if k != 'rows'}))
