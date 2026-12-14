"""smoke.py: opens the Heartisle page and reports how its loading goes (the loading line every 20 s, page errors), then a
picture of the start once it is ready. Stops itself after 8 minutes. python3 -I tests/heartisle/smoke.py [laptop|phone]
Run under the shared browser lock: flock /home/claude/work/browser/chrome.lock python3 -I tests/heartisle/smoke.py laptop"""
import os, sys, time, json
sys.dont_write_bytecode = True
from playwright.sync_api import sync_playwright
PAGE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'build', 'heartisle.html'))
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
extra = sys.argv[2] if len(sys.argv) > 2 else ''
OUT = '/home/claude/work/heartisle/shots/smoke'; os.makedirs(OUT, exist_ok=True)
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    kw = dict(viewport={'width': 960, 'height': 540}) if which == 'laptop' else dict(viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True)
    pg = b.new_page(device_scale_factor=1, **kw)
    errs = []
    pg.on('pageerror', lambda e: errs.append('page error: ' + str(e)[:300]))
    pg.on('console', lambda m: errs.append('console ' + m.type + ': ' + m.text[:300]) if m.type in ('error', 'warning') else None)
    pg.goto('file://' + PAGE + '?test&preset=' + which + extra, timeout=300000, wait_until='commit')
    print('opened', round(time.time() - t0, 1), flush=True)
    ready = False
    while time.time() - t0 < 480:
        try:
            st = pg.evaluate("() => ({ ready: window.__ready === true, loading: (document.getElementById('loading') || {}).innerText || '', gone: !!document.querySelector('#loading.gone') })")
        except Exception as e:
            st = {'err': str(e)[:200]}
        print(round(time.time() - t0), json.dumps(st)[:300], errs[-3:] if errs else '', flush=True)
        if st.get('ready'): ready = True; break
        time.sleep(20)
    print('ready' if ready else 'NOT READY', round(time.time() - t0, 1), flush=True)
    if ready:
        r = pg.evaluate("() => { const M = __M(); for (let i = 0; i < 4; i++) M.frame(1/30); return { pos: [M.player.pos.x, M.player.pos.y, M.player.pos.z].map(Math.round), tris: M.renderer.info.render.triangles } }")
        print('state', json.dumps(r), flush=True)
        pg.screenshot(path=os.path.join(OUT, which + '-start.jpg'), type='jpeg', quality=85, timeout=180000)
        print('shot', round(time.time() - t0, 1), flush=True)
    print('errors', json.dumps(errs[:15]), flush=True)
    b.close()
