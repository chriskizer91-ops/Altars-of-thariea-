"""shots2.py: Home Isle step 2's pictures: every landmark with a witch beside it for scale, on the Laptop setting
(960 x 540), and two on the Phone setting in a phone-shaped window. Each picture is looked at by hand afterwards.
    python3 -I tests/home-isle/shots2.py [laptop|phone] [name,name...]
Writes docs/home-isle/step-2/screenshots/NN-name.jpg and tests/home-isle/results-shots2.json (triangles in each)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('ALTARS_STEP', 'step-2')
from drive import Isle, OUT
HERE = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(OUT, 'screenshots'); os.makedirs(SH, exist_ok=True)
pr = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
RES = os.path.join(HERE, 'results-shots2.json'); res = json.load(open(RES)) if os.path.exists(RES) else {}
# each view: [file, the landmark it is of, the witch: angle round it (radians, 0 = east, pi/2 = south) and metres from its middle
# (or [x, y, z] to stand her exactly), the camera: angle, metres out, metres up (from the ground at the landmark), the
# point looked at: metres up]. Witches face the landmark.
V = [
  ['01-moonstair', 'Moonstair', 2.4, 9.5, 2.55, 52, 10, 17],
  ['02-windneedle', 'Windneedle', 0.35, 13, 0.45, 82, 14, 30],
  ['03-drift-from-below', 'The Drift 3', 0.75, 70, 0.75, 110, -38, 2],
  ['04-sky-garden', 'Sky Garden', 2.0, 7, 2.1, 30, 7, 2],
  ['05-hidden-library-falls', 'Hidden Library', 0.70, 24, 0.70, 52, 9, 6],
  ['06-hidden-library-inside', 'Hidden Library', 0.70, 3, 0.70, 11, 2.6, 2.2],
  ['07-elderhollow', 'Elderhollow', None, 10, None, 55, 12, 20],
  ['08-thimble-cottage', 'Thimble Cottage', 3.6, 10, 3.75, 24, 5, 3],
  ['09-wellstair', 'Wellstair', 0.6, 8, 0.75, 17, 11, -3],
  ['10-wellstair-floor', 'Wellstair', 'floor', 0, 0.785, 4.2, -9.4, -12.5],
  ['11-starfall-observatory', 'Starfall Observatory', 3.9, 9.5, 3.7, 26, 9, 3],
  ['12-lantern-mesa-beacon', 'Lantern Mesa beacon', 2.6, 4, 2.4, 16, 6, 3],
  ['13-moon-circle-altar', 'Moon Circle Altar', 1.4, 3.2, 1.2, 7.5, 2.6, 1.0],
  ['14-thornroot-altar', 'Thornroot Altar', 0.4, 3.2, 0.2, 7.5, 2.6, 1.0],
  ['15-updraft-ride', 'Updraft well (needle)', 'ride', 0, 0.9, 30, 30, 34],
  ['16-moonstair-top', 'Moonstair', 'top', 0, 2.4, 16, 40, 31],
  ['17-valley-overview', 'Sky Garden', 2.2, 120, 1.9, 330, 110, -60],
]
JS = r'''([name, aw, rw, ac, rc, hc, hl]) => { const M = __M(), W = M.world, it = M.marks.list.find(i => i.name === name), p = M.player, a = M.ally;
  const cx = it.x, cz = it.z, g = it.y; let wx, wy, wz;
  if (aw === 'floor') { wx = cx + 1.2; wz = cz + 1.2; wy = g - 11.95; }
  else if (aw === 'top') { wx = cx + 1.5; wz = cz + 1.5; wy = g + 34.1; }
  else if (aw === 'ride') { wx = cx; wz = cz; wy = g + 22; }
  else { if (aw === 'side') aw = (ac === null ? Math.atan2(-cz, -cx) : ac) + 0.75; if (aw === null) aw = Math.atan2(-cz, -cx); wx = cx + Math.cos(aw) * rw; wz = cz + Math.sin(aw) * rw; wy = null; }
  if (wy == null) { const fl = M.solids.floor(wx, (name === 'Sky Garden' ? it.y + 15 : Math.max(W.h(wx, wz), it.y) + 3), wz, 0.5, 40); wy = Math.max(W.h(wx, wz), fl ?? -1e9); }
  if (ac === null) ac = Math.atan2(-cz, -cx);
  const yaw = Math.atan2(cx - wx, cz - wz);
  p.pos.set(wx, wy, wz); p.vy = 0; p.ground = aw !== 'ride'; p.soar = aw === 'ride'; p.yaw = yaw; M.S.camYaw = yaw;
  const ax = wx + Math.cos(yaw) * 1.8 - Math.sin(yaw) * 0.6, az = wz - Math.sin(yaw) * 1.8 - Math.cos(yaw) * 0.6, afl = M.solids.floor(ax, wy + 2, az, 0.5, 4);
  a.pos.set(ax, aw === 'ride' ? wy - 2 : Math.max(W.h(ax, az), afl ?? -1e9), az); a.ground = aw !== 'ride'; a.soar = aw === 'ride'; a.yaw = yaw + 0.5; a.vy = 0;
  const camX = cx + Math.cos(ac) * rc, camZ = cz + Math.sin(ac) * rc, camY = g + hc;
  M.S.freeCam = { pos: [camX, Math.max(camY, W.h(camX, camZ) + 1.2), camZ], look: [name === 'Hidden Library' && rc < 20 ? cx - M.marks.library.r * 0.1 : cx, g + hl, cz] };
  if (aw === 'ride') M.S.freeCam = { pos: [wx + 9, wy + 3, wz + 9], look: [wx, wy + 1, wz] };     // close to her in the wind
  M.S.hold = aw !== 'ride'; M.S.snap = true; return { witch: [+wx.toFixed(1), +wy.toFixed(1), +wz.toFixed(1)], cam: M.S.freeCam.pos.map(v => +v.toFixed(1)) }; }'''
# and each of the eleven little altars, the same way (camera on the side toward the valley's middle)
ALTARS = ['Moon Circle Altar', 'Rootcradle Altar', 'Hollow Stump Altar', 'Glowcap Altar', 'Thornroot Altar', 'Borrowed Flame Altar', 'Briar Bell Altar', 'Glasswater Altar', "Weaver's Altar", 'Star Orrery Altar', 'Alderroot Altar']
V += [['20-altar-%02d' % (i + 1), a, 'side', 3.0, None, 8.0, 2.8, 1.1] for i, a in enumerate(ALTARS)]      # 'side': she stands beside it, not in front
size = (960, 540) if pr == 'laptop' else (412, 732)
with Isle(pr, size, touch=pr == 'phone', mobile=pr == 'phone') as m:
    print('load', round(m.load, 1), flush=True)
    out = res.get(pr, {})
    views = V if pr == 'laptop' else [v for v in V if v[0] in ('01-moonstair', '04-sky-garden', '07-elderhollow')]
    for v in views:
        if only and v[0] not in only: continue
        info = m.js(JS, v[1:])
        if v[2] == 'ride':          # in the wind, going up: a few real steps of the game so she is in her rising pose
            m.js('() => { const M = __M(); M.S.hold = false; for (let i = 0; i < 4; i++) M.frame(1 / 30); const p = M.player.pos; M.S.freeCam = { pos: [p.x + 9, p.y + 3, p.z + 9], look: [p.x, p.y + 1, p.z] }; }')
        m.js('() => { const t = document.querySelector("#toast"); t.classList.remove("on"); t.style.transition = "none"; }')      # no line of words over the picture
        r = m.shot(os.path.join(SH, ('' if pr == 'laptop' else 'phone-') + v[0] + '.jpg'), settle=4)
        out[v[0]] = {**info, **r}; print(v[0], info, r, flush=True)
    m.js('() => { __M().S.freeCam = null; __M().S.hold = false; }')
    out['errors'] = m.errors[:10]; out['requests'] = m.requests[:10]; res[pr] = out
json.dump(res, open(RES, 'w'), indent=1)
print('errors', out['errors'], 'requests', out['requests'])
