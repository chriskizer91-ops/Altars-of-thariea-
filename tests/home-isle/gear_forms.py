"""gear_forms.py: Home Isle stage B: first and full forms on the Gear screen (phone 412 x 915, touch).
At the start Io has Lunar Mend and Bramble Cradle in first form; the Lilac blossom set at camp gives Lunar Mend's full
form at once. Writes tests/home-isle/results-gear-forms.json and docs/home-isle/step-3c/screenshots/cast-gear-forms*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3c', 'screenshots')
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
FORMS = "() => [...document.querySelectorAll('#gearView .gr-knows')].map(p => p.innerText).filter(t => /form/.test(t))"
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    def tap(sel): m.pg.wait_for_selector(sel, state='visible', timeout=15000); m.pg.tap(sel); time.sleep(0.15)
    T("() => { __M().growth.told.tip = 1; }")
    tap('#bGear'); m.step(1); f0 = T(FORMS)
    check('at the start: ' + ' | '.join(f0), any('Lunar Mend: first form, heals 228' in x and 'heals 380' in x for x in f0) and any('Bramble Cradle: first form' in x for x in f0), f0)
    T("() => [...document.querySelectorAll('#gearView .gr-h')].find(h => /forms/i.test(h.textContent)).scrollIntoView({ block: 'start' })"); time.sleep(0.3)
    m.pg.screenshot(path=os.path.join(SH, 'cast-gear-forms.jpg'), type='jpeg', quality=86)
    check('the chooser shows Lunar Mend as "first form"', 'first form' == T("() => __M().cast.from('io', 'lunarMend')"))
    tap('.gr-x'); m.step(1)
    T("() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-1'); M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); M.S.noDraw = true; for (let i = 0; i < 10; i++) M.frame(1 / 30); M.S.noDraw = false; }")
    tap('#gAct'); T("(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 60; i++) M.frame(1 / 30); M.S.noDraw = false; }")
    tap('#gAct'); time.sleep(1); tap('#gv [data-v="toggle"][data-id="lilacBlossom"]'); time.sleep(0.3); tap('#gv [data-v="set"]')
    m.pg.wait_for_selector('#gb .grew', timeout=20000); tap('#gb [data-a="done"]'); m.step(2)
    tap('#bGear'); m.step(1); f1 = T(FORMS)
    check('the Lilac blossom set: ' + ' | '.join(f1), any('Lunar Mend: Full form now, from the altar: heals 380 (first form heals 228)' in x for x in f1), f1)
    T("() => [...document.querySelectorAll('#gearView .gr-h')].find(h => /forms/i.test(h.textContent)).scrollIntoView({ block: 'start' })"); time.sleep(0.3)
    m.pg.screenshot(path=os.path.join(SH, 'cast-gear-forms-full.jpg'), type='jpeg', quality=86)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-gear-forms.json'), 'w'), indent=1); print(res['summary'])
