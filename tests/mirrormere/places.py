"""places.py: Mirrormere step 2's places checked in the page, on the Laptop setting (Christopher, Dec 12: "our main focus is
that it runs smoothly and looks great on the laptop"), with the game's clock stepped by hand (1/30 s a step) and walking done
with nothing drawn (S.noDraw), as step 1's checks.py does.
  1. every place is there (its model built, its triangles) and where it stands; the nudges
  2. each stands on its ground: straight down through each piece of its model, every 0.5 m or so over its footprint, the
     lowest and highest surface of the model against the ground there. Floating: the model's underside more than 0.2 m
     over the ground across most of a piece (an overhang at an edge is counted apart, as "edge gap"). Buried: the piece
     shows less than half its own height above the ground. Pieces on water (the jetties) are checked by their own rules (5)
  3. no two places overlap (their footprints on the ground, 0.5 m cells, from the same downward look), none stands in the
     landing's clearing (20 m) or on the start
  4. each can be walked to from the start by the game's own moving (W held toward it, Jump tapped where she stops at deep
     water, swimming where the way crosses the lake) and she stands on it or beside it
  5. the jetties: walked from their root on land to their far end, standing on the deck; their decks over water, their
     roots at the shore, their far ends over water deep enough to swim
  6. a witch stands on the great altar's dais
  7. walls, pillars and stones stop her (walking straight at each for 6 s)
  8. the camp altars' spots: flat, dry, clear, and as far apart as the rule says
Writes tests/mirrormere/results-places.json.   python3 -I tests/mirrormere/places.py"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere
HERE = os.path.dirname(os.path.abspath(__file__))
FAKE_RAF = 'window.__rafQ = []; window.requestAnimationFrame = (cb) => { window.__rafQ.push(cb); return window.__rafQ.length; };'
# the walker (step 1's checks.py WALK), plus: where she ends, standing on a solid floor or not
WALK = '''([tx, tz, maxS, hop = true, near = 4]) => { const M = __M(), p = M.player, W = M.world; M.S.noDraw = true; let t = 0, swam = 0, stuck = 0, last = p.pos.clone(), hops = 0, hopT = 0;
  const recent = [];
  while (t < maxS) { const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz); if (d < near) break;
    recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hop && hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) { hopT = 3; hops++; }
    M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30;
    if (W.h(p.pos.x, p.pos.z) < W.wlAt(p.pos.x, p.pos.z) - 0.9 && p.pos.y < W.wlAt(p.pos.x, p.pos.z) - 0.5) swam += 1 / 30;
    if (Math.round(t * 30) % 30 === 0) { if (p.pos.distanceTo(last) < 0.5) stuck++; last.copy(p.pos); } }
  M.input.keys = {}; M.input.jump = false; for (let i = 0; i < 20; i++) M.frame(1 / 30); M.S.noDraw = false;
  const g = W.h(p.pos.x, p.pos.z), sf = M.solids.floor(p.pos.x, p.pos.y, p.pos.z, 0.3, 3);
  return { reached: Math.hypot(tx - p.pos.x, tz - p.pos.z) < near + 0.5, left_m: +Math.hypot(tx - p.pos.x, tz - p.pos.z).toFixed(1), at: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1), +p.pos.y.toFixed(2)], seconds: +t.toFixed(1), jumps: hops, stuckSeconds: stuck,
    swimSeconds: +swam.toFixed(1), standing: p.ground, swimming: g < W.wlAt(p.pos.x, p.pos.z) - 0.9 && !(sf !== null && Math.abs(sf - p.pos.y) < 0.1), on_solid_floor: sf !== null && Math.abs(sf - p.pos.y) < 0.1, ground_under_m: +g.toFixed(2) }; }'''
# straight down through every piece of each place: [place, piece, samples of {x, z, ground, top, bottom}]
LOOK = '''() => { const M = __M(), K = M.marks, W = M.world, T = window.THREE_FOR_TESTS;
  // every place at its full model (the near copy), so the look is at what is drawn close up
  for (const L of K.lm.lods) { if (L.near) L.near.visible = true; if (L.farObj) L.farObj.visible = false; L.grp.visible = true; }
  for (const p of K.lm.parts) p.grp.visible = true;
  const g = K.great; g.inst.forEach((ins, i) => { ins.grp.visible = i === 0; }); g.model.stone.geometry = g.sg[0]; g.model.grp.visible = true; K.ring.grp.visible = true; K.stonesM.grp.visible = true;
  const far = new Set(K.lm.lods.map(L => L.farObj).filter(Boolean)), rc = new T.Raycaster(), out = [], cells = {};
  const drawn = (o) => o.isMesh && !far.has(o) && !o.isInstancedMesh && !(o.material && (o.material.transparent || o.material.isMeshBasicMaterial || o.material.blending === T.AdditiveBlending));
  // the pieces that rest on the ground: the whole model of each baked place; the great altar's stone (its dais and arch,
  // not the small things set on it); each standing column of the broken pillars (not the fallen capitals lying in the
  // silt); the standing stones' plinths (the stones stand on the plinths: checked against them apart)
  const base = (it) => { const L = []; if (it.kind === 'altar') L.push(g.model.stone); else if (it.kind === 'pillars') it.grp.traverse(o => { if (o.isMesh && o.geometry.type === 'CylinderGeometry') L.push(o); });
    else if (it.kind === 'stones') it.grp.children.forEach(o => { if (o.isMesh) L.push(o); }); else it.grp.traverse(o => { if (drawn(o)) L.push(o); }); return L; };
  const down = (o, x, z, top, len) => { rc.set(new T.Vector3(x, top, z), new T.Vector3(0, -1, 0)); rc.far = len; const s = o.material.side; o.material.side = T.DoubleSide; const h = rc.intersectObject(o, false); o.material.side = s; return h.map(q => q.point.y); };
  for (const it of K.list) {
    it.grp.updateMatrixWorld(true);
    const pieces = [], key = it.name; cells[key] = [];
    for (const o of base(it)) {
      const b = new T.Box3().setFromObject(o), h = b.max.y - b.min.y, st = Math.max(0.2, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 40), S = [];
      for (let z = b.min.z; z <= b.max.z; z += st) for (let x = b.min.x; x <= b.max.x; x += st) {
        const ys = down(o, x, z, b.max.y + 5, h + 10); if (!ys.length) continue;
        S.push([+x.toFixed(2), +z.toFixed(2), +W.h(x, z).toFixed(2), +Math.max(...ys).toFixed(2), +Math.min(...ys).toFixed(2)]);
      }
      // the middle of the piece's footprint: samples nearer its centre than 60% of the farthest one
      let cx = 0, cz = 0; for (const q of S) { cx += q[0]; cz += q[1]; } cx /= S.length || 1; cz /= S.length || 1;
      const rmax = Math.max(0.01, ...S.map(q => Math.hypot(q[0] - cx, q[1] - cz)));
      // how much of it is meant to stand above its own foot (its origin): the plinths and the lodge's terrace go part way into the ground by design
      const oy = o.matrixWorld.elements[13], above = oy > b.min.y && oy < b.max.y ? b.max.y - oy : h;
      pieces.push({ above: +above.toFixed(2), mesh: o.name || (it.kind === 'pillars' ? 'pillar' : it.kind === 'stones' ? 'plinths' : it.kind === 'altar' ? 'dais and arch (stone)' : 'piece'), h: +h.toFixed(2), samples: S.map(q => [...q, Math.hypot(q[0] - cx, q[1] - cz) < 0.6 * rmax ? 0 : 1]) });
    }
    // the stones on their plinths: each stone's lowest point against the plinth top under it
    if (it.kind === 'stones') { it.stonesOnPlinths = K.stonesM.stones.map(stn => { const ms = []; stn.pivot.traverse(o => { if (o.isMesh) ms.push(o); }); const b = new T.Box3(); for (const o of ms) b.expandByObject(o);
      const c = b.getCenter(new T.Vector3()), pl = []; it.grp.children.forEach(o => { if (o.isMesh) pl.push(...down(o, c.x, c.z, b.max.y + 5, 30)); }); return { stone_bottom: +b.min.y.toFixed(2), plinth_top_under_it: pl.length ? +Math.max(...pl).toFixed(2) : null }; }); }
    // its footprint on the ground: 0.5 m cells where any drawn part of it stands
    const all = new T.Box3().setFromObject(it.grp), meshes = []; it.grp.traverse(o => { if (drawn(o)) meshes.push(o); });
    for (let z = Math.floor(all.min.z * 2) / 2; z <= all.max.z; z += 0.5) for (let x = Math.floor(all.min.x * 2) / 2; x <= all.max.x; x += 0.5) {
      if (meshes.some(o => down(o, x, z, all.max.y + 5, all.max.y - all.min.y + 10).length)) cells[key].push([x, z]);
    }
    out.push({ name: it.name, kind: it.kind, pieces, stonesOnPlinths: it.stonesOnPlinths || null });
  }
  return { out, cells }; }'''
R = {'how': __doc__.split('\n  1.')[0].strip()}
t00 = time.time()
with Mere('laptop', (640, 400), init=FAKE_RAF) as m:
    R['page'] = {'setting': 'Laptop', 'load_s': round(m.load, 1), 'errors_at_load': list(m.errors), 'requests_at_load': list(m.requests)}
    print('load', R['page'], flush=True)
    info = m.js('''() => { const M = __M(), K = M.marks, W = M.world, P = K.P; return { summary: K.summary(), P, start: K.start, nudges: Object.entries(K.nudges).map(([k, v]) => ({ what: k, east_m: v[0], south_m: v[1], metres: +Math.hypot(v[0], v[1]).toFixed(1), why: v[2], from: P[k] && P[k].from, to: P[k] && { x: P[k].x, z: P[k].z } })),
      camps: K.camps, jettyRoots: K.jettyRoots, pillarCells: K.pillarCells, lightsLeftOut: K.lightsLeftOut, cleared: K.cleared, solidsTris: M.solids.tris, WL: 3, spawn: W.SPAWN, landingEA: W.sites2.landing, greatLod: K.great.lodTris, greatTris: K.great.tris }; }''')
    P = info['P']; WL = 3.0
    R['places'] = info['summary']; R['nudges'] = info['nudges'] + [{'what': n['what'], 'east_m': round(n['east_m'], 2), 'south_m': round(n['south_m'], 2), 'metres': round(n['m'], 2), 'why': n['why']} for n in info['jettyRoots']]; R['start'] = info['start']; R['lights_left_out'] = info['lightsLeftOut']; R['things_cleared'] = info['cleared']
    R['lodge_spot'] = {k: P['lodge'][k] for k in ('x', 'z', 'yaw')}
    R['jetty_spots'] = [{'name': ['The long jetties (north)', 'The long jetties (south)'][i], **{k: j[k] for k in ('x', 'z', 'yaw', 'len')}} for i, j in enumerate(P['jetties'])]
    R['great_altar_triangles'] = {'full': info['greatTris'], 'simpler_copies': info['greatLod']}
    # 1. every place is there
    want = ["The moon-watchers' lodge", 'The long jetties (north)', 'The long jetties (south)', 'The drowned village', 'The Pearl Spring', "The Heron Queen's nest",
            'Lookout cairn 1', 'Lookout cairn 2', 'Lookout cairn 3', 'The broken pillars', 'The great altar', 'The standing stones']
    have = {s['name']: s for s in info['summary']}
    R['every_place_there'] = {'wanted': len(want), 'found': sum(1 for w in want if w in have and have[w]['tris'] > 0), 'missing': [w for w in want if w not in have or have[w]['tris'] <= 0]}
    L = info['landingEA']
    for s in R['places']:
        s['from_landing_m'] = round(math.hypot(s['x'] - L['x'], s['z'] - L['z']), 1)
        s['from_start_m'] = round(math.hypot(s['x'] - info['start']['x'], s['z'] - info['start']['z']), 1)
    print('places', R['every_place_there'], flush=True)
    # 2. ground
    look = m.js(LOOK)
    ground = []
    for pl in look['out']:
        if pl['kind'] == 'jetty':
            continue
        rows = []
        for pc in pl['pieces']:
            S = pc['samples']
            if not S: continue
            gaps = [q[4] - q[2] for q in S]; inner = [q[4] - q[2] for q in S if not q[5]] or gaps
            cover = max(q[3] - q[2] for q in S)
            floating = sorted(inner)[len(inner) // 2] > 0.2          # most of the piece's footprint has air under it
            buried = cover < 0.5 * pc.get('above', pc['h'])
            rows.append({'piece': pc['mesh'], 'height_m': pc['h'], 'meant_above_its_foot_m': pc.get('above'), 'samples': len(S), 'underside_over_ground_m_middle': round(sorted(inner)[len(inner) // 2], 2), 'edge_gap_max_m': round(max(gaps), 2),
                         'shows_above_ground_m': round(cover, 2), 'floating': floating, 'buried': buried})
        under = pl['kind'] in ('village',) or pl['name'] in ('The great altar', 'The broken pillars')
        if pl.get('stonesOnPlinths'): rows.append({'piece': 'each stone on its plinth', 'stones': pl['stonesOnPlinths'], 'floating': any(q['plinth_top_under_it'] is None or q['stone_bottom'] - q['plinth_top_under_it'] > 0.2 for q in pl['stonesOnPlinths']), 'buried': False, 'edge_gap_max_m': 0})
        ground.append({'place': pl['name'], 'under_water': under, 'pieces': len(rows), 'floating': sum(r['floating'] for r in rows), 'buried': sum(r['buried'] for r in rows),
                       'worst_edge_gap_m': max([r['edge_gap_max_m'] for r in rows] or [0]), 'rows': rows})
    R['on_its_ground'] = {'tolerance': 'floating: the underside more than 0.2 m over the ground across the middle of a piece; buried: less than half of the part meant to stand above its foot shows above the ground',
                          'places': ground, 'floating_pieces': sum(g['floating'] for g in ground), 'buried_pieces': sum(g['buried'] for g in ground)}
    print('ground', [(g['place'], g['pieces'], g['floating'], g['buried'], g['worst_edge_gap_m']) for g in ground], flush=True)
    # 3. overlaps (footprint cells), the landing's clearing and the start
    cells = {k: set(map(tuple, v)) for k, v in look['cells'].items()}
    # the jetties' decks as cells (their own frame: 2.2 m wide, len long)
    for i, j in enumerate(P['jetties']):
        nm = ['The long jetties (north)', 'The long jetties (south)'][i]; cs = set()
        for t2 in range(0, int(j['len'] * 2) + 1):
            for w in (-1.0, -0.5, 0, 0.5, 1.0):
                x = j['x'] + math.sin(j['yaw']) * t2 / 2 + math.cos(j['yaw']) * w; z = j['z'] + math.cos(j['yaw']) * t2 / 2 - math.sin(j['yaw']) * w
                cs.add((round(x * 2) / 2, round(z * 2) / 2))
        cells[nm] = cs
    island = {'The great altar', 'The broken pillars'}
    pairs = []
    names = list(cells)
    for a in range(len(names)):
        for b in range(a + 1, len(names)):
            A, B = names[a], names[b]
            if {A, B} <= island: continue          # the dais and its ring of pillars are one place, the drowned island's great altar
            n = len(cells[A] & cells[B])
            if n: pairs.append({'a': A, 'b': B, 'cells': n})
    near_landing = []
    for k, cs in cells.items():
        dmin = min(math.hypot(x - L['x'], z - L['z']) for (x, z) in cs) if cs else 1e9
        dstart = min(math.hypot(x - info['start']['x'], z - info['start']['z']) for (x, z) in cs) if cs else 1e9
        near_landing.append({'place': k, 'nearest_to_landing_m': round(dmin, 1), 'nearest_to_start_m': round(dstart, 1)})
    R['overlaps'] = {'pairs_overlapping': pairs, 'count': len(pairs), 'landing_clearing_m': 20, 'in_the_landing_clearing': [n for n in near_landing if n['nearest_to_landing_m'] < 20],
                     'on_the_start': [n for n in near_landing if n['nearest_to_start_m'] < 2], 'distances': near_landing,
                     'footprint_cells': {k: len(v) for k, v in cells.items()}}
    print('overlaps', R['overlaps']['count'], R['overlaps']['in_the_landing_clearing'], flush=True)
    # 4. walked to from the start: a stand spot for each (on it, or beside it)
    S0 = info['start']
    def park_start():
        m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); const a = M.ally; a.pos.set(x - 2, 0, z + 2); a.pos.y = M.world.h(a.pos.x, a.pos.z); a.ground = true; }', [S0['x'], S0['z'], S0['yaw']])
    lo = P['lodge']
    targets = [
        ("The moon-watchers' lodge (its floor, in through the fallen end)", [[lo['x'] + math.cos(lo['yaw']) * 9, lo['z'] - math.sin(lo['yaw']) * 9], [lo['x'], lo['z']]], 2.0),
        ('The long jetties (north): its root', [[P['jetties'][0]['x'] - math.sin(P['jetties'][0]['yaw']) * 2, P['jetties'][0]['z'] - math.cos(P['jetties'][0]['yaw']) * 2]], 3),
        ('The long jetties (south): its root', [[lo['x'] + math.cos(lo['yaw']) * 9, lo['z'] - math.sin(lo['yaw']) * 9], [lo['x'] + math.sin(lo['yaw']) * 8, lo['z'] + math.cos(lo['yaw']) * 8], [P['jetties'][1]['x'] - math.sin(P['jetties'][1]['yaw']) * 2, P['jetties'][1]['z'] - math.cos(P['jetties'][1]['yaw']) * 2]], 3),
        ('The great altar (the dais)', [[P['island']['x'], P['island']['z']]], 2.5),
        ('The standing stones (in front of them)', [[P['stones']['x'] + math.sin(P['stones']['yaw']) * 4, P['stones']['z'] + math.cos(P['stones']['yaw']) * 4]], 3),
        ("The Heron Queen's nest (beside it)", [[P['nest']['x'], P['nest']['z']]], 5),
        ('The Pearl Spring (beside it)', [[P['spring']['x'], P['spring']['z']]], 4.5),
        ('The drowned village (the water over it)', [[P['village']['x'], P['village']['z']]], 6),
    ] + [('Lookout cairn %d (beside it)' % (i + 1), [[c['x'], c['z']]], 4.5) for i, c in enumerate(P['cairns'])]
    walks = []
    for name, way, near in targets:
        park_start(); legs = []; tot = 0
        for k, (x, z) in enumerate(way):
            r = m.js(WALK, [x, z, 240, True, near if k == len(way) - 1 else 3]); legs.append(r); tot += r['seconds']
        r = legs[-1]; r['seconds_total'] = round(tot, 1); r['swimSeconds_total'] = round(sum(q['swimSeconds'] for q in legs), 1); r['waypoints'] = len(way)
        walks.append({'place': name, **r}); print('walk', name, r['reached'], r['left_m'], r['seconds_total'], r['on_solid_floor'], r['swimming'], flush=True)
    R['walked_to'] = {'how': 'from the start, W held toward it (through a waypoint where said), Jump tapped where she stops at deep water', 'walks': walks,
                      'reached': sum(1 for w in walks if w['reached']), 'of': len(walks)}
    # 5. the jetties: root to end, on the deck
    jet = []
    for i, j in enumerate(P['jetties']):
        sx, sz = j['x'] - math.sin(j['yaw']) * 1.5, j['z'] - math.cos(j['yaw']) * 1.5
        m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [sx, sz, j['yaw']])
        ex, ez = j['x'] + math.sin(j['yaw']) * (j['len'] - 1.5), j['z'] + math.cos(j['yaw']) * (j['len'] - 1.5)
        r = m.js(WALK, [ex, ez, 60, False, 1.5])
        deck = m.js('''([j, WL]) => { const M = __M(), W = M.world, out = []; for (let t = 0.5; t < j.len - 0.5; t += 1) { const x = j.x + Math.sin(j.yaw) * t, z = j.z + Math.cos(j.yaw) * t;
            const f = M.solids.floor(x, WL + 2, z, 0.3, 5); out.push([+t.toFixed(1), f === null ? null : +f.toFixed(2), +W.h(x, z).toFixed(2)]); }
          const rx = j.x - Math.sin(j.yaw) * 1.5, rz = j.z - Math.cos(j.yaw) * 1.5, ex = j.x + Math.sin(j.yaw) * (j.len - 0.5), ez = j.z + Math.cos(j.yaw) * (j.len - 0.5);
          return { deck: out, ground_1_5m_behind_root: +W.h(rx, rz).toFixed(2), water_depth_at_end_m: +(WL - W.h(ex, ez)).toFixed(2) }; }''', [j, WL])
        holes = [d for d in deck['deck'] if d[1] is None]; floors = [d[1] for d in deck['deck'] if d[1] is not None]
        jet.append({'jetty': ['north', 'south'][i], 'length_m': j['len'], 'walked_to_end': r['reached'] and r['standing'] and not r['swimming'], 'walk': r,
                    'deck_height_over_water_m': round(sum(floors) / len(floors) - WL, 2) if floors else None, 'holes_in_deck_m': [d[0] for d in holes],
                    'ground_under_deck_max_m_over_water': round(max(d[2] for d in deck['deck']) - WL, 2), 'deck_over_water_whole_way': all(d[2] < WL for d in deck['deck'][2:]),
                    'root_ground_m_over_water': round(deck['ground_1_5m_behind_root'] - WL, 2), 'water_depth_at_end_m': deck['water_depth_at_end_m']})
        print('jetty', jet[-1]['jetty'], jet[-1]['walked_to_end'], jet[-1]['deck_height_over_water_m'], jet[-1]['holes_in_deck_m'], jet[-1]['water_depth_at_end_m'], flush=True)
    R['jetties'] = jet
    # 6. on the dais: walk onto it from the island's edge, toward its middle
    I = P['island']
    m.js('([x, z, yaw]) => { const M = __M(); M.park(x, z, yaw); }', [I['x'] + math.sin(I['face']) * 12, I['z'] + math.cos(I['face']) * 12, I['face'] + math.pi])
    r = m.js(WALK, [I['x'], I['z'], 20, False, 1.3])
    d = m.js('''([I]) => { const M = __M(), p = M.player; return { feet_m: +p.pos.y.toFixed(2), over_dais_foot_m: +(p.pos.y - I.base).toFixed(2), under_water_surface_m: +(3 - p.pos.y).toFixed(2), from_middle_m: +Math.hypot(p.pos.x - I.x, p.pos.z - I.z).toFixed(2) }; }''', [I])
    R['on_the_dais'] = {'walk': r, **d, 'stands_on_dais': r['standing'] and r['on_solid_floor'] and d['over_dais_foot_m'] > 0.6, 'note': "the dais' top step is 0.72 m over its foot (Eleven Altars' island.js STEPS); the centre stone in its middle stands 1.66 m"}
    print('dais', R['on_the_dais'], flush=True)
    # 7. walls, pillars, stones stop her: from 10 m out, straight at it for 6 s; where she stopped, from its middle
    WALL = '''([x0, z0, tx, tz, secs]) => { const M = __M(), p = M.player, W = M.world; M.park(x0, z0, Math.atan2(tx - x0, tz - z0)); M.S.noDraw = true; let t = 0, closest = 1e9, maxY = p.pos.y;
      while (t < secs) { M.S.camYaw = Math.atan2(tx - x0, tz - z0); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; closest = Math.min(closest, Math.hypot(p.pos.x - tx, p.pos.z - tz)); maxY = Math.max(maxY, p.pos.y); }
      M.input.keys = {}; M.S.noDraw = false; return { stopped_m_from_middle: +closest.toFixed(2), rose_m: +(maxY - W.h(x0, z0)).toFixed(2) }; }'''
    walls = []
    cy, sy = math.cos(lo['yaw']), math.sin(lo['yaw'])
    def lodge_pt(a, b): return [lo['x'] + a * cy + b * sy, lo['z'] - a * sy + b * cy]
    for nm, a0, b0, note in [('lake wall (the round window)', 0, 10, 'the wall is about 3.6 m out from the middle'), ('round end', -10, 0, 'the round end is about 4.8 m out'), ('bank wall', 0, -10, 'the back wall is about 3.6 m out'), ('fallen end (the way in)', 10, 1.2, 'open: she should walk in')]:
        x0, z0 = lodge_pt(a0, b0); tx, tz = lodge_pt(0, 1.2 if 'fallen' in nm else 0)
        r = m.js(WALL, [x0, z0, tx, tz, 6]); walls.append({'what': "The moon-watchers' lodge, " + nm, **r, 'note': note}); print('wall', walls[-1], flush=True)
    # a broken pillar (the first in the ring, from outside), the centre stone (from the dais' edge), the middle standing stone (from in front), a cairn
    pil = m.js('''() => { const K = __M().marks, o = []; K.ring.grp.children.forEach(c => { c.geometry.computeBoundingSphere(); const s = c.geometry.boundingSphere; if (c.geometry.type === 'CylinderGeometry') o.push([s.center.x, s.center.z]); }); return o; }''')
    if pil:
        px, pz = pil[0]; dx, dz = px - I['x'], pz - I['z']; l = math.hypot(dx, dz)
        r = m.js(WALL, [px + dx / l * 8, pz + dz / l * 8, px, pz, 6]); walls.append({'what': 'A broken pillar of the ring (from outside)', **r, 'note': 'the pillar is about 0.5 m round'}); print('wall', walls[-1], flush=True)
    r = m.js(WALL, [I['x'] + math.sin(I['face']) * 6, I['z'] + math.cos(I['face']) * 6, I['x'], I['z'], 6]); walls.append({'what': "The great altar's centre stone (from the dais' edge)", **r, 'note': 'the centre stone is 0.79 m round'}); print('wall', walls[-1], flush=True)
    st = P['stones']
    r = m.js(WALL, [st['x'] + math.sin(st['yaw']) * 8, st['z'] + math.cos(st['yaw']) * 8, st['x'], st['z'], 6]); walls.append({'what': 'The middle standing stone (from in front)', **r, 'note': 'its solid post is 0.62 to 0.7 m round'}); print('wall', walls[-1], flush=True)
    c0 = P['cairns'][2]
    r = m.js(WALL, [c0['x'] + 8, c0['z'], c0['x'], c0['z'], 6]); walls.append({'what': 'Lookout cairn 3 (from the east)', **r, 'note': 'Eleven Altars gives its cairns no solid shape (what held her here, at 48 m from the ridge line, was not looked into)'}); print('wall', walls[-1], flush=True)
    R['walls_stop_her'] = walls
    # 8. the camp altars' spots
    camps = info['camps']; spots = camps['spots']
    cc = m.js('''([spots, P]) => { const M = __M(), W = M.world, K = M.marks; return spots.map(s => {
        const slope = Math.max(...[[4, 0], [-4, 0], [0, 4], [0, -4]].map(([a, b]) => Math.abs(W.h(s.x + a, s.z + b) - W.h(s.x, s.z)) / 4));
        let dryMin = 1e9; for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, 3]) { const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; dryMin = Math.min(dryMin, W.h(x, z) - W.wlAt(x, z)); }
        const places = [P.landing, P.lodge, P.stones, P.nest, P.spring, P.village, P.island, ...P.cairns, ...P.jetties].map(q => Math.hypot(q.x - s.x, q.z - s.z));
        let trees = 0, treesNear = 1e9; for (const [k, v] of Object.entries(W.kinds)) { if (!/^c_|oak|birch|willow|pine|cap|rock|bush/.test(k)) continue; for (const c of v.cells) for (const n of c) { const d = Math.hypot(v.pos[n * 4] - s.x, v.pos[n * 4 + 2] - s.z); if (d < 8) trees++; treesNear = Math.min(treesNear, d); } }
        return { id: s.id, x: +s.x.toFixed(1), z: +s.z.toFixed(1), y: +W.h(s.x, s.z).toFixed(1), slope_over_4m: +slope.toFixed(3), lowest_ground_within_3m_over_water_m: +dryMin.toFixed(1), from_water_m: +W.shoreAt(s.x, s.z).toFixed(1), from_ridge_line_m: +W.wallDist(s.x, s.z).toFixed(0),
          nearest_place_m: +Math.min(...places).toFixed(1), trees_or_rocks_within_8m: trees, nearest_tree_or_rock_m: +treesNear.toFixed(1), from_landing_m: +s.fromLanding.toFixed(1), nearest_other_camp_m: +s.nearest.toFixed(1) }; }); }''', [spots, P])
    rule = camps['rule']
    R['camp_spots'] = {'rule': rule, 'how_many': len(spots), 'of': rule['n'], 'ground_scanned_spots': camps['land'], 'left_after_keeping_off_places': camps['pool'], 'spots': cc,
                       'all_flat': all(c['slope_over_4m'] <= rule['slope'] + 1e-6 for c in cc), 'all_dry': all(c['lowest_ground_within_3m_over_water_m'] >= rule['dry'] for c in cc),
                       'all_clear_of_places': all(c['nearest_place_m'] >= rule['keep'] - 0.01 for c in cc[1:]) and cc[0]['nearest_place_m'] >= 14,
                       'all_apart': all(c['nearest_other_camp_m'] >= rule['gap'] - 0.01 for c in cc), 'closest_pair_m': min(c['nearest_other_camp_m'] for c in cc) if cc else None}
    print('camps', {k: v for k, v in R['camp_spots'].items() if k not in ('spots', 'rule')}, flush=True)
    R['errors'] = m.errors[:10]; R['requests'] = m.requests[:5]
R['when'] = time.strftime('%Y-%m-%d %H:%M'); R['run_s'] = round(time.time() - t00)
json.dump(R, open(os.path.join(HERE, 'results-places.json'), 'w'), indent=1)
print('errors', R['errors'], 'requests', R['requests'], 'run', R['run_s'], 's')
