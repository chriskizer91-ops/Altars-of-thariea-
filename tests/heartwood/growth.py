"""growth.py: the Heartwood's growing played through in the page (as Bogmire's tests/bogmire/growth.py, and as the node
walk tests/heartwood/page_check.mjs, but with the page's own moving, drawing and buttons): arrive at level 8; walk to the
first camp altar and press the prompt (#gAct): it is raised and gives the Acorns and oak leaves; raise the other six;
find the places outside the ring; the high root arch says it is closed; Begin the rite at the cut trunk and solve it with
its own buttons ('Turn on Ring 1, by the heart' .. 'Ring 5, by the bark'): Rootway to both; cast Rootway at the oldest
oak and pick the belfry's clearing in its chooser: both come up inside the ring and find the fallen belfry; Rootway out
again; take every find; light the great altar: level 10, the edge eases toward Northwood; walk out where it eased; the
save in the Heartwood's own place in storage; the Heartwood's own lessons met on the way.
The game's clock is stepped by hand (1/30 s a step); the walks are not drawn (S.noDraw), the pictures are.
Run Dec 14 (wave 2) under the browser lock; the walks go as a player goes (drive.py go: the town by its gate, the hollow
giant by its doorway, a step aside where a trunk stands in the way).
  python3 -I tests/heartwood/growth.py laptop     (1280 x 720, mouse)      -> tests/heartwood/results-growth-laptop.json
  python3 -I tests/heartwood/growth.py phone      (412 x 915, touch)       -> tests/heartwood/results-growth-phone.json"""
import json, math, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood, Checks, results, WALK, go
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
C = Checks(); R = {'setting': SET, 'walks': []}
LIB = r'''
window.__B = {
  st() { const G = __M().growth, s = G.summary(); return { level: s.level, xp: s.xp, held: s.held, raised: s.raised, found: s.found, taken: s.taken, rites: s.rites, great: s.greatLit, eased: s.eased, left: s.left, prompt: G.ui.promptLabel,
    io: s.learned.io, kore: s.learned.kore, arch: !!G.archOpen, told: { ...G.told } }; },
  at() { const p = __M().player.pos; return [p.x, p.z, p.y]; },
  put(x, z) { const M = __M(); M.park(x, z, M.S.camYaw); const a = M.ally; a.pos.set(x - 1.5, M.world.h(x - 1.5, z + 1.2), z + 1.2); a.ground = true; M.S.noDraw = true; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.S.noDraw = false; },
  run(s, until) { const M = __M(); M.S.noDraw = true; for (let t = 0; t < s; t += 1 / 30) { M.frame(1 / 30); if (until && until()) break; } M.S.noDraw = false; },
  // the last metres by the game's own moving, side-stepping a moment where held
  approach(x, z, within = 1.2, maxS = 14) { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, best = 1e9, since = 0, side = 0, sideT = 0;
    while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < within) break;
      if (d < best - 0.05) { best = d; since = 0; } else since += 1 / 30;
      if (since > 0.5 && sideT <= 0) { side = side === 1 ? -1 : 1; sideT = 0.6; since = 0; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = sideT > 0 ? { [side > 0 ? 'KeyD' : 'KeyA']: true, KeyW: sideT < 0.3 } : { KeyW: true }; sideT -= 1 / 30;
      M.frame(1 / 30); t += 1 / 30; }
    M.input.keys = {}; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; return +Math.hypot(x - p.pos.x, z - p.pos.z).toFixed(2); },
  press() { const b = document.getElementById('gAct'); if (!b || b.classList.contains('gone')) return null; const l = b.textContent; b.click(); return l; },
  close() { for (const sel of ['#gv .gr-x', '#gb .gr-x', '.lv-done', '#gb button[data-a="done"]', '#gv button[data-a="done"]']) { const b = document.querySelector(sel); if (b && b.offsetParent) { b.click(); return sel; } } try { __M().growth.ui.setClose(); } catch (_) { } return 'setClose'; },
  cast(id) { const M = __M(); M.cast.pick(id); const b = document.getElementById('bCast'); if (b) b.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); },      // (wave 2: the Cast button answers a press (touchstart, mousedown), not a click, as Bogmire's)
  rings() { return __M().marks.rings.rig.steps.slice(); },
  trees() { return __M().marks.S.trees.map(t => ({ id: t.id, name: t.name, x: t.x, z: t.z, r: t.r })); },
  rootButtons() { return [...document.querySelectorAll('#chRoot button')].map(b => b.textContent); },
  ring() { const S = __M().marks.S; return { x: S.ring.x, z: S.ring.z, r: S.ring.r, a: S.arch.a, foot: S.arch.foot, trunk: S.rings }; },
  fromRing() { const S = __M().marks.S, p = __M().player.pos; return Math.hypot(p.x - S.ring.x, p.z - S.ring.z); },
};'''
# a player who came through Home Isle, Mirrormere and Bogmire Fen in this browser: the lessons done there are kept, so the
# Heartwood's own show (the page is opened with &lessons, which turns the lessons on in a test page)
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def ids(f): return [l['id'] for l in json.load(open(os.path.join(REPO, f)))['lessons'] if 'id' in l]
SEED = 'if (!localStorage.getItem("altars-of-thariea.heartwood.3")) {' + ''.join(
    'localStorage.setItem(%s, %s);' % (json.dumps(k), json.dumps(json.dumps({'v': 1, 'lessons': {'done': {i: 1 for i in ids(f)}}})))
    for k, f in (('altars-of-thariea.home-isle.3b', 'game/home-isle/lessons.json'), ('altars-of-thariea.mirrormere.3a', 'game/mirrormere/mere_lessons.json'), ('altars-of-thariea.bogmire.3', 'game/bogmire/bog_lessons.json'))) + '}'
