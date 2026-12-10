"""kore.py: Home Isle, Dec 9 (step 3d): a place only Kore's bridge of thread can reach: the Drift's fifth island, lifted
above the Sky Garden (finds.json driftLift). Phone setting, 412 x 915.
  1. Io's best attempts, each named, with every spell she can get on this island (the test gives her the five rite
     spells; Threadbridge she can never have): how high each gets her; none lands on the island
  2. Kore's way up from the Sky Garden, through the page's own touch controls (real touch events: the joystick, Jump,
     Cast): leap, bridge, stand, leap, bridge... then onto the island; casts and seconds counted
  3. what waits there (the Splintered shards) is taken; the view down
Writes tests/home-isle/results-kore.json and pictures docs/home-isle/step-3d/screenshots/kore-*.jpg."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.environ.get('ALTARS_SHOTS') or os.path.join(HERE, '..', '..', 'docs', 'home-isle', 'step-3e', 'screenshots'); os.makedirs(SH, exist_ok=True)
res = {'checks': [], 'io': {}}
def check(name, ok, got=None):
    res['checks'].append({'name': name, 'pass': bool(ok), 'got': got}); print(('ok  ' if ok else 'FAIL') + ' ' + name, '' if ok else got, flush=True)
RUN = '(n) => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < n; i++) M.frame(1 / 30); M.S.noDraw = false; }'
QUIET = "() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); void t.offsetWidth; t.style.transition = ''; }"
D5 = "__M().marks.list.find(i => i.name === 'The Drift 5')"
GARDEN = "__M().marks.garden"
# Io's attempts, played by holding the page's inputs (jump held, jump pressed again for Moonleap, forward) and casting
# from her chooser's spells. Each returns the highest point reached and whether she ever stood on the island.
ATTEMPT = r'''(kind) => { const M = __M(), p = M.player, C = M.cast, d = %s, g = %s; const L = { kind, maxY: -1e9, onIsland: false, said: [] };
  const toward = () => { M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); };
  const go = (n, keys, jump) => { for (let i = 0; i < n; i++) { M.input.keys = keys; M.input.jump = jump; M.frame(1 / 30); L.maxY = Math.max(L.maxY, p.pos.y); if (Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 40) L.maxNear = Math.max(L.maxNear ?? -1e9, p.pos.y);
    if (p.ground && Math.abs(p.pos.y - d.y) < 2 && Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 12) L.onIsland = true; } };
  const fwd = () => ({ KeyW: Math.hypot(d.x - p.pos.x, d.z - p.pos.z) > 2 });
  const moonleap = () => { go(1, {}, false); go(1, {}, true); go(1, {}, false); };
  const toTop = (n = 300) => { let k = 0; while (p.vy > 0.3 && k++ < n) { toward(); go(1, fwd(), false); } };
  const glide = () => { let k = 0; while (!p.ground && k++ < 1500) { toward(); go(1, fwd(), p.vy < 0); } };
  const cast = id => { C.pick(id); if (p.cd) p.cd.cast = 0; C.field.cd = {}; const r = C.cast(); if (!r) L.said.push(id + ' refused'); return r; };
  const stand = () => { let best = null; for (let a = 0; a < 6.28; a += 0.2) for (let r = 0; r < 22; r += 2) { const x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r, f = M.solids.floor(x, 200, z, 0.5, 200);
      if (f !== null && (!best || f > best.f + 0.5 || (Math.abs(f - best.f) < 0.5 && Math.hypot(x - d.x, z - d.z) < best.dd))) best = { x, z, f, dd: Math.hypot(x - d.x, z - d.z) }; }
    p.pos.set(best.x, best.f, best.z); p.vy = 0; p.ground = true; p.soar = false; p.flyV = null; go(4, {}, false); L.from = 'the garden, ' + best.f.toFixed(1) + ' m'; return best.f; };
  const chain = (h) => { cast('windcall'); let k = 0; while (k++ < 300 && !(p.pos.y > h + 26 && p.vy < 2)) go(1, {}, false); moonleap(); toTop(); cast('vinecall'); toTop(); moonleap(); toTop(); cast('starfold'); toTop(); cast('starfold'); toTop(); };
  M.S.noDraw = true;
  if (kind === 'leap') { stand(); toward(); go(1, {}, true); go(1, {}, false); toTop(); moonleap(); toTop(); glide(); }
  else if (kind === 'well') { const w = M.marks.wells.find(w => w.of === 'garden'); p.pos.set(w.x, w.y0 + 0.5, w.z); p.vy = 0; p.ground = true; go(2, {}, false); L.from = "the garden's updraft well";
    let k = 0; while ((p.vy > 0.2 || p.pos.y < w.top - 4) && k++ < 1200) go(1, {}, false); moonleap(); toTop(); cast('vinecall'); toTop(); moonleap(); toTop(); cast('starfold'); toTop(); cast('starfold'); toTop(); glide(); }
  else if (kind === 'windcall') { const h = stand(); chain(h); glide(); }
  else if (kind === 'windcallAir') { stand(); go(1, {}, true); go(1, {}, false); toTop(); moonleap(); toTop(); cast('windcall'); toTop(); glide(); }
  else if (kind === 'rim') {
    const W = M.world; let b = null; for (let x = -420; x <= 420; x += 3) for (let z = -420; z <= 420; z += 3) { if (W.wallDist(x, z) < 12) continue; const h = W.h(x, z); if (!b || h > b.h) b = { x, z, h }; }
    p.pos.set(b.x, b.h, b.z); p.vy = 0; p.ground = true; go(4, {}, false); L.from = 'the rim, ' + b.h.toFixed(1) + ' m, ' + Math.round(Math.hypot(b.x - d.x, b.z - d.z)) + ' m from the island';
    chain(b.h); glide(); }
  M.input.keys = {}; M.input.jump = false; M.S.noDraw = false; L.maxY = +L.maxY.toFixed(1); return L; }''' % (D5, GARDEN)
KORE_START = "() => { const M = __M(), g = %s, d = %s, p = M.player; const u = Math.atan2(d.x - g.x, d.z - g.z), x = g.x + Math.sin(u) * 15, z = g.z + Math.cos(u) * 15; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.soar = false; p.flyV = null; M.S.camYaw = u + Math.PI / 2; p.yaw = M.S.camYaw; M.S.camPitch = 0.1; M.S.snap = true; M.cast.field.cd = {}; for (const b of M.cast.field.bridges) b.t = 0; for (let i = 0; i < 4; i++) M.frame(1 / 30); return { y: p.pos.y, t: M.S.t }; }" % (GARDEN, D5)

with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=4&have=all') as m:
    T = lambda c, a=None: m.js(c, a)
    cdp = m.pg.context.new_cdp_session(m.pg)
    touches = {}
    def touch(kind, tid, x=None, y=None):
        if kind == 'touchEnd':      # (Chrome's touch emulation: a touchEnd names the finger lifted)
            pt = touches.pop(tid, None)
            if pt: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': [pt]})
            return
        touches[tid] = {'x': x, 'y': y, 'id': tid}
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': list(touches.values())})
    def centre(sel): return T("(s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }", sel)
    def shot(name, settle=3): m.shot(os.path.join(SH, 'kore-' + name + '.jpg'), settle)
    def frames(n): T(RUN, n)
    def state(): return T("() => { const p = __M().player; return { y: p.pos.y, vy: p.vy, ground: p.ground, t: __M().S.t }; }")
    T("() => { __M().growth.told.tip = 1; }")
    isl = T("() => { const d = %s; return { x: d.x, z: d.z, y: d.y, bottom: d.y + d.box.min.y, r: d.r }; }" % D5); res['island'] = isl
    # ---------------------------------------------------------------- 1. Io's best attempts
    T("() => { const G = __M().growth; for (const id of ['lanternSight', 'windcall', 'moonstep', 'starfold', 'vinecall']) if (!G.st.witches.io.learned.includes(id)) G.st.witches.io.learned.push(id); }")
    il = T("() => __M().cast.list('io')")
    check('Io, with every spell she can get here, has no Threadbridge in her chooser: ' + ', '.join(il), 'threadbridge' not in il and 'windcall' in il and 'vinecall' in il, il)
    for kind, label in (('leap', "jump, Moonleap and glide from the garden's highest floor"), ('well', "the garden's updraft well, Moonleap, Vinecall, Moonleap, Starfold twice"),
                        ('windcall', 'Windcall on the garden, ride it, Moonleap, Vinecall, Moonleap, Starfold twice'), ('windcallAir', 'Windcall cast in the air at the top of a leap'),
                        ('rim', 'the highest ground on the island (the rim): Windcall, Moonleap, Vinecall, Moonleap, Starfold twice, then glide to it')):
        r = T(ATTEMPT, kind); res['io'][kind] = r
        check('Io: %s (from %s): up to %.1f m (%s within 40 m of it); the island stands at %.1f m; she does not land on it%s' % (label, r.get('from'), r['maxY'], ('%.1f m' % r['maxNear']) if r.get('maxNear') is not None else 'never', isl['y'], (' (' + ', '.join(r['said']) + ')') if r['said'] else ''), not r['onIsland'] and r['maxY'] < isl['y'] - 5, r)
    best = max(v['maxY'] for v in res['io'].values()); res['ioBest'] = best
    check("Io's best: %.1f m; the island %.1f m: %.1f m clear above it" % (best, isl['y'], isl['y'] - best), isl['y'] - best > 10, [best, isl['y']])
    # ---------------------------------------------------------------- the island seen from the garden
    T("() => { const M = __M(), g = %s, d = %s, p = M.player; const u = Math.atan2(d.x - g.x, d.z - g.z), x = g.x + Math.sin(u) * 2, z = g.z + Math.cos(u) * 2; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.soar = false; M.S.camYaw = u; p.yaw = u; M.S.snap = true; }" % (GARDEN, D5)); frames(8); T(QUIET)
    T("() => { const M = __M(), d = %s, p = M.player.pos; M.S.freeCam = { pos: [p.x - Math.sin(M.S.camYaw) * 9, p.y + 1.6, p.z - Math.cos(M.S.camYaw) * 9], look: [d.x, p.y + 45, d.z] }; }" % D5)
    shot('1-island-from-the-garden', 4); m.nofree()
    # ---------------------------------------------------------------- 2. Kore's stair of thread, by touch
    T("() => { const M = __M(), G = M.growth, s = G.st; s.plan.pieces = ['basketOfYarn', ...s.plan.pieces.filter(p => p !== 'basketOfYarn')].slice(0, G.A.allows(s.level).pieces); G.A.setPlan(s, 'home-lesser-1'); }")
    m.pg.tap('#bSwap'); frames(4)
    kl = T("() => __M().cast.list('kore')")
    check('swapped to Kore, the basket set: Threadbridge is in her chooser', 'threadbridge' in kl, kl)
    m.pg.tap('#bSpell'); time.sleep(0.3); m.pg.tap('#spellList [data-sp="threadbridge"]'); time.sleep(0.2)
    start = T(KORE_START)
    J, C = centre('#bJump'), centre('#bCast')
    joy = (70, 760)
    def press_jump():
        touch('touchStart', 2, *J); frames(1); touch('touchEnd', 2)
    def stair_step(turn=False):
        k = 0      # standing on the last bridge, thumb off the joystick: wait while the Cast button is dim (the bridge gathering again)
        if 1 in touches: touch('touchEnd', 1)
        while T("() => document.getElementById('bCast').classList.contains('idle')") and k < 300: frames(3); k += 3
        res.setdefault('waitFrames', []).append(k)
        if turn: T("() => { const M = __M(); M.S.camYaw += Math.PI; M.player.yaw = M.S.camYaw; }")     # turn round (a look-drag), so the stair zigzags up in one place
        touch('touchStart', 1, *joy); touch('touchMove', 1, joy[0], joy[1] - 50)
        press_jump(); frames(1); k = 0
        while state()['vy'] > 0.5 and k < 60: frames(1); k += 1
        press_jump(); k = 0                   # Moonleap
        while state()['vy'] > 4 and k < 90: frames(1); k += 1
        ok = T("() => __M().cast.field.ready('threadbridge')")
        touch('touchStart', 3, *C); touch('touchEnd', 3)            # Cast: Threadbridge, still rising
        k = 0
        while not state()['ground'] and k < 240:
            if state()['vy'] < 0 and 2 not in touches: touch('touchStart', 2, *J)       # hold Jump falling: glide onto it
            frames(1); k += 1
        if 2 in touches: touch('touchEnd', 2)
        return ok
    touch('touchStart', 1, *joy); touch('touchMove', 1, joy[0], joy[1] - 50)          # the joystick, held forward
    casts, steps, waited = 0, [], []
    for step in range(10):
        if state()['y'] + 23 > isl['y'] + 2: break
        waited.append(not stair_step(turn=step > 0)); casts += 1; steps.append(round(state()['y'], 1))
    T("() => { const M = __M(), d = %s, p = M.player; M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); }" % D5)     # turn toward the island (as a look-drag would)
    press_jump(); frames(1); k = 0
    while state()['vy'] > 0.5 and k < 60: frames(1); k += 1
    press_jump(); k = 0
    while not state()['ground'] and k < 900:
        if state()['vy'] < 0 and 2 not in touches: touch('touchStart', 2, *J)
        T("() => { const M = __M(), d = %s, p = M.player; M.S.camYaw = Math.atan2(d.x - p.pos.x, d.z - p.pos.z); }" % D5)
        frames(1); k += 1
    if 2 in touches: touch('touchEnd', 2)
    touch('touchEnd', 1)
    end = T("() => { const M = __M(), d = %s, p = M.player; return { y: p.pos.y, onIsland: p.ground && Math.abs(p.pos.y - d.y) < 2 && Math.hypot(p.pos.x - d.x, p.pos.z - d.z) < 12, t: M.S.t }; }" % D5)
    res['kore'] = {'casts': casts, 'bridges': steps, 'castBeforeReady': waited, 'seconds': round(end['t'] - start['t'], 1), 'from': round(start['y'], 1), 'end': end}
    check('Kore, by touch (joystick, Jump, Cast): %d bridges (standing at %s m), %.0f s from the garden (%.1f m) to the island (%.1f m)' % (casts, steps, end['t'] - start['t'], start['y'], isl['y']), end['onIsland'] and not any(waited) and casts == int(os.environ.get('ALTARS_BRIDGES', '3')), res['kore'])
    T(QUIET); T("() => { const M = __M(); M.S.camPitch = 0.3; M.S.camDist = 7; M.S.snap = true; }"); shot('4-kore-on-the-island', 4)
    # ---------------------------------------------------------------- 3. what waits there
    T("() => { const G = __M().growth, f = G.finds.find(f => f.id === 'splinteredShards'); if (G.taken.has(f)) { G.taken.delete(f); G.st.held.splinteredShards = Math.max(0, (G.st.held.splinteredShards || 0) - 1); } }")      # (?have=all took it; put it back for the test)
    T("() => { const M = __M(), f = M.growth.finds.find(f => f.id === 'splinteredShards'), p = M.player; p.pos.set(f.x + 0.8, f.y, f.z + 0.8); p.ground = true; p.vy = 0; M.S.camYaw = Math.atan2(-0.8, -0.8); M.S.snap = true; }"); frames(8)
    p = T('() => __M().growth.ui.promptLabel')
    check('on the island: "%s"' % p, p == 'Take the Splintered shards', p)
    T(QUIET); shot('5-shards-waiting', 3)
    m.pg.tap('#gAct'); frames(6)
    check("the Splintered shards are taken (they teach Kore's Last Laugh)", (T("() => __M().growth.st.held.splinteredShards") or 0) >= 1)
    T("() => { const M = __M(), d = %s, g = %s, u = Math.atan2(g.x - d.x, g.z - d.z), x = d.x + Math.sin(u) * (d.r - 1), z = d.z + Math.cos(u) * (d.r - 1); M.S.freeCam = { pos: [x, d.y + 2.5, z], look: [g.x, g.y, g.z] }; M.S.hideWitches = true; }" % (D5, GARDEN)); shot('6-view-down', 4); T("() => { __M().S.hideWitches = false; }"); m.nofree()
    # ---------------------------------------------------------------- 2b. Kore's shortcuts (Dec 10): each would save a bridge; each must be refused
    tries = T(r"""() => { const M = __M(), p = M.player, C = M.cast, g = %s, d = %s; const out = {};
      const go = (n, jump) => { for (let i = 0; i < n; i++) { M.input.keys = {}; M.input.jump = jump; M.frame(1 / 30); } };
      const toTop = () => { let k = 0; while (p.vy > 0.3 && k++ < 400) go(1, false); };
      const moonleap = () => { go(1, false); go(1, true); go(1, false); };
      const cast = id => { C.pick(id); if (p.cd) p.cd.cast = 0; C.field.cd = {}; return C.cast(); };
      const stand = () => { const x = g.x + 12, z = g.z; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.vy = 0; p.ground = true; p.soar = false; p.flyV = null; for (const b of C.field.bridges) b.t = 0; go(4, false); return p.pos.y; };
      for (const id of ['windcall', 'vinecall']) if (!M.growth.st.witches.kore.learned.includes(id)) M.growth.st.witches.kore.learned.push(id);      // (as if she had solved those rites)
      const cast0 = cast; const casted = id => { const r = cast0(id); out.cast = out.cast || []; out.cast.push(id + ':' + r); return r === id; };
      M.S.noDraw = true;
      // the garden's updraft well, Moonleap at its top, then Threadbridge
      { const w = M.marks.wells.find(w => w.of === 'garden'); p.pos.set(w.x, w.y0 + 0.5, w.z); p.vy = 0; p.ground = true; go(2, false); let k = 0; while ((p.vy > 0.2 || p.pos.y < w.top - 4) && k++ < 1200) go(1, false); moonleap(); let j = 0; while (p.vy > 4 && j++ < 200) go(1, false);
        out.well = { y: +p.pos.y.toFixed(1), bridge: casted('threadbridge') }; }
      // Windcall on the garden, ride it, Moonleap, then Threadbridge
      { const h = stand(); cast('windcall'); let k = 0; while (k++ < 300 && !(p.pos.y > h + 26 && p.vy < 2)) go(1, false); moonleap(); let j = 0; while (p.vy > 4 && j++ < 200) go(1, false); out.windcall = { y: +p.pos.y.toFixed(1), bridge: casted('threadbridge') }; }
      // Vinecall on the garden, Moonleap at its top, then Threadbridge
      { stand(); cast('vinecall'); toTop(); moonleap(); let j = 0; while (p.vy > 4 && j++ < 200) go(1, false); out.vinecall = { y: +p.pos.y.toFixed(1), bridge: casted('threadbridge') }; }
      // standing on a bridge: Windcall, Vinecall
      { stand(); go(1, true); go(1, false); toTop(); moonleap(); let j = 0; while (p.vy > 4 && j++ < 200) go(1, false); const b = casted('threadbridge'); let k = 0; while (!p.ground && k++ < 400) { M.input.keys = { KeyW: true }; M.input.jump = p.vy < 0; M.frame(1 / 30); }
        M.input.keys = {}; M.input.jump = false; go(3, false); const on = C.onBridge(p); out.onBridge = { y: +p.pos.y.toFixed(1), cast: !!b, standing: on, windcall: casted('windcall'), vinecall: casted('vinecall') }; }
      M.S.noDraw = false; M.input.keys = {}; M.input.jump = false; return out; }""" % (GARDEN, D5))
    res['koreShortcuts'] = tries
    for k, label in (('well', "the garden's updraft well, Moonleap at its top"), ('windcall', 'Windcall on the garden, ride it, Moonleap'), ('vinecall', 'Vinecall on the garden, Moonleap at its top')):
        check('Kore: %s, then Threadbridge at %.1f m: refused (no bridge spun after a lift)' % (label, tries[k]['y']), not tries[k]['bridge'], tries[k])
    ob = tries['onBridge']
    check('Kore standing on her bridge (%.1f m): Windcall and Vinecall refused (they rise only from the land)' % ob['y'], ob['cast'] and ob['standing'] and not ob['windcall'] and not ob['vinecall'], ob)
    # ---------------------------------------------------------------- a picture of the stair part way (two bridges, by touch)
    T(KORE_START); touch('touchStart', 1, *joy); touch('touchMove', 1, joy[0], joy[1] - 50)
    stair_step(); stair_step(turn=True); touch('touchEnd', 1)
    T("() => { const M = __M(), p = M.player.pos; M.S.freeCam = { pos: [p.x + 12, p.y + 7, p.z + 12], look: [p.x, p.y - 8, p.z] }; }"); shot('3-kore-stair-of-thread', 3); m.nofree()
    # ---------------------------------------------------------------- Io's best try, drawn at its top
    m.pg.tap('#bSwap'); frames(3)
    T(r'''() => { const M = __M(), p = M.player, C = M.cast, g = %s; const go = (n, keys, jump) => { for (let i = 0; i < n; i++) { M.input.keys = keys; M.input.jump = jump; M.frame(1 / 30); } };
      const x = g.x + 12, z = g.z; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.soar = false; M.S.noDraw = true; go(3, {}, false);
      C.pick('windcall'); C.field.cd = {}; C.cast(); let k = 0; while (k++ < 300 && !(p.pos.y > M.solids.floor(x, 200, z, 0.5, 200) + 26 && p.vy < 2)) go(1, {}, false);
      go(1, {}, true); go(1, {}, false); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false);
      C.pick('vinecall'); C.field.cd = {}; C.cast(); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false); go(1, {}, true); go(1, {}, false); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false);
      M.S.noDraw = false; }''' % GARDEN)
    res['ioPictureY'] = T('() => __M().player.pos.y')
    T("() => { const M = __M(), d = %s, p = M.player.pos; M.S.freeCam = { pos: [p.x + 10, p.y - 6, p.z + 10], look: [(p.x + d.x) / 2, (p.y + d.y) / 2, (p.z + d.z) / 2] }; }" % D5)
    shot('2-io-best-falls-short', 2); m.nofree()
    check('0 page errors', not m.errors, m.errors[:5]); check('0 requests to the internet', not m.requests, m.requests[:5])
failed = [c for c in res['checks'] if not c['pass']]
res['summary'] = '%d of %d checks pass' % (len(res['checks']) - len(failed), len(res['checks']))
json.dump(res, open(os.path.join(HERE, 'results-kore.json'), 'w'), indent=1); print(res['summary'])
