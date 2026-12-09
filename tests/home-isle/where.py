"""where.py: Home Isle step 3. Reads, from the page, where everything to do with growing stands (the lesser altars, the
great altar, the eleven little altars, the landmarks that give XP, the gear and altar pieces to find), for the map on the
sheet. Writes tests/home-isle/results-where.json.   python3 -I tests/home-isle/where.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
with Isle('phone', (412, 600)) as m:
    d = m.js('''() => { const M = __M(), G = M.growth, r = v => +v.toFixed(1);
      return { sites: G.sites.map(s => ({ id: s.id, kind: s.kind, x: r(s.x), z: r(s.z), waiting: s.waiting.map(f => f.name) })),
        little: M.marks.altars.map(a => ({ name: a.name, x: r(a.x), z: r(a.z) })), places: G.places.map(p => ({ name: p.name, x: r(p.x), z: r(p.z), r: p.r })),
        finds: G.finds.filter(f => !f.site).map(f => ({ kind: f.kind, id: f.id, name: f.name, at: f.at, level: f.level, x: r(f.x), z: r(f.z), y: r(f.y) })),
        pieces: G.finds.map(f => ({ kind: f.kind, id: f.id, name: f.name, at: f.at, level: f.level })), start: M.world.SPAWN }; }''')
    d['errors'] = m.errors[:5]
json.dump(d, open(os.path.join(HERE, 'results-where.json'), 'w'), indent=1)
print(len(d['sites']), len(d['little']), len(d['finds']), d['errors'])
