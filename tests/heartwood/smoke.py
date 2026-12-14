"""smoke.py: the Heartwood's page opened as a player opens it (as Bogmire's tests/bogmire/smoke.py).
  1. no test switches: the start screen, tap "Phone" (touch, upright phone window), let the page's own loop run 20 s
  2. the same with "Laptop" (mouse, 960 x 540), clicking its button
  3. "10M View" by address (?test&preset=ultra): the start view's triangles
Each: page errors, requests to the internet, what the screen shows, the chapter card (Chapter IV, The Tolling).
Run Dec 14 (wave 2) under the browser lock.   python3 -I tests/heartwood/smoke.py   -> tests/heartwood/results-smoke.json"""
import os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood, Checks, results
C = Checks(); R = {}
SCREEN = '''() => ({ hud: !document.querySelector('#hud').classList.contains('gone'), touch: !document.querySelector('#touch').classList.contains('gone'),
  buttons: [...document.querySelectorAll('#hud button, #touch button')].filter(b => b.offsetParent).map(b => b.textContent), frames: __M().S.frame, cap: __M().S.cap,
  on_ground: [__M().player, __M().ally].map(w => w.ground), level: __M().growth.summary().level, xp: __M().growth.summary().xp, title: document.title,
  card: (c => !!c && /CHAPTER IV/i.test(c.textContent) && /The Tolling/.test(c.textContent))(document.getElementById('chapterCard')) })'''
for name, size, touch, btn in (('phone', (412, 915), True, '[data-q="phone"]'), ('laptop', (960, 540), False, '[data-q="laptop"]')):
    with Wood(None, size, touch=touch, mobile=touch, test=False) as m:
        time.sleep(1)
        (m.pg.tap if touch else m.pg.click)(btn); t0 = time.time()
        m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); load = time.time() - t0
        card = m.js("() => (c => !!c && /CHAPTER IV/i.test(c.textContent) && /The Tolling/.test(c.textContent))(document.getElementById('chapterCard'))")
        time.sleep(20)
        s = m.js(SCREEN); R[name] = {'load_s': round(load, 1), 'card_at_start': card, **s, 'errors': m.errors[:10], 'requests': m.requests[:10]}
        C(name + ': the page starts and runs its own loop', s['frames'] > 5, s)
        C(name + ': no page errors', not m.errors, m.errors[:5])
        C(name + ': no requests to the internet', not m.requests, m.requests[:5])
        C(name + ': they arrive at level 8 with 820 XP (from Bogmire Fen)', s['level'] == 8 and s['xp'] >= 820, [s['level'], s['xp']])
        C(name + ': the title names the Heartwood', 'Heartwood' in s['title'], s['title'])
        C(name + ': the chapter card shows Chapter IV, The Tolling', bool(card), card)
with Wood('ultra', (960, 540)) as m:
    r = m.step(6); R['ultra'] = {'load_s': round(m.load, 1), 'start_view': r, 'errors': m.errors[:10], 'requests': m.requests[:10]}
    C('10M View: loads with no errors', not m.errors and not m.requests, R['ultra'])
results('smoke', {**C.out(), 'runs': R})
print('passed', C.out()['passed'], 'of', C.out()['of'])
