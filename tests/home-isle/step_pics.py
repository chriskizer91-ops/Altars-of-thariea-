"""step_pics.py: Home Isle, step 3e: two lessons step by step, for the sheet, played by the first-time player of
walk.py (walker.py: only what the card says, by touch): the chooser lesson (Io, a second spell lent by her altar) and
the practice climb (Kore with the Basket of yarn set, at the practice spot below the Drift's first island). One picture
each time a new step shows. Pictures docs/home-isle/step-3e/screenshots/steps-chooser-N.jpg, steps-climb-N.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
from walker import walker
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3e', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None, must=False):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&level=2&have=all') as m:
    w = walker(m, res, SH, check); T = w.T
    def play(lid, name, limit=160):
        seen = []
        for k in range(limit):
            i = w.info()
            if i['id'] != lid: break
            if i['si'] not in [s for s, _ in seen] and i['card']:
                w.frames(1); m.step(1); time.sleep(0.2)
                f = 'steps-%s-%d.jpg' % (name, i['si'] + 1); m.pg.screenshot(path=os.path.join(SH, f), type='jpeg', quality=84); seen.append((i['si'], i['words']))
            w.follow(i)
        res[name] = seen
        return T("(id) => __M().lessons.done[id]", lid), seen
    T("() => { const M = __M(), L = M.lessons; for (const id of Object.keys(L.L)) L.done[id] = 1; L.cur = null; L.queue = []; M.park(10, 170, 3.6); M.cast.pick('starbolt'); L.replay('chooser'); }")
    w.frames(5)
    d, seen = play('chooser', 'chooser')
    check('the chooser lesson, step by step, by touch: %s' % [s for _, s in seen], d == 1, seen)
    T("""() => { const M = __M(), G = M.growth, L = M.lessons; L.cur = null; L.queue = []; G.st.plan.pieces = ['basketOfYarn']; G.A.setPlan(G.st, 'home-lesser-1'); G.shownAt = null;
      const f = L.point('drift1foot'), d = L.drift(0); M.park(f.x, f.z, Math.atan2(d.x - f.x, d.z - f.z) + 0.5); M.cast.pick('starbolt'); L.replay('climb'); }""")
    w.frames(5)
    d, seen = play('climb', 'climb', 400)
    check('the practice climb, step by step, by touch: %d steps shown, done: %s' % (len(seen), d), d == 1, seen)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
json.dump(res, open(os.path.join(HERE, 'results-step-pics.json'), 'w'), indent=1)
