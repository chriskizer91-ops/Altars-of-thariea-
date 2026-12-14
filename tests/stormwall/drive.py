"""drive.py: opens build/stormwall.html in headless Chrome (software drawing: about one frame a second) and gives a small
helper to step the game by hand, move the witches and the camera, and take pictures. Copied from Mirrormere's
tests/mirrormere/drive.py, for the Stormwall.
WRITTEN Dec 14, 2026, NOT YET RUN: this machine has no browser that draws 3D. Run on a machine that has one:
    python3 -I tests/stormwall/smoke.py
    from drive import Storm
    with Storm('laptop', (1280, 720)) as m: m.step(20); m.shot('start.jpg')
ALTARS_CHROME names the Chrome to start (default /usr/bin/google-chrome); ALTARS_PAGE another copy of the page.
"""
import json, os, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.environ.get('ALTARS_PAGE') or os.path.abspath(os.path.join(HERE, '..', '..', 'build', 'stormwall.html'))
CHROME = os.environ.get('ALTARS_CHROME', '/usr/bin/google-chrome')
SHOTS = os.environ.get('STORM_SHOTS', '/home/claude/work/stormwall/shots')


class Storm:
    def __init__(self, preset='laptop', size=(1280, 720), extra='', touch=False, mobile=False, test=True, init=None):
        self.preset, self.size, self.extra, self.touch, self.mobile, self.test, self.init = preset, size, extra, touch, mobile, test, init
        self.errors = []

    def __enter__(self):
        os.makedirs(SHOTS, exist_ok=True)
        self.p = sync_playwright().start()
        kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
        self.b = self.p.chromium.launch(headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'], **kw)
        ctx = self.b.new_context(viewport={'width': self.size[0], 'height': self.size[1]}, has_touch=self.touch, is_mobile=self.mobile, device_scale_factor=1)
        if self.init: ctx.add_init_script(self.init)
        self.pg = ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errors.append('page error: ' + str(e)))
        self.pg.on('console', lambda m: self.errors.append('console ' + m.type + ': ' + m.text) if m.type == 'error' else None)
        self.requests = []
        self.pg.on('request', lambda r: self.requests.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        t0 = time.time()
        q = ('?test&' if self.test else '?') + ('preset=' + self.preset if self.preset else '') + self.extra
        self.pg.goto('file://' + PAGE + q, timeout=600000)
        if self.preset: self.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
        self.load = time.time() - t0
        return self

    def __exit__(self, *a):
        self.b.close(); self.p.stop()

    def js(self, code, arg=None):
        return self.pg.evaluate(code, arg)

    def step(self, n=1, dt=1 / 30):
        return self.js('([n, dt]) => { const M = __M(); for (let i = 0; i < n; i++) M.frame(dt); return { tris: M.renderer.info.render.triangles, calls: M.renderer.info.render.calls }; }', [n, dt])

    def run(self, n):      # n steps with nothing drawn (fast)
        self.js('(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }', n)

    def park(self, x, z, yaw, pitch=0.22, dist=None, y=None):
        self.js('([x, z, yaw, pitch, dist, y]) => { const M = __M(); M.park(x, z, yaw, pitch); if (y != null) M.player.pos.y = y; const a = M.ally; a.pos.set(x - Math.sin(yaw) * 2.4 + Math.cos(yaw) * 1.6, 0, z - Math.cos(yaw) * 2.4 - Math.sin(yaw) * 1.6); a.pos.y = y != null ? y : M.world.h(a.pos.x, a.pos.z); a.ground = true; a.soar = false; a.yaw = yaw; if (dist) M.S.camDist = dist; M.S.snap = true; }', [x, z, yaw, pitch, dist, y])

    def free(self, pos, look):
        self.js('([p, l]) => { __M().S.freeCam = { pos: p, look: l }; }', [pos, look])

    def nofree(self):
        self.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    def shot(self, name, settle=3):
        r = self.step(settle)
        path = name if os.path.isabs(name) else os.path.join(SHOTS, name)
        self.pg.screenshot(path=path, type='jpeg', quality=88, timeout=180000)
        return r
