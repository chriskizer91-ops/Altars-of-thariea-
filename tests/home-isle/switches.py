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
                ('&have=all', lambda s: s['held'] == 12 and s['bag'] == 8), ('&level=3&xp=400', lambda s: s['level'] == 3 and s['xp'] == 400)):
    with Isle('phone', (412, 915), extra=q, touch=True, mobile=True) as m:
        s = m.js(SUM); check('the page address %s gives: %s' % (q[1:], s), want(s), s); errors += m.errors + m.requests
        if q == '&level=3&xp=400':
            # level 4 needs 360 XP, and a piece from its own land (Mirrormere): no altar wants to rise; one plain line instead
            seen = m.js('''() => { const M = __M(), t = document.getElementById('toast'), out = []; M.S.noDraw = true;
              for (let i = 0; i < 400; i++) { M.frame(1 / 30); if (t.classList.contains('on') && out[out.length - 1] !== t.textContent) out.push(t.textContent); } M.S.noDraw = false; return out; }''')
            line = [x for x in seen if 'Mirrormere' in x]
            check('at level 3 with 400 XP: no "An altar wants to rise", and once, plainly: ' + (line[0] if line else '?'), len(line) == 1 and not any('wants to rise' in x for x in seen) and not m.js("() => document.getElementById('bGear').classList.contains('ready')"), seen)
            check("no prompt to build at a raised lesser altar: it says Rest", "Rest" == m.js('''() => { const M = __M(), G = M.growth, s = G.sites.find(s => s.raised); M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); M.S.noDraw = true; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; return G.ui.promptLabel; }'''))
            m.js('''() => { const G = __M().growth; G.say(G.ui.landLine(G.R.nextLevel(G.st)), 6000); __M().frame(1 / 30); }''')
            m.step(2); m.pg.screenshot(path=os.path.join(SHOTS, 'phone-land-line.jpg'), type='jpeg', quality=86)
            m.pg.tap('#bGear'); time.sleep(0.5); box = m.js("() => document.querySelector('#gearView .gr-lv').innerText")
            check('the Gear screen\'s level box says the same: ' + box.replace('\n', ' '), 'Mirrormere' in box and '400 XP' in box, box)
            m.pg.screenshot(path=os.path.join(SHOTS, 'phone-gear-level-box-400xp.jpg'), type='jpeg', quality=86)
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
