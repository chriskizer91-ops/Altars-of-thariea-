"""look3_shots.py: Mirrormere's look pass 3 (Dec 12, 2026): look2_shots.py (pass 2's, unchanged) made to read look3_views.json
(pass 2's 34 views, unchanged, and the views this pass adds: the start zoomed on the arch, the water at three cliffs' feet,
lily pads close, the lodge's bank from the lake) and to write into docs/mirrormere/look-3/. A view may say "zoom": after it
settles, the camera is narrowed to that many degrees (a telephoto, aimed at "aim") and drawn once more for its picture.
Pass 2's own text follows.

look2_shots.py: the same fixed views before and after.
    python3 -I tests/mirrormere/look3_shots.py before|after|<trial name> laptop|phone [--page path/to/page.html] [names...]
'before' and 'after' go to docs/mirrormere/look-2/<before|after>/<name>.jpg; any other name is a trial and goes to
/home/claude/work/mirrormere-look3/<name>/. Pass 1's own 'after' pictures are pass 2's 'before' for its 21 views (copied);
only the added views were taken 'before' with this script, on the page as pass 1 left it. Made from look_shots.py (pass 1's,
unchanged): the same way of standing her somewhere (PUT) with the game's own follow camera, plus a fixed camera (FREE) for
the view from the lodge's floor. Writes results-look3-shots.json (triangles, draw calls, where she and the camera stood)."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import drive
from drive import Mere
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
args = sys.argv[1:]; page = None
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
which, setting, want = args[0], args[1], set(args[2:])
if page: drive.PAGE = page
REAL = which in ('before', 'after')
OUT = os.path.join(REPO, 'docs', 'mirrormere', 'look-3', which) if REAL else os.path.join('/home/claude/work/mirrormere-look3', which)
os.makedirs(OUT, exist_ok=True)
RES = os.path.join(HERE, 'results-look3-shots.json'); res = json.load(open(RES)) if os.path.exists(RES) else {}
VIEWS = json.load(open(os.path.join(HERE, 'look3_views.json')))
from look2_common import PUT, FREE, INFO, along, side
from look3_common import INFO3, ZOOM
size, kw = ((1280, 720), {}) if setting == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
key = which + '-' + setting
if REAL: res[key] = res.get(key, {}) if want else {}
else: res = {key: {}}
with Mere(setting, size, **kw) as m:
    print('load', round(m.load, 1), 'page', drive.PAGE, 'errors', m.errors[:3], flush=True); D = m.js(INFO); D.update(m.js(INFO3))
    res[key]['info'] = {k: D[k] for k in ('rim', 'bank', 'forest', 'lodgeFloor', 'cliffFoot', 'lily')}; print('info', res[key]['info'], flush=True)
    for v in VIEWS[setting]:
        if want and v['name'] not in want: continue
        if v.get('start'):
            m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; M.S.hold = false; M.S.camPitch = 0.22; M.S.camDist = 6.5; M.S.snap = true; }')
            m.step(40)
        else:
            exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math})
        r = m.step(v.get('settle', 6))
        m.js('() => { const t = document.querySelector("#toast"); if (t) { t.classList.remove("on"); t.style.visibility = "hidden"; } }')      # the arrival line is not part of the look
        m.step(1)
        if v.get('zoom'): exec('aim = ' + v['aim'], {'D': D, 'math': math}, loc := {}); m.js(ZOOM, [v['zoom'], loc['aim']])
        path = os.path.join(OUT, v['name'] + '.jpg'); m.pg.screenshot(path=path, type='jpeg', quality=90, timeout=180000)
        w = m.js('() => { const M = __M(), p = M.player.pos, c = M.camera.position; return { at: [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1)], cam: [+c.x.toFixed(1), +c.y.toFixed(1), +c.z.toFixed(1)], camFromHer: +Math.hypot(c.x - p.x, c.y - p.y - 1.4, c.z - p.z).toFixed(2) }; }')
        m.js('() => { __M().S.freeCam = null; }')
        res[key][v['name']] = {**r, **w}; print(v['name'], r, w, flush=True)
    res[key]['errors'] = m.errors[:5]; res[key]['requests'] = m.requests[:5]; res[key]['load_s'] = round(m.load, 1); res[key]['page'] = drive.PAGE
print('errors at the end', res[key]['errors'], 'requests', res[key]['requests'], flush=True)
res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(RES if REAL else os.path.join(OUT, 'results.json'), 'w'), indent=1)
