"""measure_altars.py: Mirrormere step 3 stage A: what the growing adds to a frame, measured as measure.py measures (a 640 x
400 window, triangles drawn a frame). Every camp altar raised and the level 5 altar set (?have=all&level=5): beside each
camp altar (4 m in front facing it, and there facing away over it), the set altar drawn on the nearest one as in play;
the altar view (Gear, Your altar); then with the great altar lit (?level=6): at it, facing it from 9 m, and on the dais
looking out. Also what a sleeping camp altar adds (at the start, ?fresh).
  python3 -I tests/mirrormere/measure_altars.py laptop      python3 -I tests/mirrormere/measure_altars.py phone
Results gather in tests/mirrormere/results-measure-altars-3a.json."""
import json, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
OUT = os.path.join(HERE, 'results-measure-altars-3a.json')
pr = sys.argv[1]
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
TRIS = '''() => { const M = __M(), r = M.renderer.info.render; return { tris: r.triangles, calls: r.calls }; }'''
PUT = '''([x, z, yaw]) => { const M = __M(), W = M.world, p = M.player; M.park(x, z, yaw); const fl = M.solids.floor(x, Math.max(W.h(x, z), 3) + 3, z, 0.5, 8);
  p.pos.y = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9, fl ?? -1e9); M.S.snap = true; M.S.noDraw = true; for (let i = 0; i < 32; i++) M.frame(1 / 30); M.S.noDraw = false; }'''
out = {}
with Mere(pr, (640, 400), extra='&fresh') as m:
    m.step(4); out['start_asleep'] = m.js(TRIS)
    m.js('() => { const G = __M().growth; for (const s of G.sites) if (s.kind === "lesser") s.model.grp.visible = false; }')
    # (the camp altars hidden for one frame: what the sleeping ones add at the start)
    m.js('() => { const G = __M().growth; G.update = ((u) => function (dt) { u.call(this, dt); for (const s of this.sites) if (s.kind === "lesser") s.model.grp.visible = false; })(G.update); }')
    m.step(2); out['start_without_camp_altars'] = m.js(TRIS); out['start_camp_altars_add'] = out['start_asleep']['tris'] - out['start_without_camp_altars']['tris']
    out['errors_fresh'] = m.errors[:5]
with Mere(pr, (640, 400), extra='&have=all&level=5') as m:
    sites = m.js('() => __M().growth.sites.filter(s => s.kind === "lesser").map(s => [s.id, s.x, s.z, s.rot])')
    rows = []
    for (sid, x, z, rot) in sites:
        import math
        fx, fz = x + math.sin(rot) * 4, z + math.cos(rot) * 4
        for view, yaw in (('facing it', rot + math.pi), ('over it, facing away', rot)):
            px, pz = (fx, fz) if view == 'facing it' else (x - math.sin(rot) * 1.5, z - math.cos(rot) * 1.5)
            m.js(PUT, [px, pz, yaw]); m.step(3); d = m.js(TRIS); d.update({'site': sid, 'view': view, 'shownAt': m.js('() => { const s = __M().growth.shownAt; return s ? s.id : null; }'), 'setTris': m.js('() => { const s = __M().growth.shownAt; return s && s.pieces ? s.pieces.userData.tris + s.candles.userData.tris : 0; }')}); rows.append(d)
    out['camp_rows'] = rows
    s2 = sorted(rows, key=lambda r: -r['tris']); out['camp_heaviest'] = s2[:3]; out['camp_mean'] = round(sum(r['tris'] for r in rows) / len(rows))
    out['set_altar_tris'] = max(r['setTris'] for r in rows)
    out['camp_altar_tris'] = m.js('() => __M().growth.sites[0].model.tris')
    # the altar view
    m.js('() => { const G = __M().growth; G.openGear(); }'); m.pg.click('[data-gv="open"]'); time.sleep(2.5)
    out['altar_view_tris'] = m.js('() => __M().growth.viewTris')
    out['errors_level5'] = m.errors[:5]
with Mere(pr, (640, 400), extra='&have=all&level=6') as m:
    g = m.js('() => { const g = __M().growth.great; return [g.x, g.z, g.rot]; }')
    import math
    x, z, rot = g; rows = []
    for view, (px, pz, yaw) in (('facing it from 9 m', (x + math.sin(rot) * 9, z + math.cos(rot) * 9, rot + math.pi)), ('on the dais, looking out', (x + math.sin(rot) * 3.8, z + math.cos(rot) * 3.8, rot))):
        m.js(PUT, [px, pz, yaw]); m.step(3); d = m.js(TRIS); d['view'] = view; rows.append(d)
    out['great_rows'] = rows; out['lit'] = m.js('() => __M().growth.st.great.mirrormere')
    out['great_candles_tris'] = m.js('() => __M().growth.great.holders.reduce((t, h) => t + (h.candle ? h.candle.userData.tris || 0 : 0), 0)')
    out['errors_level6'] = m.errors[:5]
out['when'] = time.strftime('%Y-%m-%d %H:%M')
res[pr] = out
json.dump(res, open(OUT, 'w'), indent=1)
print(pr, {k: v for k, v in out.items() if k not in ('camp_rows', 'great_rows')})
