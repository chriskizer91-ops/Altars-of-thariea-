"""thanks_awake.py: Home Isle (Dec 11): why the first-time walk once never saw the thank-you (beasts_walk.py, 5 of 9).
On the Phone only the 5 animals nearest the witches are awake (beasts.json awake.phone); an animal that is not awake does
not move. If a calmed animal is pushed out of the nearest five before it has come to make its thank-you, it never comes.
The test: Io calms a cursed animal 20 m away, then five other animals are put close round the witches (as near the start,
where six animals live), and 12 s of play: does the thank-you come? Writes results-thanks-awake.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&creatures&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    r = T("""() => { const M = __M(), B = M.beasts(), C = B.C, p = M.player.pos;
      const c = C.list.find(c => c.cursed && c.sp === 'hound'); c.x = p.x + 20; c.z = p.z; c.state = 'wander';
      const others = C.list.filter(o => o !== c).slice(0, 5); others.forEach((o, i) => { o.x = p.x + Math.cos(i) * 3; o.z = p.z + Math.sin(i) * 3; if (o.cursed) C.setFree(o, true); o.thanks = null; });
      B.noAllyHelp = true; let k = 0; while (c.cursed && k++ < 40) B.hitBy(c, { owner: M.player, spell: 'starbolt' });
      return { n: c.n, calmed: !c.cursed, hits: k }; }""")
    T(RUN, 360)
    s = T("(n) => { const B = __M().beasts(), c = B.C.list[n]; return { thanks: B.events.some(e => e.what === 'thanks' && e.n === n), phase: c.thanks && c.thanks.phase, active: c.active, d: Math.round(c.d) }; }", r['n'])
    res['run'] = {**r, **s}
    check('a calmed animal 20 m away, with five others nearer: its thank-you came within 12 s (%s)' % s, r['calmed'] and s['thanks'], res['run'])
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]
json.dump(res, open(os.path.join(HERE, 'results-thanks-awake.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
