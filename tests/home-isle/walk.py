"""walk.py: Home Isle, step 3e (Dec 10): the first-time walk. A player who knows nothing, from a fresh start, on the
Phone setting (412 x 915, touch), who does only what the lesson card in front of them says, on the control it points at,
through the page's own touch controls (Chrome's touch events: the joystick, look-drags, Jump, Dash, Cast, the chooser,
the prompt button, Gear and the altar screens). Where no lesson is showing, the walk goes to the next place of the
journey by moving the witches there at once ("travel", listed in the results: the island is big, and the test machine
draws about one frame a second); every rite puzzle is solved in Eleven Altars' own panel the way cast_rites.py does.
The journey: altar set, a shrine kindled by a cast, the Weaver's Rite, the basket set, Kore's bridge walked, the
practice climb, level 3, the three central rites, the great altar lit, the Sky Garden, the highest island in three
bridges and its piece taken, and out through the eased wind.
Where it gets stuck (a step it cannot follow) is a hole in the teaching: written down in the results.
Writes tests/home-isle/results-walk.json and pictures docs/home-isle/step-3e/screenshots/walk-*.jpg (each lesson's
first step, as it first showed)."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
from walker import walker, INFO
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.environ.get('ALTARS_SHOTS') or os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3e', 'screenshots'); os.makedirs(SH, exist_ok=True)
W, H = 412, 915
res = {'checks': [], 'travel': [], 'stuck': [], 'actions': 0, 'shots': {}, 'puzzles': []}
def check(name, ok, got=None, must=False):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
    if must and not ok and not os.environ.get('WALK_ON'):
        try: res['lessonLog'] = T("() => __M().lessons.log.slice(-40)"); res['lastInfo'] = info()
        except Exception: pass
        json.dump(res, open(os.path.join(HERE, 'results-walk.json'), 'w'), indent=1, default=str); print('stopped here'); os._exit(1)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
FRONT = '''([name, d]) => { const M = __M(), a = M.marks.altars.find(a => a.name === name), x = a.x + Math.sin(a.rot) * d, z = a.z + Math.cos(a.rot) * d; M.park(x, z, Math.atan2(a.x - x, a.z - z)); }'''
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; }"

with Isle('phone', (W, H), touch=True, mobile=True, extra='&lessons&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    w = walker(m, res, SH, check)
    globals().update({k: getattr(w, k) for k in dir(w) if not k.startswith('_')})      # (touch, tap, joy, look, info, run_lessons, do_rite, ...)
    touches = w.touches
    # ================================================================ the walk
    tl = time.time()
    frames(60)
    run_lessons(limit=300)          # walking, looking, Jump, Moonleap, glide, Dash, Io and Kore, the altar, Gear
    s = T('() => __M().growth.summary()')
    check('1. from a fresh start, following only the lessons: the altar is set (%s)' % (s['set'] and s['set']['pieces']), bool(s['set']), s['set'], must=True)
    # a shrine kindled by a cast
    plain = T("() => { const M = __M(), p = M.player.pos; return M.marks.altars.filter(a => !a.kindled && !M.growth.riteOf(a)).map(a => [a.name, Math.hypot(a.x - p.x, a.z - p.z)]).sort((a, b) => a[1] - b[1])[0][0]; }")
    travel('20 m in front of %s' % plain, FRONT, [plain, 20])
    run_lessons()
    k = T("(n) => __M().marks.altars.find(a => a.name === n).kindled", plain)
    ev = T("() => __M().growth.events.filter(e => e.what === 'kindled').map(e => e.how)")
    check('2. a shrine kindled by a cast, as the lessons showed (%s; how: %s)' % (plain, ev), k and 'cast' in ev, ev, must=True)
    # the Weaver's Rite: the Basket of yarn; the basket set, Kore's bridge walked; the practice climb
    do_rite('loom')
    check("3. the Weaver's Rite solved: the Basket of yarn is held", (T('() => __M().growth.st.held.basketOfYarn') or 0) > 0, must=True)
    run_lessons(limit=600)
    s = T('() => __M().growth.summary()')
    check('4. the basket set on the altar, Kore playing, her bridge walked (lessons done: basket=%s)' % T("() => __M().lessons.done.basket"), 'basketOfYarn' in ' '.join(s['set']['pieces']) and T("() => __M().lessons.done.basket") == 1, s['set'], must=True)
    run_lessons(limit=800)
    check('5. the practice climb onto the Drift\'s first island (lesson done: %s)' % T("() => __M().lessons.done.climb"), T("() => __M().lessons.done.climb") == 1, T("() => __M().lessons.log.filter(l => l.id === 'climb').slice(-6)"), must=True)
    # level 3 and the three central rites
    for kind in ('votive', 'basin', 'orrery'):
        do_rite(kind)
        if kind == 'basin':          # Moonstep's lesson waits for the water's edge: the nearest shore
            travel("to the nearest water's edge", r'''() => { const M = __M(), p = M.player.pos, W = M.world; let b = null; for (let r = 4; r < 200 && !b; r += 3) for (let a = 0; a < 6.28; a += 0.2) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (W.h(x, z) < W.wlAt(x, z) - 1.2) { b = { x: p.x + Math.cos(a) * (r - 5), z: p.z + Math.sin(a) * (r - 5), a }; break; } }
              if (b) M.park(b.x, b.z, Math.atan2(Math.cos(b.a), Math.sin(b.a))); return b; }''')
            run_lessons()
    # (Dec 11: the bars grew from Eleven Altars' 60 and 120 to levels.json's own; this walk has the animals and fights
    # off, so the XP the bars grew by, what the animals and snarl fights give on the way, is added here as one amount)
    _B = json.load(open(os.path.join(HERE, '..', '..', 'game', 'shared', 'rules', 'levels.json')))['bars']
    extra = (_B['2'] - 60) + (_B['3'] - 120)
    if extra: T('(n) => __M().growth.deed(n, "the animals and fights on the way")', extra); res['extraXP'] = extra
    s = T('() => __M().growth.summary()')
    lv = s['level']
    while s['level'] < 3:
        nxt = T("() => { const M = __M(), p = M.player.pos; const a = M.marks.altars.filter(a => !a.kindled && !M.growth.riteOf(a)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return a ? a.name : null; }")
        if not nxt: break
        travel('to %s (XP)' % nxt, FRONT, [nxt, 2.5]); run_lessons()
        if info()['prompt'] == 'Kindle the shrine': tap_sel('#gAct'); frames(4)
        run_lessons(); s = T('() => __M().growth.summary()')
    check('6. level 3 (from %d) and the three central rites solved: %s' % (lv, s['rites']), s['level'] >= 3 and all(r in s['rites'] for r in ('basin', 'orrery', 'votive')), [s['level'], s['xp'], s['rites']])
    # the great altar
    travel('to the great altar', "() => { const M = __M(), g = M.growth.great, x = g.x + Math.sin(g.rot) * 6, z = g.z + Math.cos(g.rot) * 6; M.park(x, z, Math.atan2(g.x - x, g.z - z)); }")
    run_lessons()
    for _ in range(6):
        p = info()['prompt']
        if p in ('Stand your candles', 'Light the great altar', 'The great altar'): tap_sel('#gAct'); frames(6); run_lessons()
        if T('() => !!__M().growth.st.great.home'): break
    for _ in range(200):
        if T('() => !__M().growth.lighting'): break
        time.sleep(0.2)
    frames(4); run_lessons()
    check('7. the great altar lit', T('() => !!__M().growth.st.great.home'), info()['prompt'])
    # the Sky Garden as Kore, the island lesson, the climb in three bridges
    travel('onto the Sky Garden (Kore)', "() => { const M = __M(), g = M.marks.garden, d = M.marks.list.find(i => i.name === 'The Drift 5'), u = Math.atan2(d.x - g.x, d.z - g.z), x = g.x + Math.sin(u) * 15, z = g.z + Math.cos(u) * 15; const p = M.player; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.soar = false; M.S.camYaw = u + Math.PI / 2; p.yaw = M.S.camYaw; M.cast.field.cd = {}; }")
    run_lessons(until=lambda i: i['id'] == 'island' and 'Three bridges' in i['words'])
    i = info(); check('the island lesson on the Sky Garden: the camera looked up at it, then Kore with Threadbridge in hand, then: "%s"' % i['words'], i['id'] == 'island' and i['p']['kind'] == 'kore' and T("() => __M().cast.current()") == 'threadbridge', [i['id'], i['words'], i['p']['kind']])
    # the climb, as the card said: Jump, Jump again, Cast near the top, wait for Cast to light, again (turning round each time)
    J = jump_centre(); C = T("() => { const r = document.getElementById('bCast').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
    if T("() => __M().cast.current()") != 'threadbridge': tap_sel('#bSpell'); time.sleep(0.3); tap_sel('#spellList [data-sp="threadbridge"]')
    isl = T("() => { const d = __M().marks.list.find(i => i.name === 'The Drift 5'); return { x: d.x, y: d.y, z: d.z }; }")
    st = lambda: T("() => { const p = __M().player; return { y: p.pos.y, vy: p.vy, ground: p.ground, t: __M().S.t }; }")
    start = st(); casts = 0; heights = []
    for step in range(6):
        if st()['y'] + 23 > isl['y'] + 2: break
        k = 0
        while T("() => document.getElementById('bCast').classList.contains('idle')") and k < 300: frames(3); k += 3
        if step: look(-740)              # turn round (so the stair zigzags up in one place)
        joy(True); tap(*J); k = 0
        while st()['vy'] > 0.5 and k < 60: frames(1); k += 1
        tap(*J); k = 0
        while st()['vy'] > 4 and k < 90: frames(1); k += 1
        tap(*C); casts += 1; k = 0
        while not st()['ground'] and k < 240:
            if st()['vy'] < 0 and 2 not in touches: touch('touchStart', 2, *J)
            frames(1); k += 1
        touch('touchEnd', 2); joy(False); heights.append(round(st()['y'], 1))
    T("() => { const M = __M(), d = M.marks.list.find(i => i.name === 'The Drift 5'), p = M.player; M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); }")
    joy(True); tap(*J); k = 0
    while st()['vy'] > 0.5 and k < 60: frames(1); k += 1
    tap(*J); k = 0
    while not st()['ground'] and k < 900:
        if st()['vy'] < 0 and 2 not in touches: touch('touchStart', 2, *J)
        T("() => { const M = __M(), d = M.marks.list.find(i => i.name === 'The Drift 5'), p = M.player; M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); }"); frames(1); k += 1
    touch('touchEnd', 2); joy(False)
    end = st(); on = T("() => { const M = __M(), d = M.marks.list.find(i => i.name === 'The Drift 5'), p = M.player; return p.ground && Math.abs(p.pos.y - d.y) < 2 && Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 12; }")
    res['climb'] = {'bridges': casts, 'heights': heights, 'seconds': round(end['t'] - start['t'], 1), 'from': round(start['y'], 1)}
    check('8. the highest island reached from the Sky Garden in %d bridges (standing at %s m), %.0f s' % (casts, heights, end['t'] - start['t']), on and casts == 3, res['climb'])
    T("() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'splinteredShards'), p = M.player; p.pos.set(f.x + 0.8, f.y, f.z + 0.8); p.ground = true; p.vy = 0; }"); frames(8)
    run_lessons()
    if info()['prompt'].startswith('Take'): tap_sel('#gAct'); frames(4)
    run_lessons()
    check('9. its piece taken (the Splintered shards)', (T('() => __M().growth.st.held.splinteredShards') or 0) >= 1, info()['prompt'])
    # out through the eased wind
    travel('to the north-east shore', "() => { const M = __M(), e = M.growth.edge.shore, k = (e.r - 25) / e.r; M.park(e.x * k, e.z * k, Math.atan2(e.x, e.z)); }")
    for _ in range(30):              # walk on toward the shore until the way-out lesson shows; then do what it says
        if info()['end'] or T("() => !!__M().lessons.done.wayOut"): break
        T("() => { const M = __M(), e = M.growth.edge; M.S.camYaw = Math.atan2(e.x, e.z); }"); joy(True); frames(15); joy(False)
        run_lessons(limit=20)
    for _ in range(100):
        if info()['end']: break
        frames(10)
    check('10. out through the eased wind: the end card', info()['end'], info()['p'])
    # ---------------------------------------------------------------- what the lessons did
    L = T("() => { const L = __M().lessons; return { done: L.done, met: L.met, skipped: L.skipped, log: L.log }; }")
    res['lessons'] = L
    shows = [l for l in L['log'] if l['what'] == 'show']
    res['shown'] = {'lessons': len({l['id'] for l in shows}), 'steps': len({(l['id'], l['step']) for l in shows})}
    # the longest stretch of play time with no card between two lesson steps (travel moves excluded)
    ts = sorted(l['t'] for l in L['log'] if l['what'] in ('show', 'step', 'done', 'start'))
    gaps = sorted(((b - a, a, b) for a, b in zip(ts, ts[1:])), reverse=True)[:5]
    res['gaps'] = gaps
    check('the walk was not stuck anywhere (holes in the teaching: %d)' % len(res['stuck']), not res['stuck'], res['stuck'])
    check('no lesson was skipped by the walk', not L['skipped'], L['skipped'])
    res['seconds'] = round(time.time() - tl)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-walk.json'), 'w'), indent=1); print(res['summary'], res['shown'], 'travel', len(res['travel']))
