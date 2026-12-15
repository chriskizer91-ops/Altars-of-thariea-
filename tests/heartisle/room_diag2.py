"""room_diag2.py: in the room under the keep, which part of the scene covers the view (each top-level part hidden in turn)."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drive import Heart
SET = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
with Heart(SET, (480, 270), extra='&fresh') as m:
    m.step(6)
    m.js("async () => { await __M().goRoom(true); }")
    time.sleep(1); m.step(4)
    out = m.js("""() => { const M = __M(), T = window.THREE_FOR_TESTS, r = M.renderer, s = M.scene, c = M.camera;
      const rt = new T.WebGLRenderTarget(96, 54); const buf = new Uint8Array(96 * 54 * 4);
      const mean = () => { r.setRenderTarget(rt); r.render(s, c); r.readRenderTargetPixels(rt, 0, 0, 96, 54, buf); r.setRenderTarget(null); let t = 0; for (let i = 0; i < buf.length; i += 4) t += buf[i] + buf[i + 1] + buf[i + 2]; return +(t / (96 * 54 * 3)).toFixed(1); };
      const tri = o => { let n = 0; o.traverse(q => { if (q.isMesh && q.geometry) n += (q.geometry.index ? q.geometry.index.count : (q.geometry.attributes.position?.count || 0)) / 3 * (q.count || 1); }); return Math.round(n); };
      const res = { base: mean(), bg: s.background && (s.background.getHexString ? s.background.getHexString() : 'tex'), dir: c.getWorldDirection(new T.Vector3()).toArray().map(v => +v.toFixed(2)), player: M.player.pos.toArray().map(v => +v.toFixed(1)), parts: [] };
      s.children.forEach((o, i) => { if (!o.visible) { res.parts.push([i, o.name || o.type, 'hidden', tri(o)]); return; } o.visible = false; const v = mean(); o.visible = true; res.parts.push([i, o.name || o.type, v, tri(o), o.isMesh ? (o.material.side + ':' + o.material.type) : '']); });
      return res; }""")
    print(json.dumps(out))
    print('errors', m.errors[:5])
