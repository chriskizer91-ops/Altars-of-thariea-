"""growth.py: Bogmire Fen's growing played through in the page (as Mirrormere's tests/mirrormere/growth.py, and as the node
walk tests/bogmire/headless_test.mjs, but with the page's own moving, drawing and buttons): arrive at level 6; walk to
the first camp altar and press the prompt (#gAct): it is raised and gives the Bog myrtle; raise the other six; find the
seven places; the black mire slows her; the drowned thickets hold her at the surface; pick Reedbreath and press Cast over
the black water, walk on under the thickets into the dark heart; Begin the rite at the ring and solve it with its own
buttons ('Light pole 1'..'7'): Featherfoot to both, level 7; Featherfoot over the mire; take every find; light the great
altar: level 8, the web falls; walk out where the edge eased toward the Heartwood; and the save in the fen's own place in storage.
The game's clock is stepped by hand (1/30 s a step); the walks are not drawn (S.noDraw), the pictures are.
Run in the test browser in wave 2 (Dec 14-15).
  python3 -I tests/bogmire/growth.py laptop     (1280 x 720, mouse)      -> tests/bogmire/results-growth-laptop.json
  python3 -I tests/bogmire/growth.py phone      (412 x 915, touch)       -> tests/bogmire/results-growth-phone.json
  add 'near' (growth.py laptop near) to put her a few metres off each camp and place instead of the long walks (places.py walks them)."""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Fen, Checks, results, WALK
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
NEAR = 'near' in sys.argv[2:]      # (wave 2: put her a few metres off each camp and place instead of the long walks, which places.py makes; to fit the shared browser's turns)
C = Checks(); R = {'setting': SET, 'walks': [], 'near': 'near' in sys.argv[2:]}
LIB = r'''
window.__B = {
  st() { const G = __M().growth, s = G.summary(); return { level: s.level, xp: s.xp, held: s.held, raised: s.raised, found: s.found, taken: s.taken, rites: s.rites, great: s.greatLit, eased: s.eased, left: s.left, prompt: G.ui.promptLabel,
    io: s.learned.io, kore: s.learned.kore }; },
  at() { const p = __M().player.pos; return [p.x, p.z, p.y]; },
  put(x, z) { const M = __M(); M.park(x, z, M.S.camYaw); M.S.noDraw = true; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.S.noDraw = false; },
  run(s, until) { const M = __M(); M.S.noDraw = true; for (let t = 0; t < s; t += 1 / 30) { M.frame(1 / 30); if (until && until()) break; } M.S.noDraw = false; },
  // the last metres by the game's own moving, side-stepping a moment where held
  approach(x, z, within = 1.2, maxS = 14) { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, best = 1e9, since = 0, side = 0, sideT = 0;
    while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < within) break;
      if (d < best - 0.05) { best = d; since = 0; } else since += 1 / 30;
      if (since > 0.5 && sideT <= 0) { side = side === 1 ? -1 : 1; sideT = 0.6; since = 0; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = sideT > 0 ? { [side > 0 ? 'KeyD' : 'KeyA']: true, KeyW: sideT < 0.3 } : { KeyW: true }; sideT -= 1 / 30;
      M.frame(1 / 30); t += 1 / 30; }
    M.input.keys = {}; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.S.noDraw = false; return +Math.hypot(x - p.pos.x, z - p.pos.z).toFixed(2); },
  // hold W toward a spot for some seconds (for the mire's pace): metres a second
  pace(x, z, s) { const M = __M(), p = M.player, a = p.pos.clone(); M.S.noDraw = true; for (let t = 0; t < s; t += 1 / 30) { M.S.camYaw = Math.atan2(x - p.pos.x, z - p.pos.z); M.input.keys = { KeyW: true }; M.frame(1 / 30); }
    M.input.keys = {}; M.S.noDraw = false; return +(a.distanceTo(p.pos) / s).toFixed(2); },
  press() { const b = document.getElementById('gAct'); if (!b || b.classList.contains('gone')) return null; const l = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); b.click(); return l; },      // (wave 2: the label without the laptop's key hint, <small>E</small>)
  close() { for (const sel of ['#gv .gr-x', '#gb .gr-x', '.lv-done', '#gv button[data-a="done"]']) { const b = document.querySelector(sel); if (b && b.offsetParent) { b.click(); return sel; } } try { __M().growth.ui.setClose(); } catch (_) { } return 'setClose'; },
  cast(id) { const M = __M(); M.cast.pick(id); const b = document.getElementById('bCast'); if (b) b.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); },      // (wave 2: the Cast button answers a press (touchstart, mousedown), not a click)
  diving() { return __M().cast.diving(); },
  ringBest() { const l0 = __M().cast.rite.flames(); let best = null;
    for (let m = 0; m < 128; m++) { const l = l0.slice(); for (let k = 0; k < 7; k++) if (m >> k & 1) for (const j of [k - 1, k, k + 1]) l[(j + 7) % 7] = !l[(j + 7) % 7];
      if (l.every(Boolean)) { const n = [...Array(7).keys()].filter(k => m >> k & 1); if (!best || n.length < best.length) best = n; } } return best; },
};'''
size = (412, 915) if PHONE else (1280, 720)
with Fen(SET, size, touch=PHONE, mobile=PHONE) as m:
    m.js(LIB); B = lambda code, arg=None: m.js(code, arg)
    m.run(60)
    s = B('() => __B.st()'); C('they arrive at level 6 with 620 XP (from Mirrormere)', s['level'] == 6 and s['xp'] == 620, s)
    m.shot('growth-%s-01-start.jpg' % SET)
    sites = B('() => __M().growth.sites.map(s => ({ id: s.id, kind: s.kind, n: s.n, x: s.x, z: s.z }))')
    camps = sorted([c for c in sites if c['kind'] == 'lesser'], key=lambda c: c['n'])
    C('seven camp altars', len(camps) == 7, [c['id'] for c in camps])
    # the first camp altar, walked from the start
    w = B(WALK, [camps[0]['x'], camps[0]['z'], 60, 4]); w['to'] = camps[0]['id']; R['walks'].append(w)
    B('([x, z]) => __B.approach(x, z)', [camps[0]['x'], camps[0]['z']]); lab = B('() => __B.press()'); B('() => __B.run(2)')
    s = B('() => __B.st()'); C('walking to the first camp altar and pressing its prompt raises it and gives the Bog myrtle', camps[0]['id'] in s['raised'] and s['held'].get('bogMyrtle', 0) >= 1, {'pressed': lab, **s})
    m.shot('growth-%s-02-camp1.jpg' % SET); B('() => __B.close()')
    for c in camps[1:]:
        if NEAR: B('([x, z]) => __B.put(x, z)', [c['x'] + 5, c['z'] + 5])
        w = B(WALK, [c['x'], c['z'], 240, 4]); w['to'] = c['id']; R['walks'].append(w)
        B('([x, z]) => __B.approach(x, z)', [c['x'], c['z']]); B('() => __B.press()'); B('() => __B.run(1)'); B('() => __B.close()')
    s = B('() => __B.st()'); C('every camp altar is walked to and raised', len(s['raised']) == 7, {'raised': s['raised'], 'walks': [w for w in R['walks'] if not w['reached']]})
    places = B('() => __M().growth.places.map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r }))')
    for p in places:
        if p['name'] == 'The dark heart': continue      # (wave 2: inside the drowned thickets; reached only under the water, checked after the dive)
        if NEAR: B('([x, z]) => __B.put(x, z)', [p['x'] + (max(4, p['r'] * 0.6) if p['r'] else 6), p['z']])
        w = B(WALK, [p['x'], p['z'], 240, max(2, (p['r'] or 6) * 0.3)]); w['to'] = p['name']; R['walks'].append(w); B('() => __B.run(1)')
    s = B('() => __B.st()'); C('every place but the dark heart is found by walking (and swimming) to it', len(s['found']) == len(places) - 1, {'found': s['found'], 'of': [p['name'] for p in places]})
    P = B('() => { const P = __M().marks.P; return { mire: P.mire, heart: P.heart, ring: P.ring, band: [50, 67] }; }')
    mi, H = P['mire'], P['heart']
    B('([x, z]) => __B.put(x, z)', [mi['x'] + mi['r'] + 3, mi['z']]); v = B('([x, z]) => __B.pace(x, z, 2)', [mi['x'] - mi['r'], mi['z']])
    C('in the black mire she is slowed to about a third of her pace', v < 3.5, v)
    import math
    a = 0.35; out = [H['x'] + math.cos(a) * 73, H['z'] + math.sin(a) * 73]; inn = [H['x'] + math.cos(a) * 10, H['z'] + math.sin(a) * 10]
    B('([x, z]) => __B.put(x, z)', out); B(WALK, [inn[0], inn[1], 14, 2])
    d = B('([x, z]) => Math.hypot(__M().player.pos.x - x, __M().player.pos.z - z)', [H['x'], H['z']])
    C('at the surface the drowned thickets hold her outside the band', d > 49.5, d)
    m.shot('growth-%s-03-thickets.jpg' % SET)
    B('() => __B.cast("reedbreath")'); B('() => __B.run(2.5)'); dv = B('() => __B.diving()')
    B(WALK, [H['x'] + math.cos(a) * 44, H['z'] + math.sin(a) * 44, 30, 2]); B('() => __B.run(1)')
    d = B('([x, z]) => Math.hypot(__M().player.pos.x - x, __M().player.pos.z - z)', [H['x'], H['z']])
    C('Reedbreath takes them under, and walking on beneath the thickets she comes into the dark heart', dv and d < 50, {'diving': dv, 'from_middle': d})
    m.shot('growth-%s-04-under.jpg' % SET)
    B('() => __B.run(45, () => __M().growth.summary && !__B.diving())')
    B('([x, z]) => __B.put(x + 3, z + 3)', [P['ring']['x'], P['ring']['z']]); B('([x, z]) => __B.approach(x, z, 2.5)', [P['ring']['x'], P['ring']['z']])
    lab = B('() => __B.press()'); B('() => __B.run(0.3)')
    C('at the ring the prompt reads Begin the rite and opens the rite', lab == 'Begin the rite' and B('() => __M().cast.rite.open'), lab)
    m.shot('growth-%s-05-rite.jpg' % SET)
    s = B('() => __B.st()'); C('come up out of the water onto the dark heart, it is found too (every place found)', len(s['found']) == len(places), s['found'])
    best = B('() => __B.ringBest()') or []
    for k in best:
        m.pg.click('[aria-label="Light pole %d"]' % (k + 1)); B('() => __B.run(0.1)')
    time.sleep(3); B('() => __B.run(0.5)')
    s = B('() => __B.st()')
    C('pressing the rite\'s own buttons solves it: Featherfoot to both, the rush-lights given', 'rushlights' in s['rites'] and 'featherfoot' in s['io'] and 'featherfoot' in s['kore'] and s['held'].get('rushLights', 0) >= 1, {'presses': best, **s})
    C('level 7 by now (camps, places, the rite)', s['level'] == 7, s['level'])
    B('() => __B.close()')
    B('([x, z]) => __B.put(x, z)', [mi['x'] + mi['r'] + 3, mi['z']]); B('() => __B.cast("featherfoot")'); B('() => __B.run(0.3)'); v = B('([x, z]) => __B.pace(x, z, 1.5)', [mi['x'] - mi['r'], mi['z']])
    C('with Featherfoot the mire bears her at her own pace', v > 5, v)
    finds = B('() => __M().growth.finds.filter(f => !f.site).map(f => ({ id: f.id, x: f.x, z: f.z, under: !!f.under }))'); took = []
    for f in finds:
        B('() => __B.run(41, () => !__B.diving())')
        if f['under']:
            for k in range(8):
                ox, oz = math.cos(k * 0.785) * 6, math.sin(k * 0.785) * 6
                B('([x, z]) => __B.put(x, z)', [f['x'] + ox, f['z'] + oz]); B('() => { __M().cast.field.cd = {}; __B.cast("reedbreath"); __B.run(3); }')
                if B('([x, z]) => __B.approach(x, z, 0.8, 10)', [f['x'], f['z']]) < 0.9: break
        else:
            B('([x, z]) => __B.put(x + 1.5, z)', [f['x'], f['z']]); B('([x, z]) => __B.approach(x, z, 0.6, 4)', [f['x'], f['z']])
        l = B('() => __B.press()'); B('() => __B.run(0.5)'); B('() => __B.close()')
        if f['id'] in B('() => __B.st().taken'): took.append(f['id'])
    C('every find is taken where it lies', len(took) == len(finds), {'took': took, 'of': [f['id'] for f in finds]})
    ga = next(c for c in sites if c['kind'] == 'great')
    # (step 4, wave 2: the great altar asks for the Lantern Choir cut loose first; the fight is tests/bogmire/fights_page.py: here
    # it is cut loose as the won gate would, at Medium)
    C('the great altar asks for the Lantern Choir first', any(x['what'] == 'choir' for x in m.js("() => __M().growth.greatState().missing")), m.js("() => __M().growth.greatState().missing"))
    m.js("() => { const G = __M().growth; G.choirCut = true; G.bosses = { ...(G.bosses || {}), choir: 'medium' }; }")
    B('() => __B.run(41, () => !__B.diving())'); B('([x, z]) => __B.put(x + 3, z + 3)', [ga['x'], ga['z']]); B('([x, z]) => __B.approach(x, z, 1.5)', [ga['x'], ga['z']])
    lab = B('() => __B.press()'); time.sleep(8); B('() => __B.run(2)'); m.shot('growth-%s-06-great.jpg' % SET); B('() => __B.close()'); B('() => __B.run(2)')
    s = B('() => __B.st()'); C('lighting the great altar gives level 8; the edge eases toward the Heartwood', s['level'] == 8 and s['great'].get('bogmire') and s['eased'], {'pressed': lab, **s})
    C('the web over the dark heart falls', B('() => { const h = __M().marks.heart; return h.web === false || h.webK < 1; }'))
    e = B('() => { const e = __M().growth.edge; return { fx: e.from.x, fz: e.from.z, x: e.x, z: e.z }; }')
    B('([x, z]) => __B.put(x, z)', [e['fx'] + (e['x'] - e['fx']) * 0.8, e['fz'] + (e['z'] - e['fz']) * 0.8]); B(WALK, [e['x'] + (e['x'] - e['fx']) * 0.2, e['z'] + (e['z'] - e['fz']) * 0.2, 30, 1])
    s = B('() => __B.st()'); C('walking out where the edge eased ends the land (the end card)', s['left'], s)
    m.shot('growth-%s-07-end.jpg' % SET)
    saved = B('() => Object.keys(localStorage).filter(k => /bogmire/.test(k))')
    C('the game is saved in the fen\'s own place in storage', any('bogmire' in k for k in saved), saved)
    C('no page errors', not m.errors, m.errors[:5]); R['errors'] = m.errors[:20]
results('growth-' + SET, {**C.out(), **R}); print('passed', C.out()['passed'], 'of', C.out()['of'])
