"""checks.py: Home Isle step 1 checked by hand, in the page, with the game's clock stepped by hand (1/30 s a step).
Walking is done with nothing drawn (S.noDraw), as the test meadow's own tests did, so a long walk takes minutes, not hours.
  1. a loop of the valley: eight points round it, on foot, steering as a player would (W held, the camera turned)
  2. the coast: from the valley over the rim and down to the beach in the south-east
  3. trying to leave: walking straight out to sea from the beach for 40 s; and gliding out over the sea from the north cliffs
  4. jump, Moonleap and glide: heights and distances; a glide off the rim into the valley
  5. Talk on and off (Kore's veil 0.5, then 0); 6. swap witch
  7. the frame cap in the page: a made-up 90-a-second screen drives the page's own loop; frames drawn are counted
Writes tests/home-isle/results-checks.json.   python3 -I tests/home-isle/checks.py"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, TAG
HERE = os.path.dirname(os.path.abspath(__file__))
FAKE_RAF = 'window.__rafQ = []; window.requestAnimationFrame = (cb) => { window.__rafQ.push(cb); return window.__rafQ.length; };'
WALK = '''([tx, tz, maxS, run]) => { const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, minH = 1e9, maxDrop = 0, swam = 0, stuck = 0, last = p.pos.clone(), trail = [];
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < 4) break;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
    const g = M.world.h(p.pos.x, p.pos.z); if (p.ground && Math.abs(p.pos.y - Math.max(g, M.world.wlAt(p.pos.x, p.pos.z) - 0.9)) > 0.05) maxDrop = Math.max(maxDrop, Math.abs(p.pos.y - g));
    if (g < M.world.wlAt(p.pos.x, p.pos.z) - 0.9) swam += 1 / 30;
    if (Math.round(t * 30) % 30 === 0) { if (p.pos.distanceTo(last) < 0.5) stuck++; last.copy(p.pos); trail.push([Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)]); } }
  M.input.keys = {}; M.S.noDraw = false;
  return { reached: Math.hypot(tx - p.pos.x, tz - p.pos.z) < 4, at: [Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)], seconds: +t.toFixed(1), stuckSeconds: stuck, swimSeconds: +swam.toFixed(1), offGround: +maxDrop.toFixed(2), allyGap: +p.pos.distanceTo(M.ally.pos).toFixed(1), trail }; }'''
R = {}
with Isle('laptop', (480, 300), init=FAKE_RAF) as m:
    print('load', round(m.load, 1), flush=True)
    sp = m.js('() => { const W = __M().world; return [W.SPAWN.x, W.SPAWN.z, W.h(W.SPAWN.x, W.SPAWN.z), W.edgeAt(W.SPAWN.x, W.SPAWN.z)]; }')
    R['start'] = {'x': sp[0], 'z': sp[1], 'height': round(sp[2], 2), 'inside_rim': sp[3] < 1}
    # is anything standing on the start? (no tree within 6 m; the witches above the ground)
    R['start']['nearest_tree_m'] = m.js('''() => { const M = __M(), W = M.world, p = M.player.pos; let best = 1e9; for (const [k, v] of Object.entries(W.kinds)) { if (!/^c_|oak|birch|willow|pine|cap|rock/.test(k)) continue; for (const t of v.items) best = Math.min(best, Math.hypot(t[0] - p.x, t[2] - p.z)); } return +best.toFixed(1); }''')
    # 1. the valley loop: eight points at about 60% of the way to the rim
    pts = [(round(math.sin(a) * 190), round(math.cos(a) * 190)) for a in [i * math.pi / 4 for i in range(8)]] + [(0, 175)]
    loop = []
    for (x, z) in pts:
        r = m.js(WALK, [x, z, 120, True]); r.pop('trail'); loop.append({'to': [x, z], **r}); print('loop', x, z, r, flush=True)
    R['valley_loop'] = loop
    # 2. to the coast: over the south-east rim to the beach
    r = m.js(WALK, [258, 368, 200, True]); trail = r.pop('trail'); R['to_coast'] = {**r, 'highest_m': max(t[2] for t in trail)}; print('coast', R['to_coast'], flush=True)
    # 3. try to leave: straight out to sea for 40 s from the beach, jumping in and swimming (on foot the shore stops her) (bearing 0.4: the open sea, as shots.py found)
    leave = m.js('''() => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, far = 1e9, out = 0, shoreD = [];
      let n = 0; while (t < 40) { M.S.camYaw = 0.4; M.input.keys = { KeyW: true }; M.input.jump = (n++ % 30) < 3; M.frame(1 / 30); t += 1 / 30; const wd = W.wallDist(p.pos.x, p.pos.z); far = Math.min(far, wd); out = Math.max(out, Math.hypot(p.pos.x - 258, p.pos.z - 368)); }
      M.input.keys = {}; M.input.jump = false; const wd = W.wallDist(p.pos.x, p.pos.z);
      // how far out from dry land she got
      let land = 1e9; for (let a = 0; a < 6.283; a += 0.05) for (let r = 0; r < 200; r += 2) { const x = p.pos.x + Math.sin(a) * r, z = p.pos.z + Math.cos(a) * r; if (W.h(x, z) > W.wlAt(x, z)) { land = Math.min(land, r); break; } }
      M.S.noDraw = false; return { held_for_s: 40, furthest_from_beach_m: +out.toFixed(1), closest_to_border_m: +far.toFixed(1), metres_from_dry_land_at_end: land, swimming: W.h(p.pos.x, p.pos.z) < W.wlAt(p.pos.x, p.pos.z) - 0.9, toast: document.querySelector('#toast').textContent }; }''')
    R['try_to_leave_swimming'] = leave; print('leave', leave, flush=True)
    # ... and by air: a Moonleap off the north cliffs, gliding straight out to sea for 30 s
    air = m.js('''() => { const M = __M(), p = M.player, W = M.world; M.park(0, -333, Math.PI); M.S.noDraw = true; M.input.jump = false; M.frame(1 / 30); let t = 0, far = 1e9, maxOut = 0;
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);   // jump, then Moonleap
      while (t < 30) { M.S.camYaw = Math.PI; M.input.keys = { KeyW: true }; M.input.jump = true; M.frame(1 / 30); t += 1 / 30; far = Math.min(far, W.wallDist(p.pos.x, p.pos.z)); maxOut = Math.max(maxOut, -p.pos.z); if (p.ground && t > 2) break; }
      M.input.keys = {}; M.input.jump = false; M.S.noDraw = false;
      return { seconds: +t.toFixed(1), furthest_north_m: +maxOut.toFixed(1), closest_to_border_m: +far.toFixed(1), ended: [Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)], landed: p.ground, in_water: W.h(p.pos.x, p.pos.z) < W.wlAt(p.pos.x, p.pos.z) }; }''')
    R['try_to_leave_gliding'] = air; print('air', air, flush=True)
    # 4. jump, Moonleap, glide on the valley floor
    jm = m.js('''() => { const M = __M(), p = M.player, W = M.world; M.park(30, 40, 0); M.S.noDraw = true; M.input.jump = false; M.input.keys = {}; M.frame(1 / 30); const y0 = p.pos.y; let top = 0, t = 0;
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; while (!p.ground && t < 5) { M.frame(1 / 30); t += 1 / 30; top = Math.max(top, p.pos.y - y0); }
      const jump = { height_m: +top.toFixed(2), seconds: +t.toFixed(2) };
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);
      const leapStart = p.pos.clone(); top = 0; t = 0; let soar = p.soar, glideVy = [], flying = 0;
      while (!p.ground && t < 30) { M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; top = Math.max(top, p.pos.y - y0); if (t > 3 && t < 5) glideVy.push(p.vy); if (p.m.air) flying++; }
      M.input.jump = false; M.input.keys = {}; M.S.noDraw = false;
      return { jump, moonleap: { soared: soar, top_m: +top.toFixed(1), air_seconds: +t.toFixed(1), glided_m: +Math.hypot(p.pos.x - leapStart.x, p.pos.z - leapStart.z).toFixed(1), fall_speed_while_gliding: +(glideVy.reduce((a, b) => a + b, 0) / Math.max(1, glideVy.length)).toFixed(2) } }; }''')
    R['jump_moonleap_glide'] = jm; print('jump', jm, flush=True)
    # a glide off the south rim into the valley (no tower in step 1: the rim is where to try gliding)
    rim = m.js('''() => { const M = __M(), p = M.player, W = M.world; M.park(0, 318, Math.PI); M.S.noDraw = true; M.input.jump = false; M.frame(1 / 30); const y0 = p.pos.y, s0 = p.pos.clone(); let t = 0;
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);
      while (!p.ground && t < 60) { M.S.camYaw = Math.PI; M.input.keys = { KeyW: true }; M.input.jump = true; M.frame(1 / 30); t += 1 / 30; }
      M.input.jump = false; M.input.keys = {}; M.S.noDraw = false;
      return { from: [0, 318, +y0.toFixed(1)], landed_at: [Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)], air_seconds: +t.toFixed(1), glided_m: +Math.hypot(p.pos.x - s0.x, p.pos.z - s0.z).toFixed(1) }; }''')
    R['glide_off_rim'] = rim; print('rim', rim, flush=True)
    # 5. Talk and 6. swap
    m.park(-30, 130, 2.6); m.step(3)
    tk = m.js('''() => { const M = __M(), k = M.player.kind === 'kore' ? M.player : M.ally; M.setTalk(true); for (let i = 0; i < 20; i++) M.frame(1 / 30);
      const on = { talking: M.S.talking, veil_sheer: k.m.veil ? k.m.veil.sheer : null, apart_m: +M.player.pos.distanceTo(M.ally.pos).toFixed(2) };
      M.setTalk(false); for (let i = 0; i < 10; i++) M.frame(1 / 30); const off = { talking: M.S.talking, veil_sheer: k.m.veil ? k.m.veil.sheer : null }; return { on, off }; }''')
    R['talk'] = tk; print('talk', tk, flush=True)
    sw = m.js('''() => { const M = __M(), a = M.player.kind; M.swap(); const b = __M().player.kind; for (let i = 0; i < 5; i++) M.frame(1 / 30); const c = __M().player.kind; M.swap(); return { before: a, after: b, held: c, back: __M().player.kind, button: document.querySelector('#bSwap').textContent }; }''')
    R['swap'] = sw; print('swap', sw, flush=True)
    # 7. the frame cap, in the page's own loop, driven by a made-up screen of 90 refreshes a second (the Pixel 7a's)
    cap = m.js('''() => { const M = __M(); M.S.noDraw = true; M.loop(); let t = performance.now(); const out = {};
      const drive = (n, per) => { const f0 = M.S.frame, when = []; for (let i = 0; i < n; i++) { t += per; const q = window.__rafQ; window.__rafQ = []; const fr = M.S.frame; for (const cb of q) cb(t); if (M.S.frame > fr) when.push(t); } const gaps = when.slice(1).map((v, i) => +(v - when[i]).toFixed(2)); return { refreshes: n, frames: M.S.frame - f0, gaps_ms: [...new Set(gaps)] }; };
      for (const [cap, hz] of [['30', 90], ['30', 60], ['60', 60], ['off', 90]]) { M.setCap(cap, false); drive(45, 1000 / hz); out[cap + ' on a ' + hz + ' screen'] = drive(hz * 2, 1000 / hz); }
      M.setCap('30', false); M.S.noDraw = false; return out; }''')
    R['frame_cap_in_page'] = cap; print('cap', cap, flush=True)
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]; print('errors', m.errors[:5])
json.dump(R, open(os.path.join(HERE, 'results-checks' + TAG + '.json'), 'w'), indent=1)
