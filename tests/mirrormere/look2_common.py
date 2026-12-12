"""look2_common.py: what look2_shots.py and look2_cost.py share (Mirrormere look pass 2): how a view stands her somewhere (PUT),
a fixed camera (FREE), what the views need from the page (INFO), and two small helpers."""
import math
PUT = '''([x, z, tx, tz, pitch, dist, yaw, side]) => { const M = __M(), W = M.world, p = M.player; const yw = yaw != null ? yaw : Math.atan2(tx - x, tz - z);
  M.S.freeCam = null; M.S.hideWitches = false; M.park(x, z, yw, pitch); const fl = M.solids.floor(x, Math.max(W.h(x, z), 3) + 2, z, 0.5, 6);
  p.pos.y = Math.max(W.h(x, z), W.wlAt(x, z) - 0.9, fl ?? -1e9); const a = M.ally, s = side ?? 1; a.pos.set(x - Math.sin(yw) * 1.6 + Math.cos(yw) * 1.4 * s, 0, z - Math.cos(yw) * 1.6 - Math.sin(yw) * 1.4 * s);
  const fa = M.solids.floor(a.pos.x, p.pos.y + 1, a.pos.z, 0.5, 4); a.pos.y = Math.max(W.h(a.pos.x, a.pos.z), W.wlAt(a.pos.x, a.pos.z) - 0.9, fa ?? -1e9); a.yaw = yw; a.ground = true; a.vy = 0; M.S.camDist = dist || 6.5; M.S.snap = true; M.S.hold = true; }'''
# a fixed camera (for the view from the lodge's floor): both witches stood as PUT stands them, the camera at pos, looking at look
FREE = '''([pos, look]) => { const M = __M(); M.S.freeCam = { pos, look }; M.S.snap = true; }'''
# what the views need from the page: pass 1's (the places, the landing, the start, the start's first view, the west border)
# and this pass's: the floor heights in the lodge, a high spot near the rim facing the island, a steep bank of grass or
# forest floor (not rock) near the start, and the three spots with the most trees round them (the camera in thick forest)
INFO = '''() => { const M = __M(), K = M.marks, W = M.world, I = K.P.island; let wb = null;
  for (let r = 0; r < 900; r += 1) { const x = I.x - r, z = I.z; if (W.wallDist(x, z) < 40) { wb = [x, z]; break; } }
  const L = K.P.lodge, lf = M.solids.floor(L.x, W.h(L.x, L.z) + 4, L.z, 0.5, 8) ?? W.h(L.x, L.z);
  let rim = null; for (let a = 0; a < 6.283; a += 0.05) for (let r = 150; r < 700; r += 5) { const x = I.x + Math.sin(a) * r, z = I.z + Math.cos(a) * r, wd = W.wallDist(x, z);
    if (wd < 45 || W.h(x, z) < W.wlAt(x, z) + 30 || W.slopeAt(x, z) > 0.6) continue; const y0 = W.h(x, z) + 6, dx = (I.x - x) / r, dz = (I.z - z) / r;
    if (W.h(x + dx * 18, z + dz * 18) > W.h(x, z) - 10) continue;      // on the top of a drop toward the island
    let clear = true; for (let t = 12; t < r - 20; t += 6) if (W.h(x + dx * t, z + dz * t) > y0 + (W.wlAt(I.x, I.z) - y0) * t / r - 2) { clear = false; break; }
    if (!clear) continue; const s = W.h(x, z) * 0.5 - r * 0.05; if (!rim || s > rim.s) rim = { x, z, s, h: W.h(x, z) }; }
  const s0 = K.start; let bank = null;
  for (let z = s0.z - 120; z < s0.z + 120; z += 2) for (let x = s0.x - 120; x < s0.x + 120; x += 2) { const sl = W.slopeAt(x, z);
    if (sl < 1.0 || sl > 1.6 || W.b(x, z, 3) > 0.15 || W.shoreAt(x, z) < 6 || W.wallDist(x, z) < 60) continue;
    const e = 2, gx = W.h(x + e, z) - W.h(x - e, z), gz = W.h(x, z + e) - W.h(x, z - e), gl = Math.hypot(gx, gz) || 1, fx = x - gx / gl * 8, fz = z - gz / gl * 8;
    if (W.slopeAt(fx, fz) > 0.45 || W.h(fx, fz) < W.wlAt(fx, fz) + 0.3) continue; const d = Math.hypot(x - s0.x, z - s0.z); if (!bank || d < bank.d) bank = { x, z, fx, fz, d, sl }; }
  const trees = (x, z, r) => { let n = 0; for (const [nm, k] of Object.entries(W.kinds)) { if (!/^c_fir|^c_birch|^c_oak|^pine/.test(nm)) continue; const ci = Math.floor((x + W.HALF) / W.CELL), cj = Math.floor((z + W.HALF) / W.CELL);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (i < 0 || j < 0 || i >= W.CN || j >= W.CN) continue; for (const idx of k.cells[j * W.CN + i]) if (Math.hypot(k.pos[idx * 4] - x, k.pos[idx * 4 + 2] - z) < r) n++; } } return n; };
  const dense = []; for (let z = -W.HALF + 80; z < W.HALF - 80; z += 24) for (let x = -W.HALF + 80; x < W.HALF - 80; x += 24) { if (W.wallDist(x, z) < 70 || W.shoreAt(x, z) < 15 || W.slopeAt(x, z) > 0.5) continue; dense.push([x, z, trees(x, z, 12)]); }
  dense.sort((a, b) => b[2] - a[2]); const forest = []; for (const d of dense) { if (forest.every(f => Math.hypot(f[0] - d[0], f[1] - d[1]) > 120)) forest.push(d); if (forest.length === 3) break; }
  return JSON.parse(JSON.stringify({ P: K.P, start: K.start, landing: W.sites2.landing, openView: W.openView(K.start), westBorder: wb, lodgeFloor: lf, rim, bank, forest })); }'''
def along(p, q, d):
    dx, dz = q['x'] - p['x'], q['z'] - p['z']; l = math.hypot(dx, dz) or 1; return p['x'] + dx / l * d, p['z'] + dz / l * d
def side(p, yaw, a, b):
    return p['x'] + math.cos(yaw) * a + math.sin(yaw) * b, p['z'] - math.sin(yaw) * a + math.cos(yaw) * b
