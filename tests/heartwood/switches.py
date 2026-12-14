"""switches.py: the test switches on the page address (as Bogmire's tests/bogmire/switches.py):
?level=9, ?level=10 (the great altar asks for the Rite of the Rings, so the switch does the rite as solving it would:
Rootway to both), ?xp=1000, ?have=all; and that a page opened with a switch is not saved.
NOT RUN YET (no browser where it was written).   python3 -I tests/heartwood/switches.py   -> tests/heartwood/results-switches.json"""
import json, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood, Checks, results
C = Checks()
S = '''() => { const s = __M().growth.summary(); return { level: s.level, xp: s.xp, set: s.set, raised: s.raised.length, taken: s.taken.length, great: s.greatLit, noSave: s.noSave, eased: s.eased, rites: s.rites,
  rootway: s.learned.io.includes("rootway") && s.learned.kore.includes("rootway") }; }'''
errs = []
for extra, test in (('&level=9', lambda s: s['level'] == 9 and s['set'] and s['set']['level'] == 9),
                    ('&level=10', lambda s: s['level'] == 10 and s['great'].get('heartwood') and s['eased'] and 'rings' in s['rites'] and s['rootway']),
                    ('&xp=1000', lambda s: s['level'] == 8 and s['xp'] == 1000),
                    ('&have=all', lambda s: s['raised'] == 7 and s['taken'] >= 4)):
    with Wood('laptop', (960, 540), extra=extra) as m:
        s = m.js(S); C('?%s: %s' % (extra[1:], json.dumps({k: s[k] for k in ('level', 'xp', 'raised', 'taken')})), test(s) and s['noSave'] == 'testing', s)
        errs += m.errors + m.requests
C('0 page errors and 0 requests to the internet', not errs, errs[:3])
results('switches', C.out()); print('passed', C.out()['passed'], 'of', C.out()['of'])
