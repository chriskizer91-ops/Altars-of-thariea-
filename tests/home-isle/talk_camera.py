"""talk_camera.py: are both witches on the screen in Talk? (Dec 12: on an upright phone they stood just off both sides.)
For a page (home-isle or mirrormere; or a path to an older copy of a page) and three screens: an upright phone
(412 x 915), a laptop (960 x 540), a phone on its side (915 x 412). Turns Talk on, lets the camera settle (2.5 s of the
game's clock, stepped by hand), and reads where each witch's head and feet are across the screen (-1 is the left edge,
+1 the right) and how far the camera stands from the middle of the two. Pass: every reading inside -0.9 .. 0.9.
  python3 -I tests/home-isle/talk_camera.py home-isle [picture folder]
  python3 -I tests/home-isle/talk_camera.py mirrormere [picture folder]
Writes tests/<land>/results-talk-camera.json (not for an older copy)."""
import json, os, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
land = sys.argv[1] if len(sys.argv) > 1 else 'home-isle'
page_path = land if land.endswith('.html') else os.path.join(ROOT, 'build', land + '.html')
shots = sys.argv[2] if len(sys.argv) > 2 else None
SCREENS = [('upright phone', 'phone', 412, 915, True), ('laptop', 'laptop', 960, 540, False), ('phone on its side', 'phone', 915, 412, True)]
READ = '''() => { const M = __M(), c = M.camera, out = { witches: {} }; M.setTalk(true); for (let i = 0; i < 75; i++) M.frame(1 / 30);
  const mid = M.player.pos.clone().add(M.ally.pos).multiplyScalar(0.5);
  for (const w of [M.player, M.ally]) { const pts = {}; for (const [k, y] of [['head', 1.6], ['middle', 0.9], ['feet', 0.05]]) { const v = w.pos.clone(); v.y += y; v.project(c); pts[k] = [+v.x.toFixed(2), +v.y.toFixed(2)]; } out.witches[w.kind] = pts; }
  out.talking = M.S.talking; out.camera_m_from_middle = +Math.hypot(c.position.x - mid.x, c.position.z - mid.z).toFixed(2); out.camera_m_above_feet = +(c.position.y - mid.y).toFixed(2); out.fov = +c.fov.toFixed(1); return out; }'''
R = {'page': os.path.basename(page_path), 'screens': {}}; ok = True
with sync_playwright() as p:
    for name, preset, w, h, touch in SCREENS:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=1)
        pg = ctx.new_page(); errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto('file://' + page_path + '?test&preset=' + preset, timeout=600000)
        pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
        pg.evaluate('() => { const M = __M(); for (let i = 0; i < 30; i++) M.frame(1 / 30); }')
        r = pg.evaluate(READ); r['errors'] = errors[:5]
        xs = [abs(v[0]) for wt in r['witches'].values() for v in wt.values()]
        r['furthest_across'] = max(xs); r['both_on_screen'] = r['talking'] and max(xs) <= 0.9
        ok = ok and r['both_on_screen'] and not errors
        if shots:
            os.makedirs(shots, exist_ok=True)
            pg.screenshot(path=os.path.join(shots, os.path.basename(page_path).replace('.html', '') + '-' + name.replace(' ', '-') + '.jpg'), type='jpeg', quality=88, timeout=180000)
        R['screens'][name] = r; print(name, json.dumps(r), flush=True)
        b.close()
R['pass'] = ok; R['when'] = time.strftime('%Y-%m-%d %H:%M')
if not land.endswith('.html'):
    json.dump(R, open(os.path.join(ROOT, 'tests', land, 'results-talk-camera.json'), 'w'), indent=1)
print('PASS' if ok else 'FAIL')
