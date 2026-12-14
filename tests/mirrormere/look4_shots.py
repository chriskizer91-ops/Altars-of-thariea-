"""look4_shots.py: Mirrormere look pass 4 (Dec 13, 2026): the lake bed. The same views before and after, at the same moment
of the game's clock (every frame is stepped by hand with the same steps, so the clock, the ripples and the light are the same).
    python3 -I tests/mirrormere/look4_shots.py before|after laptop|above|phone [--page path/to/page.html] [names...]
  laptop  the ten views of the coordinator's 'look' part (coordinator_check_3b.py, its own code and cameras, look-01 to
          look-10; look-07 is the camera crossing the surface), then five of this pass's own on the bed away from the
          village: the open bed facing the island and facing back (O1, O2), the weedy shallows (O3), the island's foot from
          its far side (O4), the deepest part of the lake (O5). Laptop setting, 1280 x 720.
  above   above the water, nothing should change: the start (L01) and the lodge's bank from the lake (L03), from look pass
          3's own views (look3_views.json); and the chooser opened by the mouse (K02).
  phone   two views on the Phone setting (412 x 915, touch): the village from 30 m (P1) and the island's foot (P2).
Pictures go to docs/mirrormere/look-4/<before|after>/<name>.jpg; numbers (triangles, draw calls, how many weeds and stones
were drawn) to results-look4-shots.json. 'before' is taken on /home/claude/work/mirrormere-look4/pages/before.html."""
import json, math, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import drive
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
args = sys.argv[1:]; page = None
if '--page' in args: i = args.index('--page'); page = os.path.abspath(args[i + 1]); del args[i:i + 2]
which, part, want = args[0], args[1], set(args[2:])
if page: drive.PAGE = page
OUT = os.path.join(REPO, 'docs', 'mirrormere', 'look-4', which) + '/'; os.makedirs(OUT, exist_ok=True)
RES = os.path.join(HERE, 'results-look4-shots.json'); res = json.load(open(RES)) if os.path.exists(RES) else {}
key = which + '-' + part; res[key] = {}
INFO = '''() => { const M = __M(), r = M.renderer.info.render, u = M.cast.under, b = u.bed, c = M.camera.position, p = M.player.pos;
  return { tris: r.triangles, calls: r.calls, camera_under: u.under, bed_drawn: b ? b.drawn : null, cam: [+c.x.toFixed(1), +c.y.toFixed(2), +c.z.toFixed(1)], her: [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1)], t: +M.S.t.toFixed(2) }; }'''

def run(m, s): m.js('([s]) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < Math.round(s * 30); i++) M.frame(1 / 30); M.S.noDraw = false; }', [s])
def shot(m, name, settle=4, quiet=False):
    if want and name.split('-')[0] not in want and name not in want: return
    m.step(settle)
    if quiet: m.js('() => { if (!document.getElementById("look4quiet")) { const s = document.createElement("style"); s.id = "look4quiet"; s.textContent = "#toast{display:none!important}"; document.head.appendChild(s); } }'); m.step(1)      # (the page's lines go by the wall clock, which differs between runs: hidden in this pass's own views)
    m.pg.screenshot(path=OUT + name + '.jpg', type='jpeg', quality=90, timeout=180000)
    r = m.js(INFO); res[key][name] = r; print('shot', name, json.dumps(r), flush=True)
    if quiet: m.js('() => { const s = document.getElementById("look4quiet"); if (s) s.remove(); }')
def K(m): return m.js('() => { const M = __M(), p = M.player, W = M.world, s = M.cast.summary(); return { sink: s.sink, under: s.under, feet_over_bed_m: +(p.pos.y - W.h(p.pos.x, p.pos.z)).toFixed(2), at: [p.pos.x, p.pos.z] }; }')
def dive_at(m, x, z, yaw):      # (the coordinator's own, coordinator_check_3b.py 'look')
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); M.cast.field.cd.reedbreath = 0; M.cast.pick("reedbreath"); }', [x, z, yaw]); run(m, 1.5)
    m.pg.keyboard.press('f'); t = 0
    while t < 20:
        run(m, 0.5); t += 0.5; k = K(m)
        if k['feet_over_bed_m'] < 0.3 and k['sink'] > 1: break
    return K(m)
def cam(m, yaw, pitch=None): m.js('([yaw, pitch]) => { const S = __M().S; S.camYaw = yaw; if (pitch != null) S.camPitch = pitch; S.snap = true; }', [yaw, pitch])
GO = '''([x, z, maxS, stopAt]) => { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0;
  while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < stopAt) break; M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; }
  M.input.keys = {}; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.S.noDraw = false; return t; }'''
