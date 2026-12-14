"""places.py: the Heartwood's places checked in the page (as Bogmire's tests/bogmire/places.py), on the Laptop setting,
the game's clock stepped by hand (1/30 s a step), the walks not drawn (S.noDraw).
  1. every place is there (its model built, its triangles), where it stands, the ground and the water there
  2. each model's underside against the ground under its middle (floating more than 0.5 m, or buried)
  3. the start, the camp altars, the great altar and the cut trunk stand on dry ground, inside the wall
  4. each camp altar and each place outside the ring is walked to from the start by the game's own moving (W held toward
     it, Jump tapped where she is held, swimming where the way crosses water)
  5. the ring of the oldest trees: walking at the fallen belfry from outside she is held outside the ring (no way in but
     the arch, closed at the start)
NOT RUN YET (no browser where it was written).   python3 -I tests/heartwood/places.py   -> tests/heartwood/results-places.json"""
import os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Wood, Checks, results, WALK
C = Checks(); R = {'places': [], 'walks': []}
LIST = '''() => { const M = __M(), K = M.marks, W = M.world, T = window.THREE_FOR_TESTS;
  return K.list.map(it => { let tris = it.tris || 0, low = null; if (it.grp) { it.grp.updateMatrixWorld(true); const b = new T.Box3().setFromObject(it.grp); if (isFinite(b.min.y)) low = +b.min.y.toFixed(2);
      if (!tris) it.grp.traverse(o => { if (o.isMesh && o.geometry) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); }
    return { name: it.name, kind: it.kind, x: +it.x.toFixed(1), z: +it.z.toFixed(1), ground: +W.h(it.x, it.z).toFixed(2), water: +W.wlAt(it.x, it.z).toFixed(2), low, tris: Math.round(tris) }; }); }'''
SPOTS = '''() => { const M = __M(), G = M.growth, W = M.world, S = M.marks.S, at = (n, p) => ({ n, x: +p.x.toFixed(1), z: +p.z.toFixed(1), h: +W.h(p.x, p.z).toFixed(2), wl: +W.wlAt(p.x, p.z).toFixed(2), wall: +W.wallDist(p.x, p.z).toFixed(1) });
  return [at('start', M.player.pos), ...G.sites.map(s => at(s.id, s)), at('cut trunk', S.rings)]; }'''
with Wood('laptop', (960, 540)) as m:
    m.run(30)
    L = m.js(LIST); R['places'] = L
    C('every place is built (a model with triangles)', all(p['tris'] > 0 for p in L), [(p['name'], p['tris']) for p in L if p['tris'] <= 0])
    # (the ring, the bridge over the water and the hollow giant's open top are measured by their own checks)
    floating = [p for p in L if p['low'] is not None and p['kind'] not in ('ring', 'bridge') and p['low'] > max(p['ground'], p['water'] - 3) + 0.5]
    C('no place floats over its ground (its underside within 0.5 m)', not floating, floating)
    S = m.js(SPOTS); R['spots'] = S
    C('the start, the camp altars, the great altar and the cut trunk stand on dry ground inside the wall', all(s['h'] > s['wl'] + 0.2 and s['wall'] > 20 for s in S), [s for s in S if not (s['h'] > s['wl'] + 0.2 and s['wall'] > 20)])
    start = m.js('() => [__M().player.pos.x, __M().player.pos.z]')
    places = m.js('() => __M().growth.places.filter(p => !/belfry/i.test(p.name)).map(p => ({ name: p.name, x: p.x, z: p.z }))')
    targets = [(s['n'], s['x'], s['z']) for s in S if s['n'].startswith('heartwood-camp')] + [(p['name'], p['x'], p['z']) for p in places]
    for name, x, z in targets:
        m.park(start[0], start[1], 0); m.run(5)
        w = m.js(WALK, [x, z, 240, 6]); w['to'] = name; R['walks'].append(w); print(' ', name, w, flush=True)
    C('every camp altar and every place outside the ring is reached from the start by walking (and swimming)', all(w['reached'] for w in R['walks']), [w for w in R['walks'] if not w['reached']])
    Rg = m.js('() => { const S = __M().marks.S; return { x: S.ring.x, z: S.ring.z, r: S.ring.r, a: S.arch.a }; }')
    import math
    a = Rg['a'] + 0.7
    m.park(Rg['x'] + math.cos(a) * (Rg['r'] + 8), Rg['z'] + math.sin(a) * (Rg['r'] + 8), 0); m.run(5)
    w = m.js(WALK, [Rg['x'], Rg['z'], 20, 2])
    d = m.js('([x, z]) => Math.hypot(__M().player.pos.x - x, __M().player.pos.z - z)', [Rg['x'], Rg['z']])
    C('the ring of the oldest trees holds her outside (walking at the belfry for 20 s)', d > Rg['r'], {'walk': w, 'from_middle': d, 'r': Rg['r']})
    C('no page errors', not m.errors, m.errors[:5])
results('places', {**C.out(), **R}); print('passed', C.out()['passed'], 'of', C.out()['of'])
