"""beasts_walk.py: Home Isle, step 4: a first-time player (walker.py: only what the lesson card says, by touch) from a
fresh start meets a cursed animal and calms it, with the lessons on; then the page is opened again: the calmed animal
is still calmed, and the animal lessons are not shown again. Phone, 412 x 915.
Writes tests/home-isle/results-beasts-walk.json and pictures docs/home-isle/step-4/screenshots/calm-step-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
from walker import walker
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None, must=False):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&creatures&fresh') as m:
    w = walker(m, res, SH, check); T = w.T
    w.frames(60)
    # the first lessons, as a first-time player does them (walking, Jump, Dash, Io and Kore), then the altar lesson is
    # left for later (the walk goes to meet an animal: "travel")
    w.run_lessons(limit=120, until=lambda i: i['id'] == 'altar')
    T("() => { const L = __M().lessons; L.cur = null; L.queue = []; L.done.altar = 's'; L.done.learning = 's'; }")      # (put off: this test is about the animals)
    n = T("() => { const B = __M().beasts(); return B.C.list.find(c => c.cursed && c.sp === 'hound' && c.where === 'start').n; }")
    w.travel('20 m from the cursed Thornhound near the start', "(n) => { const M = __M(), c = M.beasts().C.list[n], x = c.x + 20, z = c.z; M.park(x, z, Math.atan2(c.x - x, c.z - z)); }", n)
    shots = []; seen = set()
    for k in range(400):
        i = w.info()
        if T("() => !!(__M().lessons.done.beast && __M().lessons.done.thanks)"): break
        if i['id'] in ('beast', 'thanks', 'blade', 'hurt') and i['card'] and (i['id'], i['si']) not in seen:
            seen.add((i['id'], i['si'])); m.step(1); time.sleep(0.2); f = 'calm-step-%d.jpg' % (len(shots) + 1); m.pg.screenshot(path=os.path.join(SH, f), type='jpeg', quality=84); shots.append((f, i['id'], i['words']))
        if i['id'] and i['card']: w.follow(i)
        else: w.frames(6)
        if T("() => __M().player.light") < 25: T("() => { __M().player.light = 100; }")
    res['shots'] = shots
    L = T("() => { const L = __M().lessons; return { done: L.done, log: L.log.filter(l => ['beast', 'thanks', 'blade', 'hurt'].includes(l.id)) }; }")
    res['lessons'] = L
    calmed = T("(n) => !__M().beasts().C.list[n].cursed", n)
    check('fresh start, following only the cards: the cursed Thornhound calmed (%s); lessons done: %s' % (calmed, [k for k in ('beast', 'thanks', 'blade', 'hurt') if L['done'].get(k)]), calmed and L['done'].get('beast') == 1 and L['done'].get('thanks') == 1, L)
    check('the cards shown: %s' % [s[2] for s in shots], len(shots) >= 2, shots)
    saved = T("() => JSON.parse(localStorage.getItem('altars-of-thariea.home-isle.3b') || 'null')")
    check('the save holds the calmed animals: %s' % (saved and saved.get('beasts')), bool(saved and n in (saved.get('beasts') or [])), saved and saved.get('beasts'))
    calmedAll = T("() => __M().beasts().C.list.filter(c => c.calmedBy).map(c => c.n)")
    # ---------------------------------------------------------------- opened again
    m.pg.goto('file://' + PAGE + '?test&preset=phone&lessons&creatures', timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    T(RUN, 30)
    after = T("() => __M().beasts().C.list.filter(c => !c.cursed && c.calmedBy).map(c => c.n)")
    check('opened again: the calmed animals are still calmed (%s; before %s)' % (after, calmedAll), sorted(after) == sorted(calmedAll), [after, calmedAll])
    L2 = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, done: L.done }; }")
    check('and the animal lessons are not shown again (showing now: %s)' % L2['cur'], L2['done'].get('beast') == 1 and L2['cur'] not in ('beast', 'thanks'), L2)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-beasts-walk.json'), 'w'), indent=1, default=str); print(res['summary'])
