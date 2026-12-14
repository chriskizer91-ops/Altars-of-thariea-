"""smoke.py: the Stormwall's page opened as a player opens it.
  1. no test switches: the start screen, click "Laptop" (1280 x 720, mouse), let the page's own loop run 20 s
  2. the same with "Phone" (412 x 915, touch), tapped
Each: how long it took to start, page errors, requests to the internet (there should be none), what the screen shows,
and one picture. Writes tests/stormwall/results-smoke.json.
WRITTEN Dec 14, 2026, NOT YET RUN (no browser that draws 3D here; tests/stormwall/headless.mjs ran the same page in node).
    python3 -I tests/stormwall/smoke.py"""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Storm, SHOTS
HERE = os.path.dirname(os.path.abspath(__file__)); R = {}
SCREEN = '''() => ({ hud: !document.querySelector('#hud').classList.contains('gone'), touch: !document.querySelector('#touch').classList.contains('gone'),
  buttons: [...document.querySelectorAll('#hud button, #touch button')].filter(b => b.offsetParent).map(b => b.textContent), frames: __M().S.frame,
  title: document.title, level: __M().growth.st.level, start: [__M().player.pos.x, __M().player.pos.z],
  witches_on_ground: [__M().player, __M().ally].every(w => w.ground), lesson: (document.querySelector('#lesson') || {}).textContent || null })'''
for name, size, touch, btn in (('laptop', (1280, 720), False, '[data-q="laptop"]'), ('phone', (412, 915), True, '[data-q="phone"]')):
    with Storm(None, size, touch=touch, mobile=touch, test=False) as m:
        time.sleep(1)
        (m.pg.tap if touch else m.pg.click)(btn); t0 = time.time()
        m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); load = time.time() - t0
        time.sleep(20)
        m.pg.screenshot(path=os.path.join(SHOTS, 'smoke-%s.jpg' % name), type='jpeg', quality=85, timeout=180000)
        R[name] = {'clicked': btn, 'load_s': round(load, 1), **m.js(SCREEN), 'errors': m.errors[:10], 'requests': m.requests[:10]}
        R[name]['pass'] = not m.errors and not m.requests and R[name]['frames'] > 5 and R[name]['level'] == 13
        print(name, R[name], flush=True)
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-smoke.json'), 'w'), indent=1)
sys.exit(0 if all(R[k]['pass'] for k in ('laptop', 'phone')) else 1)
