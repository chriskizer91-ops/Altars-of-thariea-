"""views.py: pictures of the Stormwall, for Christopher and the coordinator to look at (nothing here can judge a look):
each named place from a camera set back from it with a clear line of sight, the land from the landing, the lighthouse
from below and from the roof, the sea stack with the great altar on it, the causeway at low tide, the puffin ledge's
sheer face, the far land and the wall of sea, and the way out to the north-west. Also the start view's triangles and draw
calls on each setting, and the frame time of the page's own loop for 10 s on the laptop (software drawing here is slow:
the number is only worth reading on a machine with a graphics card).
Pictures go to /home/claude/work/stormwall/shots/views/ (STORM_SHOTS). Writes tests/stormwall/results-views.json.
WRITTEN Dec 14, 2026, NOT YET RUN (no browser that draws 3D here).
    python3 -I tests/stormwall/views.py"""
import json, os, sys, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Storm, SHOTS
OUT = os.path.join(SHOTS, 'views'); os.makedirs(OUT, exist_ok=True)
res = {'views': [], 'cost': {}}
# a camera 'dist' m out and 'up' m over a spot, from the side nearest 'a0' whose line to the spot is clear of the ground
VIEW = '''([x, y, z, dist, up, a0]) => { const M = __M(), W = M.world; let best = null;
  for (let k = 0; k < 24 && !best; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12, cx = x + Math.sin(a) * dist, cz = z + Math.cos(a) * dist, cy = y + up;
    if (Math.max(W.h(cx, cz), W.wlAt(cx, cz)) > cy - 0.7) continue; let clear = true;
    for (let i = 1; i < 20 && clear; i++) { const t = i / 20; if (W.h(cx + (x - cx) * t, cz + (z - cz) * t) > cy + (y + 1 - cy) * t - 0.15) clear = false; }
    if (clear) best = [cx, cy, cz]; }
  if (!best) best = [x + Math.sin(a0) * dist, y + up + 10, z + Math.cos(a0) * dist];
  M.S.freeCam = { pos: best, look: [x, y + 1, z] }; return best; }'''
with Storm('laptop', (1280, 720)) as m:
    res['load_s'] = round(m.load, 1)
    res['cost']['laptop_start'] = m.step(4)
    m.shot(os.path.join(OUT, '00-landing.jpg'), 4)
    spots = m.js('''() => { const M = __M(), P = M.marks.P, G = M.growth, h = (x, z) => M.world.h(x, z), out = [];
      for (const l of G.places) out.push({ name: l.name, x: l.x, z: l.z, y: Math.max(h(l.x, l.z), M.world.wlAt(l.x, l.z)), dist: Math.max(18, l.r * 1.6), up: 8 });
      const L = P.lighthouse, g = G.great, C = P.causeway;
      out.push({ name: 'lighthouse from below', x: L.x, z: L.z, y: L.y + 8, dist: 26, up: 2 });
      out.push({ name: 'lighthouse roof and the lens', x: M.marks.roof.x, z: M.marks.roof.z, y: M.marks.roof.y, dist: 7, up: 4 });
      out.push({ name: 'the Wrecklight spot (step 4)', x: P.wrecklight.x, z: P.wrecklight.z, y: P.wrecklight.y, dist: 14, up: 6 });
      out.push({ name: 'sea stack and great altar', x: g.x, z: g.z, y: g.y, dist: 40, up: 12 });
      out.push({ name: 'great altar close', x: g.x, z: g.z, y: g.y, dist: 9, up: 3 });
      out.push({ name: 'causeway at low tide', x: (C.a.x + C.b.x) / 2, z: (C.a.z + C.b.z) / 2, y: M.world.wlAt(C.a.x, C.a.z), dist: 45, up: 14 });
      if (P.ledge) out.push({ name: 'puffin ledge and its sheer face', x: P.ledge.x, z: P.ledge.z, y: P.ledge.y, dist: 24, up: 4 });
      for (const s of G.sites.filter(s => s.kind === 'lesser').slice(0, 3)) out.push({ name: 'camp altar ' + s.id, x: s.x, z: s.z, y: s.y, dist: 9, up: 3 });
      const e = G.edge; out.push({ name: 'the way out (north-west)', x: e.shore.x, z: e.shore.z, y: Math.max(h(e.shore.x, e.shore.z), M.world.wlAt(e.shore.x, e.shore.z)), dist: 60, up: 30 });
      out.push({ name: 'the far land and the sea wall', x: 0, z: 0, y: 40, dist: 500, up: 200 });
      return out; }''')
    for i, s in enumerate(spots):
        cam = m.js(VIEW, [s['x'], s['y'], s['z'], s['dist'], s['up'], 0.6])
        f = '%02d-%s.jpg' % (i + 1, ''.join(c if c.isalnum() else '-' for c in s['name'].lower()).strip('-'))
        r = m.shot(os.path.join(OUT, f), 5); res['views'].append({'name': s['name'], 'file': f, 'camera': [round(v, 1) for v in cam], **r}); print(s['name'], r, flush=True)
    m.nofree()
    # the page's own loop for 10 s (requestAnimationFrame, drawn): frames counted
    f0 = m.js('() => __M().S.frame'); time.sleep(10); f1 = m.js('() => __M().S.frame'); res['cost']['laptop_loop_fps'] = round((f1 - f0) / 10, 1)
    res['errors'] = m.errors[:10]; res['requests'] = m.requests[:10]
with Storm('phone', (412, 915), touch=True, mobile=True) as m:
    res['cost']['phone_start'] = m.step(4); m.shot(os.path.join(OUT, 'phone-landing.jpg'), 4); res['phone_errors'] = m.errors[:10]
res['when'] = time.strftime('%Y-%m-%d %H:%M')
json.dump(res, open(os.path.join(HERE, 'results-views.json'), 'w'), indent=1)
print(json.dumps(res['cost']))
