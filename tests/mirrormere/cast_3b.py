"""cast_3b.py: Mirrormere step 3 stage B, checked on the page, Laptop setting (1280 x 720, mouse and keys): played through
by the game's own moving (the witches walk, swim and walk on the water with the page's own movement; checks.py's walker,
as growth.py uses it) and the page's own controls (the chooser beside Cast, F to cast, the prompt, the rite's Turn buttons,
Gear, Your altar). In order:
  arrive; open the chooser; cast Crescent Blades (first form, 3 blades); raise camp altar 1 and set the Pearls; cast
  Crescent Blades again (full form, 5), Undertow and Silverleaf Salve; Moonstep from the water's edge across to the drowned
  island on foot; the great altar's line names the rite; Moonstep ending over deep water (she swims); swim to the standing
  stones: the prompt, the rite's panel, solve it with its Turn buttons (Reedbreath to both, its XP); swim out over the
  drowned village and cast Reedbreath: sink, the bed, the village found, take the Heron skull; wait for Reedbreath to
  gather again; dive under the great altar's water and take the Lily-pad jar; reach level 5 round the lake (camp altars and
  places, nearest first, as growth.py); set the level 5 altar; light the great altar (the rite done); then reopen the page:
  the saved game has the rite done and Reedbreath, and its stones stay answered.
The game's clock is stepped by hand (1/30 s a step); the walks are not drawn (S.noDraw), the pictures are.
  python3 -I tests/mirrormere/cast_3b.py      writes tests/mirrormere/results-cast-3b.json and pictures in
                                              docs/mirrormere/step-3b/screenshots/ (laptop-NN-*.jpg)"""
import json, math, os, re, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SHOTS = os.environ.get('ALTARS_SHOTS') or os.path.join(REPO, 'docs', 'mirrormere', 'step-3b', 'screenshots'); os.makedirs(SHOTS, exist_ok=True)      # (look pass 4: ALTARS_SHOTS and ALTARS_RES_TAG keep stage B's record as it is)
LV = json.load(open(os.path.join(REPO, 'game', 'mirrormere', 'mere_levels.json')))
L5 = 420 + LV['bars']['5']
WALK = re.search(r"WALK = r'''(.*?)'''", open(os.path.join(HERE, 'kore_swim.py')).read(), re.S).group(1)
LIB = re.search(r"LIB = r'''(.*?)'''", open(os.path.join(HERE, 'growth.py')).read(), re.S).group(1)
MORE = r'''
window.__C = {
  S() { const M = __M(), G = M.growth, C = M.cast, p = M.player; return { ...C.summary(), level: G.st.level, xp: G.st.xp, rites: [...G.st.rites], learnedIo: [...G.st.witches.io.learned], learnedKore: [...G.st.witches.kore.learned],
    found: [...G.found], taken: [...G.taken].map(f => f.id), y: +p.pos.y.toFixed(2), ay: +M.ally.pos.y.toFixed(2), ground: p.ground, wl: M.world.wlAt(p.pos.x, p.pos.z), bed: +M.world.h(p.pos.x, p.pos.z).toFixed(2),
    gap: +Math.hypot(p.pos.x - M.ally.pos.x, p.pos.z - M.ally.pos.z).toFixed(2), prompt: G.ui.promptLabel, line: G.greatLine(), ev: (G.evLog || []).map(e => e.n) }; },
  // wait in the game's own time, not drawn (as a player stands still)
  wait(s) { const M = __M(); M.S.noDraw = true; for (let i = 0; i < s * 30; i++) M.frame(1 / 30); M.S.noDraw = false; },
  // the last metres under the water: W held toward the spot (no Jump: Jump would rise), side-steps if held
  under(x, z, within = 0.9, maxS = 14) { return __G.approach(x, z, within, maxS); },
  // on the water with Moonstep: walk with W toward the spot (no Jump), recording how high her feet are
  moonwalk(x, z, maxS = 40) { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, lowest = 1e9, overDeep = 0, swam = 0, reached = false;
    while (t < maxS) { const dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < 3) { reached = true; break; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
      const wl = W.wlAt(p.pos.x, p.pos.z), deep = W.h(p.pos.x, p.pos.z) < wl - 0.9; if (deep) { overDeep += 1 / 30; lowest = Math.min(lowest, p.pos.y - wl); if (p.pos.y < wl - 0.5) swam += 1 / 30; } }
    M.input.keys = {}; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.S.noDraw = false;
    return { reached, seconds: +t.toFixed(1), overDeepSeconds: +overDeep.toFixed(1), lowestOverDeep: +lowest.toFixed(2), swamSeconds: +swam.toFixed(1), moonLeft: +M.cast.field.moon.toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)] }; },
  // a picture's camera: beside her, a little in front, looking at her chest
  side(d = 4.2, up = 1.6, a = 1.0, look = 1.25) { const M = __M(), p = M.player.pos, y = M.player.yaw, ang = y + a; M.S.freeCam = { pos: [p.x + Math.sin(ang) * d, p.y + up, p.z + Math.cos(ang) * d], look: [p.x + Math.sin(y) * 1.2, p.y + look, p.z + Math.cos(y) * 1.2] }; },
  free() { __M().S.freeCam = null; __M().S.snap = true; },
};'''
res = {'setting': 'laptop', 'checks': [], 'walks': [], 'shots': []}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else json.dumps(got)[:500], flush=True)

