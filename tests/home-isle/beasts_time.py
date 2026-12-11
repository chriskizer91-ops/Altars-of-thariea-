"""beasts_time.py: Home Isle, step 4: frames a second on THIS machine (software drawing, no graphics card: not the
phone's), and the animals' share of each frame's thinking, near the start with five awake. Phone setting, 412 x 915.
Writes tests/home-isle/results-beasts-time.json."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
out = {}
for tag, extra in (('with animals', '&creatures'), ('without', '')):
    with Isle('phone', (412, 915), touch=True, mobile=True, extra=extra) as m:
        T = lambda c, a=None: m.js(c, a)
        T("() => { const M = __M(), B = M.beasts(); M.park(20, 150, Math.PI); for (let i = 0; i < 30; i++) M.frame(1 / 30); }")
        r = T("""() => { const M = __M(), B = M.beasts(); const t = [], b = []; for (let k = 0; k < 40; k++) { const a = performance.now(); M.frame(1 / 30); t.push(performance.now() - a); }
          if (B) for (let k = 0; k < 120; k++) { const a = performance.now(); B.update(1 / 30); b.push(performance.now() - a); }
          const d = []; for (let k = 0; k < 5; k++) { M.frame(1 / 30); const a = performance.now(); M.composer.render(); M.renderer.getContext().finish(); d.push(performance.now() - a); } d.sort((x, y) => x - y);
          t.sort((x, y) => x - y); b.sort((x, y) => x - y); return { thinkMs: t[20], drawMs: d[2], fps: 1000 / (t[20] + d[2]), beastsMs: b.length ? b[60] : 0, awake: B ? B.summary().awake : 0, drawn: B ? B.drawn : 0, tris: M.renderer.info.render.triangles, drawnNow: B ? B.drawn : 0 }; }""")
        out[tag] = r; print(tag, r)
json.dump(out, open(os.path.join(HERE, 'results-beasts-time.json'), 'w'), indent=1)
