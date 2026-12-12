"""playtest_page.py: Home Isle (Dec 11): do the virtual play testers' fast fights (node, playtest.mjs) and the real page agree?
Eight fights, each with a fixed seed: two of each snarl pack (1, 2, 3) and two Blight Wraith fights, with the card-follower
and the careful player. For each: the page's own game state is handed to the node runner, which plays the fight and writes
down every choice; then the same fight is started on the page (Phone setting, 412 x 915, level 3) with the same seed, and
each choice is made by touch on the page's own menu (the spell, then the foe when it asks "at which?"). Every event the
rules report (each choice, each blow, each thread, the end) is compared, turn by turn, with its time on the fight's clock.
Writes results-playtest-page.json."""
import json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
WORK = os.environ.get('ALTARS_WORK', '/home/claude/work/home-isle/work')
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
KEYS = ('what', 'who', 'id', 'foe', 'dmg', 'pct', 'left', 'result', 'ok', 'sweep', 'target', 'targets', 'amount', 'k')
FIGHTS = [('snarls', 1, 1101, 'cards'), ('snarls', 1, 1102, 'careful'), ('snarls', 2, 2201, 'cards'), ('snarls', 2, 2202, 'careful'),
          ('snarls', 3, 3301, 'cards'), ('snarls', 3, 3302, 'careful'), ('wraith', 1, 4401, 'cards'), ('wraith', 1, 4402, 'careful')]
FIGHTS = [f + (None,) for f in FIGHTS] + [('wraith', 1, 5500 + i, 'careful', s) for i, s in enumerate(('easy', 'medium', 'hard', 'crazy'))]      # (Dec 11: the gate boss at each setting)
res = {'checks': [], 'fights': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:600], flush=True)
def norm(e): return {k: (round(e[k], 2) if isinstance(e[k], float) else e[k]) for k in KEYS if k in e} | {'ct': round(e.get('ct', -1), 3)}
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    for kind, n, seed, tester, setting in FIGHTS:
        # the page's state, as it is now, for the node runner
        T("() => { const M = __M(); for (const x of [M.player, M.ally]) { x.light = 100; x.faint = 0; } }")
        st = T("() => JSON.parse(JSON.stringify(__M().growth.st))")
        q = os.path.join(WORK, 'gen', 'replay-%d.json' % seed); json.dump({'st': st, 'kind': kind, 'nFoes': n, 'seed': seed, 'tester': tester, 'setting': setting}, open(q, 'w'))
        node = json.loads(subprocess.run(['node', os.path.join(HERE, 'playtest.mjs'), '--replay', q], capture_output=True, text=True, env={**os.environ, 'ALTARS_WORK': WORK}).stdout)
        # the same fight on the page, the same choices made by touch
        if kind == 'wraith': T("() => { const M = __M(), F = M.fight(), w = F.wraith; F.off = false; w.beaten = false; M.growth.wraithBeaten = false; w.state = 'dormant'; M.park(w.x + 16, w.z + 4, -1.3); }")
        else: T("() => { __M().park(-60, 20, 0); }")
        n0 = T("() => __M().fight().events.length")
        T("([k, n, s, b]) => { const F = __M().fight(); F.fast = true; window.__fs = F.start(k, { pack: n, seed: s, setting: b || undefined }); }", [kind, n, seed, setting]); T("() => window.__fs")
        k = 0; taps = 0; bad = None
        for step in range(40000):
            s = T("() => { const F = __M().fight(); return { open: F.open, menu: !!(F.core && F.core.menuFor && !F.core.act), shown: !document.getElementById('ffMenu').classList.contains('gone') }; }")
            if not s['open']: break
            if s['menu'] and s['shown']:
                if k >= len(node['log']): bad = 'the page asked for more choices than the runner made'; break
                c = node['log'][k]; k += 1
                m.pg.tap('#ffMenu button[data-sp="%s"]' % c['id']); taps += 1
                if T("() => !!document.querySelector('#ffMenu button[data-foe]')"): m.pg.tap('#ffMenu button[data-foe="%d"]' % c['foe']); taps += 1
            T(RUN, 1)
        page = T("(n0) => __M().fight().events.slice(n0).filter(e => e.ct != null)", n0)
        a = [norm(e) for e in page]; b = [norm(e) for e in node['events']]
        first = next((i for i in range(min(len(a), len(b))) if a[i] != b[i]), None if len(a) == len(b) else min(len(a), len(b)))
        row = {'kind': kind, 'n': n, 'seed': seed, 'tester': tester, 'setting': setting, 'nodeResult': node['result'], 'pageResult': T("() => __M().fight().result"), 'turns': node['turns'], 'taps': taps,
               'events': [len(a), len(b)], 'firstDiff': first, 'diff': [a[first] if first is not None and first < len(a) else None, b[first] if first is not None and first < len(b) else None], 'bad': bad}
        res['fights'].append(row); print(row if first is not None or bad else {k2: row[k2] for k2 in ('kind', 'n', 'seed', 'tester', 'nodeResult', 'pageResult', 'turns', 'events')}, flush=True)
        T(RUN, 60); time.sleep(0.3); T(RUN, 30)
        if kind == 'wraith': T("() => { const M = __M(), F = M.fight(); F.wraith.beaten = false; M.growth.wraithBeaten = false; F.off = true; }")
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
F_ = res['fights']
check('%d fights, the same seed and the same choices (made by touch on the page): page and runner agree event by event, with the same times on the fight\'s clock (%s)' % (len(F_), ['%s%d%s %s/%s %d events' % (f['kind'][0], f['n'], ('-' + f['setting']) if f['setting'] else '', f['pageResult'], f['nodeResult'], f['events'][0]) for f in F_]),
      all(f['firstDiff'] is None and not f['bad'] and f['pageResult'] == f['nodeResult'] for f in F_), [f for f in F_ if f['firstDiff'] is not None or f['bad']])
check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-playtest-page.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