SPOTS = '''() => { const M = __M(), W = M.world, P = M.marks.P, I = P.island, s = W.SPAWN, wl = W.wlAt(I.x, I.z), out = {};
  const mid = [s.x + (I.x - s.x) * 0.55, s.z + (I.z - s.z) * 0.55]; out.open = { x: mid[0], z: mid[1], yaw: Math.atan2(I.x - s.x, I.z - s.z) };
  // the shallows: on the line from the start to the island, the first water 2.8 m deep, then along the shore
  const L = Math.hypot(I.x - s.x, I.z - s.z); for (let r = 0; r < L; r += 0.5) { const x = s.x + (I.x - s.x) * r / L, z = s.z + (I.z - s.z) * r / L; if (wl - W.h(x, z) > 2.8) { out.shallows = { x, z, yaw: Math.atan2(I.x - s.x, I.z - s.z) + Math.PI / 2 }; break; } }
  // the island's foot from its far side (measure_under_3b.py's own spot), facing the island
  const a = I.face + Math.PI + (2 - 4) * 0.62; for (let r = I.r + 4; r < I.r + 40; r += 0.5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (wl - W.h(x, z) > 3.4) { out.foot = { x: I.x + Math.sin(a) * (r + 3), z: I.z + Math.cos(a) * (r + 3), yaw: a + Math.PI }; break; } }
  // the deepest part of the lake, facing the island
  let best = null; for (let z = -W.HALF; z < W.HALF; z += 4) for (let x = -W.HALF; x < W.HALF; x += 4) { const d = wl - W.h(x, z); if (W.shoreAt(x, z) < 0 && Math.abs(W.wlAt(x, z) - wl) < 0.3 && (!best || d > best.d)) best = { x, z, d }; }
  out.deep = { x: best.x, z: best.z, yaw: Math.atan2(I.x - best.x, I.z - best.z), depth: +best.d.toFixed(1) };
  return out; }'''

if part == 'laptop':
    with Mere('laptop', (1280, 720), extra='&fresh&level=6') as m:
        print('load', round(m.load, 1), drive.PAGE, flush=True)
        P = m.js('() => { const P = __M().marks.P; return { island: { x: P.island.x, z: P.island.z } }; }'); isl = P['island']
        v = m.js("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'heronSkull'); return { x: f.x, z: f.z }; }")
        # ---- the coordinator's ten views, its own code
        dx, dz = v['x'] - isl['x'], v['z'] - isl['z']; d = math.hypot(dx, dz); ux, uz = dx / d, dz / d; yaw = math.atan2(ux, uz)
        dive_at(m, v['x'] - ux * 30, v['z'] - uz * 30, yaw)
        cam(m, yaw); shot(m, 'look-01-village-from-30m')
        m.js(GO, [v['x'], v['z'], 8, 14]); cam(m, yaw); shot(m, 'look-02-village-from-15m')
        cam(m, yaw, -0.5); shot(m, 'look-03-looking-up'); cam(m, yaw, 0.9); shot(m, 'look-04-looking-down-on-her'); cam(m, yaw + math.pi, 0.22); shot(m, 'look-05-looking-back-to-the-island')
        cam(m, yaw + math.pi / 2, 0.1); shot(m, 'look-06-sideways')
        cam(m, yaw, 0.22); m.pg.keyboard.down('Space'); took = False
        for i in range(10):
            run(m, 0.5); c = m.js('() => { const M = __M(), c = M.camera.position; return +(c.y - M.world.wlAt(c.x, c.z)).toFixed(2); }')
            if -1.2 < c < 1.2 and not took: shot(m, 'look-07-crossing', 1); took = True
        m.pg.keyboard.up('Space')
        dive_at(m, isl['x'] + ux * 26, isl['z'] + uz * 26, yaw + math.pi)
        cam(m, yaw + math.pi, 0.05); shot(m, 'look-08-island-foot'); cam(m, yaw + math.pi, -0.45); shot(m, 'look-09-island-foot-looking-up')
        m.js('() => { __M().S.freeCam = null; }')
        p = K(m)['at']; m.js('([x, z]) => { const M = __M(), W = M.world; M.S.freeCam = { pos: [x - 9, W.wlAt(x, z) + 5, z - 9], look: [x, W.wlAt(x, z) - 3, z] }; }', p); shot(m, 'look-10-seen-from-above'); m.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')
        # ---- this pass's own: the bed away from the village (the line under the picture is hidden: it is not part of the look)
        S = m.js(SPOTS); res[key]['spots'] = S; print('spots', json.dumps(S), flush=True)
        o = S['open']; dive_at(m, o['x'], o['z'], o['yaw']); cam(m, o['yaw'], 0.15); shot(m, 'O1-open-bed-facing-the-island', quiet=True)
        cam(m, o['yaw'] + math.pi, 0.15); shot(m, 'O2-open-bed-facing-back-to-the-start', quiet=True)
        o = S['shallows']; dive_at(m, o['x'], o['z'], o['yaw']); cam(m, o['yaw'], 0.12); shot(m, 'O3-the-shallows-along-the-shore', quiet=True)
        o = S['foot']; dive_at(m, o['x'], o['z'], o['yaw']); cam(m, o['yaw'], 0.1); shot(m, 'O4-island-foot-far-side', quiet=True)
        o = S['deep']; dive_at(m, o['x'], o['z'], o['yaw']); cam(m, o['yaw'], 0.15); shot(m, 'O5-the-deepest-bed', quiet=True)
        res[key]['errors'] = m.errors[:8]; res[key]['requests'] = m.requests[:5]

