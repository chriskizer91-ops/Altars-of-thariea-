"""look3_common.py: what look3_shots.py and look3_cost.py add to look2_common.py (Mirrormere look pass 3, Dec 12, 2026).
INFO3 finds, once, the spots this pass's added views stand at (their numbers are then written into look3_views.json, so
the same spots are used before and after): water at the foot of a cliff (three, far apart), and the thickest bed of lily
pads near a shore. ZOOM narrows the camera to a telephoto aimed at a point and draws once (for "the start zoomed on the
arch"); the game's next frame puts the camera back."""
INFO3 = '''() => { const M = __M(), W = M.world, I = M.marks.P.island, out = { cliffFoot: [], lily: null };
  const C = []; for (let z = -W.HALF + 60; z < W.HALF - 60; z += 3) for (let x = -W.HALF + 60; x < W.HALF - 60; x += 3) {
    const wl = W.wlAt(x, z); if (W.h(x, z) > wl - 1.2 || W.wallDist(x, z) < 80 || Math.hypot(x - I.x, z - I.z) < 40) continue;
    let best = null; for (let a = 0; a < 6.283; a += 0.1309) { const dx = Math.sin(a), dz = Math.cos(a);
      for (let r = 4; r <= 14; r += 1) { const h = W.h(x + dx * r, z + dz * r); if (h > wl + 0.3) { const top = W.h(x + dx * (r + 8), z + dz * (r + 8));
        if (top > wl + 14 && (!best || r < best.r)) best = { r, a, top: top - wl }; break; } } }
    if (best) C.push({ x, z, ...best }); }
  C.sort((p, q) => q.top / q.r - p.top / p.r);
  for (const c of C) { if (out.cliffFoot.length >= 3) break; if (Math.hypot(c.x - 148, c.z + 254) < 120) continue;
    if (out.cliffFoot.every(f => Math.hypot(f.x - c.x, f.z - c.z) > 150)) out.cliffFoot.push({ x: +c.x.toFixed(1), z: +c.z.toFixed(1), toCliff: +c.a.toFixed(3), r: c.r, top: +c.top.toFixed(1) }); }
  const L = W.kinds.lily, n = L.pos.length / 4; let bl = null;
  for (let i = 0; i < n; i++) { const x = L.pos[i * 4], z = L.pos[i * 4 + 2]; if (W.wallDist(x, z) < 80) continue; let k = 0;
    for (let j = 0; j < n; j++) if (Math.hypot(L.pos[j * 4] - x, L.pos[j * 4 + 2] - z) < 8) k++;
    const s = k - Math.hypot(x - M.world.SPAWN.x, z - M.world.SPAWN.z) / 200; if (!bl || s > bl.s) bl = { x: +x.toFixed(1), z: +z.toFixed(1), k, s }; }
  out.lily = bl; out.lilies = n; return out; }'''
ZOOM = '''([fov, aim]) => { const M = __M(), c = M.camera; c.lookAt(aim[0], aim[1], aim[2]); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld();
  M.U.uCam.value.copy(c.position); M.renderer.info.reset(); M.composer.render(); }'''
