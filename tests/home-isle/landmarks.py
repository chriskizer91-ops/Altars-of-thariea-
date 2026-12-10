"""landmarks.py: Home Isle step 2 checked by hand, in the page, the game's clock stepped by hand (1/30 s a step), nothing
drawn while she moves (S.noDraw), as checks.py does. On the Phone setting.
  1. sizes: every landmark here next to the same model built with Eleven Altars' own settings (they should match)
  2. walls: for each building and tower, a walk straight at a wall from 14 m out: where she was stopped
  3. stairs: the Moonstair's and Elderhollow's stairs climbed to the top, the Wellstair's walked down to its floor and back
  4. updrafts: stepping into each well: the height reached and the seconds it took
  5. the Sky Garden: from the start, a walk to the garden's well, the ride up, the glide over and the landing: its time
  6. the Drift: from the Moonstair's top, Moonleap and glide from island to island up to the garden (Dec 9: islands 1 to 4,
     then the garden; the fifth island is lifted where only Kore's bridge of thread reaches)
Writes tests/home-isle/results-landmarks.json.   python3 -I tests/home-isle/landmarks.py"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle, STEP, TAG
HERE = os.path.dirname(os.path.abspath(__file__))
# step 3: with ALTARS_STEP=step-3 the results go to results-landmarks-step3.json (step 2's file is kept as it was)
OUT = os.path.join(HERE, 'results-landmarks' + ('' if STEP in ('step-1', 'step-2') else TAG) + '.json')

# the page-side helpers: a "pilot" that steers her through a list of points (W held, the camera turned to the next point),
# jumping or gliding when told; it records what happened
LIB = r'''
window.__T = {
  M: () => __M(),
  put(x, z, y, yaw = 0) { const M = __M(), p = M.player; p.pos.set(x, y ?? M.world.h(x, z), z); p.vy = 0; p.ground = y == null; p.soar = false; p.flyV = null; p.dashT = 0; p.yaw = yaw; M.S.camYaw = yaw;
    const a = M.ally; a.pos.set(x - 2, M.world.h(x - 2, z - 2), z - 2); a.ground = true; a.soar = false; a.vy = 0; },
  // steer through pts [[x, z, opts]...]; opts.jump: hold jump while going there; opts.leap: a Moonleap there (jump twice)
  fly(pts, maxS, o = {}) {
    const M = __M(), p = M.player; M.S.noDraw = true; let t = 0, i = 0, maxY = -1e9, minY = 1e9, stuck = 0, last = p.pos.clone(), trail = [], events = [];
    let jt = 0;
    while (t < maxS && i < pts.length) {
      const [tx, tz, op = {}] = pts[i], dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz);
      const reached = op.untilY != null ? p.pos.y >= op.untilY : op.apex ? (!p.ground && p.vy < 0 && jt > 0.6) : op.land || op.home != null ? (p.ground && jt > 0.3) : d < (op.r || 1.0);
      if (reached) { events.push({ at: i, t: +t.toFixed(2), y: +p.pos.y.toFixed(2), ground: p.ground }); i++; jt = 0; continue; }
      M.S.camYaw = Math.atan2(dx, dz); M.input.keys = op.still || op.slow || op.apex || op.home != null ? {} : { KeyW: true }; M.input.y = op.slow ? op.slow : 0;   // slow: the thumb stick only part way
      // home: come down onto a floating island at (tx, tz) whose top is op.home: the stick pushed less the nearer she is,
      // jump held (gliding) until she is 1.5 m over it, then let go (she drops)
      if (op.home != null) M.input.y = Math.min(1, d / 10);
      // jumping: 'jump' holds it (a jump, then a glide); 'leap' presses it again in the air (a Moonleap), then holds it
      let jump = !!op.hold; if (op.leap || op.apex) { jump = jt < 0.1 || (jt > 0.35 && jt < 0.45) || jt > 0.6; } if (op.tap) jump = jt < 0.12;
      if (op.home != null) jump = p.pos.y > op.home + 1.5;
      M.input.jump = jump; jt += 1 / 30;
      M.frame(1 / 30); t += 1 / 30;
      maxY = Math.max(maxY, p.pos.y); minY = Math.min(minY, p.pos.y);
      if (Math.round(t * 30) % 15 === 0) { if (p.pos.distanceTo(last) < 0.2 && !op.still) stuck++; last.copy(p.pos); trail.push([+p.pos.x.toFixed(1), +p.pos.z.toFixed(1), +p.pos.y.toFixed(2), p.ground ? 1 : 0]); }
    }
    M.input.keys = {}; M.input.jump = false; M.input.y = 0; M.S.noDraw = false;
    return { done: i >= pts.length, reachedPoint: i, seconds: +t.toFixed(1), at: [+p.pos.x.toFixed(2), +p.pos.z.toFixed(2), +p.pos.y.toFixed(2)], ground: p.ground, maxY: +maxY.toFixed(2), minY: +minY.toFixed(2), stuckHalfSeconds: stuck, events, trail };
  },
  // walk straight at (tx, tz) for s seconds: the nearest she came
  walkAt(x0, z0, tx, tz, s) {
    const M = __M(), p = M.player; this.put(x0, z0, null, Math.atan2(tx - x0, tz - z0)); M.S.noDraw = true; let t = 0, near = 1e9, maxY = p.pos.y;
    while (t < s) { M.S.camYaw = Math.atan2(tx - x0, tz - z0); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; near = Math.min(near, Math.hypot(p.pos.x - tx, p.pos.z - tz)); maxY = Math.max(maxY, p.pos.y); }
    M.input.keys = {}; M.S.noDraw = false;
    return { nearest: +near.toFixed(2), at: [+p.pos.x.toFixed(2), +p.pos.z.toFixed(2), +p.pos.y.toFixed(2)], ground0: +M.world.h(x0, z0).toFixed(2), maxY: +maxY.toFixed(2) };
  },
  // stand in a well and let the wind lift her; jump held (glide) so she soars, as a player would
  ride(w, s) {
    const M = __M(), p = M.player; this.put(w.x, w.z, null, 0); M.S.noDraw = true; let t = 0, top = p.pos.y, tTop = 0;
    while (t < s) { M.input.keys = {}; M.input.jump = false; M.frame(1 / 30); t += 1 / 30; if (p.pos.y > top + 0.01) { top = p.pos.y; tTop = t; } }
    M.S.noDraw = false; return { from: +w.y0.toFixed(2), reached: +top.toFixed(2), rise: +(top - w.y0).toFixed(2), seconds: +tTop.toFixed(1), windTop: +w.top.toFixed(2) };
  },
};
'''
R = {}
with Isle('phone', (480, 300)) as m:
    print('load', round(m.load, 1), flush=True)
    m.js('() => { ' + LIB + ' }')
    # ---------------------------------------------------------------- 1. sizes
    R['sizes'] = m.js(r'''() => { const M = __M(), out = [];
      for (const it of M.marks.list) { const b = it.box, s = it.levels[0].grp.scale;
        out.push({ name: it.name, at: [+it.x.toFixed(1), +it.z.toFixed(1)], ground: +it.y.toFixed(2), width: +(b.max.x - b.min.x).toFixed(2), depth: +(b.max.z - b.min.z).toFixed(2), height: +(b.max.y - b.min.y).toFixed(2), scale: [s.x, s.y, s.z] }); }
      return out; }''')
    R['ea_sizes'] = m.js(r'''() => { const M = __M(), out = {}; const P = M.marks.eaSizes ? M.marks.eaSizes() : null; return P; }''')
    R['summary'] = m.js('() => __M().marks.summary()')
    R['nudges'] = m.js('() => __M().marks.nudges.map(n => ({ what: n.what, from: [+n.from.x.toFixed(2), +n.from.z.toFixed(2)], to: [+n.to.x.toFixed(2), +n.to.z.toFixed(2)], metres: +n.m.toFixed(1) }))')
    R['wells'] = m.js('() => __M().marks.wells.map(w => ({ of: w.of, x: +w.x.toFixed(2), z: +w.z.toFixed(2), ground: +w.y0.toFixed(2), top: +w.top.toFixed(2) }))')
    R['library'] = m.js('() => __M().marks.library'); R['moonstair_foot'] = m.js('() => __M().marks.msFoot')
    R['start'] = m.js('() => __M().world.SPAWN')
    print('sizes', len(R['sizes']), flush=True)
    # ---------------------------------------------------------------- 2. walls (approach from the side away from any door)
    walls = m.js(r'''() => { const M = __M(), S = M.marks.list, f = n => S.find(i => i.name === n), out = [];
      const tests = [['Moonstair', 2.4], ['Windneedle', 0.5], ['Elderhollow', null], ['Thimble Cottage', 0], ['Starfall Observatory', 1.0], ['Wellstair', 2.0], ['Moon Circle Altar', 0.3], ['Thornroot Altar', 1.2]];
      for (const [n, a0] of tests) { const it = f(n); let a = a0;
        if (n === 'Elderhollow') a = Math.atan2(-it.z, -it.x) + Math.PI;            // the side away from its door
        const x0 = it.x + Math.cos(a) * 14, z0 = it.z + Math.sin(a) * 14, r = __T.walkAt(x0, z0, it.x, it.z, 6);
        out.push({ name: n, from: [+x0.toFixed(1), +z0.toFixed(1)], ...r }); }
      return out; }''')
    R['walls'] = walls
    for w in walls: print('wall', w, flush=True)
    # ---------------------------------------------------------------- 3. stairs
    R['stairs'] = {}
    # the Moonstair: Eleven Altars' own stair (landmarks.js moonstair): N steps, 3.25 turns from a0, each at radius (r(y)+6.35)/2
    ms = m.js(r'''() => { const M = __M(), it = M.marks.list.find(i => i.name === 'Moonstair'), W = M.world, sp = W.SPAWN, H = 34, N = Math.round(H / 0.31), sweep = 3.25 * 2 * Math.PI,
        a0 = Math.atan2(sp.z - it.z, sp.x - it.x), rr = y => 3.9 + (3.3 - 3.9) * y / H, pts = [];
      for (let k = 0; k < N; k += 2) { const a = a0 + (k + 0.5) / N * sweep, y = (k + 1) * H / N, mid = (rr(y) + 6.35) / 2; pts.push([it.x + Math.cos(a) * mid, it.z + Math.sin(a) * mid]); }
      // the top: walk onto the platform's middle
      const aEnd = a0 + sweep; pts.push([it.x + Math.cos(aEnd + 0.4) * 3, it.z + Math.sin(aEnd + 0.4) * 3, { r: 1.2 }]);
      // the foot: she starts just outside the footing by the first step, and hops onto the footing (0.65 m) first
      const a = a0 + 0.5 / N * sweep, sx = it.x + Math.cos(a - 0.25) * 8.5, sz = it.z + Math.sin(a - 0.25) * 8.5; __T.put(sx, sz);
      const hop = __T.fly([[it.x + Math.cos(a - 0.2) * 5.8, it.z + Math.sin(a - 0.2) * 5.8, { tap: true, r: 0.8 }]], 6);
      const r = __T.fly(pts, 120); r.trail = r.trail.filter((_, i) => i % 6 === 0); return { foot: +it.y.toFixed(2), top: +(it.y + H).toFixed(2), hop: { done: hop.done, y: hop.at[2] }, ...r }; }''')
    R['stairs']['Moonstair'] = ms; print('moonstair', {k: v for k, v in ms.items() if k not in ('trail', 'events')}, flush=True)
    # Elderhollow: in at its door, up the shelf-fungus steps inside (104 steps, 3.1 turns), onto the crown deck (34 m)
    el = m.js(r'''() => { const M = __M(), it = M.marks.list.find(i => i.name === 'Elderhollow'), door = Math.atan2(-it.z, -it.x), H = 34, N = 104, turns = 3.1, a0 = door + 0.9,
        ro = y => 4.9 + 2.6 * KS(3.5, 0, y) - 0.6 * KS(4, 30, y) + 0.5 * KS(30, 36, y), ri = y => ro(y) - 1.05 - 1.2 * KS(3, 0, y), pts = [];
      function KS(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
      pts.push([it.x + Math.cos(door) * 9, it.z + Math.sin(door) * 9], [it.x + Math.cos(door) * 2, it.z + Math.sin(door) * 2, { r: 1.2 }]);
      for (let k = 0; k < N; k += 2) { const a = a0 + k / N * turns * 2 * Math.PI, y = 0.32 * (k + 1), r = ri(y) - 0.7; pts.push([it.x + Math.cos(a) * r, it.z + Math.sin(a) * r]); }
      // the last step is 0.8 m under the crown's deck: a hop up onto it, across from the hatch the steps come up through
      const aTop = a0 + turns * 2 * Math.PI; pts.push([it.x + Math.cos(aTop + Math.PI) * 3.0, it.z + Math.sin(aTop + Math.PI) * 3.0, { tap: true, r: 1.2 }], [it.x + Math.cos(aTop + Math.PI) * 3.0, it.z + Math.sin(aTop + Math.PI) * 3.0, { still: true, land: true }]);
      __T.put(it.x + Math.cos(door) * 13, it.z + Math.sin(door) * 13); const r = __T.fly(pts, 160); r.trail = r.trail.filter((_, i) => i % 6 === 0); return { foot: +it.y.toFixed(2), deck: +(it.y + H + 0.1).toFixed(2), ...r }; }''')
    R['stairs']['Elderhollow'] = el; print('elderhollow', {k: v for k, v in el.items() if k not in ('trail', 'events')}, flush=True)
    # the Wellstair: in at the gap in its wall, down the stair winding round the shaft (1.6 turns) to the floor, then back up
    ws = m.js(r'''() => { const M = __M(), it = M.marks.list.find(i => i.name === 'Wellstair'), R = 6, Dp = 12, N = Math.round(Dp / 0.3), turns = 1.6, a0 = Math.atan2(-it.z, -it.x), down = [];
      for (let k = 0; k < N; k += 2) { const a = a0 + (k + 0.5) / N * turns * 2 * Math.PI; down.push([it.x + Math.cos(a) * (R - 0.85), it.z + Math.sin(a) * (R - 0.85)]); }
      const aEnd = a0 + turns * 2 * Math.PI; const floor = [it.x + Math.cos(aEnd + 0.5) * 3.2, it.z + Math.sin(aEnd + 0.5) * 3.2, { r: 1.0 }];
      __T.put(it.x + Math.cos(a0) * 11, it.z + Math.sin(a0) * 11);
      const r1 = __T.fly([[it.x + Math.cos(a0) * 6.6, it.z + Math.sin(a0) * 6.6, { r: 0.8 }], ...down, floor], 90);
      const up = []; for (let k = N - 1; k >= 0; k--) { const a = a0 + (k + 0.5) / N * turns * 2 * Math.PI; up.push([it.x + Math.cos(a) * (R - 0.85), it.z + Math.sin(a) * (R - 0.85), k === N - 1 ? { r: 0.8 } : {}]); }
      up.push([it.x + Math.cos(a0) * 6.6, it.z + Math.sin(a0) * 6.6, { r: 0.8 }], [it.x + Math.cos(a0) * 11, it.z + Math.sin(a0) * 11]);
      const r2 = __T.fly(up, 90);
      return { collar: +it.y.toFixed(2), floor: +(it.y - Dp + 0.05).toFixed(2), down: { done: r1.done, seconds: r1.seconds, lowest: r1.minY, at: r1.at, stuck: r1.stuckHalfSeconds }, up: { done: r2.done, seconds: r2.seconds, at: r2.at, stuck: r2.stuckHalfSeconds } }; }''')
    R['stairs']['Wellstair'] = ws; print('wellstair', ws, flush=True)
    # ---------------------------------------------------------------- 4. updrafts
    R['updrafts'] = m.js('() => __M().marks.wells.map(w => ({ of: w.of, at: [+w.x.toFixed(1), +w.z.toFixed(1)], ...__T.ride(w, 25) }))')
    for u in R['updrafts']: print('updraft', u, flush=True)
    # ---------------------------------------------------------------- 5. the Sky Garden from the start, by its well
    sg = m.js(r'''() => { const M = __M(), W = M.world, g = M.marks.garden, w = M.marks.wells.find(v => v.of === 'garden'), sp = W.SPAWN; __T.put(sp.x, sp.z);
      const ax = w.x + (sp.x - w.x) / Math.hypot(sp.x - w.x, sp.z - w.z) * 3, az = w.z + (sp.z - w.z) / Math.hypot(sp.x - w.x, sp.z - w.z) * 3;
      const r = __T.fly([[ax, az, { r: 0.6 }], [w.x, w.z, { slow: 0.3, r: 0.5 }], [w.x + 0.01, w.z + 0.01, { still: true, untilY: w.top - 3 }], [g.x, g.z, { hold: true, r: 3 }], [g.x + 1, g.z + 1, { still: true, land: true }]], 120);
      r.trail = r.trail.filter((_, i) => i % 4 === 0);
      return { garden: { x: +g.x.toFixed(1), z: +g.z.toFixed(1), y: +g.y.toFixed(2) }, landedOnGarden: r.ground && Math.hypot(r.at[0] - g.x, r.at[1] - g.z) < g.r && r.at[2] > g.y - 2, ...r }; }''')
    R['sky_garden_route'] = sg; print('garden route', {k: v for k, v in sg.items() if k not in ('trail',)}, flush=True)
    # ---------------------------------------------------------------- 6. the Drift from the Moonstair's top (Moonleap and glide)
    # from the Moonstair's top, then from each island: a Moonleap straight up, then gliding over to the next and down onto it
    dr = m.js(r'''() => { const M = __M(), ms = M.marks.list.find(i => i.name === 'Moonstair'), isl = M.marks.list.filter(i => /^The Drift|Sky Garden/.test(i.name) && i.name !== 'The Drift 5'), out = [];   // Dec 9: the fifth island is lifted (Kore's alone); the stair runs from the fourth to the garden
      __T.put(ms.x + 2, ms.z + 2, ms.y + 34.1); M.frame(1 / 30); let ok = true;
      for (const it of isl) { const top = M.solids.floor(it.x, it.y + 20, it.z, 0.5, 40) ?? it.y;
        const r = __T.fly([[it.x, it.z, { apex: true }], [it.x, it.z, { home: top }]], 40);
        const on = r.ground && Math.hypot(r.at[0] - it.x, r.at[1] - it.z) < it.r && r.at[2] > top - 2.5; out.push({ to: it.name, landed: on, seconds: r.seconds, at: r.at, top: +top.toFixed(2), highest: r.maxY }); if (!on) { ok = false; break; } }
      return { allLanded: ok, seconds: +out.reduce((t, h) => t + h.seconds, 0).toFixed(1), hops: out }; }''')
    R['drift_route'] = dr; print('drift', dr, flush=True)
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:10]
json.dump(R, open(OUT, 'w'), indent=1)
print('errors', R['errors'], 'requests', R['requests'])
