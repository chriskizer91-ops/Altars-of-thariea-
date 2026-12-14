"""places.py (Frostcrown Peaks, wave 2, Dec 14, 2026): every place of the peaks in the real page, on the laptop setting:
she stands 22 m off each one, facing it, and a picture is taken (are they whole, on the ground, not floating or sunk, can
she reach them?), with each place's ground and height numbers; and, from the ice town, the Rime Orrery turning 40 m over it
(step 4: the page is opened with &fights so the Orrery is there). Pictures go to docs/frostcrown/pictures/places-*.jpg,
numbers to tests/frostcrown/results-places.json.
    python3 -I tests/frostcrown/places.py"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Mere, OUT
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
R = {'places': {}}
with Mere('laptop', (960, 540), extra='&fights') as m:
    m.step(10)
    P = m.js("() => { const W = __M().world, P = W.P, mk = __M().marks; const o = {}; for (const k of ['landing', 'town', 'observatory', 'well', 'shore', 'cave', 'cairn']) if (P[k]) o[k] = { x: P[k].x, z: P[k].z, name: P[k].name }; if (mk.bridge) o.bridges = { x: mk.bridge.x, z: mk.bridge.z, name: mk.bridge.name }; if (mk.ringAt) o.rings = { x: mk.ringAt.x, z: mk.ringAt.z, name: 'The orrery\\'s frozen rings' }; return o; }")
    for k, p in P.items():
        # stand 22 m off, on the side toward the landing (the way a player comes), facing it
        L = P['landing']; dx, dz = L['x'] - p['x'], L['z'] - p['z']; d = math.hypot(dx, dz) or 1
        sx, sz = p['x'] + dx / d * 22, p['z'] + dz / d * 22
        if k == 'landing': sx, sz = p['x'] - 22, p['z']
        yaw = math.atan2(p['x'] - sx, p['z'] - sz)
        m.park(sx, sz, yaw, 0.18); m.step(12)
        m.shot(os.path.join(OUT, f'places-{k}.jpg'))
        R['places'][k] = m.js("([x, z]) => { const M = __M(), W = M.world, pl = M.player; return { name: '', ground: +W.h(x, z).toFixed(2), standY: +pl.pos.y.toFixed(2), standGround: +W.h(pl.pos.x, pl.pos.z).toFixed(2), wall: Math.round(W.wallDist(x, z)) }; }", [p['x'], p['z']])
        R['places'][k]['name'] = p['name']
    # the Rime Orrery over the town, looked up at from the street
    t = P['town']; m.park(t['x'] - 30, t['z'], math.atan2(30, 0), -0.5); m.step(12)
    m.free([t['x'] - 34, m.js("([x, z]) => __M().world.h(x, z)", [t['x'] - 34, t['z']]) + 6, t['z'] + 4], [t['x'], m.js("([x, z]) => __M().world.h(x, z)", [t['x'], t['z']]) + 40, t['z']])
    m.step(6); m.shot(os.path.join(OUT, 'places-orrery-over-town.jpg')); m.nofree()
    R['orrery'] = m.js("() => __M().fight().summary().orrery")
    R['errors'] = m.errors[:10]
    R['pass'] = not R['errors'] and R['orrery'] and R['orrery']['state'] == 'up' and all(abs(v['standY'] - v['standGround']) < 0.6 for v in R['places'].values())
print(json.dumps(R)[:2500], flush=True)
json.dump(R, open(os.path.join(HERE, 'results-places.json'), 'w'), indent=1)
