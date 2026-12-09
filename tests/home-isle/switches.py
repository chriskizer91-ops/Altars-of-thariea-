"""switches.py: Home Isle step 3, the test switches: on the page address (?xp=200, ?level=2, ?have=all) and the same in the
hidden test panel (tap the corner numbers): "+20 XP", "+60 XP", "+200 XP", "Carry everything", "Next level now".
Phone setting, a phone-shaped window, touch. Writes tests/home-isle/results-switches.json and a picture of the panel.
    python3 -I tests/home-isle/switches.py"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3', 'screenshots')
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)
SUM = '() => { const G = __M().growth, s = G.summary(); return { level: s.level, xp: s.xp, held: Object.keys(s.held).length, bag: Object.keys(s.bag).length, altars: s.altars.length }; }'
errors = []
for q, want in (('&xp=200', lambda s: s['xp'] == 200 and s['level'] == 0), ('&level=2', lambda s: s['level'] == 2 and s['xp'] == 60 and s['altars'] == 2),
                ('&have=all', lambda s: s['held'] == 12 and s['bag'] == 8)):
    with Isle('phone', (412, 915), extra=q, touch=True, mobile=True) as m:
        s = m.js(SUM); check('the page address %s gives: %s' % (q[1:], s), want(s), s); errors += m.errors + m.requests
        if q == '&level=2':
            m.pg.tap('#stats'); time.sleep(1)
            m.js("() => document.querySelector('#tpGrow').scrollIntoView({ block: 'center' })"); time.sleep(0.5)
            m.pg.tap('#tp [data-g=xp60]'); m.pg.tap('#tp [data-g=xp60]'); time.sleep(1.2)
            s2 = m.js(SUM); check('in the test panel, "+60 XP" twice: 60 -> 180 XP', s2['xp'] == 180, s2)
            m.pg.tap('#tp [data-g=level]'); time.sleep(1.2)
            s3 = m.js(SUM); check('"Next level now": level 3, built with the test plan\'s pieces', s3['level'] == 3 and s3['altars'] == 3, s3)
            m.pg.screenshot(path=os.path.join(SHOTS, 'phone-panel-growing.jpg'), type='jpeg', quality=86)
check('0 page errors and 0 requests to the internet, in all three', not errors, errors[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-switches.json'), 'w'), indent=1); print(res['summary'])
