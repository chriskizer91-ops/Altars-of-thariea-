"""island_pics.py: Home Isle, Dec 9 (step 3d): two framings for the sheet: the lifted island seen from the far side of
the Sky Garden (the garden below, the island above), and Io at the top of her best try (Windcall, Moonleap, Vinecall,
Moonleap) with the island still above her. Overwrites kore-1 and kore-2 in docs/home-isle/step-3d/screenshots/."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Isle
SH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'home-isle', 'step-3d', 'screenshots')
D5 = "__M().marks.list.find(i => i.name === 'The Drift 5')"; G = "__M().marks.garden"
with Isle('phone', (412, 915), touch=True, mobile=True, extra='&level=4&have=all') as m:
    T = lambda c, a=None: m.js(c, a)
    T("() => { const G = __M().growth; G.told.tip = 1; for (const id of ['windcall', 'vinecall']) G.st.witches.io.learned.push(id); }")
    T("""() => { const M = __M(), g = %s, d = %s, p = M.player, u = Math.atan2(g.x - d.x, g.z - d.z), x = g.x + Math.sin(u) * 18, z = g.z + Math.cos(u) * 18; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.yaw = u + Math.PI; M.S.camYaw = p.yaw;
      const e = Math.atan2(d.y - p.pos.y, Math.hypot(d.x - x, d.z - z)) * 0.9, hx = d.x - x, hz = d.z - z, hl = Math.hypot(hx, hz);
      M.S.freeCam = { pos: [x - hx / hl * 14, p.pos.y + 1.2, z - hz / hl * 14], look: [x + hx / hl * 10, p.pos.y + 1.6 + Math.tan(e) * 10, z + hz / hl * 10] }; M.S.t = 1000; }""" % (G, D5))
    T("() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }")
    m.shot(os.path.join(SH, 'kore-1-island-from-the-garden.jpg'), 5); m.nofree()
    T(r'''() => { const M = __M(), p = M.player, C = M.cast, g = %s, d = %s; const go = (n, keys, jump) => { for (let i = 0; i < n; i++) { M.input.keys = keys; M.input.jump = jump; M.frame(1 / 30); } };
      const x = g.x + 12, z = g.z; p.pos.set(x, M.solids.floor(x, 200, z, 0.5, 200), z); p.ground = true; p.vy = 0; p.soar = false; M.S.noDraw = true; go(3, {}, false); const h = p.pos.y;
      C.pick('windcall'); C.field.cd = {}; C.cast(); let k = 0; while (k++ < 300 && !(p.pos.y > h + 26 && p.vy < 2)) go(1, {}, false);
      go(1, {}, true); go(1, {}, false); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false);
      C.pick('vinecall'); C.field.cd = {}; C.cast(); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false); go(1, {}, true); go(1, {}, false); k = 0; while (p.vy > 0.3 && k++ < 200) go(1, {}, false);
      M.S.noDraw = false; const hx = d.x - p.pos.x, hz = d.z - p.pos.z, hl = Math.hypot(hx, hz);
      M.S.freeCam = { pos: [p.pos.x - hx / hl * 7, p.pos.y - 2, p.pos.z - hz / hl * 7], look: [p.pos.x + hx / hl * 8, p.pos.y + 14, p.pos.z + hz / hl * 8] }; return p.pos.y; }''' % (G, D5))
    T("() => { const G = __M().growth, t = document.getElementById('toast'); G.toastQ.length = 0; G.toastT = 0; t.style.transition = 'none'; t.classList.remove('on'); }")
    m.shot(os.path.join(SH, 'kore-2-io-best-falls-short.jpg'), 1); print('io at', T('() => __M().player.pos.y'), m.errors[:3])
