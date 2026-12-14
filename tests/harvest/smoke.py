"""smoke.py (Harvest Downs, Dec 14, 2026; made from tests/northwood/smoke.py): the page opened as a player opens it.
  1. no test switches: the start screen, tap "Phone" (touch, upright phone window), let the page's own loop run 20 s
  2. the same with "Laptop" (mouse, 960 x 540), clicking its button
  3. "10M View" by address (?test&preset=ultra), the start view's triangles
Each: page errors, requests to the internet, what the screen shows, the chapter's words ("Chapter VI"), the level the
witches arrive at (11), the first lesson showing, the river's current and the wind not pushing them at the start.
Writes tests/harvest/results-smoke.json.  NOT RUN YET (no browser that draws 3D here on Dec 14).
    node tools/harvest/build.mjs && python3 -I tests/harvest/smoke.py"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, TAG
HERE = os.path.dirname(os.path.abspath(__file__)); R = {}
SCREEN = '''() => { const M = __M(), G = M.growth, L = M.lessons; return { hud: !document.querySelector('#hud').classList.contains('gone'), touch: !document.querySelector('#touch').classList.contains('gone'),
  buttons: [...document.querySelectorAll('#hud button, #touch button')].filter(b => b.offsetParent).map(b => b.textContent), frames: M.S.frame, cap: M.S.cap,
  witches_on_ground: [M.player, M.ally].every(w => w.ground), where: M.world.place.where(M.world, M.player.pos),
  card: (document.body.innerText.match(/Chapter VI[^\\n]*/) || [null])[0], exposure: +M.renderer.toneMappingExposure.toFixed(3),
  level: G.st.level, xp: G.st.xp, problems: G.arriveProblems || null, lesson: L && L.cur ? L.cur.id : null,
  wind_at_start: +M.world.windAt(M.player.pos.x, M.player.pos.z).s.toFixed(3), title: document.title }; }'''
for name, size, touch, btn in (('phone', (412, 915), True, '[data-q="phone"]'), ('laptop', (960, 540), False, '[data-q="laptop"]')):
    with Mere(None, size, touch=touch, mobile=touch, test=False) as m:
        time.sleep(1)
        (m.pg.tap if touch else m.pg.click)(btn); t0 = time.time()
        m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); load = time.time() - t0
        time.sleep(20)
        R[name] = {'tapped': btn, 'load_s': round(load, 1), **m.js(SCREEN), 'errors': m.errors[:10], 'requests': m.requests[:10]}
        print(name, R[name], flush=True)
with Mere('ultra', (960, 540)) as m:
    m.step(6); r = m.js('() => { const M = __M(); return { tris: M.renderer.info.render.triangles, calls: M.renderer.info.render.calls }; }')
    R['ultra'] = {'load_s': round(m.load, 1), 'start_view': r, 'errors': m.errors[:10], 'requests': m.requests[:10]}; print('ultra', R['ultra'], flush=True)
R['pass'] = all(not R[k]['errors'] and not R[k]['requests'] for k in ('phone', 'laptop', 'ultra')) and all(R[k]['level'] == 11 and R[k]['witches_on_ground'] for k in ('phone', 'laptop'))
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-smoke' + TAG + '.json'), 'w'), indent=1)
print('pass' if R['pass'] else 'FAILED', flush=True)
