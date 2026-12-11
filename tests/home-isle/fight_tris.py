"""fight_tris.py: Home Isle, step 4: triangles drawn on the Phone setting in staged fights (three snarls; the Blight
Wraith), each in the wide view and as a witch casts, at five places round the island. Writes results-fight-tris.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
out = {'rows': []}
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&fights&creatures&level=3') as m:
    T = lambda c, a=None: m.js(c, a)
    for (x, z, yaw) in ((-60, 20, 0), (10, 150, 3.14), (-100, -120, 1.2), (180, -60, -1.5), (-200, 200, 0.6)):
        T("([x, z, y]) => { const M = __M(), F = M.fight(); F.fast = true; M.park(x, z, y); F.start('snarls', { pack: 3 }); }", [x, z, yaw]); time.sleep(0.6); m.step(30)
        wide = T("() => __M().renderer.info.render.triangles")
        T("() => { const F = __M().fight(); F.camFocus = { w: __M().player, t: 0, len: 99 }; }"); m.step(30); cast = T("() => __M().renderer.info.render.triangles")
        out['rows'].append({'at': [x, z], 'kind': 'snarls', 'wide': wide, 'cast': cast})
        T("() => { const F = __M().fight(); F.over = { result: 'fled', t: 0 }; }"); time.sleep(0.5); m.step(10); time.sleep(0.5); m.step(5)
    T("() => { const M = __M(), F = M.fight(), w = F.wraith; M.park(w.x + 15, w.z, -Math.PI / 2); F.start('wraith'); }"); time.sleep(0.6); m.step(30)
    out['rows'].append({'kind': 'wraith', 'wide': T("() => __M().renderer.info.render.triangles")})
    out['max'] = max(max(r.get('wide', 0), r.get('cast', 0)) for r in out['rows']); out['errors'] = m.errors[:5]
print(json.dumps(out)); json.dump(out, open(os.path.join(HERE, 'results-fight-tris.json'), 'w'), indent=1)
