"""look3_cost.py: Mirrormere look pass 3 (Dec 12, 2026): what the water costs to draw while gliding, and at some fixed views.
On this machine (no graphics chip: Chrome draws in software) the work done for each dot on the screen shows up directly in
the time a frame takes to draw. Made from look2_cost.py (pass 2's, unchanged).
  - GLIDE: the test panel's own gliding circle (24 m round, 12 m over the ground or water, from the start), and the same
    circle over the open lake (between the start and the island) and in the jetties' bay. Each circle is flown with the
    game's own gliding step and camera, and stopped at 4 points on it (8 s apart); at each point the frame is drawn N times
    with the water and N times without, in turns, waiting each time until the picture is really finished (a one-dot read
    back), and the middle time is kept.
  - VIEWS: some of look3_views.json's views, drawn the same way.
    python3 -I tests/mirrormere/look3_cost.py laptop|phone OUT.json [--page page.html] [--n 5] [--no-views]"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import drive
from drive import Mere
from look2_common import PUT, FREE, INFO, along, side
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]; page = None; N = 5; views = True
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
if '--n' in args: i = args.index('--n'); N = int(args[i + 1]); del args[i:i + 2]
if '--no-views' in args: args.remove('--no-views'); views = False
setting, out = args[0], args[1]
if page: drive.PAGE = page
VIEWS = json.load(open(os.path.join(HERE, 'look3_views.json')))
DEF = {'laptop': ['L01-start', 'M03-jetty-end-across', 'M06-arch-from-dais-edge', 'L08-far-shore-from-island-north', 'L06-cliff-face-from-10m'],
       'phone': ['P1-start', 'Q1-lake-from-start-low', 'P3-far-shore-from-island-north']}
TIME = '''([n]) => { const M = __M(), gl = M.renderer.getContext(), px = new Uint8Array(4), W = M.world.water; const keep = W ? W.visible : true; const t = [[], []];
  for (let i = 0; i < 2 * n; i++) { const k = i % 2; if (W) W.visible = !k; const a = performance.now(); M.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t[k].push(performance.now() - a); }
  if (W) W.visible = keep; t[0].sort((a, b) => a - b); t[1].sort((a, b) => a - b); return t; }'''
# the panel's own gliding circle (mere_play.js panelGlideStart), round a centre 24 m from where she starts it
GLIDE = '''([x, z]) => { const M = __M(), S = M.S, p = M.player; M.park(x, z, 0, 0.22); S.freeCam = null; S.hold = false; S.camDist = 6.5; S.snap = true;
  const r = 24; S.panelGlide = { cx: x, cz: z - r, r, h: 12, speed: 9, ang: 0, y: Math.max(M.world.h(x, z), M.world.wlAt(x, z)) + 12 }; }'''
size, kw = ((1280, 720), {}) if setting == 'laptop' else ((412, 915), {'touch': True, 'mobile': True})
R = {'page': drive.PAGE, 'setting': setting, 'n': N, 'glide': {}, 'views': {}}
def timed(m, name, into):
    m.js('() => { __M().S.noDraw = true; }')
    m.js('() => { const M = __M(), gl = M.renderer.getContext(), px = new Uint8Array(4); M.composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }'); tw, tn = m.js(TIME, [N])
    m.js('() => { __M().S.noDraw = false; }')
    into[name] = {'ms': round(tw[len(tw) // 2]), 'ms_no_water': round(tn[len(tn) // 2]), 'water_ms': round(tw[len(tw) // 2] - tn[len(tn) // 2]), 'all': [round(x) for x in tw], 'all_no_water': [round(x) for x in tn]}
    print(name, into[name], flush=True)
with Mere(setting, size, **kw) as m:
    D = m.js(INFO); R['load_s'] = round(m.load, 1); s = D['start']; I = D['P']['island']; J = D['P']['jetties'][0]
    circles = {'start': (s['x'], s['z']), 'lake': ((s['x'] + I['x']) / 2, (s['z'] + I['z']) / 2), 'bay': (J['x'] + math.sin(J['yaw']) * J['len'], J['z'] + math.cos(J['yaw']) * J['len'])}
    for cn, (x, z) in circles.items():
        m.js(GLIDE, [x, z]); m.js('() => { __M().S.noDraw = true; }'); m.step(60); m.js('() => { __M().S.noDraw = false; }')
        for k in range(4):
            if k: m.js('() => { __M().S.noDraw = true; }'); m.step(240); m.js('() => { __M().S.noDraw = false; }')
            m.step(1); timed(m, f'{cn}-{k}', R['glide'])
        m.js('() => { const M = __M(); M.S.panelGlide = null; M.S.hold = true; M.S.flyCam = 0; }')
    if views:
        for v in [v for v in VIEWS[setting] if v['name'] in DEF[setting]]:
            if v.get('start'):
                m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; M.S.hold = false; M.S.camPitch = 0.22; M.S.camDist = 6.5; M.S.snap = true; }')
                m.step(40)
            else: exec(v['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math})
            m.step(4); timed(m, v['name'], R['views']); m.js('() => { __M().S.freeCam = null; }')
    R['errors'] = m.errors[:5]; R['requests'] = m.requests[:5]
for k in ('glide', 'views'):
    vs = list(R[k].values())
    if vs: R[k + '_mean_ms'] = round(sum(v['ms'] for v in vs) / len(vs)); R[k + '_mean_ms_no_water'] = round(sum(v['ms_no_water'] for v in vs) / len(vs)); R[k + '_mean_water_ms'] = R[k + '_mean_ms'] - R[k + '_mean_ms_no_water']
R['when'] = time.strftime('%Y-%m-%d %H:%M'); json.dump(R, open(out, 'w'), indent=1)
print('glide mean', R.get('glide_mean_ms'), 'no water', R.get('glide_mean_ms_no_water'), 'water', R.get('glide_mean_water_ms'), '| views mean', R.get('views_mean_ms'), 'water', R.get('views_mean_water_ms'), 'errors', R['errors'])
