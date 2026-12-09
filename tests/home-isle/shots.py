"""shots.py: the pictures of Home Isle for the sheet (docs/home-isle/step-1/screenshots/), each from inside the page.
    python3 -I tests/home-isle/shots.py [names...]     (no names: all of them; one Chrome per group, closed after)"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, OUT
SH = os.path.join(OUT, 'screenshots'); os.makedirs(SH, exist_ok=True)
want = set(sys.argv[1:])
def on(n): return not want or n in want
# the witches look toward the nearest sea from a spot (for the coast pictures)
SEAWARD = '''([x, z]) => { const W = __M().world; let best = null; for (let a = 0; a < 6.283; a += 0.1) { let d = 0; for (let r = 4; r < 160; r += 4) { const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) - 0.5) { d = r; break; } } if (d && (!best || d < best.d)) best = { a, d }; } return best; }'''

def glide(m, x, z, yaw, up=22, frames=18):
    m.park(x, z, yaw, 0.3)
    m.js('''([up, yaw]) => { const M = __M(), p = M.player; p.pos.y += up; p.ground = false; p.soar = true; p.vy = -1; p.leapUsed = true;
      p.flyV = new p.pos.constructor(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(12); M.input.jump = true; M.input.keys = { KeyW: true }; M.S.snap = true; }''', [up, yaw])
    m.step(frames)

if any(on(n) for n in ['01-start', '02-valley-floor', '03-woods', '04-rim-from-below', '05-valley-from-rim', '06-coast-cliffs', '07-beach', '08-gliding', '09-gust', '10-talk']):
    with Isle('laptop', (960, 540)) as m:
        print('load', round(m.load, 1))
        if on('01-start'):
            m.step(4); print('01', m.shot(os.path.join(SH, '01-start.jpg'), 4))
        if on('02-valley-floor'):
            m.park(30, 40, math.atan2(-90 - 30, -70 - 40), 0.12); m.step(6); print('02', m.shot(os.path.join(SH, '02-valley-floor.jpg'), 4))
        if on('03-woods'):
            m.park(120, 150, math.atan2(150 - 120, 120 - 150), 0.15); m.step(6); print('03', m.shot(os.path.join(SH, '03-woods.jpg'), 4))
        if on('04-rim-from-below'):
            m.park(150, -40, math.atan2(1, -0.3), 0.02, 9); m.step(6); print('04', m.shot(os.path.join(SH, '04-rim-from-below.jpg'), 4))
        if on('05-valley-from-rim'):
            m.js('() => { __M().S.camDist = 6.5; }')
            m.park(0, 315, math.pi, 0.32); m.step(6); print('05', m.shot(os.path.join(SH, '05-valley-from-rim.jpg'), 4))
        if on('06-coast-cliffs'):
            m.park(0, -333, 0.0, 0.35); m.js('() => { __M().S.camYaw = Math.PI; }'); m.step(6)    # the north crest, looking north out to sea
            m.js('() => { const M = __M(); M.player.yaw = Math.PI; M.ally.yaw = Math.PI; M.S.camYaw = Math.PI; M.S.snap = true; }')
            print('06', m.shot(os.path.join(SH, '06-coast-cliffs.jpg'), 4))
        if on('07-beach'):
            for nm, (bx, bz) in (('07-beach', (258, 368)), ('07b-north-shore', (52, -438))):
                b = m.js(SEAWARD, [bx, bz]); print('seaward', b)
                a = b['a'] if b else 0
                m.park(bx - math.sin(a) * 6, bz - math.cos(a) * 6, a, 0.08); m.step(6); print(nm, m.shot(os.path.join(SH, nm + '.jpg'), 4))
        if on('08-gliding'):
            glide(m, -60, 210, math.pi, 26, 20); print('08', m.shot(os.path.join(SH, '08-gliding.jpg'), 2))
            m.js('() => { const M = __M(); M.input.jump = false; M.input.keys = {}; }')
        if on('09-gust'):
            m.park(-20, 120, -2.4, 0.12); m.step(6)
            m.pg.screenshot(path=os.path.join(SH, '09a-before-gust.jpg'), type='jpeg', quality=88)
            m.js('() => { const M = __M(), d = M.U.uWind.value, L = Math.hypot(d.x, d.y), along = (M.player.pos.x * d.x + M.player.pos.z * d.y) / L; M.sendGust(1.4); M.U.uGust.value.x = along - 30; M.U.uGust.value.y = 60; }')
            m.step(1, 0.001); m.pg.screenshot(path=os.path.join(SH, '09b-gust-passing.jpg'), type='jpeg', quality=88); print('09 done')
        if on('10-talk'):
            m.park(-30, 130, 2.6, 0.2); m.step(8); m.js('() => __M().setTalk(true)'); m.step(40)
            print('10', m.shot(os.path.join(SH, '10-talk.jpg'), 3), m.js('() => __M().S.talking'))
        print('errors', m.errors[:6], 'requests', m.requests[:3])

if on('11-phone-upright'):
    with Isle('phone', (412, 892), touch=True, mobile=True) as m:
        m.step(6); print('11', m.shot(os.path.join(SH, '11-phone-upright.jpg'), 4)); print('errors', m.errors[:4])
if on('12-phone-sideways'):
    with Isle('phone', (892, 412), touch=True, mobile=True) as m:
        m.park(30, 40, math.atan2(-120, -110), 0.15); m.step(6); print('12', m.shot(os.path.join(SH, '12-phone-sideways.jpg'), 4)); print('errors', m.errors[:4])
if on('13-start-screen'):
    with Isle(None, (412, 892), touch=True, mobile=True) as m:
        time.sleep(1.5); m.pg.screenshot(path=os.path.join(SH, '13-start-screen.jpg'), type='jpeg', quality=90)
        m.pg.click('[data-cap="60"]'); time.sleep(0.3)
        st = m.js("() => ({ on: [...document.querySelectorAll('[data-cap]')].filter(b => b.classList.contains('on')).map(b => b.dataset.cap), stored: localStorage.getItem('altarsOfThariea.frameCap.phone') })")
        m.pg.click('[data-cap="30"]'); time.sleep(0.3)
        st2 = m.js("() => localStorage.getItem('altarsOfThariea.frameCap.phone')")
        print('13 start screen; tapping Up to 60 ->', st, '; tapping Smooth 30 ->', st2, 'errors', m.errors[:3])
