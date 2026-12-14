"""look.py: the first pictures in a real browser: the start view, and the page errors.
  python3 -I tests/heartwood/look.py [laptop|phone] [extra]   the test page (?test&preset=...): the start view, and a view
                                                            from above the landing toward the lake and the ring
  python3 -I tests/heartwood/look.py player                  as a player opens it (no test switches, Laptop pressed): the
                                                            start view after 12 s, with the chapter card and the lessons
-> pictures in /home/claude/work/heartwood/shots"""
import os, sys, time, json
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
extra = sys.argv[2] if len(sys.argv) > 2 else ''
INFO = '''() => { const M = __M(), S = M.world.sites2; return { pos: [M.player.pos.x, M.player.pos.y, M.player.pos.z], yaw: M.player.yaw, level: M.growth.summary().level,
  lake: S.lake, landing: S.landing, ring: S.ring, text: document.body.innerText.slice(0, 900) }; }'''
t0 = time.time()
if which == 'player':
    with Wood(None, (960, 540), test=False) as m:
        time.sleep(1); m.pg.click('[data-q="laptop"]')
        m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); print('load', round(time.time() - t0, 1), flush=True)
        for k, wait in ((1, 4), (2, 8)):
            time.sleep(wait); m.pg.screenshot(path=os.path.join('/home/claude/work/heartwood/shots', 'look-player-%d.jpg' % k), type='jpeg', quality=88, timeout=180000)
        print(json.dumps(m.js(INFO)), flush=True); print('errors', m.errors[:10])
    sys.exit(0)
kw = dict(size=(960, 540)) if which == 'laptop' else dict(size=(412, 915), touch=True, mobile=True)
with Wood(which, extra=extra, **kw) as m:
    print('load', round(m.load, 1), flush=True)
    r = m.shot('look-' + which + '-start.jpg', settle=4); print('start', r, round(time.time() - t0, 1), flush=True)
    info = m.js(INFO); print(json.dumps(info), flush=True)
    L, Rg = info['landing'], info['ring']
    m.free([L['x'] - (Rg['x'] - L['x']) * 0.15, 90, L['z'] - (Rg['z'] - L['z']) * 0.15], [(L['x'] + Rg['x']) / 2, 0, (L['z'] + Rg['z']) / 2])
    r = m.shot('look-' + which + '-above.jpg', settle=4); print('above', r, flush=True); m.nofree()
    print('errors', m.errors[:10])
