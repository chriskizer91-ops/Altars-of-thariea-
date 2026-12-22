    // Io refined (Dec 22): one tier of cloth (see tier above): the same cut and the same picture, finer
    function tierNew(pt0, A, top, hem, NY0, wf, out, o) {
      const n0 = A.length, closed = Math.abs(A[n0 - 1] - A[0] - TAU) < 1e-6, small = o.trim || o.moss === false, B = [];
      // columns: the old ones, one more between each two, and one exactly at every point of the hem
      for (let j = 0; j < n0 - 1; j++) { B.push(A[j]); if (small) continue; const a = A[j], b = A[j + 1], m = (a + b) / 2; let tip = null;
        const h = hem, e = (b - a) * 0.02, s0 = h(a + e) - h(a), s1 = h(b) - h(b - e); if (Math.abs(s0 / e - s1 / e) > 0.09 && s0 * s1 < 0) { let lo = a, hi = b; const up = s0 > 0; for (let k = 0; k < 30; k++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if ((h(p) < h(q)) === up) lo = p; else hi = q; } tip = (lo + hi) / 2; }
        if (tip != null && tip - a > 0.04 * (b - a) && b - tip > 0.04 * (b - a)) B.push(tip); else B.push(m); }
      B.push(A[n0 - 1]); const n = B.length, NY = NY0;
      // flutes: the cloth stands off a few millimetres in soft upright folds, more toward the hem, only ever outward
      const nf = closed ? 7 : 17, flute = (a, t) => { if (small) return 0; const x = a / TAU * nf + 0.35 * Math.sin(a * 3 + 1), f = 0.5 + 0.5 * Math.sin(x * TAU), g = 0.5 + 0.5 * Math.sin(x * TAU * 0.5 + 2); return (closed ? 0.0035 : 0.0075) * Math.pow(t, 1.5) * f * f * (0.45 + 0.55 * g); };
      const pt = (a, s, t) => { const p = pt0(a, s, t), k = flute(a, t); if (!k) return p; const oo = out(a); return [p[0] + oo[0] * k, p[1] + oo[1] * k, p[2] + oo[2] * k]; };
      const rings = [], vs = [], S = []; let hSum = 0; for (const a of A) hSum += Math.abs(hem(a) - top(a)); const vTop = Math.min(1, (hSum / n0) / 0.5) * (o.vK || 1);
      for (let i = 0; i <= NY; i++) { const t = i / NY, ring = [], row = []; for (const a of B) { const s = lerp(top(a), hem(a), t); ring.push(pt(a, s, t)); row.push(s); } rings.push(ring); S.push(row); vs.push(o.trim ? 0.10 * (1 - t) : 0.004 + (1 - t) * vTop); }
      const us = B.map((a) => (o.uS || 6) * (a - A[0]) / (A[n0 - 1] - A[0])), part = loft(rings, { open: true, v: vs }); for (let i = 0; i < part.uv.length / 2; i++) part.uv[i * 2] = us[i % n];
      const mid = rings[NY >> 1][n >> 1], oc = out(B[n >> 1]);
      addPart('robe', part, (x, y, z, i) => wf(B[i % n], S[Math.floor(i / n)][i % n], [x, y, z]), { out: V3(mid[0] - oc[0], mid[1] - oc[1], mid[2] - oc[2]) });
      if (!small) {                                  // the rolled hem, sewn in the gold line that runs along the very edge
        const c = rings[NY].map((p) => V3(p[0], p[1], p[2])), er = tubeRings(c, c.map(() => 0.0017), 5), ep = loft(er); for (let i = 0; i < ep.uv.length / 2; i++) { ep.uv[i * 2] = us[Math.min(n - 1, Math.floor(i / 6))]; ep.uv[i * 2 + 1] = 0.006 + 0.007 * ((i % 6) / 5); }
        addPart('robe', ep, (x, y, z, i) => { const j = Math.min(n - 1, Math.floor(i / 6)); return wf(B[j], S[NY][j], rings[NY][j]); }, { out: centroidOf(er), flip: false });
      }
      if (o.moss === false) return;
      // moss and ferns: exactly the old rows, on the old columns
      const hemS = A.map((a) => lerp(top(a), hem(a), 1)), hemR = A.map((a) => pt(a, hem(a), 1)), up = A.map((a) => { const t = (NY - 1) / NY; return pt(a, lerp(top(a), hem(a), t), t); }), mr = [[], []];
      for (let j = 0; j < n0; j++) { const p = hemR[j], q = up[j], oo = out(A[j]); let ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2]; const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
        mr[0].push([p[0] - ux * 0.014 + oo[0] * 0.004, p[1] - uy * 0.014 + oo[1] * 0.004, p[2] - uz * 0.014 + oo[2] * 0.004]); mr[1].push([p[0] + ux * 0.028 + oo[0] * 0.005, p[1] + uy * 0.028 + oo[1] * 0.005, p[2] + uz * 0.028 + oo[2] * 0.005]);
        if ((j * 7 + ferns * 3) % (o.fernEvery || 6) === 2) {
          const L = 0.075 + 0.035 * (((j * 13) % 7) / 7), w = L * 0.27, dx = ux * 0.35 + oo[0] * 0.75, dy = uy * 0.35 + oo[1] * 0.75 + 0.55, dz = uz * 0.35 + oo[2] * 0.75, dl = Math.hypot(dx, dy, dz);
          const lx = dx / dl, ly = dy / dl, lz = dz / dl, sx = ly * oo[2] - lz * oo[1], sy = lz * oo[0] - lx * oo[2], sz = lx * oo[1] - ly * oo[0], sl = Math.hypot(sx, sy, sz) || 1, b = [p[0] + oo[0] * 0.006, p[1] + oo[1] * 0.006, p[2] + oo[2] * 0.006], wj = wf(A[j], hemS[j], p);
          // the same frond, no longer a flat card: it arches over and its two halves fold up a little
          const pos = [], uv = [], idx = []; for (let k = 0; k <= 4; k++) { const f = k / 4, sag = -0.16 * L * f * f, fold = w * 0.30 * (1 - 0.5 * f); for (const e of [-1, 0, 1]) { const li = e === 0 ? -fold * 0.5 : fold * 0.5; pos.push(b[0] + sx / sl * w * e + lx * L * f + oo[0] * li, b[1] + sy / sl * w * e + ly * L * f + oo[1] * li + sag, b[2] + sz / sl * w * e + lz * L * f + oo[2] * li); uv.push(0.5 + e * 0.5, f); } if (k) for (const q0 of [0, 1]) { const h = (k - 1) * 3 + q0; idx.push(h, h + 1, h + 3, h + 1, h + 4, h + 3); } }
          addPart('fern', { pos, uv, idx }, () => wj, {}); ferns++; } }
      addPart('moss', loft(mr, { open: true, uS: o.mossU || Math.max(2, Math.round(n0 / 9)), vS: 1 }), (x, y, z, i) => wf(A[i % n0], hemS[i % n0], hemR[i % n0]), {});
    }
