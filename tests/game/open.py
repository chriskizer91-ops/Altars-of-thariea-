# open.py: the whole game file (build/altars-of-thariea.html) in the test browser: the start screen, then one land opened
# by the start screen's own button or by the address. Usage: python3 -I tests/game/open.py laptop|phone [land] [--click]
import os, sys, time, json
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.environ.get('GAME_PAGE', os.path.join(R, 'build', 'altars-of-thariea.html'))
OUT = os.path.join(R, 'docs', 'game', 'pictures'); os.makedirs(OUT, exist_ok=True)
which = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
land = sys.argv[2] if len(sys.argv) > 2 else 'home-isle'
SIZE = {'laptop': dict(viewport={'width': 1366, 'height': 768}), 'phone': dict(viewport={'width': 412, 'height': 915}, is_mobile=True, has_touch=True, device_scale_factor=1)}[which]
res = {'which': which, 'land': land}; errs = []
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    ctx = b.new_context(**SIZE); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto('file://' + PAGE + '?preset=' + which, timeout=300000, wait_until='load')
    res['startLoad'] = round(time.time() - t0, 1)
    pg.wait_for_selector('#menu button', timeout=120000)
    pg.screenshot(path=os.path.join(OUT, which + '-start.jpg'), type='jpeg', quality=80, timeout=180000)
    print('start screen', round(time.time()-t0,1), flush=True)
    res['buttons'] = pg.eval_on_selector_all('#start button', 'bs => bs.map(b => b.innerText.replace(/\\n/g, " / "))')
    t1 = time.time()
    if '--click' in sys.argv and land == 'home-isle':
        pg.click('#menu button')
    else:
        pg.goto('file://' + PAGE + '?test&preset=' + which + '#go=' + land, timeout=300000, wait_until='commit')
    pg.wait_for_function('window.__ready === true', timeout=420000, polling=2000)
    res['landReady'] = round(time.time() - t1, 1)
    res['title'] = pg.title(); res['hash'] = pg.evaluate('location.hash')
    res['inGame'] = pg.evaluate('!!(window.JOURNEY && window.JOURNEY.inGame())')
    time.sleep(2)
    pg.screenshot(path=os.path.join(OUT, which + '-' + land + '-open.jpg'), type='jpeg', quality=80, timeout=240000)
    b.close()
res['errors'] = errs; res['seconds'] = round(time.time() - t0, 1)
print(json.dumps(res, indent=1))
