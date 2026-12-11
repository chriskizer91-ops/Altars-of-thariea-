"""switches.py: Home Isle step 3b, the test switches: on the page address (?xp=200, ?level=2, ?level=4, ?have=all,
?fresh, ?candles=old) and the same in the hidden test panel (tap the corner numbers): "+20 XP", "+60 XP", "+200 XP",
"Carry everything", "Next level now", "Start over". Any test switch starts a fresh game that is not saved.
Phone setting, a phone-shaped window, touch. Writes tests/home-isle/results-switches.json and a picture of the panel.
    python3 -I tests/home-isle/switches.py"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3b', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got)
SUM = '''() => { const G = __M().growth, s = G.summary(); return { level: s.level, xp: s.xp, held: Object.keys(s.held).length, bag: Object.keys(s.bag).length,
  set: s.set, candles: s.set ? s.set.pieces.filter(p => /^(candle|drip)/.test(p)).length : 0, great: s.great.lit, eased: s.eased, noSave: s.noSave, raised: s.raised.length }; }'''
errors = []
# (Dec 11: the bars are read from levels.json; these checks named Eleven Altars' 60 and 120 until the bars grew to 140 and 280)
_B = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'shared', 'rules', 'levels.json')))['bars']
B2, B3 = _B['2'], _B['3']; TOP = B2 + B3
CASES = (('&xp=200', lambda s: s['xp'] == min(200, TOP) and s['level'] == (3 if 200 >= TOP else 2 if 200 >= B2 else 1) and not s['set']),
         ('&level=2', lambda s: s['level'] == 2 and s['xp'] == B2 and s['set'] and s['candles'] == 2),
         ('&level=4', lambda s: s['level'] == 4 and s['great'] and s['eased'] and s['set'] and s['set']['at'] == 'home'),
         ('&have=all', lambda s: s['held'] == 12 and s['bag'] == 8 and s['raised'] == 8),
         ('&level=1&candles=old', lambda s: s['level'] == 1 and s['set'] and s['candles'] == 1))
for q, want in CASES:
    with Isle('phone', (412, 915), extra=q, touch=True, mobile=True) as m:
        s = m.js(SUM); check('the page address %s gives: %s' % (q[1:], {k: s[k] for k in ('level', 'xp', 'held', 'bag', 'candles', 'great')}), want(s) and s['noSave'] == 'testing', s); errors += m.errors + m.requests
        if q == '&level=2':
            m.pg.tap('#stats'); time.sleep(1)
            m.js("() => document.querySelector('#tpGrow').scrollIntoView({ block: 'center' })"); time.sleep(0.5)
            taps = -(-B3 // 60)      # (as many "+60 XP" as the level-3 bar takes)
            for _ in range(taps): m.pg.tap('#tp [data-g=xp60]'); time.sleep(0.2)
            time.sleep(1.2)
            s2 = m.js(SUM); check('in the test panel, "+60 XP" %d times: %d -> %d XP (the bar stops there), level 3' % (taps, B2, TOP), s2['xp'] == TOP and s2['level'] == 3, s2)
            m.pg.tap('#tp [data-g=level]'); time.sleep(1.2)
            s3 = m.js(SUM); check('"Next level now" at level 3: its three rites done, the great altar lit, level 4', s3['level'] == 4 and s3['great'], s3)
            m.pg.screenshot(path=os.path.join(SHOTS, 'phone-panel-growing.jpg'), type='jpeg', quality=86)
        if q == '&level=1&candles=old':
            kind = m.js("() => { const c = __M().growth.shownAt.candles.children[0]; return c.userData.flames ? 'drip' : 'old'; }")
            check('?candles=old: the code-built candle stands, not his drip candle', kind == 'old', kind)
# ?fresh forgets what was saved; "Start over" in the panel does the same and opens the page fresh
with Isle('phone', (412, 915), extra='', touch=True, mobile=True) as m:
    m.js("() => { const G = __M().growth; G.st.xp = 50; G.save('test'); }")
    m.pg.goto(m.pg.url.split('?')[0] + '?test&preset=phone&fresh'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    s = m.js(SUM); check('?fresh starts a new game (the saved 50 XP forgotten)', s['xp'] == 0, s)
    m.js("() => { const G = __M().growth; G.st.xp = 40; G.save('test'); }")
    m.pg.goto(m.pg.url.split('?')[0] + '?test&preset=phone'); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    check('without it, the saved game loads (40 XP)', m.js(SUM)['xp'] == 40, m.js(SUM))
    m.pg.tap('#stats'); time.sleep(1); m.js("() => document.querySelector('#tp [data-g=over]').scrollIntoView({ block: 'center' })"); time.sleep(0.4)
    m.pg.tap('#tp [data-g=over]'); m.pg.wait_for_function('window.__ready === true && location.search.includes("fresh")', timeout=900000, polling=1000)
    s = m.js(SUM); check('the panel\'s "Start over" opens the page fresh: 0 XP', s['xp'] == 0, s)
    errors += m.errors + m.requests
check('0 page errors and 0 requests to the internet, in all', not errors, errors[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-switches.json'), 'w'), indent=1); print(res['summary'])
