"""checks.py: Mirrormere step 1 checked by hand, in the page, with the game's clock stepped by hand (1/30 s a step).
Made from Home Isle's tests/home-isle/checks.py. Walking is done with nothing drawn (S.noDraw), so a long walk takes
minutes, not hours. On the Phone setting (the one he plays on), in a small window.
  1. the page: errors, requests to the internet, load time
  2. the start: both witches standing on dry ground at the landing, nothing standing on them
  3. into the lake: from the landing straight out over the water: where she wades, where she swims. Eleven Altars' own
     rule (as on Home Isle): on foot she stops where the water is 0.9 m deep; a jump carries her in and she swims. The
     walker here does what a player would: when she stops at the deep water, it taps Jump.
  4. to the drowned island: from the start, as a player would (W held toward it); can she stand there (wading, not swimming)
  5. round the lake: sixteen points round it on the shore, at a run
  6. the border: walking straight at it, and gliding straight at it (both held for 20 s)
  7. jump, Moonleap and glide; a glide off the open north-west rim toward the island
  8. Talk on and off (Kore's veil 0.5, then 0.25); swap witch; the frame cap in the page (as Home Isle's)
Writes tests/mirrormere/results-checks.json.   python3 -I tests/mirrormere/checks.py"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, TAG
HERE = os.path.dirname(os.path.abspath(__file__))
FAKE_RAF = 'window.__rafQ = []; window.requestAnimationFrame = (cb) => { window.__rafQ.push(cb); return window.__rafQ.length; };'
WALK = '''([tx, tz, maxS, hop = true]) => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, swam = 0, waded = 0, stuck = 0, last = p.pos.clone(), firstWade = null, firstSwim = null, trail = [], hops = 0, hopAt = null, hopT = 0;
  const s0 = p.pos.clone(), recent = [];
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < 4) break;
    // stopped at deep water (or a step) for a third of a second: tap Jump, as a player would
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hop && hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) { hopT = 3; hops++; if (!hopAt) hopAt = { s: +t.toFixed(1), x: Math.round(p.pos.x), z: Math.round(p.pos.z), depth_ahead: +(W.wlAt(p.pos.x, p.pos.z) - W.h(p.pos.x + dx / d * 1.5, p.pos.z + dz / d * 1.5)).toFixed(2) }; }
    M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
    const g = W.h(p.pos.x, p.pos.z), wl = W.wlAt(p.pos.x, p.pos.z);
    if (g < wl - 0.9) { swam += 1 / 30; if (!firstSwim) firstSwim = { s: +t.toFixed(1), m: +Math.hypot(p.pos.x - s0.x, p.pos.z - s0.z).toFixed(1), depth: +(wl - g).toFixed(2) }; }
    else if (g < wl) { waded += 1 / 30; if (!firstWade) firstWade = { s: +t.toFixed(1), m: +Math.hypot(p.pos.x - s0.x, p.pos.z - s0.z).toFixed(1), depth: +(wl - g).toFixed(2) }; }
    if (Math.round(t * 30) % 30 === 0) { if (p.pos.distanceTo(last) < 0.5) stuck++; last.copy(p.pos); trail.push([Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)]); } }
  M.input.keys = {}; M.input.jump = false; M.S.noDraw = false;
  return { reached: Math.hypot(tx - p.pos.x, tz - p.pos.z) < 4, at: [Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(2)], seconds: +t.toFixed(1), jumps: hops, firstJump: hopAt, stuckSeconds: stuck, swimSeconds: +swam.toFixed(1), wadeSeconds: +waded.toFixed(1), firstWade, firstSwim, allyGap: +p.pos.distanceTo(M.ally.pos).toFixed(1), trail }; }'''
R = {}
with Mere('phone', (412, 600), touch=True, mobile=True, init=FAKE_RAF) as m:
    R['page'] = {'load_s': round(m.load, 1), 'errors_at_load': list(m.errors), 'requests_at_load': list(m.requests)}
    print('load', R['page'], flush=True)
    # 2. the start
    st = m.js('''() => { const M = __M(), W = M.world, out = { witches: [] };
      for (const w of [M.player, M.ally]) { const g = W.h(w.pos.x, w.pos.z); out.witches.push({ who: w.kind, x: +w.pos.x.toFixed(1), z: +w.pos.z.toFixed(1), feet: +w.pos.y.toFixed(2), ground: +g.toFixed(2), on_ground: w.ground && Math.abs(w.pos.y - g) < 0.05, dry: g > W.wlAt(w.pos.x, w.pos.z), slope: +W.slopeAt(w.pos.x, w.pos.z).toFixed(2) }); }
      const p = M.player.pos; let best = 1e9; for (const [k, v] of Object.entries(W.kinds)) { if (!/^c_|oak|birch|willow|pine|cap|rock/.test(k)) continue; for (const c of v.cells) for (const n of c) best = Math.min(best, Math.hypot(v.pos[n * 4] - p.x, v.pos[n * 4 + 2] - p.z)); }
      out.nearest_tree_or_rock_m = +best.toFixed(1); const L = W.sites2.landing; out.landing = [+L.x.toFixed(1), +L.z.toFixed(1)]; out.metres_from_water = +W.shoreAt(p.x, p.z).toFixed(1);
      out.facing_deg = +((W.SPAWN.yaw * 180 / Math.PI + 360) % 360).toFixed(0); out.where = W.place.where(W, p); return out; }''')
    R['start'] = st; print('start', st, flush=True)
    # after 1 s of standing: still on the ground (Kore walks to her place beside Io)
    m.js('() => { const M = __M(); M.S.noDraw = true; for (let i = 0; i < 30; i++) M.frame(1 / 30); M.S.noDraw = false; }')
    R['start']['after_1s'] = m.js('() => { const M = __M(), W = M.world; return [M.player, M.ally].map(w => ({ who: w.kind, on_ground: w.ground, above_ground_m: +(w.pos.y - Math.max(W.h(w.pos.x, w.pos.z), W.wlAt(w.pos.x, w.pos.z) - 0.9)).toFixed(3) })); }')
    S0 = m.js('() => { const W = __M().world, S = W.SPAWN, I = W.island; return [S.x, S.z, S.yaw, I.x, I.z, I.r]; }')
    sx, sz, syaw, ix, iz, ir = S0
    # 3. into the lake: straight out along the start's view for 25 s
    tx, tz = sx + math.sin(syaw) * 400, sz + math.cos(syaw) * 400
    r = m.js(WALK, [tx, tz, 12, False]); r.pop('trail'); R['into_the_lake_walking_only'] = r; print('lake walk', r, flush=True)
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [sx, sz, syaw])
    r = m.js(WALK, [tx, tz, 25]); r.pop('trail'); R['into_the_lake'] = r; print('lake', r, flush=True)
    # 4. to the drowned island from the start
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [sx, sz, syaw])
    r = m.js(WALK, [ix, iz, 120]); r['trail'] = r['trail'][::3]; R['to_the_island'] = r; print('island', r, flush=True)
    isl = m.js('''() => { const M = __M(), W = M.world, p = M.player, I = W.island; M.S.noDraw = true; M.input.keys = {}; for (let i = 0; i < 60; i++) M.frame(1 / 30); M.S.noDraw = false;
      const g = W.h(p.pos.x, p.pos.z), wl = W.wlAt(p.pos.x, p.pos.z);
      return { from_middle_m: +Math.hypot(p.pos.x - I.x, p.pos.z - I.z).toFixed(1), standing: p.ground, swimming: g < wl - 0.9, water_depth_m: +(wl - g).toFixed(2), feet_below_water_m: +(wl - p.pos.y).toFixed(2), shelf_top_m_below_water: +(wl - W.islandBase).toFixed(2), where: W.place.where(W, p.pos) }; }''')
    R['standing_on_the_island'] = isl; print('stand', isl, flush=True)
    # the straight-line distance, start to island
    R['to_the_island']['straight_line_m'] = round(math.hypot(ix - sx, iz - sz), 1)
    # 5. round the lake: 16 points on the shore (15 to 25 m from the water, out along each direction from the lake's middle)
    # the outer shore: dry ground 14 to 20 m from the water, the furthest from the lake's middle in each of 32 directions
    pts = m.js('''([ix, iz]) => { const W = __M().world, B = 32, best = new Array(B).fill(null), H = W.HALF;
        for (let z = -H; z < H; z += 3) for (let x = -H; x < H; x += 3) { const s = W.shoreAt(x, z); if (s < 14 || s > 20 || W.wallDist(x, z) < 60) continue;
          const a = Math.atan2(x - ix, z - iz), k = Math.floor(((a / (2 * Math.PI)) + 1) % 1 * B), r = Math.hypot(x - ix, z - iz); if (r > 420) continue; if (!best[k] || r > best[k][2]) best[k] = [Math.round(x), Math.round(z), r]; }
        return best.filter(Boolean).map(p => [p[0], p[1]]); }''', [ix, iz])
    loop, total, metres = [], 0, 0
    m.js('([x, z]) => { const M = __M(); M.park(x, z, 0); }', pts[0])
    for (x, z) in pts[1:] + pts[:1]:
        a = m.js('() => { const p = __M().player.pos; return [p.x, p.z]; }')
        r = m.js(WALK, [x, z, 120]); r.pop('trail'); loop.append({'to': [x, z], **r}); total += r['seconds']; metres += math.hypot(x - a[0], z - a[1])
        print('loop', x, z, r['reached'], r['seconds'], r['swimSeconds'], flush=True)
    R['round_the_lake'] = {'how': 'dry ground 14 to 20 m from the water, the furthest from the middle in each of 32 directions; straight from point to point (tapping Jump where she stops, swimming where a leg crosses water)', 'points': len(pts), 'all_reached': all(l['reached'] for l in loop), 'seconds': round(total, 1), 'metres_point_to_point': round(metres), 'swim_seconds': round(sum(l['swimSeconds'] for l in loop), 1), 'stuck_seconds': sum(l['stuckSeconds'] for l in loop), 'legs': loop}
    print('round', R['round_the_lake']['seconds'], R['round_the_lake']['all_reached'], flush=True)
    # 6. the border: walking straight at it from the island toward the north for 20 s; then gliding at it from the rim
    walk = m.js('''([ix, iz]) => { const M = __M(), p = M.player, W = M.world; let z = iz; for (let r = 0; r < 800; r += 2) { z = iz - r; if (W.wallDist(ix, z) < 70) break; }
      M.park(ix, z, Math.PI); M.S.noDraw = true; let t = 0, closest = 1e9; while (t < 20) { M.S.camYaw = Math.PI; M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; closest = Math.min(closest, W.wallDist(p.pos.x, p.pos.z)); }
      M.input.keys = {}; M.S.noDraw = false; return { held_for_s: 20, started_m_inside_border: 70, closest_m_inside_border: +closest.toFixed(1), ended_m_inside_border: +W.wallDist(p.pos.x, p.pos.z).toFixed(1), wind: +(p.wind || 0).toFixed(2), toast: document.querySelector('#toast').textContent }; }''', [ix, iz])
    R['border_on_foot'] = walk; print('border foot', walk, flush=True)
    # ... and from where the wind held her, a jump and a Moonleap straight on out, gliding (jump held) for 20 s
    air = m.js('''([ix, iz]) => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; M.input.keys = {}; M.input.jump = false; M.frame(1 / 30); const w0 = W.wallDist(p.pos.x, p.pos.z);
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);   // jump, then Moonleap
      let t = 0, closest = 1e9; while (t < 20) { M.S.camYaw = Math.PI; M.input.keys = { KeyW: true }; M.input.jump = true; M.frame(1 / 30); t += 1 / 30; closest = Math.min(closest, W.wallDist(p.pos.x, p.pos.z)); if (p.ground && t > 2) break; }
      M.input.keys = {}; M.input.jump = false; M.S.noDraw = false;
      return { seconds: +t.toFixed(1), started_m_inside_border: +w0.toFixed(1), closest_m_inside_border: +closest.toFixed(1), landed: p.ground, ended: [Math.round(p.pos.x), Math.round(p.pos.z)], ended_m_inside_border: +W.wallDist(p.pos.x, p.pos.z).toFixed(1) }; }''', [ix, iz])
    R['border_gliding'] = air; print('border air', air, flush=True)
    # 7. jump, Moonleap, glide on the landing's flat ground; and a glide off the open north-west rim toward the island
    jm = m.js('''([x, z, yaw]) => { const M = __M(), p = M.player; M.park(x, z, yaw); M.S.noDraw = true; M.input.jump = false; M.input.keys = {}; M.frame(1 / 30); const y0 = p.pos.y; let top = 0, t = 0;
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; while (!p.ground && t < 5) { M.frame(1 / 30); t += 1 / 30; top = Math.max(top, p.pos.y - y0); }
      const jump = { height_m: +top.toFixed(2), seconds: +t.toFixed(2) };
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 8; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);
      const leapStart = p.pos.clone(); top = 0; t = 0; let glideVy = [];
      while (!p.ground && t < 30) { M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; top = Math.max(top, p.pos.y - y0); if (t > 3 && t < 5) glideVy.push(p.vy); }
      M.input.jump = false; M.input.keys = {}; M.S.noDraw = false;
      return { jump, moonleap: { top_m: +top.toFixed(1), air_seconds: +t.toFixed(1), glided_m: +Math.hypot(p.pos.x - leapStart.x, p.pos.z - leapStart.z).toFixed(1), fall_speed_while_gliding: +(glideVy.reduce((a, b) => a + b, 0) / Math.max(1, glideVy.length)).toFixed(2), landed_in: __M().world.place.where(__M().world, p.pos) } }; }''', [sx, sz, syaw])
    R['jump_moonleap_glide'] = jm; print('jump', jm, flush=True)
    rim = m.js('''([ix, iz]) => { const M = __M(), p = M.player, W = M.world, x0 = -164, z0 = -200, yaw = Math.atan2(ix - x0, iz - z0); M.park(x0, z0, yaw); M.S.noDraw = true; M.input.jump = false; M.frame(1 / 30); const y0 = p.pos.y, s0 = p.pos.clone(); let t = 0;
      M.input.jump = true; M.frame(1 / 30); M.input.jump = false; for (let i = 0; i < 6; i++) M.frame(1 / 30); M.input.jump = true; M.frame(1 / 30);
      while (!p.ground && t < 90) { M.S.camYaw = yaw; M.input.keys = { KeyW: true }; M.input.jump = true; M.frame(1 / 30); t += 1 / 30; }
      M.input.jump = false; M.input.keys = {}; M.S.noDraw = false;
      return { from: [x0, z0, +y0.toFixed(1)], height_above_lake_m: +(y0 - 3).toFixed(1), landed_at: [Math.round(p.pos.x), Math.round(p.pos.z), +p.pos.y.toFixed(1)], landed_in: W.place.where(W, p.pos), air_seconds: +t.toFixed(1), glided_m: +Math.hypot(p.pos.x - s0.x, p.pos.z - s0.z).toFixed(1) }; }''', [ix, iz])
    R['glide_off_rim'] = rim; print('rim', rim, flush=True)
    # 8. Talk and swap; the frame cap
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); M.ally.pos.set(x - 1.5, M.world.h(x - 1.5, z + 1), z + 1); M.ally.ground = true; }', [sx, sz, syaw]); m.step(3)
    tk = m.js('''() => { const M = __M(), k = M.player.kind === 'kore' ? M.player : M.ally; M.setTalk(true); for (let i = 0; i < 20; i++) M.frame(1 / 30);
      const on = { talking: M.S.talking, veil_sheer: k.m.veil ? k.m.veil.sheer : null, apart_m: +M.player.pos.distanceTo(M.ally.pos).toFixed(2) };
      M.setTalk(false); for (let i = 0; i < 10; i++) M.frame(1 / 30); const off = { talking: M.S.talking, veil_sheer: k.m.veil ? k.m.veil.sheer : null }; return { on, off }; }''')
    R['talk'] = tk; print('talk', tk, flush=True)
    sw = m.js('''() => { const M = __M(), a = M.player.kind; M.swap(); const b = __M().player.kind; for (let i = 0; i < 5; i++) M.frame(1 / 30); const c = __M().player.kind; M.swap(); return { before: a, after: b, held: c, back: __M().player.kind, button: document.querySelector('#bSwap').textContent }; }''')
    R['swap'] = sw; print('swap', sw, flush=True)
    cap = m.js('''() => { const M = __M(); M.S.noDraw = true; M.loop(); let t = performance.now(); const out = {};
      const drive = (n, per) => { const f0 = M.S.frame, when = []; for (let i = 0; i < n; i++) { t += per; const q = window.__rafQ; window.__rafQ = []; const fr = M.S.frame; for (const cb of q) cb(t); if (M.S.frame > fr) when.push(t); } const gaps = when.slice(1).map((v, i) => +(v - when[i]).toFixed(2)); return { refreshes: n, frames: M.S.frame - f0, gaps_ms: [...new Set(gaps)] }; };
      for (const [cap, hz] of [['30', 90], ['30', 60], ['60', 60], ['off', 90]]) { M.setCap(cap, false); drive(45, 1000 / hz); out[cap + ' on a ' + hz + ' screen'] = drive(hz * 2, 1000 / hz); }
      M.setCap('30', false); M.S.noDraw = false; return out; }''')
    R['frame_cap_in_page'] = cap; print('cap', cap, flush=True)
    R['phone_default_cap'] = m.js('() => __M().S.cap')
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]; print('errors', m.errors[:5], 'requests', m.requests[:5])
R['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(R, open(os.path.join(HERE, 'results-checks' + TAG + '.json'), 'w'), indent=1)
