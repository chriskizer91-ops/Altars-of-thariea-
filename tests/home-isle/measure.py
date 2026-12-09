"""measure.py: triangles drawn a frame, by the test meadow's own method: window 640 x 400, 30 spots on the island facing
four ways (120 views), the start, and from the air; and what the witches add.
    python3 -I tests/home-isle/measure.py phone 0      (spots 0 to 14)    python3 -I tests/home-isle/measure.py phone 1  (15 to 29)
Each run is one Chrome, about two minutes. Results gather in tests/home-isle/results-measure.json."""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
pr, part = sys.argv[1], int(sys.argv[2])
# step 2: a third argument names the results file (step 1's results-measure.json is kept as it was); with landmarks in
# the page, each view is also drawn once with them hidden, so what they add is known ('marks')
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), sys.argv[3] if len(sys.argv) > 3 else 'results-measure.json')
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
PART = """() => { const M = __M(), W = M.world, r = M.renderer.info.render;
  const o = { tris: r.triangles, calls: r.calls, witches: (M.player.m.shown ? M.player.m.tris : 0) + (M.ally.m.shown ? M.ally.m.tris : 0) };
  if (M.marks) { for (const it of M.marks.list) { for (const L of it.levels) L.grp.visible = false; for (const e of it.extra || []) e.visible = false; }
    M.renderer.info.reset(); M.composer.render(); o.marks = o.tris - r.triangles; o.marksCalls = o.calls - r.calls; for (const it of M.marks.list) it.shown = -2; }
  // step 3: what the lesser altars and the great altar (and the pieces on them) add, drawn once more without them
  if (M.growth) { const vis = M.growth.sites.map(s => s.model.grp.visible); const t1 = (M.renderer.info.reset(), M.composer.render(), r.triangles);
    for (const s of M.growth.sites) s.model.grp.visible = false; M.renderer.info.reset(); M.composer.render(); o.altars = t1 - r.triangles; M.growth.sites.forEach((s, i) => s.model.grp.visible = vis[i]); }
  return o; }"""
