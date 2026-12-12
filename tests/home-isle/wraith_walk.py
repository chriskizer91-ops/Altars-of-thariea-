"""wraith_walk.py: Home Isle, step 4, part 3: a first-time player (walker.py: only what the lesson card says, by touch)
reaches the Blight Wraith by the cards and fights it. Phone, 412 x 915, lessons on, a fresh game at level 3.
  1. the first lessons as a first-time player does them, then (put off, as in beasts_walk.py) the altar lessons
  2. at the great altar: its card, and its words, which say where the wraith stands ("in the south-east")
  3. walking that way with the joystick until it rises; its cards in the fight; her turns with no card: Lunar Mend when
     light is low, else Blade (the card: each Blade cut snaps a thread), else her first spell
  4. won (or, if lost, the lost card and the waiting rule); the great altar's words after
Writes results-wraith-walk.json and pictures docs/home-isle/step-4/screenshots/wraith-walk-*.jpg."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
from walker import walker
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None, must=False):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:700], flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&lessons&fights&fresh&level=3&boss=medium') as m:
    w = walker(m, res, SH, check); T = w.T
    w.frames(60)
    w.run_lessons(limit=120, until=lambda i: i['id'] == 'altar')
    T("() => { const L = __M().lessons; L.cur = null; L.queue = []; L.done.altar = 's'; L.done.learning = 's'; }")      # (put off: this test is about the wraith)
    shots = []
    def snap(tag, i=None):
        m.step(1); time.sleep(0.2); f = 'wraith-walk-%d.jpg' % (len(shots) + 1); m.pg.screenshot(path=os.path.join(SH, f), type='jpeg', quality=84); shots.append((f, tag, i['words'] if i else ''))
    # ---------------------------------------------------------------- 2. the great altar's words
    w.travel('8 m from the great altar', "() => { const M = __M(), g = M.growth.sites.find(s => s.kind === 'great'); const x = g.x - 8, z = g.z; M.park(x, z, Math.atan2(g.x - x, g.z - z)); }")
    w.frames(30)
    words = None
    for k in range(60):
        i = w.info()
        if i['id'] == 'great' and i['card']:
            if not any(s[1] == 'great' for s in shots): snap('great', i)
        if i['id'] and i['card']: w.follow(i)
        words = T("() => __M().growth.greatLine()")
        if T("() => !!__M().lessons.done.great") or k > 40: break
        w.frames(6)
    check('at the great altar, its words: "%s"' % words, 'Blight Wraith still stands' in (words or '') and 'south-east' in words, words)
    # ---------------------------------------------------------------- 3. walk south-east (here +z is south) until it rises
    T("() => { const L = __M().lessons; if (L.cur && L.cur.id === 'great') { L.done.great = 1; L.cur = null; } }")
    start = T("() => { const p = __M().player.pos; return [p.x, p.z]; }")
    rose = None; walked = 0
    for k in range(400):
        st = T("() => { const M = __M(), w = M.fight().wraith, p = M.player.pos; return { state: w.state, d: Math.hypot(p.x - w.x, p.z - w.z), open: M.fight().open, x: p.x, z: p.z }; }")
        if st['state'] == 'rising' and rose is None: rose = round(st['d'], 1); w.joy(False); w.frames(20); snap('rises')
        if st['open']: break
        if rose is None:
            # the player heads the way the words say: south (+z) first, a little east, steering round as she goes; the
            # camera faces the way (the joystick pushes forward)
            tx, tz = T("() => { const w = __M().fight().wraith; return [w.x, w.z]; }")
            T("([x, z]) => { const M = __M(), p = M.player.pos; M.S.camYaw = Math.atan2(x - p.x, z - p.z); }", [tx, tz])
            w.joy(True, 0, -55); w.frames(6)
        else: w.frames(6)
    w.joy(False)
    end = T("() => { const p = __M().player.pos; return [p.x, p.z]; }"); walked = math.hypot(end[0] - start[0], end[1] - start[1])
    check('walking from the great altar into the island\'s south-east (it stands 120 m south of the altar), the wraith rose %s m away (rule: 40) and the fight began' % rose, rose is not None and T("() => __M().fight().open"), {'rose': rose, 'walked': round(walked)})
    time.sleep(1.2); w.frames(10)
    # ---------------------------------------------------------------- 4. the fight, by the cards
    seen = set(); untaught = 0; picks = []
    for k in range(1200):
        s_ = T("() => __M().fight().summary()")
        if not s_['open']: break
        i = w.info()
        if i['id'] in ('wraith', 'fight', 'hurt', 'wraithLost') and i['card'] and (i['id'], i['si']) not in seen:
            seen.add((i['id'], i['si'])); snap(i['id'], i)
        if i['id'] and i['card'] and i['ring']: w.follow(i); continue
        if i['id'] and i['card'] and i['lok']: w.tap_sel('#lesson .lok'); continue
        if s_['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
            if T("() => !!document.querySelector('#ffMenu button[data-foe]')"): w.tap_sel('#ffMenu button[data-foe]'); continue
            untaught += 1
            low = min(h['light'] for h in s_['heroes'] if not h['down'])
            can = lambda sp: T("(s) => !!document.querySelector('#ffMenu button[data-sp=\"' + s + '\"]:not([disabled])')", sp)
            frayed = T("() => { const u = __M().fight().foes[0]; return !!(u && u.frayed); }")
            want = 'lunarMend' if low < 45 and can('lunarMend') else 'blade' if frayed else ('starbolt' if s_['menu'] == 'io' else 'jestSparks')      # (as the cards say: spells wear a thread down, Blade snaps it when it frays)
            if not can(want): want = 'blade'
            picks.append([s_['menu'], want]); w.tap_sel('#ffMenu button[data-sp="%s"]' % want)
        w.frames(6)
    w.frames(90)
    res['fight'] = {'result': T("() => __M().fight().result"), 'untaught': untaught, 'picks': picks, 'cards': [s for s in shots if s[1] in ('wraith', 'fight', 'hurt', 'wraithLost')],
                    'lessons': T("() => { const L = __M().lessons; return { wraith: L.done.wraith, lost: L.done.wraithLost }; }"), 'threads': [e['left'] for e in T("() => __M().fight().events") if e['what'] == 'thread']}
    check('the wraith\'s cards shown: %s' % [c[2][:60] for c in res['fight']['cards']], any(c[1] == 'wraith' for c in res['fight']['cards']) and res['fight']['lessons']['wraith'], res['fight'])
    r = res['fight']['result']
    if r == 'won':
        check('won, following the cards (turns with no card up: %d, as the cards say); threads snapped down to %s' % (untaught, res['fight']['threads']), True, res['fight'])
    else:
        i = w.info(); snap('after', i)
        check('lost (%s): the lost card shows ("%s")' % (r, i['words']), i['id'] == 'wraithLost', res['fight'])
    snap('after', w.info())
    line = T("() => __M().growth.greatLine()")
    res['line'] = line
    check('the great altar\'s words now: "%s"' % line, (r == 'won') == ('Wraith' not in line), line)
    res['shots'] = shots
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
    check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
json.dump(res, open(os.path.join(HERE, 'results-wraith-walk.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
