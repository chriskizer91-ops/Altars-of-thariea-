"""beasts.py: Home Isle, step 4: the home valley's animals in the world, on the Phone setting (412 x 915, touch). Every
tap is on the page's own buttons (Cast, the chooser, Blade).
  1. each of the five (Rot-Stag, Thornhound, Wickstoat, Glowcap, Gloam Moth): a cursed one notices Io, and her Cast
     (and Kore helping, as in Eleven Altars) calms it; its thank-you plays; +10 XP each; a picture cursed and freed
  2. a lunge that lands takes light; Blade (Kore) wears the curse and pushes it back
  3. first and full forms seen: Lunar Mend's light, and Bramble Cradle's thorns from a lunge
  4. what is drawn: animals awake and drawn, the triangles
Writes tests/home-isle/results-beasts.json and pictures docs/home-isle/step-4/screenshots/beast-*.jpg."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-4', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': [], 'beasts': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }"
NAMES = {'stag': 'Rot-Stag', 'hound': 'Thornhound', 'stoat': 'Wickstoat', 'cap': 'Glowcap', 'moth': 'Gloam Moth'}
# put Io d metres from a creature, facing it, Kore beside her; the creature at home, wandering
PUT = '''([n, d]) => { const M = __M(), B = M.beasts(), c = B.C.list[n], p = M.player, a = M.ally; let x = c.x + d, z = c.z;
  for (let k = 0; k < 16 && M.world.h(x, z) < M.world.wlAt(x, z) + 0.3; k++) { const an = k * 0.4; x = c.x + Math.cos(an) * d; z = c.z + Math.sin(an) * d; }
  const yaw = Math.atan2(c.x - x, c.z - z); M.park(x, z, yaw, 0.18); a.pos.set(x - Math.cos(yaw) * 1.8, 0, z + Math.sin(yaw) * 1.8); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; a.faint = 0;
  for (const w of [p, a]) { w.light = 100; w.invT = 0; } c.state = 'wander'; c.t = 2; M.S.snap = true; }'''
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&creatures&level=2') as m:
    T = lambda c, a=None: m.js(c, a)
    T(RUN, 20)
    lst = T("() => __M().beasts().summary().list")
    pick = {}
    for c in lst:
        if c['cursed'] and c['sp'] not in pick: pick[c['sp']] = c
    check('every one of the five has a cursed one on the island: %s' % {NAMES[k]: (v['n'], v['where']) for k, v in pick.items()}, len(pick) == 5, list(pick))
    s0 = T("() => __M().beasts().summary()")
    res['placing'] = {k: v for k, v in s0.items() if k != 'list'}; res['list'] = s0['list']
    # ---------------------------------------------------------------- 1. each of the five, calmed by Cast
    for sp in ('hound', 'stag', 'stoat', 'cap', 'moth'):
        c = pick[sp]; n = c['n']
        T(PUT, [n, 16]); T(RUN, 6)
        T("(n) => { const B = __M().beasts(), c = B.C.list[n]; B.C.list.forEach((o, i) => { if (i !== n && o.cursed) { o.state = 'wander'; o.tgt = null; } }); }", n)
        xp0 = T("() => __M().growth.st.xp"); ev0 = T("() => __M().beasts().events.length")
        # it notices her
        k = 0
        while T("(n) => !/alert|chase|windup|attack/.test(__M().beasts().C.list[n].state)", n) and k < 120: T(RUN, 3); k += 3
        T(QUIET); m.shot(os.path.join(SH, 'beast-%s-cursed.jpg' % sp), 2)
        casts = 0; t0 = T("() => __M().S.t")
        while T("(n) => __M().beasts().C.list[n].cursed", n) and casts < 40:
            T("(n) => { const M = __M(), c = M.beasts().C.list[n], p = M.player; M.S.camYaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z); }", n)
            m.pg.tap('#bCast'); casts += 1; T(RUN, 14)
            if T("() => __M().player.light") < 30: T("() => { const M = __M(); M.player.light = 100; }")      # (kept up so the test goes on; the light is checked in part 2)
        freed = not T("(n) => __M().beasts().C.list[n].cursed", n)
        k = 0
        while k < 300 and not T("(n) => __M().beasts().events.some(e => e.what === 'thanks' && e.n === n)", n): T(RUN, 5); k += 5
        evs = T("(i) => __M().beasts().events.slice(i)", ev0)
        T(QUIET); T("(n) => { const M = __M(), c = M.beasts().C.list[n], p = M.player; M.S.camYaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z); }", n); m.shot(os.path.join(SH, 'beast-%s-freed.jpg' % sp), 2)
        xp1 = T("() => __M().growth.st.xp")
        bolts = [e for e in evs if e['what'] == 'bolt']; byIo = sum(1 for e in bolts if e['who'] == 'io'); byKore = sum(1 for e in bolts if e['who'] == 'kore')
        thanks = any(e['what'] == 'thanks' and e.get('n') == n for e in evs)
        res['beasts'][sp] = {'n': n, 'casts': casts, 'boltsIo': byIo, 'boltsKore': byKore, 'powers': sorted({(e['who'], e['id'], e['power']) for e in bolts}), 'seconds': round(T("() => __M().S.t") - t0, 1), 'xp': [xp0, xp1], 'thanks': thanks, 'hurt': [e for e in evs if e['what'] == 'hurt'][:3], 'th': T("(n) => { const c = __M().beasts().C.list[n]; return { thanks: c.thanks && { phase: c.thanks.phase, t: c.thanks.t }, active: c.active, state: c.state, d: c.d }; }", n)}
        check('%s: noticed Io, calmed by %d taps on Cast (Io\'s bolts %d, Kore helping %d), %.0f s; thank-you played; XP %d -> %d' % (NAMES[sp], casts, byIo, byKore, res['beasts'][sp]['seconds'], xp0, xp1), freed and thanks and xp1 - xp0 >= 10, res['beasts'][sp])
    # ---------------------------------------------------------------- 2. a lunge takes light; Blade
    hound = T("() => __M().beasts().C.list.filter(c => c.cursed && c.sp === 'hound').sort((a, b) => a.d - b.d)[0].n")      # (the nearest Thornhound still cursed)
    T(PUT, [hound, 4]); T("() => { const B = __M().beasts(); B.noAllyHelp = true; }")
    light0 = T("() => __M().player.light"); k = 0
    while T("() => __M().player.light") >= light0 and k < 300: T(RUN, 3); k += 3
    hurt = T("() => __M().beasts().events.filter(e => e.what === 'hurt').slice(-1)[0]")
    check('a Thornhound\'s lunge that lands takes %.1f of Io\'s 100 light (Eleven Altars\' 11, through her Guard)' % hurt['light'], hurt and hurt['light'] > 0, hurt)
    m.pg.tap('#bSwap'); T(RUN, 2)
    T(PUT, [hound, 2.2]); T(RUN, 2)
    vis = T("() => !document.getElementById('bBlade').classList.contains('gone')")
    cur0 = T("(n) => __M().beasts().C.list[n].curse", hound); d0 = T("(n) => { const M = __M(), c = M.beasts().C.list[n]; return Math.hypot(c.x - M.player.pos.x, c.z - M.player.pos.z); }", hound)
    m.pg.tap('#bBlade'); T(RUN, 2)
    cur1 = T("(n) => __M().beasts().C.list[n].curse", hound); d1 = T("(n) => { const M = __M(), c = M.beasts().C.list[n]; return Math.hypot(c.x - M.player.pos.x, c.z - M.player.pos.z); }", hound)
    T(QUIET); m.shot(os.path.join(SH, 'beast-blade.jpg'), 1)
    check('Blade shows only with a cursed animal near (%s); Kore\'s strike: curse %.1f -> %.1f, pushed from %.1f to %.1f m' % (vis, cur0, cur1, d0, d1), vis and cur1 < cur0 and d1 > d0, [cur0, cur1, d0, d1])
    m.pg.tap('#bSwap'); T(RUN, 2)
    # ---------------------------------------------------------------- 3. first and full forms
    T("() => { const B = __M().beasts(); B.noAllyHelp = true; }")
    def form_try(full):
        T("(full) => { const M = __M(), G = M.growth, s = G.st; s.plan.pieces = full ? ['lilacBlossom', 'bramblePiece'].filter(id => G.R.D.items[id]) : []; }", full)
    # what teaches the two (from the data)
    teach = T("() => { const D = __M().growth.R.D; const o = {}; for (const [id, it] of Object.entries(D.items)) for (const a of it.teaches || []) if (a === 'lunarMend' || a === 'brambleCradle') (o[a] = o[a] || []).push(id); return o; }")
    res['teachers'] = teach
    forms = {}
    for full in (False, True):
        if full:
            T("() => { const M = __M(), G = M.growth, s = G.st; s.held.lilacBlossom = Math.max(1, s.held.lilacBlossom || 0); s.plan.pieces = ['lilacBlossom']; G.A.setPlan(s, 'home-lesser-1'); G.R.addGear(s, 'leatherBracers'); G.R.equip(s, 'io', 'leatherBracers'); }")      # its teachers: the Lilac blossom set on the altar, the Leather Bracers worn
        else:
            T("() => { const M = __M(), G = M.growth, s = G.st; s.plan.pieces = []; G.A.setPlan(s, 'home-lesser-1'); const w = s.witches.io; for (const k of Object.keys(w.worn)) if (w.worn[k] === 'leatherBracers') G.R.unequip ? G.R.unequip(s, 'io', k) : (w.worn[k] = null); }")
        tag = 'full' if full else 'first'
        T("() => { const M = __M(); M.player.light = 5; M.ally.light = 5; }")
        res.setdefault('formNow', {})[tag] = T("() => { const G = __M().growth; return { lunarMend: G.A.formOf(G.st, 'io', 'lunarMend'), brambleCradle: G.A.formOf(G.st, 'io', 'brambleCradle') }; }")
        T("() => { const M = __M(); M.cast.pick('lunarMend'); M.player.cd.cast = 0; }"); T(RUN, 2)      # (the chooser's own taps are tested in cast_rites.py)
        m.pg.tap('#bCast'); T(RUN, 3)
        mend = T("() => __M().beasts().events.filter(e => e.what === 'mend').slice(-1)[0]")
        T("() => { const M = __M(); M.player.cd.cast = 0; }"); T(RUN, 40)
        T("() => { const M = __M(); M.cast.pick('brambleCradle'); M.player.cd.cast = 0; }"); T(RUN, 2)
        T(PUT, [hound, 5]) if T("(n) => __M().beasts().C.list[n].cursed", hound) else None
        tgt = hound if T("(n) => __M().beasts().C.list[n].cursed", hound) else [c['n'] for c in lst if c['cursed'] and T("(n) => __M().beasts().C.list[n].cursed", c['n'])][0]
        T(PUT, [tgt, 5]); T("() => { __M().player.cd.cast = 0; }"); m.pg.tap('#bCast'); T(RUN, 2)
        k = 0
        while not T("() => __M().beasts().events.some(e => e.what === 'thorns' && e.t > __M().S.t - 0.2)") and k < 300: T(RUN, 3); k += 3
        th = T("() => __M().beasts().events.filter(e => e.what === 'thorns').slice(-1)[0]")
        if not full: T(QUIET); m.shot(os.path.join(SH, 'beast-thorns-first.jpg'), 1)
        else: T(QUIET); m.shot(os.path.join(SH, 'beast-thorns-full.jpg'), 1)
        forms[tag] = {'mend': mend, 'thorns': th}
    res['forms'] = forms
    f, F = forms['first'], forms['full']
    check('Lunar Mend: first form heals %s, full form %s (Coven\'s 380 x 0.6); the witches\' light holds %s at this level, so from 5%% both fill them (+%s%%)' % (f['mend'] and round(f['mend']['heal']), F['mend'] and round(F['mend']['heal']), F['mend'] and F['mend'].get('max'), F['mend'] and F['mend']['got']), f['mend'] and F['mend'] and f['mend']['form'] == 'first' and F['mend']['form'] == 'full' and F['mend']['heal'] > f['mend']['heal'], [f['mend'], F['mend']])
    check('Bramble Cradle: a lunge sends back %s of its blow as calming in first form, %s in full' % (f['thorns'] and f['thorns']['k'], F['thorns'] and F['thorns']['k']), f['thorns'] and F['thorns'] and F['thorns']['k'] > f['thorns']['k'], [f['thorns'], F['thorns']])
    # ---------------------------------------------------------------- 4. what is drawn
    s = T("() => __M().beasts().summary()")
    res['end'] = {k: v for k, v in s.items() if k != 'list'}
    check('awake at once on the Phone: at most %d (now %d, drawn %d)' % (5, s['awake'], s['drawn']), s['awake'] <= 5)
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-beasts.json'), 'w'), indent=1, default=str); print(res['summary'])