# 30 spots: a 115 m grid over the island, on dry land at least 25 m inside the border, spread evenly (every n-th)
SPOTS = """() => { const W = __M().world, o = []; for (let z = -480; z <= 600; z += 115) for (let x = -820; x <= 1000; x += 115) if (W.wallDist(x, z) > 25 && W.h(x, z) > W.wlAt(x, z) + 0.5) o.push([x, z, W.edgeAt(x, z) < 1 ? 'valley' : 'island']); const k = o.length / 30; return Array.from({ length: 30 }, (_, i) => o[Math.floor(i * k)]); }"""
# step 3: a fourth argument is added to the page address (for example '&level=3&have=all': every lesser altar raised, three
# altars built and dressed); part 3 measures beside every altar site and in the building view
EXTRA = sys.argv[4] if len(sys.argv) > 4 else ''
with Isle(pr, (640, 400), extra=EXTRA) as m:
    out = res.get(pr, {'rows': []}); out['load_s'] = round(m.load, 1)
    spots = m.js(SPOTS); out['spots'] = spots
    if part == 4:
        # the building view alone, with a full altar: started with ?level=2&have=all, so level 3's altar (5 pieces) is next
        m.js('''() => { const M = __M(), G = M.growth; G.st.xp = Math.max(G.st.xp, 180); const s = G.sites.find(s => !s.built && s.kind === 'lesser');
          M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); for (let i = 0; i < 8; i++) M.frame(1 / 30);
          G.ui.buildOpen(s); const n = G.R.nextLevel(G.st).altar.pieces; for (const id of Object.keys(G.st.held).slice(0, n)) G.ui.build().chosen.push(id); G.ui.buildRender(); }''')
        m.step(3); bv = m.js(PART); bv['pieces'] = m.js('() => __M().growth.ui.build().chosen'); bv['site'] = m.js('() => __M().growth.ui.build().site.id'); out['build_view'] = bv
        res[pr] = out; print(pr, 'build view', bv, flush=True); json.dump(res, open(OUT, 'w'), indent=1); sys.exit(0)
    if part == 3:
        out['altar_rows'] = []
        sites = m.js('() => __M().growth.sites.map(s => [s.id, s.x, s.z, s.rot, s.kind])')
        for (sid, x, z, rot, kind) in sites:
            d = 10 if kind == 'great' else 6
            fx, fz = x + math.sin(rot) * d, z + math.cos(rot) * d
            for k, yw in (('facing it', math.atan2(x - fx, z - fz)), ('facing away', math.atan2(x - fx, z - fz) + math.pi)):
                m.park(fx, fz, yw); m.step(3); r = m.js(PART); r.update({'name': sid, 'view': k}); out['altar_rows'].append(r)
        # the building view at the level 3 altar (5 pieces): the close view, the witches beside it
        m.js('''() => { const M = __M(), G = M.growth; M.growth.st.xp = Math.max(M.growth.st.xp, 360); const s = G.sites.find(s => !s.built && s.kind === 'lesser') || G.sites[0];
          M.park(s.x + Math.sin(s.rot) * 2, s.z + Math.cos(s.rot) * 2, s.rot + Math.PI); for (let i = 0; i < 8; i++) M.frame(1 / 30);
          G.ui.buildOpen(s); const ids = Object.keys(G.st.held).slice(0, 6); for (const id of ids) G.ui.build().chosen.push(id); G.ui.build().chosen.length = Math.min(G.ui.build().chosen.length, 6); G.ui.buildRender(); }''')
        m.step(3); bv = m.js(PART); bv['pieces'] = m.js('() => __M().growth.ui.build().chosen'); out['build_view'] = bv
        rows = out['altar_rows']; s3 = sorted(rows, key=lambda r: -r['tris'])
        out['altar_views'] = len(rows); out['altar_mean'] = round(sum(r['tris'] for r in rows) / len(rows)); out['altar_heaviest'] = s3[:3]
        out['altars_added_max'] = max(rows, key=lambda r: r.get('altars', 0)); out['errors_part3'] = m.errors[:5]
        res[pr] = out
        print(pr, 'altar views', len(rows), 'mean', out['altar_mean'], 'heaviest', s3[0], 'most added', out['altars_added_max'], 'build view', bv, flush=True)
        json.dump(res, open(OUT, 'w'), indent=1); sys.exit(0)
    if part == 2:
        # step 2: beside every landmark: standing on the ground 8 m out from its edge on the side toward the valley's
        # middle, once facing it and once facing away; and on top of the Moonstair, Elderhollow and the Sky Garden
        lm = m.js('''() => __M().marks.list.map(it => { const a = Math.atan2(-it.z, -it.x) || 0, r = Math.min(it.r, 30) + 8; return [it.name, it.x + Math.cos(a) * r, it.z + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a))]; })''')
        out['marks_rows'] = []
        for (nm, x, z, yaw) in lm:
            for k, yw in (('facing it', yaw), ('facing away', yaw + math.pi)):
                m.park(x, z, yw); m.step(3); d = m.js(PART); d.update({'name': nm, 'x': round(x, 1), 'z': round(z, 1), 'yaw': round(yw, 3), 'view': k}); out['marks_rows'].append(d)
        for nm, dy in (('Moonstair', 34.1), ('Elderhollow', 34.2), ('Sky Garden', 0.6)):
            for yw in (0, 1.5708, 3.14159, 4.71239):
                m.js('''([nm, dy, yw]) => { const M = __M(), it = M.marks.list.find(i => i.name === nm), p = M.player; const x = it.x + 2, z = it.z + 2, fl = M.solids.floor(x, it.y + dy + 2, z, 0.5, 10); p.pos.set(x, fl ?? it.y + dy, z); p.ground = true; p.vy = 0; p.yaw = yw; M.S.camYaw = yw; M.S.camPitch = 0.22; M.S.snap = true; M.S.hold = true; }''', [nm, dy, yw])
                m.step(3); d = m.js(PART); d.update({'name': nm, 'yaw': yw, 'view': 'on top'}); out['marks_rows'].append(d)
        m.js('() => { __M().S.hold = false; }')
        rows = out['marks_rows']; s2 = sorted(rows, key=lambda r: -r['tris'])
        out['marks_views'] = len(rows); out['marks_mean'] = round(sum(r['tris'] for r in rows) / len(rows)); out['marks_heaviest'] = s2[:3]
        out['marks_added_max'] = max(rows, key=lambda r: r['marks']); out['errors_part2'] = m.errors[:5]
        res[pr] = out
        print(pr, 'landmark views', len(rows), 'mean', out['marks_mean'], 'heaviest', s2[0], 'most added by landmarks', out['marks_added_max'], flush=True)
        json.dump(res, open(OUT, 'w'), indent=1); sys.exit(0)
    if part == 0:
        m.step(4); out['start'] = m.js(PART)
        m.js('() => { __M().S.hideWitches = true; }'); m.step(2); out['start_no_witches'] = m.js(PART); m.js('() => { __M().S.hideWitches = false; }')
        # in the air: 40 m over the valley floor south of the middle, looking north across it
        m.js("""() => { const M = __M(), p = M.player; p.pos.set(0, M.world.h(0, 120) + 40, 120); p.ground = false; p.soar = true; p.vy = 0; M.S.camYaw = Math.PI; M.S.camPitch = 0.35; M.S.snap = true; M.S.hold = true; }""")
        m.step(3); out['air'] = m.js(PART); m.js('() => { __M().S.hold = false; }')
        out['rows'] = [r for r in out['rows'] if r.get('part') != 0]
    else:
        out['rows'] = [r for r in out['rows'] if r.get('part') != 1]
    t0 = time.time()
    for (x, z, where) in spots[part * 15:(part + 1) * 15]:
        for yaw in (0, 1.5708, 3.14159, 4.71239):
            m.park(x, z, yaw); m.step(3); d = m.js(PART); d.update({'x': x, 'z': z, 'yaw': yaw, 'where': where, 'part': part}); out['rows'].append(d)
    out['secs_part%d' % part] = round(time.time() - t0)
    out['errors_part%d' % part] = m.errors[:5]
    rows = out['rows']
    if rows:
        out['views'] = len(rows); out['mean'] = round(sum(r['tris'] for r in rows) / len(rows)); out['calls_mean'] = round(sum(r['calls'] for r in rows) / len(rows))
        s = sorted(rows, key=lambda r: -r['tris']); out['heaviest'] = s[:3]; out['lightest'] = s[-1]
    res[pr] = out
    print(pr, part, 'views', len(rows), 'mean', out.get('mean'), 'heaviest', s[0] if rows else None, 'start', out.get('start'), 'air', out.get('air'), 'errors', m.errors[:3], flush=True)
json.dump(res, open(OUT, 'w'), indent=1)