# a lesson card that only tells waits for Got it: pressed as a player would, once a second
GOTIT = "setInterval(() => { const b = document.querySelector('.lok'); if (b && !b.classList.contains('gone') && b.offsetParent) b.click(); }, 1000);"
RINGS = ['Ring 1, by the heart', 'Ring 2', 'Ring 3', 'Ring 4', 'Ring 5, by the bark']
size = (412, 915) if PHONE else (1280, 720)
with Wood(SET, size, extra='&lessons', touch=PHONE, mobile=PHONE, init=SEED) as m:
    m.js(LIB); m.js('() => { ' + GOTIT + ' }'); B = lambda code, arg=None: m.js(code, arg)
    m.run(60)
    s = B('() => __B.st()'); C('they arrive at level 8 with 820 XP (from Bogmire Fen; a place by the landing may add 20)', s['level'] == 8 and s['xp'] in (820, 840), s)
    m.shot('growth-%s-01-start.jpg' % SET)
    sites = B('() => __M().growth.sites.map(s => ({ id: s.id, kind: s.kind, n: s.n, x: s.x, z: s.z }))')
    camps = sorted([c for c in sites if c['kind'] == 'lesser'], key=lambda c: c['n'])
    C('seven camp altars', len(camps) == 7, [c['id'] for c in camps])
    # the first camp altar, walked from the start
    w = go(m, camps[0]['x'], camps[0]['z'], 4, camps[0]['id'], 60); R['walks'].append(w)
    B('([x, z]) => __B.approach(x, z)', [camps[0]['x'], camps[0]['z']]); lab = B('() => __B.press()'); B('() => __B.run(2)')
    s = B('() => __B.st()'); C('walking to the first camp altar and pressing its prompt raises it and gives the Acorns and oak leaves', camps[0]['id'] in s['raised'] and s['held'].get('acornsOakLeaves', 0) >= 1, {'pressed': lab, **s})
    m.shot('growth-%s-02-camp1.jpg' % SET); B('() => __B.close()')
    for c in camps[1:]:
        w = go(m, c['x'], c['z'], 4, c['id']); R['walks'].append(w)
        B('([x, z]) => __B.approach(x, z)', [c['x'], c['z']]); B('() => __B.press()'); B('() => __B.run(1)'); B('() => __B.close()')
    s = B('() => __B.st()'); C('every camp altar is walked to and raised', len(s['raised']) == 7, {'raised': s['raised'], 'walks': [w for w in R['walks'] if not w['reached']]})
    places = B('() => __M().growth.places.map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r }))')
    outside = [p for p in places if 'belfry' not in p['name'].lower()]
    for p in outside:
        w = go(m, p['x'], p['z'], max(2, (p['r'] or 6) * 0.3), p['name'], 90); R['walks'].append(w); B('() => __B.run(1)')
        if not w['reached']: print('  not reached', w, flush=True)
    s = B('() => __B.st()'); C('every place outside the ring is found by walking to it', all(p['name'] in s['found'] for p in outside), {'found': s['found'], 'of': [p['name'] for p in outside]})
    Rg = B('() => __B.ring()')
    C('at the high root arch, the line that it is closed (no Vinecall)', s['told'].get('archNoVine') == 1 and not s['arch'], s['told'])
    m.shot('growth-%s-03-arch.jpg' % SET)
    # the Rite of the Rings at the cut trunk, with its own buttons
    T = Rg['trunk']; B('([x, z]) => __B.put(x + 3, z + 2)', [T['x'], T['z']]); B('([x, z]) => __B.approach(x, z, 2.6)', [T['x'], T['z']])
    lab = B('() => __B.press()'); B('() => __B.run(0.3)')
    C('at the cut trunk the prompt reads Begin the rite and opens the rite', (lab or '').startswith('Begin the rite') and B('() => __M().cast.rite.open'), lab)
    m.shot('growth-%s-04-rite.jpg' % SET)
    presses = 0
    for i, name in enumerate(RINGS):
        for g in range(12):
            if B('() => __B.rings()')[i] % 10 == 0: break
            m.pg.click('[aria-label="Turn on %s"]' % name); presses += 1; B('() => __B.run(0.05)')
    time.sleep(3); B('() => __B.run(0.5)')
    s = B('() => __B.st()')
    C('pressing the rite\'s own buttons from the heart out solves it: Rootway to both, for good', 'rings' in s['rites'] and 'rootway' in s['io'] and 'rootway' in s['kore'], {'presses': presses, 'rings': B('() => __B.rings()'), **s})
    C('level 9 by now (camps, places, the rite), and the bar stopped at the great altar', s['level'] == 9, s['level'])
    B('() => __B.close()'); B('() => __B.run(1)')
    # Rootway into the ring at the oldest oak, and out again by the belfry's tree
    trees = {t['id']: t for t in B('() => __B.trees()')}
    oak, bel, lake = trees['oak'], trees['belfry'], trees['lake']
    B('([x, z]) => __B.put(x, z)', [oak['x'] + oak['r'] + 1.2, oak['z']]); B('() => __B.cast("rootway")'); B('() => __B.run(0.3)')
    btns = B('() => __B.rootButtons()')
    C('Rootway cast at the oldest oak opens its chooser, naming the other trees', len(btns) >= 5, btns)
    m.shot('growth-%s-05-rootway.jpg' % SET)
    pick = next((b for b in btns if 'belfry' in b.lower()), None)
    if pick: m.pg.click('#chRoot button:has-text("%s")' % pick.replace('"', '\\"'))
    time.sleep(2.5); B('() => __B.run(1)')
    d = B('() => __B.fromRing()'); C('both come up inside the ring of the oldest trees', d < Rg['r'] - 2, d)
    bp = next(p for p in places if 'belfry' in p['name'].lower())
    B(WALK, [bp['x'], bp['z'], 30, 3]); B('() => __B.run(1)'); s = B('() => __B.st()')
    C('the fallen belfry found from inside', bp['name'] in s['found'], s['found'])
    m.shot('growth-%s-06-belfry.jpg' % SET)
    B('([x, z]) => __B.put(x, z)', [bel['x'] + bel['r'] + 1.2, bel['z']]); B('() => { __M().cast.rootway.cd = 0; }'); B('() => __B.cast("rootway")'); B('() => __B.run(0.3)')
    btns = B('() => __B.rootButtons()'); pick = next((b for b in btns if 'landing' in b.lower()), None)
    if pick: m.pg.click('#chRoot button:has-text("%s")' % pick.replace('"', '\\"'))
    time.sleep(2.5); B('() => __B.run(1)')
    d = B('() => __B.fromRing()'); C('Rootway out again: up by the landing\'s lake, outside the ring', d > Rg['r'] + 2, d)
    # every find (the knife high in the hollow giant: she is set at its height, as riding the updraft up would bring her)
    finds = B('() => __M().growth.finds.filter(f => !f.site).map(f => ({ id: f.id, x: f.x, y: f.y, z: f.z }))'); took = []
    for f in finds:
        B('([x, z]) => __B.put(x + 1.2, z)', [f['x'], f['z']])
        if f['y'] > B('([x, z]) => __M().world.h(x, z)', [f['x'], f['z']]) + 3:
            B('([x, y, z]) => { const p = __M().player; p.pos.set(x + 0.4, y, z + 0.4); p.vy = 0; p.ground = true; for (let i = 0; i < 8; i++) __M().frame(1 / 30); }', [f['x'], f['y'], f['z']])
        else:
            B('([x, z]) => __B.approach(x, z, 0.6, 4)', [f['x'], f['z']])
        B('() => __B.press()'); B('() => __B.run(0.5)'); B('() => __B.close()')
        if f['id'] in B('() => __B.st().taken'): took.append(f['id'])
    C('every find is taken where it lies', len(took) == len(finds), {'took': took, 'of': [f['id'] for f in finds]})
    ga = next(c for c in sites if c['kind'] == 'great')
    B('([x, z]) => __B.put(x + 3, z + 3)', [ga['x'], ga['z']]); B('([x, z]) => __B.approach(x, z, 1.5)', [ga['x'], ga['z']])
    C('the great altar asks for the Knell first (step 4: asks.knell)', any(x['what'] == 'knell' for x in m.js("() => __M().growth.greatState().missing")), m.js("() => __M().growth.greatState().missing"))
    m.js("() => { const G = __M().growth; G.knellCut = true; G.bosses = { ...(G.bosses || {}), knell: 'medium' }; }")      # (the Knell's fight is tests/heartwood/fights_page.py)
    lab = B('() => __B.press()'); time.sleep(8); B('() => __B.run(2)'); m.shot('growth-%s-07-great.jpg' % SET); B('() => __B.close()'); B('() => __B.run(2)')
    s = B('() => __B.st()'); C('lighting the great altar (the Knell cut loose) gives level 10; the edge eases toward Northwood', s['level'] == 10 and s['great'].get('heartwood') and s['eased'], {'pressed': lab, **s})
    e = B('() => { const e = __M().growth.edge; return { fx: e.from.x, fz: e.from.z, x: e.x, z: e.z }; }')
    B('([x, z]) => __B.put(x, z)', [e['fx'] + (e['x'] - e['fx']) * 0.8, e['fz'] + (e['z'] - e['fz']) * 0.8]); B(WALK, [e['x'] + (e['x'] - e['fx']) * 0.2, e['z'] + (e['z'] - e['fz']) * 0.2, 30, 1])
    s = B('() => __B.st()'); C('walking out where the edge eased ends the land (the end card)', s['left'], s)
    m.shot('growth-%s-08-end.jpg' % SET)
    saved = B('() => Object.keys(localStorage).filter(k => /heartwood/.test(k))')
    C('the game is saved in the Heartwood\'s own place in storage', any('heartwood' in k for k in saved), saved)
    met = B('() => [...(__M().lessons.met || [])].filter(id => id.startsWith("hw:"))')
    C('the Heartwood\'s own lessons met on the way (the arrival, the ring, the arch, the trunk, Rootway, inside, the great altar)', all(i in met for i in ('hw:arrive', 'hw:ring', 'hw:arch', 'hw:trunk', 'hw:rootway', 'hw:inside', 'hw:greatLit')), met)
    C('no page errors', not m.errors, m.errors[:5]); R['errors'] = m.errors[:20]
results('growth-' + SET, {**C.out(), **R}); print('passed', C.out()['passed'], 'of', C.out()['of'])
