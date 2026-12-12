"""shots.py: the pictures of Mirrormere for the sheet (docs/mirrormere/step-1/screenshots/), each from inside the page.
Most on the Phone setting (412 x 915, touch), a few on the Laptop setting (960 x 540).
    python3 -I tests/mirrormere/shots.py [names...]     (no names: all of them; one Chrome per group, closed after)
Writes the spots used to screenshots/spots.json (for the map on the sheet)."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
SH = os.path.join(OUT, 'screenshots'); os.makedirs(SH, exist_ok=True)
want = set(sys.argv[1:])
def on(n): return not want or n in want
SPOTS = os.path.join(SH, 'spots.json')
spots = json.load(open(SPOTS)) if os.path.exists(SPOTS) else {}
def note(name, m):
    p = m.js('() => { const p = __M().player.pos; return [Math.round(p.x), Math.round(p.z)]; }'); spots[name] = p
def face(x, z, tx, tz): return math.atan2(tx - x, tz - z)
ISL = '() => { const I = __M().world.island; return [I.x, I.z]; }'
LANDING = '() => { const S = __M().world.sites2.landing; return [S.x, S.z]; }'

def glide(m, x, z, yaw, y, frames=18):
    m.park(x, z, yaw, 0.3)
    m.js('''([y, yaw]) => { const M = __M(), p = M.player; p.pos.y = y; p.ground = false; p.soar = true; p.vy = -1; p.leapUsed = true;
      p.flyV = new p.pos.constructor(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(12); M.input.jump = true; M.input.keys = { KeyW: true }; M.S.snap = true; }''', [y, yaw])
    m.step(frames)
def stop(m): m.js('() => { const M = __M(); M.input.jump = false; M.input.keys = {}; }')
def shot(m, name, settle=4):
    r = m.shot(os.path.join(SH, name + '.jpg'), settle); note(name, m)
    w = m.js('() => { const M = __M(), p = M.player.pos; return [+p.x.toFixed(1), +p.y.toFixed(2), +p.z.toFixed(1), M.world.place.where(M.world, p), +(M.world.wlAt(p.x, p.z) - M.world.h(p.x, p.z)).toFixed(2)]; }')
    print(name, r, w, flush=True)

PHONE = ['01-start', '02-lake-from-shore', '03-island', '04-rim-from-below', '05-from-the-rim', '06-swimming', '07-gliding', '08-pines', '09-wind-at-border']
if any(on(n) for n in PHONE):
    with Mere('phone', (412, 915), touch=True, mobile=True) as m:
        print('load', round(m.load, 1), flush=True)
        ix, iz = m.js(ISL); lx, lz = m.js(LANDING)
        if on('01-start'):
            m.step(40); shot(m, '01-start')       # (1.3 s: Kore has walked to her place beside Io)
        if on('02-lake-from-shore'):
            m.park(184, -60, face(184, -60, ix, iz), 0.1); m.step(6); shot(m, '02-lake-from-shore')
        if on('03-island'):
            m.park(ix + 2, iz + 4, face(ix, iz, lx, lz) + math.pi, 0.18); m.step(8); shot(m, '03-island')
        if on('04-rim-from-below'):      # swimming in the north arm of the lake, looking up at the north cliffs
            m.park(150, -190, math.pi, -0.12, 8); m.step(8); shot(m, '04-rim-from-below')
        if on('05-from-the-rim'):        # the open north-west rim, looking down over the lake to the island
            m.park(-164, -200, face(-164, -200, ix, iz), 0.42, 8); m.step(8); shot(m, '05-from-the-rim')
        if on('06-swimming'):
            m.js('() => { __M().S.camDist = 6.5; }')
            sx, sz = (lx + ix) / 2, (lz + iz) / 2
            m.park(sx, sz, face(sx, sz, ix, iz), 0.2)
            m.js('() => { const M = __M(); M.input.keys = { KeyW: true }; }'); m.step(20); stop(m); shot(m, '06-swimming', 3)
        if on('07-gliding'):
            gx, gz = ix + 110, iz - 40        # over the water east of the island, gliding toward it
            glide(m, gx, gz, face(gx, gz, ix, iz), 3 + 26, 20); shot(m, '07-gliding', 2); stop(m)
        if on('08-pines'):
            # a spot at the edge of the pines: firs close in front of her, none where the camera stands behind her
            p = m.js('''() => { const W = __M().world, F = [...W.kinds.c_fir0.items, ...W.kinds.c_fir1.items]; let best = null;
              for (let z = -300; z < 300; z += 6) for (let x = -400; x < 400; x += 6) { if (W.wallDist(x, z) < 80 || W.shoreAt(x, z) < 10 || W.slopeAt(x, z) > 0.3) continue;
                for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * Math.PI, fx = Math.sin(a), fz = Math.cos(a); let front = 0, back = 0, close = 0;
                  for (const t of F) { const dx = t[0] - x, dz = t[2] - z, d = Math.hypot(dx, dz); if (d > 16) continue; if (d < 3) close++; const along = dx * fx + dz * fz; if (along > 4) front++; else if (along < -1 && d < 10) back++; }
                  if (!back && !close && (!best || front > best.front)) best = { x, z, a, front }; } } return best; }''')
            print('pines spot', p)
            m.park(p['x'], p['z'], p['a'], 0.1, 6); m.step(8); shot(m, '08-pines')
        if on('09-wind-at-border'):
            # off the north rim, gliding straight out at the border: the wind holds her and blows back past her
            b = m.js('''([ix, iz]) => { const W = __M().world; let x = ix, z = iz; for (let r = 0; r < 800; r += 2) { z = iz - r; if (W.wallDist(x, z) < 60) break; } return [x, z]; }''', [ix, iz])
            y = m.js('([x, z]) => __M().world.h(x, z)', b)
            glide(m, b[0], b[1], math.pi, y + 60, 1)
            m.js('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 90; i++) { M.S.camYaw = Math.PI; M.frame(1 / 30); } M.S.noDraw = false; M.S.camPitch = 0.12; }')
            m.step(12); shot(m, '09-wind-at-border', 1); stop(m)
            print('wind', m.js('() => { const M = __M(), p = M.player.pos; return { wallDist: +M.world.wallDist(p.x, p.z).toFixed(1), wind: +(M.player.wind || 0).toFixed(2), above_ground: +(p.y - M.world.h(p.x, p.z)).toFixed(1), toast: document.querySelector("#toast").textContent }; }'))
        print('errors', m.errors[:6], 'requests', m.requests[:3], flush=True)

LAPTOP = ['10-laptop-talk', '11-laptop-start', '12-laptop-lake-from-rim', '13-laptop-far-land']
if any(on(n) for n in LAPTOP):
    with Mere('laptop', (960, 540)) as m:
        print('load', round(m.load, 1), flush=True)
        ix, iz = m.js(ISL)
        if on('11-laptop-start'):
            m.step(40); shot(m, '11-laptop-start')
        if on('12-laptop-lake-from-rim'):
            m.park(-164, -200, face(-164, -200, ix, iz), 0.42, 9); m.step(8); shot(m, '12-laptop-lake-from-rim')
        if on('13-laptop-far-land'):      # high over the north rim, looking out past the border at the far land
            b = m.js('''([ix, iz]) => { const W = __M().world; let z = iz; for (let r = 0; r < 800; r += 2) { z = iz - r; if (W.wallDist(ix, z) < 40) break; } return [ix, z]; }''', [ix, iz])
            glide(m, b[0], b[1], math.pi, 3 + 175, 12); m.js('() => { __M().S.camPitch = 0.15; __M().S.snap = true; }'); shot(m, '13-laptop-far-land', 2); stop(m)
        if on('10-laptop-talk'):         # (Talk is pictured on the Laptop: on an upright phone its close camera leaves both witches just off the screen's sides, as on Home Isle's page)
            lx, lz = m.js(LANDING)
            m.park(lx, lz, face(lx, lz, ix, iz), 0.2); m.step(8); m.js('() => __M().setTalk(true)'); m.step(40); shot(m, '10-laptop-talk', 3)
            m.js('() => __M().setTalk(false)'); m.step(60)
        print('errors', m.errors[:6], 'requests', m.requests[:3], flush=True)

if on('14-start-screen'):
    with Mere(None, (412, 915), touch=True, mobile=True) as m:
        time.sleep(1.5); m.pg.screenshot(path=os.path.join(SH, '14-start-screen.jpg'), type='jpeg', quality=90); print('14 errors', m.errors[:3])
json.dump(spots, open(SPOTS, 'w'), indent=0)