if part == 'above':
    VIEWS = {v['name']: v for v in json.load(open(os.path.join(HERE, 'look3_views.json')))['laptop']}
    from look2_common import PUT, FREE, INFO as INFO2, along, side
    with Mere('laptop', (1280, 720), extra='&fresh') as m:
        D = m.js(INFO2)
        s = m.js('() => { const M = __M(), s = M.world.SPAWN, p = M.player, a = M.ally; M.park(s.x, s.z, s.yaw); a.pos.set(s.x - 2, 0, s.z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.yaw = s.yaw; M.S.freeCam = null; return 1; }')
        m.step(40); shot(m, 'L01-the-start', 6, quiet=True)
        exec(VIEWS['L03-lodge-from-lake']['code'], {'m': m, 'D': D, 'PUT': PUT, 'FREE': FREE, 'along': along, 'side': side, 'math': math}); shot(m, 'L03-the-lodge-from-the-lake', VIEWS['L03-lodge-from-lake'].get('settle', 6), quiet=True)
        m.js('() => { __M().S.freeCam = null; }'); m.step(4)
        m.pg.click('#castKeys'); m.step(2)
        res[key]['chooser_box'] = m.js("() => { const e = document.getElementById('spellList'); const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), spells: e.querySelectorAll('[data-sp]').length, scrolls: e.scrollHeight > e.clientHeight + 2, shown_whole: [...e.querySelectorAll('[data-sp]')].filter(x => { const q = x.getBoundingClientRect(); return q.top >= b.top - 1 && q.bottom <= b.bottom + 1; }).length }; }")
        print('chooser', res[key]['chooser_box'], flush=True)
        shot(m, 'K02-the-chooser-by-the-mouse', 2)
        res[key]['errors'] = m.errors[:8]; res[key]['requests'] = m.requests[:5]

if part == 'phone':
    with Mere('phone', (412, 915), extra='&fresh&level=6', touch=True, mobile=True) as m:
        P = m.js('() => { const P = __M().marks.P; return { island: { x: P.island.x, z: P.island.z } }; }'); isl = P['island']
        v = m.js("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'heronSkull'); return { x: f.x, z: f.z }; }")
        dx, dz = v['x'] - isl['x'], v['z'] - isl['z']; d = math.hypot(dx, dz); ux, uz = dx / d, dz / d; yaw = math.atan2(ux, uz)
        dive_at(m, v['x'] - ux * 30, v['z'] - uz * 30, yaw); cam(m, yaw); shot(m, 'P1-phone-village-from-30m', quiet=True)
        S = m.js(SPOTS); o = S['foot']; dive_at(m, o['x'], o['z'], o['yaw']); cam(m, o['yaw'], 0.1); shot(m, 'P2-phone-island-foot-far-side', quiet=True)
        m.pg.tap('#bSpell'); m.step(2)
        res[key]['chooser_box'] = m.js("() => { const e = document.getElementById('spellList'); const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), spells: e.querySelectorAll('[data-sp]').length, scrolls: e.scrollHeight > e.clientHeight + 2, mouse_class: e.classList.contains('mouse') }; }")
        print('phone chooser', res[key]['chooser_box'], flush=True)
        res[key]['errors'] = m.errors[:8]; res[key]['requests'] = m.requests[:5]

res[key]['page'] = drive.PAGE; res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(RES, 'w'), indent=1)
print('done', key, 'errors', res[key].get('errors'), 'requests', res[key].get('requests'), flush=True)
