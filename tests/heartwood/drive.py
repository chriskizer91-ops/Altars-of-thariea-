"""drive.py: opens build/heartwood.html in headless Chrome (software drawing, no graphics card: about one frame a second)
and gives a small helper to step the game by hand, move the witches and the camera, and take pictures.
Copied from Bogmire's tests/bogmire/drive.py (itself Mirrormere's), for the Heartwood.
NOT RUN YET: written Dec 14 in a place with no browser; ready for a machine with Chrome and Playwright for Python.
    from drive import Wood
    with Wood('laptop', (960, 540)) as m: m.step(20); m.shot('start.jpg')
Run with: python3 -I tests/heartwood/<test>.py  (one Chrome at a time; each run closes it)
The page is built first with: node tools/heartwood/build.mjs
"""
import json, os, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.environ.get('ALTARS_PAGE') or os.path.abspath(os.path.join(HERE, '..', '..', 'build', 'heartwood.html'))
OUT = os.environ.get('HW_SHOTS', '/home/claude/work/heartwood/shots')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')


def results(name, data):
    data['when'] = time.strftime('%Y-%m-%d %H:%M')
    json.dump(data, open(os.path.join(HERE, 'results-' + name + '.json'), 'w'), indent=1)


class Checks:
    def __init__(self): self.list = []
    def __call__(self, name, ok, got=None):
        self.list.append({'name': name, 'pass': bool(ok), 'got': got})
        print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got, default=str)[:400], flush=True)
    def out(self): return {'checks': self.list, 'passed': sum(c['pass'] for c in self.list), 'of': len(self.list)}


class Wood:
    def __init__(self, preset='laptop', size=(960, 540), extra='', touch=False, mobile=False, test=True, init=None):
        self.preset, self.size, self.extra, self.touch, self.mobile, self.test, self.init = preset, size, extra, touch, mobile, test, init
        self.errors = []

    def __enter__(self):
        self.p = sync_playwright().start()
        exe = CHROME if os.path.exists(CHROME) else None
        self.b = self.p.chromium.launch(executable_path=exe, headless=True,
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

    def run(self, n, dt=1 / 30):
        """n steps of the game's clock with nothing drawn (fast)"""
        self.js('([n, dt]) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(dt); M.S.noDraw = false; }', [n, dt])

    def park(self, x, z, yaw, pitch=0.22):
        self.js('([x, z, yaw, pitch]) => { const M = __M(); M.park(x, z, yaw, pitch); const a = M.ally; a.pos.set(x - Math.sin(yaw) * 2.4 + Math.cos(yaw) * 1.6, 0, z - Math.cos(yaw) * 2.4 - Math.sin(yaw) * 1.6); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; a.soar = false; a.yaw = yaw; M.S.snap = true; }', [x, z, yaw, pitch])

    def free(self, pos, look):
        self.js('([p, l]) => { __M().S.freeCam = { pos: p, look: l }; }', [pos, look])

    def nofree(self):
        self.js('() => { __M().S.freeCam = null; __M().S.snap = true; }')

    def shot(self, name, settle=3):
        os.makedirs(OUT, exist_ok=True)
        r = self.step(settle)
        self.pg.screenshot(path=os.path.join(OUT, name), type='jpeg', quality=88, timeout=180000)
        return r


# the walker: W held toward a spot by the game's own moving, the camera turned toward it, Jump tapped where she is held
# (as Mirrormere's and Bogmire's places.py walker); swimming is the game's own. Returns where she ended.
WALK = '''([tx, tz, maxS, near = 4]) => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, swam = 0, hops = 0, hopT = 0; const recent = [];
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < near) break;
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) { hopT = 3; hops++; }
    M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
    if (p.pos.y < W.wlAt(p.pos.x, p.pos.z) - 0.5) swam += 1 / 30; }
  M.input.keys = {}; M.input.jump = false; for (let i = 0; i < 20; i++) M.frame(1 / 30); M.S.noDraw = false;
  return { reached: Math.hypot(tx - p.pos.x, tz - p.pos.z) < near + 0.5, left_m: +Math.hypot(tx - p.pos.x, tz - p.pos.z).toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1), +p.pos.y.toFixed(2)],
    seconds: +t.toFixed(1), jumps: hops, swimSeconds: +swam.toFixed(1), standing: p.ground }; }'''
