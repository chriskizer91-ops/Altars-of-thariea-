"""look2_cost.py: Mirrormere look pass 2 (Dec 12, 2026): what the look costs to draw, view by view. On this machine (no
graphics chip: Chrome draws in software) the work done for each dot on the screen shows up directly in the time a frame
takes to draw. Stands her at some of look2_views.json's views and draws each one N times, waiting each time until the
picture is really finished (a one-dot read back), and keeps the middle time. Also draws each with the water hidden, so the
water's own share can be read.
    python3 -I tests/mirrormere/look2_cost.py laptop|phone OUT.json [--page page.html] [--n 5] [names...]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import drive
from drive import Mere
from look2_common import PUT, FREE, INFO, along, side
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]; page = None; N = 5
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
if '--n' in args: i = args.index('--n'); N = int(args[i + 1]); del args[i:i + 2]
setting, out, want = args[0], args[1], args[2:]
if page: drive.PAGE = page
VIEWS = json.load(open(os.path.join(HERE, 'look2_views.json')))
DEF = {'laptop': ['L01-start', 'M01-lake-from-start-low', 'M03-jetty-end-across', 'M04-stones-rite-view', 'M06-arch-from-dais-edge', 'L08-far-shore-from-island-north', 'L16-glare-island-toward-moon', 'M07-steep-bank-8m', 'L06-cliff-face-from-10m', 'M08-forest-1'],
       'phone': ['P1-start', 'Q1-lake-from-start-low', 'Q2-stones-rite-view', 'P3-far-shore-from-island-north', 'Q3-forest-1']}
want = want or DEF[setting]
# with and without the water in turns (this machine's speed drifts from minute to minute: drawn in turns, the two can be compared)
TIME = '''([n]) => { const M = __M(), gl = M.renderer.getContext(), px = new Uint8Array(4), W = M.world.water; const keep = W ? W.visible : true; const t = [[], []];
  for (let i = 0; i < 2 * n; i++) { const k = i % 2; if (W) W.visible = !k; const a = performance.now(); M.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t[k].push(performance.now() - a); }
  if (W) W.visible = keep; t[0].sort((a, b) => a - b); t[1].sort((a, b) => a - b); return t; }'''
size, kw = ((1280, 720), {}) if setting == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
R = {'page': drive.PAGE, 'setting': setting, 'n': N, 'views': {}}
with Mere(setting, size, **kw) as m:
    D = m.js(INFO); R['load_s'] = round(m.load, 1)
    for v in [v for v in VIEWS[setting] if v['name'] in want]:
        if v.get('start'):
            m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; M.S.hold = false; M.S.camPitch = 0.22; M.S.camDist = 6.5; M.S.snap = true; }')
            m.step(40)
        else: exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math})
        m.step(4); m.js('() => { __M().S.noDraw = true; }')
        m.js('() => { const M = __M(), gl = M.renderer.getContext(), px = new Uint8Array(4); M.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }'); tw, tn = m.js(TIME, [N])
        m.js('() => { const M = __M(); M.S.noDraw = false; M.S.freeCam = null; }')
        R['views'][v['name']] = {'ms': round(tw[len(tw) // 2]), 'ms_no_water': round(tn[len(tn) // 2]), 'water_ms': round(tw[len(tw) // 2] - tn[len(tn) // 2]), 'all': [round(x) for x in tw], 'all_no_water': [round(x) for x in tn]}
        print(v['name'], R['views'][v['name']], flush=True)
    R['errors'] = m.errors[:5]
vs = R['views'].values(); R['mean_ms'] = round(sum(v['ms'] for v in vs) / len(vs)); R['mean_ms_no_water'] = round(sum(v['ms_no_water'] for v in vs) / len(vs)); R['mean_water_ms'] = R['mean_ms'] - R['mean_ms_no_water']
R['when'] = time.strftime('%Y-%m-%d %H:%M'); json.dump(R, open(out, 'w'), indent=1); print('mean', R['mean_ms'], 'no water', R['mean_ms_no_water'], 'water', R['mean_water_ms'], 'errors', R['errors'])
