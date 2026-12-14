"""look.py: a first look at the page in the test browser: the start view, a view of the dark heart, and what is drawn
there that is wireframe or magenta (the web?).
  flock /home/claude/work/browser/chrome.lock timeout 600 python3 -I tests/bogmire/look.py [laptop|phone]   -> /home/claude/work/bogmire/shots"""
import json, os, sys, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Fen
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
PHONE = SET == 'phone'
size = (412, 915) if PHONE else (960, 540)
t0 = time.time()
FIND = '''() => { const M = __M(), out = []; const P = M.marks.P, H = P.heart;
  M.scene.traverse(o => { if (!(o.isMesh || o.isLine || o.isLineSegments || o.isPoints)) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) { if (!m) continue; const c = m.color || m.emissive; const wf = !!m.wireframe || o.isLine || o.isLineSegments;
      const mag = c && c.r > 0.6 && c.b > 0.6 && c.g < 0.5;
      if (wf || mag) { o.updateMatrixWorld(true); const p = new window.THREE_FOR_TESTS.Vector3(); o.getWorldPosition(p);
        out.push({ name: o.name, type: o.type, par: o.parent && o.parent.name, mat: m.type, wf, color: c && [+c.r.toFixed(2), +c.g.toFixed(2), +c.b.toFixed(2)], vis: o.visible, at: [Math.round(p.x), Math.round(p.y), Math.round(p.z)], fromHeart: H ? Math.round(Math.hypot(p.x - H.x, p.z - H.z)) : null, n: o.geometry && o.geometry.attributes.position ? o.geometry.attributes.position.count : 0 }); } } });
  return out.slice(0, 40); }'''
with Fen(SET, size, touch=PHONE, mobile=PHONE) as m:
    print('loaded', round(m.load, 1), 's', flush=True)
    m.run(30)
    r = m.shot('look-%s-start.jpg' % SET, 4); print('start', r, round(time.time() - t0), flush=True)
    info = m.js('''() => { const M = __M(), P = M.marks.P, p = M.player.pos; return { at: [p.x, p.z, p.y], yaw: M.S.camYaw, heart: P.heart && [P.heart.x, P.heart.z], ring: P.ring && [P.ring.x, P.ring.z] }; }''')
    print(json.dumps(info), flush=True)
    print('found', json.dumps(m.js(FIND)), flush=True)
    H = info['heart']
    if H:
        m.free([H[0] + 70, 30, H[1] + 70], [H[0], 2, H[1]])
        m.shot('look-%s-heart.jpg' % SET, 3); print('heart shot', round(time.time() - t0), flush=True)
    print('errors', m.errors[:10], flush=True)
print('took', round(time.time() - t0), 's')
