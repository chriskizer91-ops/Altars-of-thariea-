"""drive.py: opens build/harvest.html in headless Chrome (software drawing, no graphics card: about one frame a second)
and gives a small helper to step the game by hand, move the witches and the camera, and take pictures.
Copied from Northwood's tests/northwood/drive.py (Mirrormere's and Home Isle's before it), for Harvest Downs. NOT RUN YET:
there was no browser here that draws 3D on Dec 14, 2026 (the node tests in this folder check the rules and the page's
logic instead: land_node.mjs, rules_test.mjs, play_test.mjs).
    from drive import Mere
    with Mere('phone', (412, 915), touch=True, mobile=True) as m: m.step(20); m.shot('start.jpg')
Build the page first: node tools/harvest/build.mjs
Run with: python3 -I tests/harvest/<test>.py  (one Chrome at a time; each run closes it)
"""
import json, os, sys, time
from playwright.sync_api import sync_playwright
PAGE = os.environ.get('ALTARS_PAGE') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'build', 'harvest.html'))      # (look pass 4: ALTARS_PAGE opens another copy, e.g. the saved 'before' page)
# where pictures go, and a tag for the results files: step 1's by default; step 2's runs set ALTARS_STEP=step-2
STEP = os.environ.get('ALTARS_STEP', 'pictures')
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'harvest', STEP))
TAG = ''


class Mere:
    def __init__(self, preset='laptop', size=(960, 540), extra='', touch=False, mobile=False, test=True, init=None):
        self.preset, self.size, self.extra, self.touch, self.mobile, self.test, self.init = preset, size, extra, touch, mobile, test, init
        self.errors = []

    def __enter__(self):
        self.p = sync_playwright().start()
        self.b = self.p.chromium.launch(executable_path=os.environ.get('ALTARS_CHROME', '/usr/bin/google-chrome'), headless=True,
                                        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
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

    def quick(self, n=1, dt=1 / 30):      # (wave 2: the game's own steps without drawing them (S.noDraw), so a long walk-through stays under ten minutes)
        return self.js('([n, dt]) => { const M = __M(); M.S.noDraw = true; try { for (let i = 0; i < n; i++) M.frame(dt); } finally { M.S.noDraw = false; } return M.S.frame; }', [n, dt])

    def park(self, x, z, yaw, pitch=0.22, dist=None):
        self.js('([x, z, yaw, pitch, dist]) => { const M = __M(); M.park(x, z, yaw, pitch); const a = M.ally; a.pos.set(x - Math.sin(yaw) * 2.4 + Math.cos(yaw) * 1.6, 0, z - Math.cos(yaw) * 2.4 - Math.sin(yaw) * 1.6); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; a.soar = false; a.yaw = yaw; if (dist) M.S.camDist = dist; M.S.snap = true; }', [x, z, yaw, pitch, dist])

    def free(self, pos, look):
        self.js('([p, l]) => { __M().S.freeCam = { pos: p, look: l }; }', [pos, look])

    def nofree(self):
        self.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    def shot(self, path, settle=3):
        r = self.step(settle)
        self.pg.screenshot(path=path, type='jpeg', quality=88)
        return r
