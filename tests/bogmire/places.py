"""places.py: Bogmire Fen's places checked in the page (as Mirrormere's tests/mirrormere/places.py, shorter), on the Laptop
setting, the game's clock stepped by hand (1/30 s a step), the walks not drawn (S.noDraw).
  1. every place is there (its model built, its triangles), where it stands, the ground and the water there
  2. each model's underside against the ground under its middle (floating more than 0.5 m, or buried)
  3. the start, the camp altars, the great altar and the ring stand on dry ground, inside the wall
  4. each camp altar and each place is walked to from the start by the game's own moving (W held toward it, Jump tapped
     where she is held, swimming where the way crosses water); the dark heart is NOT reached at the surface (the thickets)
  5. walls stop her: walking straight at a stilt hut for 6 s she ends outside it
NOT RUN YET (no browser where it was written).   python3 -I tests/bogmire/places.py   -> tests/bogmire/results-places.json"""
import os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Fen, Checks, results, WALK
C = Checks(); R = {'places': [], 'walks': []}
LIST = '''() => { const M = __M(), K = M.marks, W = M.world, T = window.THREE_FOR_TESTS;
  return K.list.map(it => { let tris = it.tris || 0, low = null; if (it.grp) { it.grp.updateMatrixWorld(true); const b = new T.Box3().setFromObject(it.grp); if (isFinite(b.min.y)) low = +b.min.y.toFixed(2);
      if (!tris) it.grp.traverse(o => { if (o.isMesh && o.geometry) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); }
    return { name: it.name, kind: it.kind, x: +it.x.toFixed(1), z: +it.z.toFixed(1), ground: +W.h(it.x, it.z).toFixed(2), water: +W.wlAt(it.x, it.z).toFixed(2), low, tris: Math.round(tris) }; }); }'''
SPOTS = '''() => { const M = __M(), G = M.growth, W = M.world, P = M.marks.P, at = (n, p) => ({ n, x: +p.x.toFixed(1), z: +p.z.toFixed(1), h: +W.h(p.x, p.z).toFixed(2), wl: +W.wlAt(p.x, p.z).toFixed(2), wall: +W.wallDist(p.x, p.z).toFixed(1) });
  return [at('start', M.player.pos), ...G.sites.map(s => at(s.id, s)), at('ring', P.ring)]; }'''
with Fen('laptop', (960, 540)) as m:
    m.run(30)
    L = m.js(LIST); R['places'] = L
    C('every place is built (a model with triangles)', all(p['tris'] > 0 for p in L), [(p['name'], p['tris']) for p in L if p['tris'] <= 0])
    floating = [p for p in L if p['low'] is not None and p['kind'] not in ('thickets', 'rushlights', 'buoy') and p['low'] > max(p['ground'], p['water'] - 3) + 0.5]
    C('no place floats over its ground (its underside within 0.5 m)', not floating, floating)
    S = m.js(SPOTS); R['spots'] = S
    C('the start, the camp altars, the great altar and the ring stand on dry ground inside the wall', all(s['h'] > s['wl'] + 0.2 and s['wall'] > 20 for s in S), [s for s in S if not (s['h'] > s['wl'] + 0.2 and s['wall'] > 20)])
    start = m.js('() => [__M().player.pos.x, __M().player.pos.z]')
    targets = [(s['n'], s['x'], s['z']) for s in S if s['n'].startswith('bogmire-camp')] + [(p['name'], p['x'], p['z']) for p in L if p['kind'] not in ('thickets', 'rushlights', 'altar', 'ring', 'great')]
    for name, x, z in targets:
        m.park(start[0], start[1], 0); m.run(5)
        w = m.js(WALK, [x, z, 240, 6]); w['to'] = name; R['walks'].append(w); print(' ', name, w, flush=True)
    C('every camp altar and every place on the land is reached from the start by walking (and swimming)', all(w['reached'] for w in R['walks']), [w for w in R['walks'] if not w['reached']])
    H = m.js('() => { const P = __M().marks.P; return [P.heart.x, P.heart.z]; }')
    m.park(start[0], start[1], 0); m.run(5); w = m.js(WALK, [H[0], H[1], 240, 6])
    d = m.js('([x, z]) => Math.hypot(__M().player.pos.x - x, __M().player.pos.z - z)', H)
    C('at the surface the drowned thickets keep her out of the dark heart (held 50 m or more from its middle)', d > 49, {'walk': w, 'from_middle': d})
    hut = next((p for p in L if p['kind'] == 'huts'), None)
    if hut:
        # (wave 2: the place's middle is the open ground between Eleven Altars' two huts (landmarks.js huts: one at (-3, 0), one at
        # (3.6, 1.2) in the place's own turn), so she is walked at the first hut's middle from behind its solid back wall)
        Hu = m.js('() => { const h = __M().marks.P.huts; return [h.x, h.z, h.yaw || 0]; }')
        import math
        rot = lambda lx, lz: (Hu[0] + lx * math.cos(Hu[2]) + lz * math.sin(Hu[2]), Hu[1] - lx * math.sin(Hu[2]) + lz * math.cos(Hu[2]))
        hc, back = rot(-3, 0), rot(-3, -12)
        m.park(back[0], back[1], math.atan2(hc[0] - back[0], hc[1] - back[1])); m.run(5); m.js(WALK, [hc[0], hc[1], 6, 0.2])
        d = m.js('([x, z]) => Math.hypot(__M().player.pos.x - x, __M().player.pos.z - z)', list(hc))
        C('walking straight at a stilt hut for 6 s she ends outside it (or up on its deck)', d > 1.0 or m.js('() => __M().player.pos.y') > hut['ground'] + 1, d)
    C('no page errors', not m.errors, m.errors[:5])
results('places', {**C.out(), **R}); print('passed', C.out()['passed'], 'of', C.out()['of'])
