"""panel_run.py: the hidden test panel on the Phone setting (phone-sized window, touch), in the page's own loop: tap the
corner numbers, check the frame cap switch is there and set to Smooth 30, tap "Run the test", wait for the end, then
check everything is put back (every switch, the frame cap, where the witches stand). This machine draws about one frame a
second, so the test's waits are shortened (__PANEL.speed) and its numbers are this machine's, not a phone's.
Copied from Home Isle's step-1 tests/home-isle/panel_run.py. Writes tests/mirrormere/results-panel.json and two pictures in
docs/mirrormere/step-1/screenshots/ (15-panel-frame-cap.jpg, 16-panel-results.jpg)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT, TAG
HERE = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(OUT, 'screenshots')
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 0.06
STATE = '''() => { const M = __M(); return { io: M.player.pos.toArray().map(v => Math.round(v * 100) / 100), kore: M.ally.pos.toArray().map(v => Math.round(v * 100) / 100),
  sw: JSON.stringify(__PANEL.sw), cap: M.S.cap, hold: !!M.S.hold, busy: !!M.S.panelBusy, glide: !!M.S.panelGlide, level: M.player.m.level, pr: M.renderer.getPixelRatio(), sky: M.world.sky.material === M.world.skyMat }; }'''
# Altars (Mirrormere, look pass 2): MERE_PANEL_SETTING=laptop runs it on the Laptop setting (1280 x 720, no touch: the corner
# numbers are clicked) and MERE_PANEL_OUT names the results file; without them it runs as before
SETTING = os.environ.get('MERE_PANEL_SETTING', 'phone'); RESF = os.environ.get('MERE_PANEL_OUT') or os.path.join(HERE, 'results-panel' + TAG + '.json')
os.makedirs(SH, exist_ok=True)
res = {'speed': SPEED, 'setting': SETTING}
with (Mere('phone', (360, 640), touch=True, mobile=True) if SETTING == 'phone' else Mere(SETTING, (1280, 720))) as m:
    tap = m.pg.tap if SETTING == 'phone' else m.pg.click
    m.step(3)
    m.js('() => { __M().S.snap = false; __M().loop(); }'); time.sleep(3)
    res['before'] = m.js(STATE); print('before', res['before'], flush=True)
    tap('#stats'); time.sleep(2)
    res['cap_switch'] = m.js('''() => [...document.querySelectorAll('#tp .seg button[data-k="cap"]')].map(b => b.textContent + (b.classList.contains('on') ? ' (on)' : ''))''')
    print('cap switch', res['cap_switch'], flush=True)
    m.js('() => { document.querySelector(\'#tp .seg button[data-k="cap"]\').scrollIntoView(); }'); time.sleep(1.5)
    m.pg.screenshot(path=os.path.join(SH, ('x1' if TAG else '15') + '-panel-frame-cap.jpg'), type='jpeg', quality=88)
    m.js('() => { document.querySelector("#tpBody").scrollTop = 0; }')
    m.js(f'() => {{ __PANEL.speed = {SPEED}; }}')
    tap('#tpGo'); t0 = time.time(); caps = set()
    while True:
        time.sleep(1.0)
        st = m.js('() => ({ busy: __PANEL.busy, cap: __M().S.cap, what: (document.querySelector("#tpRunWhat") || {}).textContent })')
        caps.add(st['cap'])
        if not st['busy'] or time.time() - t0 > 420: break
    res['seconds'] = round(time.time() - t0, 1); res['cap_during_test'] = sorted(caps)
    time.sleep(2.5)
    res['after'] = m.js(STATE); print('after', res['after'], flush=True)
    res['text'] = m.js('() => __PANEL.results && __PANEL.results.text'); print(res['text'])
    m.pg.screenshot(path=os.path.join(SH, ('x2' if TAG else '16') + '-panel-results.jpg'), type='jpeg', quality=88)
    res['put_back'] = res['after']['sw'] == res['before']['sw'] and res['after']['cap'] == res['before']['cap'] and not res['after']['hold'] and not res['after']['busy']
    res['title'] = m.js('() => (document.querySelector("#tp") || {}).innerText.split("\\n")[0]'); res['requests'] = m.requests[:5]; res['errors'] = m.errors[:10]; print('put back:', res['put_back'], 'cap during the test:', res['cap_during_test'], 'errors', m.errors[:5])
res['when'] = time.strftime('%Y-%m-%d %H:%M'); json.dump(res, open(RESF, 'w'), indent=1)      # (step 2: ALTARS_STEP=step-2 writes results-panel-step2.json)