with Mere('laptop', (1280, 720), extra='&fresh') as m:
    res['load'] = round(m.load, 1)
    m.js(LIB); m.js(MORE)
    J = lambda code, *a: m.js(code, (a[0] if len(a) == 1 else list(a)) if a else None)
    n = [0]
    def shot(name, settle=4):
        n[0] += 1; f = 'laptop-%02d-%s.jpg' % (n[0], name); m.shot(os.path.join(SHOTS, f), settle); res['shots'].append(f); print('shot', f, flush=True); return f
    def still(name):
        n[0] += 1; f = 'laptop-%02d-%s.jpg' % (n[0], name); m.pg.screenshot(path=os.path.join(SHOTS, f), type='jpeg', quality=88, timeout=180000); res['shots'].append(f); print('shot', f, flush=True); return f
    def C(): return J('() => __C.S()')
    def prompt(): return J('() => __M().growth.ui.promptLabel')
    def toasts(): return J('() => [...(window.__toasts || []), ...__M().growth.toastQ.map(q => q[0])]')
    J('''() => { const G = __M().growth, t0 = G.p.toast; window.__toasts = []; G.p.toast = (m, ms) => { window.__toasts.push(m); t0(m, ms); }; }''')
    def walk(x, z, what, maxS=240):
        r = m.js(WALK, [x, z, maxS]); r.pop('samples', None); r['what'] = what; res['walks'].append(r); J('() => __G.run(8)')
        print('walk', what, {k: r[k] for k in ('reached', 'seconds', 'swimSeconds', 'jumps', 'koreGapEnd')}, flush=True); return r
    def tap(sel):
        m.pg.wait_for_selector(sel, state='visible', timeout=20000); m.pg.click(sel); time.sleep(0.2)
    def key(k): m.pg.keyboard.press(k); time.sleep(0.1)
    def act(expect):
        p = prompt(); ok = p == expect
        if ok: tap('#gAct')
        J('() => __G.run(4)'); return ok, p
    def pick_in_chooser(sid):
        opened = J("() => !!document.getElementById('spellList')")
        if not opened: tap('#castKeys')
        tap('#spellList [data-sp="%s"]' % sid); m.step(1)
        return J('() => __M().cast.current()') == sid
    def face_island():
        J('() => { const M = __M(), I = M.marks.P.island, p = M.player; M.S.camYaw = Math.atan2(I.x - p.pos.x, I.z - p.pos.z); p.yaw = M.S.camYaw; M.S.snap = true; }')

    # ---------------------------------------------------------------- 1. arriving: the chooser and Home Isle's spells
    J('() => __G.run(20)'); face_island()
    s = C()
    check('arrives at level 4 with 436 XP; Io\'s chooser: %s' % ', '.join(s['io']), s['level'] == 4 and s['xp'] == 436 and s['io'] == ['starbolt', 'moonwell', 'brambleCradle', 'crescentBlades', 'lunarMend', 'silverleafSalve', 'lanternSight', 'moonstep', 'starfold'], [s['level'], s['xp'], s['io']])
    check('Kore\'s chooser: %s' % ', '.join(s['kore']), s['kore'] == ['jestSparks', 'mirage', 'galeKnot', 'lanternSight', 'moonstep', 'starfold', 'threadbridge'], s['kore'])
    check('the Cast button and the chooser are on the page (the keys line on a laptop: "F cast · ... · V next")', J("() => !!document.getElementById('bCast') && !!document.getElementById('bSpell') && document.getElementById('castKeys').textContent.startsWith('F cast')"), J("() => document.getElementById('castKeys').textContent"))
    tap('#castKeys'); m.step(2)
    rows = J("() => [...document.querySelectorAll('#spellList button')].map(b => b.innerText.replace(/\\n/g, ' · '))")
    check('the chooser opens (a short list, each with where it comes from): ' + ' | '.join(rows), len(rows) == 9 and any('Crescent Blades · first form' in r for r in rows), rows)
    J('() => __G.quiet()'); J('() => { const M = __M(); M.S.camPitch = 0.3; }'); shot('chooser-open', 3)
    ok = pick_in_chooser('crescentBlades'); check('Crescent Blades picked in the chooser', ok)
    face_island(); J('() => __G.run(2)')
    key('f'); J('() => __M().frame(1 / 30)')
    s = C(); bl = J("() => (__M().cast.fx.find(f => f.kind === 'blades') || {}).n")
    check('F casts it: Crescent Blades in first form: 3 moon blades', s['events'] and s['events'][-1]['id'] == 'crescentBlades' and s['events'][-1]['form'] == 'first' and bl == 3, [s['events'][-1:], bl])
    J('() => { for (let i = 0; i < 9; i++) __M().frame(1 / 30); __C.side(4.0, 1.5, 0.9); }'); shot('crescent-blades-first-form-3', 2)
    J('() => __C.free()')
    t = [x for x in toasts() if x.startswith('Io casts Crescent Blades')]
    check('its first time, one line says what it is and its form: ' + (t[0] if t else '?'), t and ('first form: moon blades: 3; full form: moon blades: 5' in t[0] or 'first form: 3 moon blades (5 in full form)' in t[0]), toasts()[-3:])
    J('() => __G.run(30)')

    # ---------------------------------------------------------------- 2. the Pearls set: Crescent Blades in full form, Undertow, Silverleaf Salve
    x, z = J('() => __G.front(__G.site("mirrormere-camp-1"), 2.0)')
    walk(x, z, 'camp altar 1'); J('([x, z]) => __G.approach(x, z, 0.5)', x, z); J('() => { const s = __G.site("mirrormere-camp-1"); __G.face(s.x, s.z); __G.run(8); }')
    ok, p = act('Raise the camp altar'); J('() => __G.run(60)'); check('camp altar 1 raised by its prompt (the Pearls given)', ok and J('() => __M().growth.st.held.pearls === 1'), p)
    tap('#bGear'); m.step(1); time.sleep(0.4); tap('[data-gv="open"]'); time.sleep(1.0)
    lp = J('() => { const G = __M().growth, s = G.st; return s.plan.pieces.find(id => G.A.pieceLearned(s, id)) || s.plan.pieces[0]; }')
    tap('#gv [data-v="toggle"][data-id="%s"]' % lp); time.sleep(0.3); tap('#gv [data-v="toggle"][data-id="pearls"]'); time.sleep(0.4)
    tap('#gv .top [data-v="back"]'); time.sleep(0.3); tap('.gr-x'); m.step(2); J('() => __G.run(8)')
    ok, p = act('Set my altar'); m.pg.wait_for_selector('#gb .grew', timeout=30000); time.sleep(0.3); tap('#gb [data-a="done"]'); m.step(3)
    s = C(); check('the Pearls set at camp altar 1 (Gear, Your altar, Set my altar): Io\'s chooser adds Undertow; Kore\'s too', 'undertow' in s['io'] and 'undertow' in s['kore'], [s['io'], s['kore']])
    face_island(); J('() => __G.run(4)')
    pick_in_chooser('crescentBlades'); key('f'); J('() => __M().frame(1 / 30)')
    s = C(); bl = J("() => (__M().cast.fx.find(f => f.kind === 'blades') || {}).n")
    check('Crescent Blades now in full form (the Pearls set: "use its spell right away"): 5 moon blades', s['events'][-1]['form'] == 'full' and bl == 5, [s['events'][-1:], bl])
    J('() => { for (let i = 0; i < 9; i++) __M().frame(1 / 30); __C.side(4.0, 1.5, 0.9); }'); shot('crescent-blades-full-form-5', 2)
    J('() => { for (let i = 0; i < 24; i++) __M().frame(1 / 30); __C.side(5.5, 1.8, 1.2, 1.0); }'); shot('crescent-blades-flying', 1)
    J('() => { __C.free(); __G.run(40); }')
    pick_in_chooser('undertow'); face_island(); key('f'); J('() => { for (let i = 0; i < 4; i++) __M().frame(1 / 30); }')
    s = C(); check('Undertow cast (a bolt in Tide)', s['events'][-1]['id'] == 'undertow' and J('() => __M().cast.bolts.list.length') >= 1, s['events'][-1:])
    J('() => __C.side(6.5, 2.2, 0.7, 1.0)'); shot('undertow', 1)
    J('() => { __C.free(); __G.run(30); }')
    pick_in_chooser('silverleafSalve'); key('f'); J('() => { for (let i = 0; i < 10; i++) __M().frame(1 / 30); }')
    s = C(); check('Silverleaf Salve cast (first form: one ring)', s['events'][-1]['id'] == 'silverleafSalve' and s['events'][-1]['form'] == 'first', s['events'][-1:])
    J('() => __C.side(4.6, 1.6, 0.8, 1.2)'); shot('silverleaf-salve-first-form', 2)
    J('() => { __C.free(); __G.run(30); }')

    # ---------------------------------------------------------------- 3. Moonstep across the Mirror to the drowned island
    edge = J('''() => { const M = __M(), W = M.world, s = W.SPAWN, I = M.marks.P.island, L = Math.hypot(I.x - s.x, I.z - s.z); let at = null;
      for (let t = 0; t < L; t += 0.5) { const x = s.x + (I.x - s.x) * t / L, z = s.z + (I.z - s.z) * t / L; if (W.h(x, z) < W.wlAt(x, z) - 0.9) { at = [s.x + (I.x - s.x) * (t - 2) / L, s.z + (I.z - s.z) * (t - 2) / L, t]; break; } }
      return { at, I: [I.x, I.z], near: [I.x + (s.x - I.x) / L * I.r, I.z + (s.z - I.z) / L * I.r] }; }''')
    J('() => { const M = __M(), s = M.world.SPAWN; M.park(s.x, s.z, s.yaw); __G.run(8); }')
    walk(edge['at'][0], edge['at'][1], 'to the water\'s edge on the line to the island (%.0f m from the start)' % edge['at'][2])
    J('([x, z]) => __G.approach(x, z, 0.8)', edge['at'][0], edge['at'][1]); face_island()
    pick_in_chooser('moonstep'); key('f'); J('() => __G.run(2)')
    s = C(); check('Moonstep cast at the water\'s edge: the water will bear her for 22 seconds (Eleven Altars\' own)', s['moon'] > 20, s['moon'])
    # first a few steps out, a picture on the water, then on to the island
    face_island(); J('() => { const M = __M(); M.S.noDraw = true; M.input.keys = { KeyW: true }; for (let i = 0; i < 75; i++) M.frame(1 / 30); M.input.keys = {}; M.S.noDraw = false; }')
    s = C(); check('walking on the lake: her feet on the water (%.2f m over it), over deep water (the bed %.1f m down)' % (s['y'] - s['wl'], s['wl'] - s['bed']), abs(s['y'] - s['wl'] - 0.02) < 0.05 and s['wl'] - s['bed'] > 0.9 and 'moonstepOnLake' in s['ev'], [s['y'], s['wl'], s['bed'], s['ev'][-4:]])
    J('() => { const M = __M(), p = M.player; M.S.camPitch = 0.28; M.S.camDist = 7.5; M.S.snap = true; }'); shot('moonstep-on-the-lake', 4)
    J('() => __C.free()')
    r = J('([x, z]) => __C.moonwalk(x, z, 40)', edge['near'][0], edge['near'][1]); res['moonwalk'] = r
    s = C()
    check('Moonstep: she walks to the drowned island on foot over the water (%.1f s, %.1f s of it over deep water, never lower than %.2f m over the surface, never swimming); %.1f s of Moonstep left' % (r['seconds'], r['overDeepSeconds'], r['lowestOverDeep'], r['moonLeft']), r['reached'] and r['swamSeconds'] == 0 and r['lowestOverDeep'] > -0.05, r)
    check('Kore swims after her (Moonstep bears only the witch who cast it, as on Home Isle): %.1f m behind' % s['gap'], s['gap'] < 30, s['gap'])
    # the great altar's line names the rite
    g = J('() => { const g = __M().growth.great, P = __M().player.pos; const px = Math.cos(g.rot), pz = -Math.sin(g.rot), side = ((P.x - g.x) * px + (P.z - g.z) * pz) >= 0 ? 1 : -1; return { a: [g.x + px * side * 13, g.z + pz * side * 13], b: [g.x + Math.sin(g.rot) * 10, g.z + Math.cos(g.rot) * 10], f: [g.x + Math.sin(g.rot) * 4.2, g.z + Math.cos(g.rot) * 4.2] }; }')
    walk(g['a'][0], g['a'][1], 'round the island to the great altar\'s front: beside it'); walk(g['b'][0], g['b'][1], 'in front of it, through the gap in the pillars'); walk(g['f'][0], g['f'][1], 'the great altar', 150)
    J('([x, z]) => __G.approach(x, z, 1.0)', g['f'][0], g['f'][1]); J('() => { const g = __M().growth.great; __G.face(g.x, g.z); __G.run(10); }')
    ok, p = act('Stand your candles'); J('() => __G.run(6)')
    gl = [x for x in toasts() if x.startswith('The great altar stands dark')]
    check('at the great altar (level 4) the line names the rite: ' + (gl[-1] if gl else '?'), gl and gl[-1].endswith('Still to do: the Rite of the Still Mere.') and 'level 5' in gl[-1], [p, gl[-1:]])
    J('() => { const g = __M().growth.great, M = __M(), c = Math.cos(g.rot), s = Math.sin(g.rot); M.S.freeCam = { pos: [g.x + s * 9.5 + c * 3, g.y + 3.4, g.z + c * 9.5 - s * 3], look: [g.x, g.y + 1.0, g.z] }; __G.quiet(); M.growth.say(M.growth.greatLine(), 6000); M.growth.toastT = 0; }')
    J('() => __M().frame(1 / 30)'); shot('great-altar-line-names-the-rite', 3)
    J('() => __C.free()')
    # Moonstep ending over deep water: wait for it to gather (30 s), cast it on the island, walk out, stand until it ends
    J('() => __C.wait(31)'); pick_in_chooser('moonstep'); key('f'); J('() => __G.run(2)')
    out = J('() => { const M = __M(), I = M.marks.P.island, p = M.player, a = Math.atan2(p.pos.x - I.x, p.pos.z - I.z), W = M.world; for (let r = 18; r < 120; r++) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (W.wlAt(x, z) - W.h(x, z) > 4) return [x, z]; } return null; }')
    r2 = J('([x, z]) => __C.moonwalk(x, z, 20)', out[0], out[1])
    J('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 30 * 24 && M.cast.field.moon > 0; i++) M.frame(1 / 30); for (let i = 0; i < 60; i++) M.frame(1 / 30); M.S.noDraw = false; }')
    s = C(); te = [x for x in toasts() if x.startswith('Moonstep fades')]
    check('Moonstep ends over deep water: she drops into the lake and swims (%.2f m under the surface: swimming depth), the line: %s' % (s['wl'] - s['y'], te[-1] if te else '?'), abs(s['wl'] - s['y'] - 0.9) < 0.05 and 'moonstepEnd' in s['ev'] and te, [s['y'], s['wl'], s['ev'][-3:], r2])

    # ---------------------------------------------------------------- 4. the standing stones: the Rite of the Still Mere
    st = J('() => { const P = __M().marks.P.stones; return { x: P.x, z: P.z, yaw: P.yaw }; }')
    fx, fz = st['x'] + math.sin(st['yaw']) * 4.5, st['z'] + math.cos(st['yaw']) * 4.5
    r = walk(fx, fz, 'swim to the standing stones', 300); J('([x, z]) => __G.approach(x, z, 0.8)', fx, fz)
    J('(s) => { __G.face(s.x, s.z); __G.run(10); }', st)
    s = C(); check('walked up to the stones (%.0f s, swimming %.0f s): the prompt says "Begin the rite"' % (r['seconds'], r['swimSeconds']), s['prompt'] == 'Begin the rite' and 'stonesPrompt' in s['ev'], [s['prompt'], r['reached']])
    gs = [x for x in toasts() if x.startswith('Three standing stones')]
    check('and the stones\' own line, once: ' + (gs[0] if gs else '?'), len(gs) == 1, toasts()[-3:])
    J('() => __G.quiet()'); shot('stones-prompt', 3)
    xp0 = C()['xp']
    tap('#gAct'); m.step(3)
    pan = J("() => { const e = document.getElementById('chRite'); return e && !e.classList.contains('gone') ? { h: e.querySelector('h2').textContent, intro: e.querySelector('.intro').textContent, status: e.querySelector('.status').textContent, turns: e.querySelectorAll('.board button').length } : null; }")
    check('the rite\'s own panel opens: "%s" / "%s" / "%s"' % ((pan or {}).get('h'), (pan or {}).get('intro'), (pan or {}).get('status')), pan and pan['h'] == 'The Rite of the Still Mere' and pan['intro'] == 'Turn the stones until their reflections in the lake spell the star carved on the drowned dais.' and pan['turns'] == 3, pan)
    m.step(3); still('rite-panel-unsolved')
    said = []
    for i in range(3):
        for k in range(2):
            m.pg.click('#chRite .board > div:nth-child(%d) button' % (i + 1)); time.sleep(0.15)
            if i < 2 or k == 0: m.step(2)
            said.append(J("() => document.querySelector('#chRite .status').textContent"))
    still('rite-panel-solved')      # (at once: the panel closes by itself 2.6 s after the rite is answered)
    res['riteSaid'] = said
    s = C()
    check('solved with its Turn buttons (each stone twice): the panel says "%s"' % said[-1], said[-1].startswith('The rite is answered. You have learned Reedbreath') and s['rite']['solved'], [said, s['rite']])
    check('the rite gives its XP (solveRite, 30): %d to %d' % (xp0, s['xp']), s['xp'] - xp0 == 30, [xp0, s['xp']])
    check('Reedbreath is both witches\' for good, and in both choosers', 'reedbreath' in s['learnedIo'] and 'reedbreath' in s['learnedKore'] and 'reedbreath' in s['io'] and 'reedbreath' in s['kore'], [s['io'], s['kore']])
    check('the rite is marked done (the save\'s rites: stillmere)', 'stillmere' in s['rites'], s['rites'])
    time.sleep(3.0); J('() => __G.run(10)')
    s = C(); check('the panel closes by itself; the witches move again; the great altar\'s line no longer names the rite', not s['rite']['open'] and not J('() => __M().S.hold') and 'Rite of the Still Mere' not in s['line'], [s['rite']['open'], s['line']])
    J('() => { const M = __M(), P = M.marks.P.stones, W = M.world, y0 = W.h(P.x, P.z); M.S.freeCam = { pos: [P.x + Math.sin(P.yaw) * 7, y0 + 2.2, P.z + Math.cos(P.yaw) * 7], look: [P.x, y0 + 1.2, P.z] }; __G.quiet(); }')
    shot('stones-answered-glowing', 6); J('() => __C.free()')

    # ---------------------------------------------------------------- 5. Reedbreath: the dive to the drowned village, the Heron skull
    v = J('() => { const P = __M().marks.P, f = __G.find("heronSkull"); return { x: P.village.x, z: P.village.z, fx: f.x, fz: f.z, fy: f.y }; }')
    ox, oz = v['x'] - 18, v['z'] + 2
    r = walk(ox, oz, 'swim out over the drowned village (18 m west of its middle)', 400)
    J('([x, z]) => { const M = __M(), p = M.player; M.S.camYaw = Math.atan2(x - p.pos.x, z - p.pos.z); p.yaw = M.S.camYaw; M.S.camPitch = 0.45; M.S.snap = true; __G.run(10); }', v['x'], v['z'])
    s = C(); check('over the village, swimming (%.2f m under the surface; the bed %.1f m down)' % (s['wl'] - s['y'], s['wl'] - s['bed']), abs(s['wl'] - s['y'] - 0.9) < 0.1 and s['wl'] - s['bed'] > 3, [s['y'], s['wl'], s['bed']])
    pick_in_chooser('reedbreath'); key('f'); J('() => { for (let i = 0; i < 8; i++) __M().frame(1 / 30); }')
    s = C(); tr = [x for x in toasts() if x.startswith('Io casts Reedbreath')]
    check('Reedbreath cast from the chooser (40 s of breath, Eleven Altars\' own); its first time, the line: %s' % (tr[-1] if tr else '?'), s['breath'] > 38 and 'reedbreathCast' in s['ev'] and tr and 'For a while you breathe under water' in tr[-1], [s['breath'], tr[-1:]])
    J('() => __C.side(4.5, 1.8, 0.9, 0.8)'); shot('reedbreath-cast', 1)
    J('() => { const M = __M(), p = M.player.pos; M.S.freeCam = { pos: [p.x - 4.2, M.world.wlAt(p.x, p.z) + 2.4, p.z - 1.5], look: [p.x, p.y + 0.3, p.z] }; for (let i = 0; i < 14; i++) M.frame(1 / 30); }')
    s = C(); check('she sinks (%.2f m below swimming depth), and Kore with her (%.2f m apart in height)' % (s['sink'], abs(s['y'] - s['ay'])), s['sink'] > 0.5 and abs(s['y'] - s['ay']) < 0.6, [s['sink'], s['y'], s['ay']])
    shot('under-1-from-the-surface-looking-down', 1)
    J('() => { __C.free(); const M = __M(); M.S.camPitch = 0.35; M.S.snap = true; for (let i = 0; i < 14; i++) M.frame(1 / 30); }'); shot('under-2-sinking', 1)
    J('() => __C.wait(2.5)')
    s = C(); check('on the lake bed (her feet %.2f m over the bed, %.1f m under the surface); the camera followed her down (under the water: %s)' % (s['y'] - s['bed'], s['wl'] - s['y'], s['under']), s['y'] - s['bed'] < 0.35 and s['diving'] and s['under'] and 'sink' in s['ev'] and 'bed' in s['ev'] and 'under' in s['ev'], [s['y'], s['bed'], s['under'], s['ev'][-6:]])
    check('Kore came down with Io: on the bed too (%.2f m from Io\'s height, %.1f m away)' % (abs(s['y'] - s['ay']), s['gap']), abs(s['y'] - s['ay']) < 1.0 and s['gap'] < 8, [s['y'], s['ay'], s['gap']])
    J('() => __G.quiet()'); shot('under-3-on-the-bed', 2)
    d = J('([x, z]) => __C.under(x, z, 1.2, 12)', v['fx'], v['fz']); J('() => __G.run(8)')
    s = C(); vf = [x for x in toasts() if x.startswith('The drowned village')]
    check('walked the bed into the drowned village: found (+20 XP): ' + (vf[-1] if vf else '?'), 'The drowned village' in s['found'] and 'villageFound' in s['ev'] and vf, [s['found'], d])
    check('the prompt there: "Take the Heron skull" (it can be taken now: she breathes down there)', s['prompt'] == 'Take the Heron skull', [s['prompt'], d])
    J('() => { const M = __M(), P = M.marks.P.village, p = M.player.pos; M.S.freeCam = { pos: [p.x - 9, p.y + 3.2, p.z - 7], look: [P.x + 3, p.y + 0.6, P.z] }; __G.quiet(); }')
    shot('under-4-in-the-village', 2); J('() => __C.free()')
    J('() => { const M = __M(), p = M.player; M.S.camPitch = 0.5; M.S.camDist = 4.5; M.S.snap = true; }'); shot('take-the-heron-skull-prompt', 3)
    xp0 = C()['xp']; ok, p = act('Take the Heron skull'); J('() => __G.run(6)')
    s = C(); check('taken under the water: the Heron skull is carried (an altar piece; it teaches Tide Ward)', ok and 'heronSkull' in s['taken'] and J('() => __M().growth.st.held.heronSkull === 1') and 'takeUnder' in s['ev'], [p, s['taken']])
    J('() => { const M = __M(); M.S.camDist = 5.5; M.S.camPitch = 0.12; M.S.snap = true; for (let i = 0; i < 4; i++) M.frame(1 / 30); }'); shot('heron-skull-taken', 2)
    J('() => { const M = __M(); M.S.camDist = 6.5; M.S.camPitch = 0.3; M.S.snap = true; }')
    # looking up at the island from its foot, under the water (Reedbreath still on: the camera is under)
    J('''() => { const M = __M(), I = M.marks.P.island, W = M.world, k = 2, a = I.face + Math.PI + (k - 4) * 0.62, pr = I.r + 1.5, px = I.x + Math.sin(a) * pr, pz = I.z + Math.cos(a) * pr;
      let r = pr + 4; for (; r < pr + 30; r += 0.5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r; if (W.wlAt(x, z) - W.h(x, z) > 3.4) break; }
      const x = I.x + Math.sin(a) * (r + 3), z = I.z + Math.cos(a) * (r + 3); M.S.freeCam = { pos: [x, W.h(x, z) + 0.9, z], look: [px, I.base + 0.2, pz] }; __G.quiet(); }''')
    shot('under-5-looking-up-at-the-island', 3); J('() => __C.free()')
    # breath ends: she floats up
    J('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 30 * 40 && M.cast.breathing(); i++) M.frame(1 / 30); for (let i = 0; i < 60; i++) M.frame(1 / 30); M.S.noDraw = false; }')
    s = C(); bf = [x for x in toasts() if x.startswith('Reedbreath fades')]
    check('when Reedbreath ends she floats up to swimming depth: "%s"' % (bf[-1] if bf else '?'), abs(s['wl'] - s['y'] - 0.9) < 0.1 and 'breathEnd' in s['ev'] and 'surfaced' in s['ev'] and bf, [s['y'], s['wl'], s['ev'][-4:]])
    check('the camera is above the water again (no under-water view)', not s['under'], s['under'])

    # ---------------------------------------------------------------- 6. the Lily-pad jar under the great altar's water
    jar = J('() => { const f = __G.find("lilyPadJar"); return { x: f.x, z: f.z, y: f.y }; }')
    J('() => __C.wait(56)')      # (Reedbreath gathers again: 55 s)
    walk(jar['x'] - 6, jar['z'] - 6, 'swim to the Lily-pad jar\'s water (by the island)', 400)
    s = C(); check('swimming over the jar: no prompt to take it yet, and Reedbreath is ready again', not s['prompt'].startswith('Take') and not s['cd'].get('reedbreath'), [s['prompt'], s['cd']])
    pick_in_chooser('reedbreath'); key('f'); J('() => __C.wait(3)')
    d = J('([x, z]) => __C.under(x, z, 1.0, 12)', jar['x'], jar['z']); J('() => __G.run(8)')
    s = C(); check('dived (her feet %.1f m under the surface): "Take the Lily-pad jar"' % (s['wl'] - s['y']), s['prompt'] == 'Take the Lily-pad jar', [s['prompt'], d, s['y']])
    ok, p = act('Take the Lily-pad jar'); J('() => __G.run(6)')
    s = C(); check('taken under the water: the Lily-pad jar (it teaches Lamp-Keeper)', ok and 'lilyPadJar' in s['taken'], s['taken'])
    J('() => __C.wait(40)')

    # ---------------------------------------------------------------- 7. level 5 round the lake (camp altars and places, nearest first), set, light
    stops = J('''() => { const w = __M().growth.where(); return [...w.camps.filter(c => c.n > 1).map(c => ({ kind: 'camp', id: c.id, x: c.x, z: c.z })), ...w.places.filter(p => !p.under).map(p => ({ kind: 'place', id: p.name, x: p.x, z: p.z }))]; }''')
    left = [q for q in stops if not (q['kind'] == 'place' and q['id'] in C()['found'])]
    while left and C()['level'] < 5:
        p = J('() => { const p = __M().player.pos; return [p.x, p.z]; }')
        q = min(left, key=lambda q: math.hypot(q['x'] - p[0], q['z'] - p[1])); left.remove(q)
        if q['kind'] == 'camp':
            x, z = J('(id) => __G.front(__G.site(id), 2.4)', q['id']); walk(x, z, q['id']); J('([x, z]) => __G.approach(x, z, 0.5)', x, z)
            J('(id) => { const s = __G.site(id); __G.face(s.x, s.z); __G.run(8); }', q['id']); act('Raise the camp altar'); J('() => __G.run(30)')
        else: walk(q['x'], q['z'], q['id'])
    s = C(); res['level5'] = {'xp': s['xp'], 'found': s['found']}
    check('level 5 reached round the lake (%d XP)' % s['xp'], s['level'] == 5 and s['xp'] == L5, [s['level'], s['xp']])
    cid = J('() => { const G = __M().growth, p = __M().player.pos; return G.sites.filter(o => o.kind === "lesser" && o.raised).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0].id; }')
    x, z = J('(id) => __G.front(__G.site(id), 2.4)', cid); walk(x, z, 'back to ' + cid); J('([x, z]) => __G.approach(x, z, 0.5)', x, z); J('(id) => { const s = __G.site(id); __G.face(s.x, s.z); __G.run(8); }', cid)
    tap('#bGear'); m.step(1); time.sleep(0.4); tap('[data-gv="open"]'); time.sleep(1.0); tap('#gv [data-v="toggle"][data-id="heronSkull"]'); time.sleep(0.4)
    tap('#gv .top [data-v="back"]'); time.sleep(0.3); tap('.gr-x'); m.step(2); J('() => __G.run(8)')
    ok, p = act('Set my altar'); m.pg.wait_for_selector('#gb .grew', timeout=30000); time.sleep(0.3); tap('#gb [data-a="done"]'); m.step(3)
    s = J('() => __G.state()'); check('the level 5 altar set at %s with the Heron skull (7 pieces, 5 candles)' % cid, s['set']['level'] == 5 and 'heronSkull' in s['set']['pieces'], s['set'])
    g = J('() => { const g = __M().growth.great, P = __M().player.pos; const px = Math.cos(g.rot), pz = -Math.sin(g.rot), side = ((P.x - g.x) * px + (P.z - g.z) * pz) >= 0 ? 1 : -1; return { a: [g.x + px * side * 13, g.z + pz * side * 13], b: [g.x + Math.sin(g.rot) * 10, g.z + Math.cos(g.rot) * 10], f: [g.x + Math.sin(g.rot) * 4.2, g.z + Math.cos(g.rot) * 4.2] }; }')
    walk(g['a'][0], g['a'][1], 'the great altar: beside the island', 400); walk(g['b'][0], g['b'][1], 'the great altar: in front'); walk(g['f'][0], g['f'][1], 'the great altar', 150)
    J('([x, z]) => __G.approach(x, z, 1.0)', g['f'][0], g['f'][1]); J('() => { const g = __M().growth.great; __G.face(g.x, g.z); __G.run(10); }')
    check('at the great altar at level 5 with the rite done: "Light the great altar"', prompt() == 'Light the great altar', prompt())
    tap('#gAct'); time.sleep(0.4); m.pg.wait_for_function('() => !__M().growth.lighting', timeout=60000, polling=300)
    m.pg.wait_for_selector('#gb .grew', timeout=30000); tap('#gb [data-a="done"]'); m.step(3)
    s = C(); check('lit: level 6', s['level'] == 6 and J('() => __M().growth.st.great.mirrormere === true'), s['level'])
    J('() => __M().growth.save("test")')
    final = C()

    # ---------------------------------------------------------------- 8. reopening: the rite done and Reedbreath kept
    m.pg.goto('file://' + os.path.join(REPO, 'build', 'mirrormere.html') + '?test&preset=laptop', timeout=600000)
    m.pg.wait_for_function('window.__ready === true', timeout=900000, polling=1000); m.js(LIB); m.js(MORE); J('() => __G.run(10)')
    s = C()
    check('reopened: the saved game has the rite done, Reedbreath both witches\' and in the chooser, the Heron skull and the jar carried, the village found', J('() => !!__M().growth.loaded') and 'stillmere' in s['rites'] and 'reedbreath' in s['learnedIo'] and 'reedbreath' in s['learnedKore'] and 'reedbreath' in s['io'] and {'heronSkull', 'lilyPadJar'} <= set(s['taken']) and 'The drowned village' in s['found'] and s['level'] == final['level'] and s['xp'] == final['xp'], [s['rites'], s['io'], s['taken'], s['level'], s['xp']])
    check('the stones stay answered (their faces: %s) and give no prompt' % s['rite']['faces'], s['rite']['faces'] == s['rite']['solvedFaces'] and s['rite']['solved'] and J('() => !__M().cast.rite.near({ pos: { x: __M().marks.P.stones.x, z: __M().marks.P.stones.z, y: __M().world.h(__M().marks.P.stones.x, __M().marks.P.stones.z) } })'), s['rite'])
    snap = J('() => JSON.parse(localStorage.getItem("altars-of-thariea.mirrormere.3a"))')
    check('the save keeps Home Isle\'s shape (v 1; the rite in rules.rites, Reedbreath in the witches\' learned; the stones\' faces in its cast part)', snap['v'] == 1 and 'stillmere' in snap['rules']['rites'] and snap['cast'] and snap['cast'].get('stones') == s['rite']['solvedFaces'], {k: snap.get(k) for k in ('v', 'cast')})
    res["events"] = J("() => (__M().growth.evLog || []).length")
    res['errors'] = m.errors[:10]; res['requests'] = m.requests[:5]
    check('0 page errors', not m.errors, m.errors[:3]); check('0 requests to the internet', not m.requests, m.requests[:3])
res['passed'] = sum(c['pass'] for c in res['checks']); res['of'] = len(res['checks'])
json.dump(res, open(os.path.join(HERE, 'results-cast%s.json' % os.environ.get('ALTARS_RES_TAG', '-3b')), 'w'), indent=1)
print('passed', res['passed'], 'of', res['of'])
