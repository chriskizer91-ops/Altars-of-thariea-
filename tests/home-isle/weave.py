"""weave.py: Home Isle step 3 (kept in step 3b, the words now "camp altar"), the "if it fits" part, checked on the page (Phone setting, a phone-shaped window, touch):
resting at a lesser altar, and weaving Home Isle's two woven level-3 blades there with Eleven Altars' own altar sheet.
Starts with ?have=all&level=3 (every piece carried, level 3, the altar set). Io takes up the Moonsilver Knife and Kore the
Briar Sickle on the Gear screen, so the herb knife and the Moon Sickle go to the bag; then "Rest" at a raised camp altar
opens the altar sheet: "Weave two pieces into one": the herb knife and the Ember Bangle make the Cinder Crescent, the
Moon Sickle and the Bone Bangle the Ossuary Scythe. Then Kore wears the scythe.
Writes tests/home-isle/results-weave.json and pictures in docs/home-isle/step-3b/screenshots/ (weave-*.jpg)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3b', 'screenshots')
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)
with Isle('phone', (412, 915), extra='&have=all&level=3', touch=True, mobile=True) as m:
    J = lambda c, a=None: m.js(c, a)
    def shot(n): p = os.path.join(SHOTS, 'weave-%s.jpg' % n); m.pg.screenshot(path=p, type='jpeg', quality=86); return p
    s = J('() => __M().growth.summary()')
    check('the page starts at level 3 with every piece carried and the altar set (?have=all&level=3)', s['level'] == 3 and bool(s['set']) and s['bag'].get('emberBangle') == 1 and s['bag'].get('boneBangle') == 1, [s['level'], s['bag']])
    # the Gear screen: Io takes the Moonsilver Knife, Kore the Briar Sickle
    m.pg.tap('#bGear'); m.step(1)
    m.pg.tap('#gearView [data-act=slot][data-slot=blade]'); m.pg.tap('#gearView [data-act=pick][data-id=moonsilverKnife]'); m.pg.tap('#gearView [data-act=wear]')
    m.pg.tap('#gearView [data-w=kore]'); m.pg.tap('#gearView [data-act=slot][data-slot=blade]'); m.pg.tap('#gearView [data-act=pick][data-id=briarSickle]'); m.pg.tap('#gearView [data-act=wear]')
    m.pg.tap('#gearView .gr-x'); m.step(2)
    bag = J('() => __M().growth.st.bag')
    check('the herb knife and the Moon Sickle are in the bag', bag.get('crescentKnife') == 1 and bag.get('sickle') == 1, bag)
    # rest at a raised camp altar (home-lesser-2)
    J('''() => { const M = __M(), s = M.growth.sites.find(s => s.id === 'home-lesser-2'); if (!s.raised) { s.raised = true; s.model.raise(1); }
      M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); M.S.noDraw = true; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; }''')
    p = J('() => __M().growth.ui.promptLabel')
    check('at a raised camp altar, the altar set as planned, the prompt says "Rest"', p == 'Rest', p)
    m.pg.tap('#gAct'); m.step(1)
    check('resting opens the altar sheet (Eleven Altars: lay a piece down, or weave)', J('() => __M().growth.ui.gear.isOpen()'))
    shot('1-rest')
    m.pg.tap('#gearView [data-act=toWeave]'); m.step(1); shot('2-list')
    m.pg.tap('#gearView [data-act=weavePick][data-id=cinder]'); m.step(1); shot('3-cinder')
    m.pg.tap('#gearView [data-act=weave]'); m.step(1)
    m.pg.tap('#gearView [data-act=toWeave]'); m.pg.tap('#gearView [data-act=weavePick][data-id=ossuary]'); m.pg.tap('#gearView [data-act=weave]'); m.step(1)
    shot('4-woven')
    bag = J('() => __M().growth.st.bag')
    check('woven: the Cinder Crescent and the Ossuary Scythe are in the bag; the four pieces are used up', bag.get('cinderCrescent') == 1 and bag.get('ossuaryScythe') == 1 and not bag.get('crescentKnife') and not bag.get('sickle') and not bag.get('emberBangle') and not bag.get('boneBangle'), bag)
    m.pg.tap('#gearView .gr-x'); m.step(2)
    m.pg.tap('#bGear'); m.step(1); m.pg.tap('#gearView [data-w=kore]'); m.pg.tap('#gearView [data-act=slot][data-slot=blade]'); m.pg.tap('#gearView [data-act=pick][data-id=ossuaryScythe]'); m.step(1); shot('5-scythe-preview')
    m.pg.tap('#gearView [data-act=wear]'); m.step(1)
    w = J('() => __M().growth.st.witches.kore.worn.blade')
    check('Kore wears the Ossuary Scythe, her first scythe (attack 15)', w == 'ossuaryScythe', w)
    m.pg.tap('#gearView .gr-x'); m.step(2)
    check('the game goes on after the screens close', not J('() => __M().S.paused'))
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-weave.json'), 'w'), indent=1); print(res['summary'])
