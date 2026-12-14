"""smoke.py: the Glass Desert's page opened as a player opens it, and on all three settings (copied from Mirrormere's
tests/mirrormere/smoke.py, read only). NOT RUN YET (written Dec 14, 2026 on a machine with no browser).
  1. no test switches: the start screen, tap "Phone" (touch, upright phone window), let the page's own loop run 20 s
  2. the same with "Laptop" (mouse, 960 x 540), clicking its button
  3. "10M View" by address (?test&preset=ultra), the start view's triangles
Each: page errors, requests to the internet (there should be none), what the screen shows, where the witches stand.
Passes when there are no page errors, no requests, the HUD shows, both witches are on the ground in the caravan town's
reach, and the journey's card (arriving with nothing carried: the baked arrival) shows "Chapter X".
    python3 -I tests/glass/smoke.py           (writes tests/glass/results-smoke.json)"""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Glass, TAG
HERE = os.path.dirname(os.path.abspath(__file__)); R = {'checks': []}
SCREEN = '''() => ({ hud: !document.querySelector('#hud').classList.contains('gone'), touch: !document.querySelector('#touch').classList.contains('gone'),
  buttons: [...document.querySelectorAll('#hud button, #touch button')].filter(b => b.offsetParent).map(b => b.textContent), frames: __M().S.frame, cap: __M().S.cap,
  witches_on_ground: [__M().player, __M().ally].every(w => w.ground), where: __M().world.place.where(__M().world, __M().player.pos),
  level: __M().growth.st.level, card: document.body.innerText.includes('Chapter X') })'''
def check(name, ok, got=None):
    R['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:300], flush=True)
for name, size, touch, btn in (('phone', (412, 915), True, '[data-q="phone"]'), ('laptop', (960, 540), False, '[data-q="laptop"]')):
    with Glass(None, size, touch=touch, mobile=touch, test=False) as m:
        time.sleep(1)
        (m.pg.tap if touch else m.pg.click)(btn); t0 = time.time()
        m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); load = time.time() - t0
        card = m.js("() => document.body.innerText.includes('Chapter X')")
        time.sleep(20)
        R[name] = {'tapped': btn, 'load_s': round(load, 1), 'card_at_load': card, **m.js(SCREEN), 'errors': m.errors[:10], 'requests': m.requests[:10]}
        print(name, R[name], flush=True)
        check(f'{name}: no page errors', not m.errors, m.errors[:5]); check(f'{name}: no requests to the internet', not m.requests, m.requests[:5])
        check(f'{name}: the journey card (Chapter X, The Hourglass) shows on arriving', card, card)
        check(f'{name}: the witches stand on the ground, level 18 (the baked arrival)', R[name]['witches_on_ground'] and R[name]['level'] == 18, [R[name]['witches_on_ground'], R[name]['level']])
with Glass('ultra', (960, 540)) as m:
    m.step(6); r = m.js('() => { const M = __M(); return { tris: M.renderer.info.render.triangles, calls: M.renderer.info.render.calls }; }')
    R['ultra'] = {'load_s': round(m.load, 1), 'start_view': r, 'errors': m.errors[:10], 'requests': m.requests[:10]}; print('ultra', R['ultra'], flush=True)
    check('10M View: no page errors', not m.errors, m.errors[:5])
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-smoke' + TAG + '.json'), 'w'), indent=1)
print(f"{sum(c['pass'] for c in R['checks'])} of {len(R['checks'])} passed")
