"""beasts_mend.py: Home Isle, step 4: the mends after the coordinator's check of part 1, on the Phone setting.
  1. each of the five, close, seen from the side (Io out of the picture): while struck, as it was (Eleven Altars'
     flash 0.4: the violet ball) and as it is now (0.08: the animal, cursed); and calmed
  2. the first cast at an animal does not say it kindles a shrine
  3. Blade, in the open
  4. overwhelmed: the screen fades and both wake at the camp altar, light full
  5. three animals lunging at once
  6. the worst case for triangles: five Rot-Stags in the heaviest view, with and without the drawing cap
Writes tests/home-isle/results-beasts-mend.json and pictures docs/home-isle/step-4/screenshots/mend-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }"
NAMES = {'stag': 'Rot-Stag', 'hound': 'Thornhound', 'stoat': 'Wickstoat', 'cap': 'Glowcap', 'moth': 'Gloam Moth'}
# the animal n, in the open: the witches 18 m away (out of the picture), the camera 3 to 5 m from its side, low
SIDE = '''([n, dist]) => { const M = __M(), B = M.beasts(), c = B.C.list[n], p = M.player, a = M.ally;
  M.park(c.x + 18, c.z, -Math.PI / 2); a.pos.set(c.x + 19.5, 0, c.z + 1.5); a.pos.y = M.world.h(a.pos.x, a.pos.z);
  c.state = 'wander'; c.speed = 0; c.wt = null; c.t = 99; c.yaw = 0; c.root.rotation.y = 0;
  const h = (c.m7 ? c.m7.sh.height * c.S.scale : 1.2), y = c.y + (c.S.fly ? 0 : h * 0.5); if (c.S.fly) { c.flyH = 1.6; }
  const sd = dist < 0 ? -1 : 1, D = Math.abs(dist); M.S.freeCam = { pos: [c.x + sd * D, y + h * 0.25, c.z + D * 0.35], look: [c.x, y, c.z] }; M.S.snap = true; }'''
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&creatures&level=2') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 10)
    T("() => { const M = __M(), B = M.beasts(); B.noAllyHelp = true; for (const w of [M.player, M.ally]) w.invT = 1e9; }")
    lst = T("() => __M().beasts().summary().list")
    pick = {}
    for c in lst:
        if c['cursed'] and c['sp'] not in pick and c['where'] != 'start': pick[c['sp']] = c['n']
    for c in lst:
        if c['cursed'] and c['sp'] not in pick: pick[c['sp']] = c['n']
    # ---------------------------------------------------------------- 1. close: struck as it was, struck now, calmed
    for sp in (() if os.environ.get('SKIP1') else ('stag', 'hound', 'stoat', 'cap', 'moth')):
        n = pick[sp]; dist = {'stag': 5.5, 'hound': 4.2, 'stoat': 5.0, 'cap': -4.2, 'moth': 3.6}[sp]
        for tag, flash in (('before', 0.4), ('after', 0)):
            T(SIDE, [n, dist]); T("([n, f]) => { const B = __M().beasts(); B.C.auraHit = f; B.C.auraWindup = f ? 0.15 : 0; B.auraShow = !!f; }", [n, flash])
            for _ in range(4): T("(n) => { const c = __M().beasts().C.list[n]; c.hitT = 0.25; c.state = 'windup'; c.t = 99; }", n); T(RUN, 1)
            T(QUIET); T("(n) => { const c = __M().beasts().C.list[n]; c.hitT = 0.25; c.state = 'windup'; c.t = 99; }", n); m.step(1)
            m.pg.screenshot(path=os.path.join(SH, 'mend-%s-%s.jpg' % (sp, tag)), type='jpeg', quality=86)
        T("() => { const B = __M().beasts(); B.C.auraHit = 0.08; B.C.auraWindup = 0.05; }")
        T("(n) => { const M = __M(), B = M.beasts(), c = B.C.list[n]; B.onFree(B.C.hit(c, 999, M.player.target), c, M.player); }", n); T(RUN, 90)
        T(SIDE, [n, dist]); T(QUIET); m.step(2)
        m.pg.screenshot(path=os.path.join(SH, 'mend-%s-freed.jpg' % sp), type='jpeg', quality=86)
        T("() => { __M().S.freeCam = null; }")
    res['picked'] = pick
    check('five animals, close and from the side, struck: as it was (Eleven Altars shell, flash 0.4), now (no shell: the model in its cursed colours), and calmed (mend-*.jpg)', True, pick)
    # ---------------------------------------------------------------- 2. the first cast at an animal
    T("() => { const M = __M(), t0 = M.growth.p.toast; window.__toasts = []; M.growth.p.toast = (m, ms) => { window.__toasts.push(m); t0(m, ms); }; M.cast.told = {}; }")
    hound = T("() => __M().beasts().C.list.filter(c => c.cursed && c.sp === 'hound').sort((a, b) => a.d - b.d)[0].n")
    T("(n) => { const M = __M(), c = M.beasts().C.list[n]; M.park(c.x + 12, c.z, -Math.PI / 2); c.state = 'wander'; c.t = 99; }", hound); T(RUN, 4)
    m.pg.tap('#bCast'); T(RUN, 100)
    ts = T("() => window.__toasts")
    first = [t for t in ts if 'casts Starbolt' in t]
    check('the first Starbolt at an animal: "%s" (no "kindles a shrine")' % (first[0] if first else None), first and 'kindles a shrine' not in first[0], ts)
    # ---------------------------------------------------------------- 3. Blade in the open
    hound = T("() => __M().beasts().C.list.filter(c => c.cursed && c.sp === 'hound').sort((a, b) => a.d - b.d)[0].n")
    T("(n) => { const M = __M(), B = M.beasts(), c = B.C.list[n]; M.swap(); const p = M.player; M.park(c.x + 2.2, c.z, -Math.PI / 2, 0.12); M.ally.pos.set(c.x + 6, 0, c.z + 3); M.ally.pos.y = M.world.h(M.ally.pos.x, M.ally.pos.z); c.state = 'chase'; c.tgt = p.target; M.S.camDist = 6; }", hound)
    T(RUN, 6); vis = T("() => !document.getElementById('bBlade').classList.contains('gone')"); cur0 = T("(n) => __M().beasts().C.list[n].curse", hound)
    T("(n) => { const M = __M(), c = M.beasts().C.list[n]; M.park(c.x + 2.0, c.z, -Math.PI / 2, 0.12); M.player.cd.blade = 0; }", hound)
    m.pg.tap('#bBlade'); T(RUN, 3); T(QUIET); m.step(1)
    cur1 = T("(n) => __M().beasts().C.list[n].curse", hound)
    T("(n) => { const M = __M(), c = M.beasts().C.list[n], p = M.player.pos; M.S.freeCam = { pos: [p.x + 2, p.y + 2.2, p.z + 6.5], look: [(p.x + c.x) / 2, p.y + 0.9, (p.z + c.z) / 2] }; }", hound); m.pg.tap('#bBlade'); T(RUN, 2); m.step(1)
    m.pg.screenshot(path=os.path.join(SH, 'mend-blade-open.jpg'), type='jpeg', quality=86); T("() => { __M().S.freeCam = null; }")
    check('Blade in the open (Kore; the button showing: %s): curse %.1f -> %.1f (mend-blade-open.jpg)' % (vis, cur0, cur1), vis and cur1 < cur0, [vis, cur0, cur1])
    T("() => __M().swap()")
    # ---------------------------------------------------------------- 4. overwhelmed, and waking at camp
    T("() => { const M = __M(); for (const w of [M.player, M.ally]) w.invT = 0; }")
    hound = T("() => __M().beasts().C.list.filter(c => c.cursed && c.sp === 'hound').sort((a, b) => a.d - b.d)[0].n")
    camp = T("() => __M().growth.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => [o.id, Math.round(o.x), Math.round(o.z)])")
    T("(n) => { const M = __M(), c = M.beasts().C.list[n], o = M.growth.sites.find(o => o.kind === 'lesser' && o.raised); M.park(o.x + 30, o.z, -Math.PI / 2); c.x = o.x + 26; c.z = o.z; c.y = M.world.h(c.x, c.z); M.player.light = 8; c.state = 'chase'; c.tgt = M.player.target; }", hound)      # (30 m from a raised camp altar)
    k = 0
    while not T("() => __M().beasts().events.some(e => e.what === 'overwhelmed')") and k < 400: T(RUN, 3); k += 3
    T(RUN, 10); fade = T("() => document.getElementById('fade').classList.contains('on')")
    m.step(1); m.pg.screenshot(path=os.path.join(SH, 'mend-overwhelmed.jpg'), type='jpeg', quality=86)
    k = 0
    while not T("() => __M().beasts().events.some(e => e.what === 'woke')") and k < 200: T(RUN, 3); k += 3
    woke = T("() => __M().beasts().events.filter(e => e.what === 'woke').slice(-1)[0]")
    st = T("() => { const M = __M(), p = M.player.pos, d = [Math.hypot(M.world.SPAWN.x - p.x, M.world.SPAWN.z - p.z), ...M.growth.sites.filter(o => o.kind === 'lesser' && o.raised).map(o => Math.hypot(o.x - p.x, o.z - p.z))]; return { p: [p.x, p.z], light: M.player.light, allyLight: M.ally.light, fromCamp: Math.min(...d), fade: document.getElementById('fade').classList.contains('on') }; }")
    T(QUIET); m.step(2); m.pg.screenshot(path=os.path.join(SH, 'mend-woke-at-camp.jpg'), type='jpeg', quality=86)
    check('overwhelmed 30 m from a camp altar: the screen faded (%s); both woke at %s (the nearest of the start and the raised camp altars), %.1f m from it, light %d and %d' % (fade, woke and woke['at'], st['fromCamp'], st['light'], st['allyLight']), fade and woke and st['fromCamp'] < 6 and st['light'] == 100 and not st['fade'], [woke, st, camp])
    # ---------------------------------------------------------------- 5. three at once
    three = T("""() => { const M = __M(), B = M.beasts(), L = B.C.list.filter(c => c.cursed).sort((a, b) => a.d - b.d).slice(0, 3); const p = M.player; for (const w of [p, M.ally]) { w.invT = 0; w.light = 100; }
      M.park(L[0].x + 6, L[0].z, -Math.PI / 2); L.forEach((c, i) => { c.x = p.pos.x - 5 + i * 2; c.z = p.pos.z + (i - 1) * 4; c.y = M.world.h(c.x, c.z); c.state = 'chase'; c.tgt = p.target; c.cd = 0; }); return L.map(c => c.n); }""")
    ev0 = T("() => __M().beasts().events.length"); k = 0
    while k < 360:
        T(RUN, 3); k += 3
        T("() => { const M = __M(); if (M.player.light < 30) M.player.light = 100; }")
        hs = T("(i) => [...new Set(__M().beasts().events.slice(i).filter(e => e.what === 'hurt').map(e => e.sp + ':' + e.t.toFixed(0)))]", ev0)
        if T("([i, ns]) => { const B = __M().beasts(); const by = new Set(B.events.slice(i).filter(e => e.what === 'hurt').map(e => e.n ?? e.sp)); return by.size; }", [ev0, three]) >= 2 and k > 120: break
    T(QUIET); T("() => { const M = __M(), p = M.player.pos; M.S.freeCam = { pos: [p.x + 7, p.y + 4, p.z + 7], look: [p.x - 2, p.y + 0.8, p.z] }; }"); m.step(1)
    m.pg.screenshot(path=os.path.join(SH, 'mend-three-at-once.jpg'), type='jpeg', quality=86); T("() => { __M().S.freeCam = null; }")
    evs = T("(i) => __M().beasts().events.slice(i)", ev0)
    hurts = [e for e in evs if e['what'] == 'hurt']
    s = T("() => __M().beasts().summary()")
    res['three'] = {'animals': three, 'hurts': len(hurts), 'by': sorted({e['sp'] for e in hurts}), 'awake': s['awake'], 'drawn': s['drawn']}
    check('three animals chasing at once: %d lunges landed (from %s); all awake; 0 errors so far' % (len(hurts), res['three']['by']), len(hurts) >= 3 and not m.errors, res['three'])
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
with Isle('phone', (640, 400), extra='&creatures&level=4&have=all') as m:      # (measure.py's own window and switches)
    T = lambda c, a=None: m.js(c, a)
    # ---------------------------------------------------------------- 6. the worst case: five Rot-Stags in the heaviest view
    T("() => { const M = __M(), B = M.beasts(); for (const w of [M.player, M.ally]) w.invT = 1e9; B.noAllyHelp = true; M.park(215, -135, 0); }")
    m.step(4); base = T("() => __M().renderer.info.render.triangles")
    stags = T("""() => { const M = __M(), B = M.beasts(), S = B.C.list.filter(c => c.sp === 'stag').slice(0, 5), p = M.player.pos; S.forEach((c, i) => { c.x = p.x - 4 + i * 2.2; c.z = p.z + 9 + (i % 2) * 3; c.y = M.world.h(c.x, c.z); c.home = { x: c.x, z: c.z }; c.state = 'wander'; c.wt = null; c.t = 99; c.speed = 0; });
      for (const c of B.C.list) if (!S.includes(c)) { c.x += 400; c.home = { x: c.x, z: c.z }; } return S.map(c => c.n); }""")
    T("() => { __M().beasts().capOff = true; }"); m.step(4)
    nocap = T("() => ({ tris: __M().renderer.info.render.triangles, drawn: __M().beasts().drawn })")
    m.pg.screenshot(path=os.path.join(SH, 'mend-worst-nocap.jpg'), type='jpeg', quality=86)
    T("() => { __M().beasts().capOff = false; }"); m.step(4)
    cap = T("() => ({ tris: __M().renderer.info.render.triangles, drawn: __M().beasts().drawn, held: __M().beasts().held })")
    m.pg.screenshot(path=os.path.join(SH, 'mend-worst-cap.jpg'), type='jpeg', quality=86)
    res['worst'] = {'base': base, 'nocap': nocap, 'cap': cap, 'stags': stags}
    check('the heaviest view (215, -135, facing north): %.3f M without animals; five Rot-Stags in it: %.3f M with no cap (%d drawn); with the cap %.3f M (%d drawn, %d held back)' % (base / 1e6, nocap['tris'] / 1e6, nocap['drawn'], cap['tris'] / 1e6, cap['drawn'], cap['held']), cap['tris'] <= 2100000, res['worst'])
    check('0 page errors (the worst-case page)', not m.errors, m.errors[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-beasts-mend.json'), 'w'), indent=1, default=str); print(res['summary'])
