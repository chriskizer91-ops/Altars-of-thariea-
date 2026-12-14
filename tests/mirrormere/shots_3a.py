"""shots_3a.py: Mirrormere step 3 stage A: the pictures of Kore swimming beside Io, on the Laptop setting (1280 x 720).
From the start toward the drowned island by the game's own moving (Jump tapped at the deep water, as a player would);
then a picture from the side of both swimming, 24 s in.
  python3 -I tests/mirrormere/shots_3a.py      pictures in docs/mirrormere/step-3a/screenshots/kore-*.jpg"""
import json, math, os, re, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from drive import Mere
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SH = os.path.join(REPO, 'docs', 'mirrormere', 'step-3a', 'screenshots'); os.makedirs(SH, exist_ok=True)
STEP = r'''([tx, tz, secs]) => { const M = __M(), p = M.player, a = M.ally, W = M.world; M.S.noDraw = true; let t = 0, hopT = 0; const recent = [];
  while (t < secs) { const dx = tx - p.pos.x, dz = tz - p.pos.z; recent.push(p.pos.clone()); if (recent.length > 10) recent.shift();
    if (hopT <= 0 && p.ground && recent.length === 10 && recent[0].distanceTo(p.pos) < 0.3) hopT = 3; M.input.jump = hopT > 0; hopT--;
    M.S.camYaw = Math.atan2(dx, dz); M.input.keys = { KeyW: true }; M.frame(1 / 30); t += 1 / 30; }
  M.S.noDraw = false; const deep = (x, z) => W.h(x, z) < W.wlAt(x, z) - 0.9;
  return { io: [+p.pos.x.toFixed(1), +p.pos.z.toFixed(1)], kore: [+a.pos.x.toFixed(1), +a.pos.z.toFixed(1)], gap: +Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z).toFixed(1), ioSwims: deep(p.pos.x, p.pos.z), koreSwims: deep(a.pos.x, a.pos.z) }; }'''
R = {}
with Mere('laptop', (1280, 720), extra='&fresh') as m:
    sx, sz, ix, iz = m.js('() => { const W = __M().world, S = W.SPAWN, I = W.island; return [S.x, S.z, I.x, I.z]; }')
    m.park(sx, sz, math.atan2(ix - sx, iz - sz))
    r = m.js(STEP, [ix, iz, 18]); R['18s'] = r; print(r, flush=True)
    m.js('() => { __M().input.keys = { KeyW: true }; __M().S.t = 1000; }')      # (a picture from behind Io here did not show Kore: she swims beside and a little behind, out of the follow camera's view)
    r = m.js(STEP, [ix, iz, 6]); R['24s'] = r; print(r, flush=True)
    m.js('''() => { const M = __M(), p = M.player.pos, a = M.ally.pos, mx = (p.x + a.x) / 2, mz = (p.z + a.z) / 2, dx = p.x - a.x, dz = p.z - a.z, L = Math.hypot(dx, dz) || 1;
      M.S.freeCam = { pos: [mx - dz / L * 7 + dx / L * 2, p.y + 2.2, mz + dx / L * 7 + dz / L * 2], look: [mx, p.y + 0.4, mz] }; M.input.keys = {}; }''')
    m.shot(os.path.join(SH, 'kore-swimming-beside-io.jpg'), 4)
    R['errors'] = m.errors[:5]; R['requests'] = m.requests[:5]
json.dump(R, open(os.path.join(HERE, 'results-shots-3a.json'), 'w'), indent=1)
print(R)
