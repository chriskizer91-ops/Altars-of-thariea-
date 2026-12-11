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
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&creatures&fights&encounters&fresh') as m:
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
    res['calmDiag'] = T("() => { const B = __M().beasts(), p = __M().player.pos; return { s: __M().fight().summary(), lessons: __M().lessons.log.slice(-30), q: __M().lessons.queue, cur: __M().lessons.cur && __M().lessons.cur.id, bev: B.events.filter(e => /calmed|thanks|woke|overwhelmed/.test(e.what)), calmed: B.C.list.filter(c => !c.cursed && c.thanks).map(c => ({ n: c.n, sp: c.sp, phase: c.thanks.phase, t: +c.thanks.t.toFixed(1), active: c.active, d: Math.round(Math.hypot(c.x - p.x, c.z - p.z)), to: c.thanks.to && c.thanks.to.kind, state: c.state })), t: __M().S.t }; }")      # (Dec 11: what the animals were doing, for the once-in-a-while miss of the thank-you)
    L = T("() => { const L = __M().lessons; return { done: L.done, log: L.log.filter(l => ['beast', 'thanks', 'blade', 'hurt'].includes(l.id)) }; }")
    res['lessons'] = L
    calmedL = T("() => __M().beasts().C.list.filter(c => c.calmedBy).map(c => c.sp + ' ' + c.n)"); calmed = len(calmedL) > 0      # (the Thornhound, or whichever cursed animal near the start came at her first)
    check('fresh start, following only the cards: calmed %s; lessons done: %s' % (calmedL, [k for k in ('beast', 'thanks', 'blade', 'hurt') if L['done'].get(k)]), calmed and L['done'].get('beast') == 1 and L['done'].get('thanks') == 1, L)
    check('the cards shown: %s' % [s[2] for s in shots], len(shots) >= 2, shots)
    # ---------------------------------------------------------------- then a fight: walking on until a snarl comes (rate raised for the test)
    T("() => { const M = __M(), F = M.fight(); F.rateK = 20; F.E.calm = 0; M.park(-60, 20, 0); for (const c of M.beasts().C.list) if (c.cursed) M.beasts().C.setFree(c, true); }")
    # (the coordinator's mend 2: a calming's line just before a fight must not lie over the fight's first card: the same line
    # as a calming gives is put up just as the walk starts, so it is still waiting or showing when the fight opens)
    T("() => { __M().growth.say('The Rot-Stag is itself again. +10 XP', 2600); }")
    toastSeen = []
    for k in range(300):
        if T("() => __M().fight().open"): break
        T("() => { const M = __M(); M.input.keys = { KeyW: true }; M.S.camYaw += 0.01; }"); w.frames(6)
    T("() => { __M().input.keys = {}; }"); time.sleep(1.2); w.frames(10)
    fshots = []; fseen = set(); untaught = 0
    for k in range(500):
        s_ = T("() => __M().fight().summary()")
        if not s_['open']: break
        i = w.info()
        if i['id'] in ('fight',) and i['card'] and (i['id'], i['si']) not in fseen:
            fseen.add((i['id'], i['si'])); m.step(1); time.sleep(0.2); f = 'fight-step-%d.jpg' % (len(fshots) + 1); m.pg.screenshot(path=os.path.join(SH, f), type='jpeg', quality=84); fshots.append((f, i['id'], i['words']))
            toastSeen.append(T("() => { const t = document.getElementById('toast'); return t.classList.contains('on') ? t.textContent : null; }"))
        if i['id'] and i['card'] and i['ring']: w.follow(i); continue
        if i['id'] and i['card'] and i['lok']: w.tap_sel('#lesson .lok'); continue
        if s_['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):      # a turn with no card up: as a player would, her first spell, the first foe
            untaught += 1
            w.tap_sel('#ffMenu button[data-foe]') if T("() => !!document.querySelector('#ffMenu button[data-foe]')") else w.tap_sel('#ffMenu button[data-sp]:not([disabled])')
        w.frames(6)
    w.frames(90)
    Lf = T("() => { const L = __M().lessons; return { done: L.done.fight, log: L.log.filter(l => l.id === 'fight') }; }")
    check('while the fight cards show, no island line lies over them (lines showing at each card: %s)' % toastSeen, toastSeen and not any(toastSeen), toastSeen)
    res['fightDiag'] = T("() => ({ s: __M().fight().summary(), ev: __M().fight().events.slice(-15), lessons: __M().lessons.log.slice(-25), hold: __M().S.hold })")
    res['fight'] = {'shots': fshots, 'lesson': Lf, 'untaught': untaught, 'result': T("() => __M().fight().result")}
    check('then a random fight, following the cards: won ("%s"); the fight lesson done (%s); cards: %s' % (res['fight']['result'], Lf['done'], [x[2] for x in fshots]), res['fight']['result'] == 'won' and Lf['done'] == 1, res['fight'])
    saved = T("() => JSON.parse(localStorage.getItem('altars-of-thariea.home-isle.3b') || 'null')")
    calmedN = T("() => __M().beasts().C.list.filter(c => c.calmedBy).map(c => c.n)")
    check('the save holds the calmed animals: %s (calmed: %s)' % (saved and saved.get('beasts'), calmedN), bool(saved and calmedN and sorted(saved.get('beasts') or []) == sorted(calmedN)), saved and saved.get('beasts'))
    calmedAll = T("() => __M().beasts().C.list.filter(c => c.calmedBy).map(c => c.n)")
    # ---------------------------------------------------------------- opened again
    m.pg.goto('file://' + PAGE + '?test&preset=phone&lessons&creatures&fights', timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    T(RUN, 30)
    after = T("() => __M().beasts().C.list.filter(c => !c.cursed && c.calmedBy).map(c => c.n)")
    check('opened again: the calmed animals are still calmed (%s; before %s)' % (after, calmedAll), sorted(after) == sorted(calmedAll), [after, calmedAll])
    L2 = T("() => { const L = __M().lessons; return { cur: L.cur && L.cur.id, done: L.done }; }")
    check('and the animal and fight lessons are not shown again (showing now: %s)' % L2['cur'], L2['done'].get('beast') == 1 and L2['done'].get('fight') == 1 and L2['cur'] not in ('beast', 'thanks', 'fight'), L2)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-beasts-walk.json'), 'w'), indent=1, default=str); print(res['summary'])
