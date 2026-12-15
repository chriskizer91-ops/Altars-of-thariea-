"""playthrough.py: the Stormwall's step 3 played through on the page, by its own keys and buttons where a player would
use them, with pictures at each moment that matters. The same run as tests/stormwall/headless.mjs (which ran it in node,
24 of 24, with nothing drawn), here in a real browser so the pictures can be looked at:
  1. the landing on the causeway at low tide: level 13, the chapter card, the first lesson      (picture)
  2. walking: W held 3 s
  3. the sheer rock at the sea stack's foot: no climb without Ivyhold; with it she climbs       (picture mid-climb)
  4. Thistledown's glide off the cliffs: the sink with it and without it                       (picture in the air)
  5. every camp altar raised by its prompt                                                   (picture of the first)
  6. every find: "Take the ..." and taken
  7. every named place found
  8. the lighthouse roof: "Begin the rite", the Lamp Room panel, the prisms turned by the panel's own buttons until
     the beam goes out to sea; Ivyhold learned                                               (pictures: panel, answered)
  9. level 14, the great altar on the stack: "Light the great altar", lit, level 15          (picture of the lit altar)
 10. out past the eased border to the north-west: the end card; "Sail on" stores the journey for Frostcrown Peaks
                                                                                            (picture of the end card)
The game's clock is stepped by hand (1/30 s a step) and the walking is not drawn (S.noDraw); the pictures are drawn.
Pictures go to /home/claude/work/stormwall/shots/ (STORM_SHOTS). Writes tests/stormwall/results-playthrough-<setting>.json.
WRITTEN Dec 14, 2026, NOT YET RUN (no browser that draws 3D here).
    python3 -I tests/stormwall/playthrough.py laptop      (1280 x 720, mouse)
    python3 -I tests/stormwall/playthrough.py phone       (412 x 915, touch; fewer pictures)"""
import json, math, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Storm
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'; PHONE = SET == 'phone'
res = {'setting': SET, 'checks': [], 'shots': [], 'log': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, json.dumps(got)[:300] if got is not None else '', flush=True)

LIB = r'''
window.__S = {
  run(n) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; },
  stand(x, z, y, yaw = 0) { const M = __M(), p = M.player; M.park(x, z, yaw); if (y != null) p.pos.y = y; p.vy = 0; p.ground = true; M.ally.pos.set(x + 1.5, y != null ? y : M.world.h(x + 1.5, z), z); M.S.snap = true; },
  label() { return __M().growth.ui.promptLabel || ''; },
  learned() { const s = __M().growth.st; return { io: [...s.witches.io.learned], kore: [...s.witches.kore.learned] }; },
  setLearned(o) { const s = __M().growth.st; s.witches.io.learned = o.io; s.witches.kore.learned = o.kore; },
  drop(id) { const s = __M().growth.st; for (const w of ['io', 'kore']) s.witches[w].learned = s.witches[w].learned.filter(x => x !== id); },
  add(id) { const s = __M().growth.st; for (const w of ['io', 'kore']) if (!s.witches[w].learned.includes(id)) s.witches[w].learned.push(id); },
  // a face rising more than 1.5 m in 1 m, near the sea stack's foot (as headless.mjs finds it)
  sheer() { const M = __M(), W = M.world, g = M.marks.P.great;
    for (let r = 25; r < 70; r += 1) for (let a = 0; a < 64; a++) { const x = g.x + Math.cos(a / 64 * 2 * Math.PI) * r, z = g.z + Math.sin(a / 64 * 2 * Math.PI) * r, h = W.h(x, z);
      if (h < W.wlAt(x, z) + 0.5) continue;
      for (let b = 0; b < 16; b++) { const yaw = b / 16 * 2 * Math.PI, dx = Math.sin(yaw), dz = Math.cos(yaw), h1 = W.h(x + dx, z + dz), h3 = W.h(x + dx * 3, z + dz * 3), hb = W.h(x - dx * 1.5, z - dz * 1.5);
        if (h1 - h > 1.6 && h3 - h > 4 && Math.abs(hb - h) < 0.8) return { x, z, h, yaw, rise: h1 - h }; } }
    return null; },
  sea() { const M = __M(), W = M.world, L = M.marks.P.lighthouse;
    for (let r = 60; r < 400; r += 10) for (let a = 0; a < 36; a++) { const x = L.x + Math.cos(a / 36 * 2 * Math.PI) * r, z = L.z + Math.sin(a / 36 * 2 * Math.PI) * r;
      if (W.wallDist(x, z) > 80 && W.h(x, z) < W.wlAt(x, z) - 3) return [x, z]; }
    return null; },
  sink([x, z, soar]) { const M = __M(), p = M.player, W = M.world; p.pos.set(x, W.wlAt(x, z) + 60, z); p.ground = false; p.soar = soar; p.vy = 0; p.flyV = null; p.leapUsed = true; M.input.jump = false; M.input.keys = { Space: true };
    this.run(45); const v = p.vy; M.input.keys = {}; return v; },
};'''

