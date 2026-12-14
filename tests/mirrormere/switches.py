"""switches.py: Mirrormere step 3 stage A: the test switches on the page address (as Home Isle's tests/home-isle/
switches.py): ?level=4, ?level=5, ?level=6, ?xp=500, ?have=all, and that a page opened with a switch is not saved.
Laptop setting (960 x 540). Writes tests/mirrormere/results-switches-3a.json."""
import json, os, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
R = {'checks': []}
def check(name, ok, got=None):
    R['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
S = '() => { const s = __M().growth.summary(); return { level: s.level, xp: s.xp, set: s.set, raised: s.raised.length, taken: s.taken.length, great: s.greatLit, noSave: s.noSave, eased: s.eased }; }'
errs = []
for extra, test in (('&level=4', lambda s: s['level'] == 4 and s['xp'] == 436),
                    ('&level=5', lambda s: s['level'] == 5 and s['xp'] == 620 and s['set'] and s['set']['level'] == 5 and 'pearls' in s['set']['pieces']),
                    ('&level=6', lambda s: s['level'] == 6 and s['great'].get('mirrormere') and s['eased'] and s['set']['level'] == 6),
                    ('&xp=500', lambda s: s['level'] == 4 and s['xp'] == 500),
                    ('&have=all', lambda s: s['raised'] == 7 and s['taken'] == 7)):
    with Mere('laptop', (960, 540), extra=extra) as m:
        s = m.js(S); check('?%s: %s' % (extra[1:], json.dumps({k: s[k] for k in ('level', 'xp', 'raised', 'taken')})), test(s) and s['noSave'] == 'testing', s)
        errs += m.errors + m.requests
check('0 page errors and 0 requests to the internet', not errs, errs[:3])
R['passed'] = sum(c['pass'] for c in R['checks']); R['of'] = len(R['checks'])
json.dump(R, open(os.path.join(HERE, 'results-switches-3a.json'), 'w'), indent=1)
print('passed', R['passed'], 'of', R['of'])
