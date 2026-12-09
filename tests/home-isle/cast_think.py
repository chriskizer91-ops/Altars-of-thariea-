"""cast_think.py: Home Isle stage B: the thinking time a frame (the page's work without drawing) with spells in the air,
against the same spot with none. Phone setting, 412 x 915. Writes tests/home-isle/results-cast-think.json."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
HERE = os.path.dirname(os.path.abspath(__file__))
TIME = '(n) => { const M = __M(); M.S.noDraw = true; const t0 = performance.now(); for (let i = 0; i < n; i++) M.frame(1 / 30); const ms = (performance.now() - t0) / n; M.S.noDraw = false; return +ms.toFixed(2); }'
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=2&have=all') as m:
    T = lambda c, a=None: m.js(c, a)
    T("() => { const M = __M(), G = M.growth; for (const id of ['windcall', 'threadbridge', 'lanternSight']) G.st.witches.io.learned.push(id); M.park(20, 160, 0); }")
    T(TIME, 30); quiet = [T(TIME, 90) for _ in range(3)]
    T("() => { const C = __M().cast; for (const id of ['windcall', 'threadbridge', 'lanternSight']) { C.pick(id); C.cast(); } C.pick('starbolt'); }")
    busy = []
    for _ in range(3):
        T("() => { const C = __M().cast, w = __M().player; for (let k = 0; k < 6; k++) { w.cd.cast = 0; C.cast(); } }"); busy.append(T(TIME, 30))
    res = {'noSpells_ms': quiet, 'spellsInTheAir_ms': busy, 'what': 'Windcall column, Threadbridge, Lantern Sight trail, and six Starbolts at a time', 'errors': m.errors}
json.dump(res, open(os.path.join(HERE, 'results-cast-think.json'), 'w'), indent=1); print(res)