with Storm(SET, (412, 915) if PHONE else (1280, 720), touch=PHONE, mobile=PHONE, extra='&fresh&lessons') as m:
    res['load_s'] = round(m.load, 1); m.js(LIB)
    J = lambda code, a=None: m.js(code, a)
    def shot(name, always=False):
        if PHONE and not always: return
        f = '%s-%02d-%s.jpg' % (SET, len(res['shots']) + 1, name); m.shot(f, 4); res['shots'].append(f)
    def press(sel):
        m.pg.wait_for_selector(sel, state='visible', timeout=20000)
        (m.pg.tap if PHONE else m.pg.click)(sel); time.sleep(0.2)
    def act():      # the prompt's own button (#gAct), as a player presses it: tapped on the phone, E on the laptop
        if PHONE: press('#gAct')
        else: m.pg.keyboard.press('e')
        m.run(6)

    # 1. the landing
    m.run(30); st = J('() => { const M = __M(), p = M.player, s = M.marks.start; return { d: Math.hypot(p.pos.x - s.x, p.pos.z - s.z), level: M.growth.st.level, xp: M.growth.st.xp }; }')
    check('lands on the causeway at level 13', st['d'] < 3 and st['level'] == 13, st); shot('landing', True)
    m.run(90); check('a lesson shows at the landing', J('() => !!(__M().lessons && __M().lessons.cur)'), J('() => __M().lessons && __M().lessons.cur && __M().lessons.cur.id'))
    # 2. walking
    p0 = J('() => [__M().player.pos.x, __M().player.pos.z]'); m.pg.keyboard.down('w'); m.run(90); m.pg.keyboard.up('w'); m.run(8)
    p1 = J('() => [__M().player.pos.x, __M().player.pos.z]'); d = math.hypot(p1[0] - p0[0], p1[1] - p0[1]); check('walks with W', d > 10, round(d, 1))
    # 3. the sheer rock and Ivyhold
    sp = J('() => __S.sheer()'); keep = J('() => __S.learned()')
    if not sp: check('a sheer face to test on', False, None)
    else:
        bx, bz = sp['x'] - math.sin(sp['yaw']) * 0.6, sp['z'] - math.cos(sp['yaw']) * 0.6
        J('() => __S.drop("ivyhold")'); J('(a) => __S.stand(a[0], a[1], null, a[2])', [bx, bz, sp['yaw']]); m.run(6)
        y0 = J('() => __M().player.pos.y'); m.pg.keyboard.down('w'); m.run(75); m.pg.keyboard.up('w'); up1 = J('() => __M().player.pos.y') - y0
        check('no climbing the sheer rock without Ivyhold', up1 < 1.5, {'rise': round(sp['rise'], 2), 'up': round(up1, 2)})
        J('() => __S.add("ivyhold")'); J('(a) => __S.stand(a[0], a[1], null, a[2])', [bx, bz, sp['yaw']]); m.run(6)
        y0 = J('() => __M().player.pos.y'); m.pg.keyboard.down('w'); m.run(40); shot('ivyhold-climbing'); m.run(35); m.pg.keyboard.up('w'); up2 = J('() => __M().player.pos.y') - y0
        check('with Ivyhold she climbs it', up2 > 3, round(up2, 2)); J('(k) => { __S.setLearned(k); __M().S.climbed = false; }', keep)
    # 4. Thistledown
    sea = J('() => __S.sea()')
    if sea:
        a = [J('(a) => __S.sink(a)', [sea[0], sea[1], False]), J('(a) => __S.sink(a)', [sea[0], sea[1], True])]
        J('() => __S.drop("thistledown")'); b = [J('(a) => __S.sink(a)', [sea[0], sea[1], False]), J('(a) => __S.sink(a)', [sea[0], sea[1], True])]; J('(k) => __S.setLearned(k)', keep)
        check('Thistledown: plain glide sinks slower', abs(a[0]) < abs(b[0]) - 0.5, [round(a[0], 2), round(b[0], 2)])
        check('Thistledown: soaring glide sinks slower', abs(a[1]) < abs(b[1]) - 0.5, [round(a[1], 2), round(b[1], 2)])
        J('() => { const M = __M(), p = M.player, L = M.marks.P.lighthouse; p.pos.set(L.x + 30, M.world.h(L.x + 30, L.z) + 25, L.z); p.ground = false; p.soar = true; p.vy = 0; p.leapUsed = true; M.input.keys = { Space: true }; M.S.camYaw = -Math.PI / 2; M.S.snap = true; }')
        m.run(15); shot('gliding-by-the-lighthouse'); J('() => { __M().input.keys = {}; }')
    else: check('a stretch of open sea to glide over', False)
    # 5. camp altars
    sites = J('() => __M().growth.sites.filter(s => s.kind === "lesser").map(s => [s.x, s.z, s.y, s.id])'); raised = 0
    for i, (x, z, y, sid) in enumerate(sites):
        J('(a) => __S.stand(a[0] + 1, a[1], a[2], 0)', [x, z, y]); m.run(10)
        if J('() => __S.label()') == 'Raise the camp altar':
            act(); raised += J('(id) => __M().growth.sites.find(s => s.id === id).raised ? 1 : 0', sid)
            if i == 0: m.run(30); shot('camp-altar-raised')
    check('every camp altar raised by its prompt', raised == len(sites), [raised, len(sites)])
    # 6. finds
    finds = J('() => __M().growth.finds.filter(f => !f.site && !__M().growth.taken.has(f)).map(f => [f.x, f.y, f.z, f.id])'); took = []
    for x, y, z, fid in finds:
        J('(a) => __S.stand(a[0] + 0.8, a[2], a[1] + 0.05, 0)', [x, y, z]); m.run(10)
        if J('() => __S.label()').startswith('Take the'): act(); took.append(fid)
    check('every find taken', len(took) == len(finds), {'took': took, 'of': len(finds)})
    # 7. places
    places = J('() => __M().growth.places.map(l => [l.x, l.z, l.name, !!l.under])'); found = 0
    for x, z, name, under in places:
        J('(a) => __S.stand(a[0], a[1], a[2] ? __M().world.wlAt(a[0], a[1]) - 3 : null, 0)', [x, z, under]); m.run(12); found += J('(n) => __M().growth.found.has(n) ? 1 : 0', name)
    check('every named place found', found == len(places), [found, len(places)])
    # 8. the rite
    at = J('() => { const a = __M().cast.rite.at; return [a.x, a.y, a.z]; }')
    J('(a) => __S.stand(a[0] + 1.5, a[2], a[1] + 0.1, 0)', at); m.run(12)
    check('on the roof: "Begin the rite"', J('() => __S.label()') == 'Begin the rite', J('() => __S.label()'))
    shot('lighthouse-roof'); act(); m.run(10)
    check('the Lamp Room panel opens', J('() => __M().cast.rite.open'))
    shot('lamp-room-panel', True)
    best = J('''() => { const R0 = __M().cast.rite, cur = R0.faces.slice(); let best = null;
      // the rite's own rule, read through its summary: try each set of turns from where the prisms stand
      const ans = f => { R0.setFaces(f); const s = R0.summary(); return s.ends === 'sea' && s.visits.length === 4; };
      for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) for (let c = 0; c < 8; c++) for (let d = 0; d < 8; d++) {
        const f = [(cur[0] + a) % 8, (cur[1] + b) % 8, (cur[2] + c) % 8, (cur[3] + d) % 8], n = a + b + c + d; if ((!best || n < best.n) && ans(f)) best = { n, p: [a, b, c, d] }; }
      R0.setFaces(cur); return best; }''')
    presses = 0
    if best:
        for k in range(4):
            for _ in range(best['p'][k]):
                if J('() => __M().cast.rite.solved'): break
                m.pg.get_by_role('button', name='Turn prism %d' % (k + 1)).click() if not PHONE else m.pg.get_by_role('button', name='Turn prism %d' % (k + 1)).tap()
                presses += 1; time.sleep(0.05)
    m.run(6); shot('lamp-room-answered', True)
    check('the rite answered by the panel\'s buttons', J('() => (__M().growth.st.rites || []).includes("lampRoom")'), {'presses': presses, 'faces': J('() => __M().cast.rite.faces')})
    check('both witches learn Ivyhold', J('() => ["io", "kore"].every(w => __M().growth.st.witches[w].learned.includes("ivyhold"))'))
    time.sleep(3); m.run(10); check('the panel closes and play goes on', J('() => !__M().cast.rite.open && !__M().S.hold'))
    # 9. level 14 and the great altar
    J('() => { const G = __M().growth; if (G.st.level < 14) G.quickLevel(); }'); check('level 14', J('() => __M().growth.st.level') >= 14, J('() => __M().growth.st.level'))
    g = J('() => { const g = __M().growth.great; return [g.x, g.y, g.z]; }'); J('(a) => __S.stand(a[0] + 3, a[2], a[1], 0)', g); m.run(12)
    if J('() => __S.label()') == 'Stand your candles': act(); m.run(10)
    # step 4: the great altar waits for the Wrecklight (storm_levels.json asks.wrecklight); beaten here as storm_fight.js's
    # finish does (this page has no &fights: the fight itself is fights_page.py's)
    check('step 4: before the Wrecklight is beaten the great altar waits for it', J('() => /The Wrecklight must be beaten first/.test(__M().growth.greatLine()) && !__M().growth.greatState().canLight'), J('() => __M().growth.greatLine()'))
    J("() => { const G = __M().growth; G.wrecklightBeaten = true; G.bosses = { ...(G.bosses || {}), wrecklight: 'medium' }; }"); m.run(10)
    check('"Light the great altar"', J('() => __S.label()') == 'Light the great altar', J('() => __S.label()'))
    J('() => { __M().growth.fast = false; }'); act()
    for _ in range(120):
        if J('() => !!__M().growth.st.great.stormwall && !__M().growth.lighting'): break
        m.step(2); time.sleep(0.2)
    m.step(30); shot('great-altar-lit', True)
    check('the great altar lit: level 15', J('() => !!__M().growth.st.great.stormwall && __M().growth.st.level === 15'), J('() => __M().growth.st.level'))
    if J('() => !!document.querySelector(\'#gb [data-a="done"]\')'): press('#gb [data-a="done"]')
    # 10. the way out
    J('''() => { const M = __M(), G = M.growth, e = G.edge, ux = (e.x - e.from.x) / e.r, uz = (e.z - e.from.z) / e.r; let x = e.x, z = e.z, n = 0;
      while (M.world.wallDist(x, z) > -10 && n++ < 200) { x += ux * 2; z += uz * 2; } M.park(x, z, Math.atan2(ux, uz)); M.player.pos.y = Math.max(M.player.pos.y, M.world.wlAt(x, z) - 0.9); }''')
    m.run(20); check('the end card shows past the border', J('() => !!document.getElementById("gEnd")'))
    shot('end-card', True)
    press('#gEndSail'); time.sleep(1)
    j = J('() => JSON.parse(localStorage.getItem("altarsOfThariea.journey") || "null")')
    check('Sail on: the journey stored for Frostcrown Peaks', bool(j and j.get('to') == 'frostcrown' and j['carried'].get('from') == 'stormwall'), j and {'to': j.get('to'), 'from': j['carried'].get('from'), 'lands': j['carried'].get('lands')})
    shot('ship-card', True)
    res['errors'] = m.errors[:20]; res['requests'] = m.requests[:10]
    check('no page errors, nothing fetched from the internet', not m.errors and not m.requests, {'errors': m.errors[:3], 'requests': m.requests[:3]})
res['when'] = time.strftime('%Y-%m-%d %H:%M'); res['pass'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-playthrough-%s.json' % SET), 'w'), indent=1)
print('%d of %d' % (res['pass'], res['of'])); sys.exit(0 if res['pass'] == res['of'] else 1)
