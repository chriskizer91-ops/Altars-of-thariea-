"""fight_dark.py: Home Isle, step 4 (Dec 11, the coordinator's mend 3): how long the screen is dark when a staged fight
opens and closes, in real time (this machine draws in software; a phone draws faster, so its dark is no longer).
The night closes in over fights.json iris.seconds, stays closed while the page stages the fight, and opens over the
same seconds; while it is closed the foes' line shows on it. Phone setting, level 3. Writes results-fight-dark.json and
docs/home-isle/step-4/screenshots/dark-line.jpg (the closed night with its line)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.join(HERE, '..', '..')
SH = os.path.abspath(os.path.join(REPO, 'docs', 'home-isle', 'step-4', 'screenshots'))
IRIS = json.load(open(os.path.join(REPO, 'game', 'home-isle', 'fights.json')))['iris']['seconds']
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
res = {'checks': [], 'fights': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:400], flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    for kind in ('snarls', 'wraith', 'snarls'):
        if kind == 'wraith': T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 16, w.z + 4, -1.3); }")
        else: T("() => { __M().park(-60, 20, 0); }")
        T("(k) => { const F = __M().fight(); F.fast = false; window.__fs = F.start(k, { pack: 2 }); }", kind)
        T("() => window.__fs"); time.sleep(0.2)
        a = T("() => { const L = __M().fight().irisLog; return L.map(e => [e.closed, e.at]); }")
        T("() => { const F = __M().fight(); F.over = { result: 'fled', t: 0 }; }")
        for k in range(40):
            T(RUN, 2); time.sleep(0.1)
            if not T("() => __M().fight().open"): break
        time.sleep(IRIS + 0.3)
        b = T("() => { const L = __M().fight().irisLog; return L.map(e => [e.closed, e.at]); }")
        s = IRIS * 1000
        start_dark = a[1][1] - (a[0][1] + s)      # fully closed until it starts to open
        end_log = b[len(a):] if len(b) > len(a) else b[-2:]
        end_dark = end_log[1][1] - (end_log[0][1] + s) if len(end_log) >= 2 else None
        row = {'kind': kind, 'irisSeconds': IRIS, 'openDarkMs': round(start_dark), 'closeDarkMs': round(end_dark) if end_dark is not None else None,
               'openTotalMs': round(a[1][1] - a[0][1] + s), 'stageMs': T("() => __M().fight().stage && __M().fight().stage.chose.ms")}
        res['fights'].append(row); print(row, flush=True)
    # the closed night with its line, as the player sees it
    T("() => { const F = __M().fight(); F.iris(true, 'The Blight Wraith!'); }"); time.sleep(IRIS + 0.2)
    m.pg.screenshot(path=os.path.join(SH, 'dark-line.jpg'), type='jpeg', quality=86)
    line = T("() => { const t = document.getElementById('irisSay'); return [t.textContent, getComputedStyle(t).opacity, parseFloat(getComputedStyle(t).fontSize)]; }")
    T("() => { const F = __M().fight(); F.iris(false); }"); time.sleep(IRIS + 0.1)
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
worst = max(max(r['openDarkMs'], r['closeDarkMs'] or 0) for r in res['fights'])
check('the night closes and opens over %.2f s each way (the one number, fights.json iris.seconds)' % IRIS, IRIS <= 0.35, IRIS)
check('fully dark for at most %d ms on this machine (opening: %s; closing: %s); the foes\' line shows on it: "%s" (%s px)' % (worst, [r['openDarkMs'] for r in res['fights']], [r['closeDarkMs'] for r in res['fights']], line[0], line[2]),
      line[0] and float(line[1]) > 0.5 and line[2] >= 13, res['fights'])
check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-fight-dark.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
