"""basket_pics.py: Home Isle, Dec 9 (step 3d): the Basket of yarn on the altar and Kore's chooser with the bridge, through
the page's own taps (phone 412 x 915). The basket is given here as the Weaver's Rite gives it (solving the rite in its
panel: cast_rites.py). Writes docs/home-isle/step-3d/screenshots/basket-*.jpg and tests/home-isle/results-basket.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__)); SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', os.environ.get('ALTARS_SHOTS', 'step-3e'), 'screenshots')
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = "() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 40; i++) M.frame(1 / 30); M.S.noDraw = false; }"
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    def tap(sel): m.pg.wait_for_selector(sel, state='visible', timeout=15000); m.pg.tap(sel); time.sleep(0.15)
    T("() => { const G = __M().growth; G.told.tip = 1; G.st.held.basketOfYarn = 1; }")
    T("() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-1'); M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); }"); T(RUN)
    tap('#gAct'); T(RUN)                          # Raise the camp altar
    tap('#gAct'); time.sleep(1)                   # Set my altar: the altar view opens here
    tap('#gv [data-v="toggle"][data-id="basketOfYarn"]'); time.sleep(0.4)
    m.pg.screenshot(path=os.path.join(SH, 'basket-1-on-the-altar.jpg'), type='jpeg', quality=86)
    tap('#gv [data-v="set"]'); m.pg.wait_for_selector('#gb .grew', timeout=20000); tap('#gb [data-a="done"]'); m.step(2)
    io = T("() => __M().cast.list('io')")
    tap('#bSwap'); T(RUN); tap('#bSpell'); time.sleep(0.4)
    lst = T("() => [...document.querySelectorAll('#spellList button')].map(b => b.innerText.replace(/\\n/g, ' · '))")
    m.pg.screenshot(path=os.path.join(SH, 'basket-2-kore-chooser.jpg'), type='jpeg', quality=86)
    check("the basket set: Kore's chooser has Threadbridge (%s); Io's does not" % ' | '.join(lst), any('Threadbridge' in x for x in lst) and 'threadbridge' not in io, [lst, io])
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-basket.json'), 'w'), indent=1); print(res['summary'])
