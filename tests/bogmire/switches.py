"""switches.py: the test switches on the page address (as Mirrormere's tests/mirrormere/switches.py):
?level=7, ?level=8 (the great altar asks for the Rite of the Rush-Lights, so the switch does the rite as solving it would:
Featherfoot to both), ?xp=800, ?have=all; and that a page opened with a switch is not saved.
Run in the test browser in wave 2 (Dec 14-15).   python3 -I tests/bogmire/switches.py   -> tests/bogmire/results-switches.json"""
import json, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Fen, Checks, results
C = Checks()
S = '''() => { const s = __M().growth.summary(); return { level: s.level, xp: s.xp, set: s.set, raised: s.raised.length, taken: s.taken.length, great: s.greatLit, noSave: s.noSave, eased: s.eased, rites: s.rites,
  feather: s.learned.io.includes("featherfoot") && s.learned.kore.includes("featherfoot") }; }'''
errs = []
for extra, test in (('&level=7', lambda s: s['level'] == 7 and s['set'] and s['set']['level'] == 7),
                    ('&level=8', lambda s: s['level'] == 8 and s['great'].get('bogmire') and s['eased'] and 'rushlights' in s['rites'] and s['feather']),
                    ('&xp=800', lambda s: s['level'] == 6 and s['xp'] == 800),
                    ('&have=all', lambda s: s['raised'] == 7 and s['taken'] >= 5)):
    with Fen('laptop', (960, 540), extra=extra) as m:
        s = m.js(S); C('?%s: %s' % (extra[1:], json.dumps({k: s[k] for k in ('level', 'xp', 'raised', 'taken')})), test(s) and s['noSave'] == 'testing', s)
        errs += m.errors + m.requests
C('0 page errors and 0 requests to the internet', not errs, errs[:3])
results('switches', C.out()); print('passed', C.out()['passed'], 'of', C.out()['of'])
