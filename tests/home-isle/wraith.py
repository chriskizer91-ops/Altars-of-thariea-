"""wraith.py: Home Isle, step 4, part 3: the Blight Wraith's own check. Phone, 412 x 915, level 3.
  1. where it stands (the Ember Spire's place) and the great altar's words while it stands
  2. it rises as the witches come within 40 m, and the staged fight starts
  3. the threads (Eleven Altars' lore: cut with blades, unwoven with spells): spells wear the thread in front down
     until it frays, then a Blade cut snaps it; a Blade on a whole thread only glances
  4. its blows: one witch, and every third turn a sweep on both; numbers from the events
  5. losing: they wake at a camp altar; it waits (no fight while they stand 20 m from it for 10 s); once they have
     been more than 65 m away it can rise again
  6. won by taps as the cards say (spells; Blade when a thread frays; Lunar Mend under 45; Bramble Cradle under 70);
     the great altar no longer asks for it
  7. saved: opened again, it stays cut loose (a second run, in a game that saves)
Writes results-wraith.json and pictures docs/home-isle/step-4/screenshots/wraith-*.jpg."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, PAGE
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.abspath(os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'))
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
SUM = "() => __M().fight().summary()"
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:600], flush=True)
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&level=3&fresh&boss=medium') as m:
    T = lambda c, a=None: m.js(c, a)
    def shot(name): m.step(2); time.sleep(0.2); m.pg.screenshot(path=os.path.join(SH, 'wraith-%s.jpg' % name), type='jpeg', quality=86)
    T(RUN, 10)
    # ---------------------------------------------------------------- 1. where
    w = T("() => { const M = __M(), F = M.fight(), w = F.wraith, g = M.growth.sites.find(s => s.kind === 'great'); return { x: w.x, z: w.z, name: w.name, tall: +w.tall.toFixed(1), great: [g.x, g.z], line: M.growth.greatLine() }; }")
    dg = math.hypot(w['x'] - w['great'][0], w['z'] - w['great'][1])
    compass = ('south' if w['z'] > 0 else 'north') + '-' + ('east' if w['x'] > 0 else 'west')      # (here +z is south: isle_layout.js)
    res['where'] = {**w, 'fromGreat': round(dg), 'compass': compass}
    check('it stands at the %s place (%d, %d), in the island\'s %s, %d m from the great altar; %.1f m tall' % (w['name'], w['x'], w['z'], compass, dg, w['tall']), w['name'] == 'Ember Spire' and compass == 'south-east', res['where'])
    check('while it stands the great altar says: "%s"' % w['line'], 'Blight Wraith still stands' in w['line'] and 'south-east' in w['line'], w['line'])
    # ---------------------------------------------------------------- 2. it rises
    T("() => { const M = __M(), w = M.fight().wraith; for (const x of [M.player, M.ally]) x.light = 100; M.park(w.x + 60, w.z, -Math.PI / 2); }")
    rose = None
    for k in range(160):
        T("() => { const M = __M(), w = M.fight().wraith, p = M.player.pos; M.S.camYaw = Math.atan2(w.x - p.x, w.z - p.z); M.input.keys = { KeyW: true }; }"); T(RUN, 4)
        st = T("() => { const M = __M(), w = M.fight().wraith, p = M.player.pos; return [w.state, Math.hypot(p.x - w.x, p.z - w.z)]; }")
        if st[0] == 'rising' and rose is None: rose = round(st[1], 1); T("() => { __M().input.keys = {}; }"); T(RUN, 30); shot('1-rising')
        if T("() => __M().fight().open"): break
    T("() => { __M().input.keys = {}; }"); time.sleep(1.2); T(RUN, 30)
    s = T(SUM)
    check('it rose when the witches came within %s m (rule: 40), and the staged fight began: %s' % (rose, [f['name'] for f in s['foes']]), rose is not None and rose <= 40.5 and s['open'] and s['kind'] == 'wraith', s)
    shot('2-fight')
    # ---------------------------------------------------------------- 3. the threads (Dec 11): spells wear the thread in front
    # down until it frays; then a Blade cut snaps it; a Blade on a whole thread only glances
    U = "() => { const u = __M().fight().foes[0]; return { hp: Math.round(u.hp * 10) / 10, left: u.threadsLeft ?? u.threads, frayed: !!u.frayed }; }"
    HOLD = "() => { const F = __M().fight(); F.foes[0].gauge = -99; F.heroes.forEach(h => { h.gauge = 0; h.w.light = 100; }); }"
    def turn(who, sp, frames=60):
        T(HOLD); T("(i) => { const F = __M().fight(); if (F.menuFor) { F.el.menu.classList.add('gone'); F.menuFor = null; } F.openMenu(F.heroes[i]); }", who); time.sleep(0.1)
        if T("() => !!document.querySelector('#ffMenu button[data-foe]')"): m.pg.tap('#ffMenu button[data-foe]')
        m.pg.tap('#ffMenu button[data-sp="%s"]' % sp); T(RUN, frames); T(HOLD)
    glance = None
    for k in range(10):
        b = T(U); turn(1, 'blade'); a = T(U)
        bl = T("() => __M().fight().events.filter(e => e.what === 'blade').slice(-1)[0]")
        if bl and bl['dmg'] > 0: glance = {'before': b, 'after': a, 'blow': bl['dmg']}; break
    res['glance'] = glance
    check('Kore\'s Blade on a whole thread only glances: curse %s -> %s (her blow %s; a glance is 0.2 of it), threads still %s' % (glance['before']['hp'], glance['after']['hp'], glance['blow'], glance['after']['left']) if glance else 'a Blade landed',
          glance and glance['after']['left'] == 4 and glance['before']['hp'] - glance['after']['hp'] <= 0.2 * glance['blow'] + 0.5, glance)
    wear = []
    for k in range(30):
        u = T(U)
        if u['frayed']: break
        turn(k % 2, 'starbolt' if k % 2 == 0 else 'jestSparks', 70); wear.append(T(U)['hp'])
    u = T(U); res['wear'] = {'curse': wear, 'state': u}
    check('spells wear the first thread down: curse %s, then it frays at %s (its floor: 525 of 700) and goes no lower' % ([round(x) for x in wear], u['hp']), u['frayed'] and abs(u['hp'] - 525) < 0.6 and u['left'] == 4, res['wear'])
    turn(0, 'starbolt', 70); u2 = T(U)
    check('a spell on a frayed thread takes nothing more (curse %s)' % u2['hp'], abs(u2['hp'] - 525) < 0.6 and u2['frayed'], u2)
    snap = None
    for k in range(10):
        turn(1, 'blade'); u3 = T(U)
        if u3['left'] < 4: snap = u3; break
    res['snap'] = snap
    check('then a Blade cut snaps it: threads 4 -> %s, curse %s' % (snap and snap['left'], snap and snap['hp']), snap and snap['left'] == 3 and abs(snap['hp'] - 525) < 0.6 and not snap['frayed'], snap)
    # ---------------------------------------------------------------- 4. its blows (the wraith acts on its own bar)
    T("() => { const F = __M().fight(); F.el.menu.classList.add('gone'); F.menuFor = null; F.heroes.forEach(h => { h.gauge = -99; h.w.light = 100; }); F.foes[0].gauge = 1; }")
    for k in range(12):
        T("() => { const F = __M().fight(); F.heroes.forEach(h => { h.gauge = -99; if (h.w.light < 40) h.w.light = 100; }); if (!F.act) F.foes[0].gauge = 1; }"); T(RUN, 40)
        if len([e for e in T("() => __M().fight().events") if e['what'] == 'wraithAct']) >= 6: break
    ev = T("() => __M().fight().events")
    acts = [e for e in ev if e['what'] == 'wraithAct']; hurts = [e for e in ev if e['what'] == 'hurt' and e.get('by') == 'Blight Wraith']
    res['blows'] = {'acts': acts, 'hurts': hurts}
    sweeps = [i + 1 for i, a in enumerate(acts) if a['sweep']]
    check('its blows: %d turns, sweeps on turns %s (every third), %d witches hurt; the blows took %s%% of a witch\'s light' % (len(acts), sweeps, len(hurts), sorted(set(round(h['pct']) for h in hurts))), len(acts) >= 6 and sweeps[:2] == [3, 6], res['blows'])
    shot('3-blow')
    # ---------------------------------------------------------------- 5. losing, and waiting
    T("() => { const F = __M().fight(); F.heroes.forEach(h => { h.w.light = 1; h.gauge = -99; }); F.foes[0].gauge = 1; }")
    for k in range(40):
        T(RUN, 20)
        if not T("() => __M().fight().open"): break
    time.sleep(1.5); T(RUN, 30)
    L = T("() => { const M = __M(), F = M.fight(), w = F.wraith, p = M.player.pos, W = M.world; const spots = [[W.SPAWN.x, W.SPAWN.z], ...M.growth.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => [o.x, o.z])]; return { result: F.result, state: w.state, d: Math.hypot(p.x - w.x, p.z - w.z), camp: Math.min(...spots.map(s => Math.hypot(s[0] - p.x, s[1] - p.z))), raised: spots.length - 1, light: M.player.light }; }")
    res['lost'] = L
    check('overwhelmed: the fight is lost; they wake %.0f m from the nearest raised camp altar or the start (%d raised), %.0f m from the wraith, which waits ("%s")' % (L['camp'], L['raised'], L['d'], L['state']), L['result'] == 'lost' and L['camp'] < 12 and L['state'] == 'spent' and L['light'] == 100, L)
    T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 20, w.z, -Math.PI / 2); }"); T(RUN, 300)
    near = T("() => { const F = __M().fight(); return { open: F.open, state: F.wraith.state }; }")
    check('standing 20 m from it for 10 s after the loss: no fight starts (%s)' % near, not near['open'], near)
    T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 75, w.z, -Math.PI / 2); }"); T(RUN, 30)
    away = T("() => __M().fight().wraith.state")
    T("() => { const M = __M(), w = M.fight().wraith; for (const x of [M.player, M.ally]) x.light = 100; M.park(w.x + 35, w.z, -Math.PI / 2); }")
    for k in range(60):
        T(RUN, 10)
        if T("() => __M().fight().open"): break
    back = T("() => __M().fight().open")
    check('75 m away it sinks back ("%s"); walking back within 40 m it rises and the fight starts again (%s)' % (away, back), away == 'dormant' and back, [away, back])
    time.sleep(1.2); T(RUN, 30)
    # ---------------------------------------------------------------- 6. won by taps, both witches' spells
    t0 = T("() => __M().S.t"); taps = 0; used = {'io': set(), 'kore': set()}; menus = {}
    for k in range(900):
        s = T(SUM)
        if not s['open']: break
        if s['menu'] and T("() => !document.getElementById('ffMenu').classList.contains('gone')"):
            who = s['menu']
            if who not in menus: menus[who] = T("() => [...document.querySelectorAll('#ffMenu button[data-sp]')].map(b => b.textContent.replace(/\\s+/g, ' '))")
            low = min(h['light'] for h in s['heroes'] if not h['down'])
            can = lambda sp: T("(s) => !!document.querySelector('#ffMenu button[data-sp=\"' + s + '\"]:not([disabled])')", sp)
            fr = T("() => !!__M().fight().foes[0].frayed")
            if low < 45 and can('lunarMend'): want = 'lunarMend'
            elif low < 70 and can('brambleCradle') and not T("() => !!(__M().fight().thorns && __M().fight().thorns.turns > 0)"): want = 'brambleCradle'
            elif fr: want = 'blade'
            else: want = 'starbolt' if who == 'io' else 'jestSparks'
            if not can(want): want = 'blade'
            m.pg.tap('#ffMenu button[data-sp="%s"]' % want); taps += 1; used[who].add(want)
            T(RUN, 4)
            if taps == 3: T(RUN, 8); shot('4-cast')
        else: T(RUN, 6)
    s = T(SUM)
    wev = T("() => __M().fight().events")
    res['won'] = {'taps': taps, 'result': s['result'], 'seconds': round(T("() => __M().S.t") - t0, 1), 'used': {k: sorted(v) for k, v in used.items()}, 'menus': menus,
                  'threads': [e['left'] for e in wev if e['what'] == 'thread'], 'light': [h['light'] for h in s['heroes']]}
    check('won by %d taps in %.0f s of play; Io used %s, Kore used %s; threads snapped down to %s' % (taps, res['won']['seconds'], res['won']['used']['io'], res['won']['used']['kore'], res['won']['threads']), s['result'] == 'won' and res['won']['used']['io'] and res['won']['used']['kore'], res['won'])
    T(RUN, 60); shot('5-after')
    line = T("() => __M().growth.greatLine()")
    check('the great altar no longer asks for it: "%s"' % line, 'Wraith' not in line, line)
    res['errors'] = [e for e in m.errors if 'accounts.google' not in e][:8]; res['requests'] = len(m.requests)
    check('no page errors, 0 internet requests', not res['errors'] and res['requests'] == 0, [res['errors'], res['requests']])
# ---------------------------------------------------------------- 7. saved (a game that saves: no level switch; the
# test switches above start a game that is not saved). The fight is staged as in play; its threads are cut by the test.
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&fresh') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    T("() => { const M = __M(), F = M.fight(), w = F.wraith; F.fast = true; M.park(w.x + 15, w.z, -Math.PI / 2); F.start('wraith'); }"); time.sleep(0.6); T(RUN, 10)
    T("() => { const F = __M().fight(), u = F.foes[0]; u.threadsLeft = 1; u.hp = 0.01; u.frayed = true; F.hurtFoe(u, 1, F.heroes[0].w, 'blade'); F.check(); }")      # (the last thread, frayed, cut by a Blade: the rule since Dec 11)
    for k in range(30):
        T(RUN, 10); time.sleep(0.1)
        if not T("() => __M().fight().open"): break
    time.sleep(1); T(RUN, 30)
    saved = T("() => (JSON.parse(localStorage.getItem('altars-of-thariea.home-isle.3b') || '{}')).wraith")
    m.pg.goto('file://' + PAGE + '?test&preset=phone&fights&boss=medium', timeout=600000); m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000)
    T("() => { const M = __M(), w = M.fight().wraith; M.park(w.x + 10, w.z, -Math.PI / 2); }"); T(RUN, 90)
    r = T("() => { const M = __M(), F = M.fight(); return { beaten: F.wraith.beaten, shown: F.wraith.m.root.visible, open: F.open, line: M.growth.greatLine() }; }")
    res['reload'] = {'saved': saved, **r}
    check('saved (%s); opened again and standing 10 m from its place: cut loose, not shown, no fight, the great altar does not ask for it' % saved, saved and r['beaten'] and not r['shown'] and not r['open'] and 'Wraith' not in r['line'], res['reload'])
    e2 = [e for e in m.errors if 'accounts.google' not in e][:8]
    check('no page errors in the saving run, 0 internet requests', not e2 and len(m.requests) == 0, [e2, len(m.requests)])
json.dump(res, open(os.path.join(HERE, 'results-wraith.json'), 'w'), indent=1)
print('%d of %d checks pass' % (sum(c['pass'] for c in res['checks']), len(res['checks'])))
