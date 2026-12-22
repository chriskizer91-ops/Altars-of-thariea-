  // ---------- Io refined (Dec 22): one tress as a real lock of hair ----------
  // The tress keeps its place, its length, its wave and its colour strip. Before: one flat strap with six sides. Now: a slimmer round core, and round
  // it six thin sheets of separate strands, each with its own small wave, so the outline breaks up into hair. The same number of triangles.
  const IO_HDIR = { tress: [], tressIn: [] };       // for each point: which way the hair runs there (x, y, z), and how deep in the lock it lies (0 deep .. 1 outside)
  let ioLs = 7; const ioLr = () => (ioLs = (ioLs * 16807) % 2147483647) / 2147483647;
  function tressNew(key, mid, o) {
    const nn = tressN++, n = mid.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + mid[i].distanceTo(mid[i - 1]));
    ioLs = 1 + nn * 7919; for (let i = 0; i < 4; i++) ioLr();
    const L = len[n - 1], T0 = 1 - (o.wisp || 0.14), q1 = o.ph * 1.7, q2 = o.ph * 0.9, HD = IO_HDIR[key], fringe = o.w < 0.012, u0 = 0.0917 * (nn + 1);
    // the middle of the lock at a distance along it, with the lock's two directions there (the old formula, unchanged)
    const at = (f) => {
      f = Math.min(n - 1, f); const i0 = Math.min(n - 2, Math.floor(f)), u = f - i0, P = mid[i0].clone().lerp(mid[i0 + 1], u), s = lerp(len[i0], len[i0 + 1], u), t = s / L;
      const a = mid[Math.max(0, i0 - 1)], b = mid[Math.min(n - 1, i0 + 2)], T = V3(b.x - a.x, b.y - a.y, b.z - a.z).normalize(), N = V3(0, 0, o.out); N.addScaledVector(T, -N.dot(T)).normalize(); const Bv = V3().crossVectors(T, N);
      const env = sm(0.0, 0.13, s) * (1 - 0.25 * sm(0.8, 1, t)) * (0.78 + 0.22 * Math.sin(s * 11 + q1)), ph = o.ph + (s / o.lam) * TAU + 0.9 * Math.sin(s * 6.5 + q2) + 0.4 * Math.sin(s * 17 + q1);
      P.addScaledVector(Bv, o.amp * env * Math.sin(ph) + (o.sway || 0) * t * t).addScaledVector(N, o.amp * 0.42 * env * (0.5 + 0.5 * Math.cos(ph + 0.9)));
      const tau = 0.75 * env * Math.cos(ph), ct = Math.cos(tau), st = Math.sin(tau), wd = o.w * (0.30 + 0.70 * sm(0.01, 0.08, s)) * (1 - (1 - (o.tip == null ? 0.25 : o.tip)) * Math.pow(t, 2.2)), th = o.th * (1 - 0.5 * t);
      return { P, s, t, env, ph, wd, th, X: V3(Bv.x * ct + N.x * st, Bv.y * ct + N.y * st, Bv.z * ct + N.z * st), Y: V3(N.x * ct - Bv.x * st, N.y * ct - Bv.y * st, N.z * ct - Bv.z * st) };
    };
    const far = mid[Math.floor(n / 2)].clone().add(V3(0, 0, -o.out * 0.5)), wf = o.wf || wHair;
    const dirs = (pts, cols, rows, shade) => { for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = (Math.max(0, i - 1) * cols + j) * 3, b = (Math.min(rows - 1, i + 1) * cols + j) * 3, x = pts[b] - pts[a], y = pts[b + 1] - pts[a + 1], z = pts[b + 2] - pts[a + 2], l = Math.hypot(x, y, z) || 1; HD.push(x / l, y / l, z / l, shade(i / (rows - 1), j / (cols - 1))); } };
    // the core
    { const inner = key === 'tressIn', RT = inner ? 1 : 1.06, M = Math.ceil((n - 1) * RT), K = [], rings = [], vs = [], nor = [];
      for (let k = 0; k <= M; k++) K.push(at(k / RT));
      const NC = inner ? 4 : 5, kw = fringe ? 0.86 : 0.74, kt = fringe ? 0.9 : 1.05;
      for (const q of K) { const ring = []; for (let j = 0; j < NC; j++) { const an = (j / NC) * TAU + 0.31, c = Math.cos(an), s = Math.sin(an), cx = c * q.wd * lerp(1.25, kw, sm(0.0, 0.11, q.s)), cy = s * q.th * kt; ring.push([q.P.x + q.X.x * cx + q.Y.x * cy, q.P.y + q.X.y * cx + q.Y.y * cy, q.P.z + q.X.z * cx + q.Y.z * cy]); } rings.push(ring); vs.push(q.t < T0 ? 0.5 * q.t / T0 : 0.5 + 0.499 * (q.t - T0) / (1 - T0)); }
      const part = loft(rings, { v: vs });
      for (const q of K) for (let j = 0; j <= NC; j++) { const an = (j / NC) * TAU + 0.31, c = Math.cos(an) * 0.62, s = Math.sin(an), x = q.X.x * c + q.Y.x * s, y = q.X.y * c + q.Y.y * s, z = q.X.z * c + q.Y.z * s, l = Math.hypot(x, y, z) || 1; nor.push(x / l, y / l, z / l); }      // rounder than it is
      for (let i = 0; i < part.uv.length; i += 2) part.uv[i] = (part.uv[i] < 0.5 ? part.uv[i] : 1 - part.uv[i]) * 0.14 + u0 + 0.002;
      // (addPart turns all the triangles round when they face in; the directions given here already face out)
      let s = 0; const cN = computeNormals(part.pos, part.idx, false); for (let i = 0; i < cN.length; i++) s += cN[i] * nor[i]; if (s < 0) for (let i = 0; i < part.idx.length; i += 3) { const t = part.idx[i + 1]; part.idx[i + 1] = part.idx[i + 2]; part.idx[i + 2] = t; }
      dirs(part.pos, NC + 1, rings.length, () => 0.15); addPart(key, part, wf, { nor });
    }
    // the sheets of strands round it
    const NS = fringe ? 5 : key === 'tressIn' ? 4 : 6, SR = 1.17, rows = [], M = Math.ceil((n - 1) * SR); for (let k = 0; k <= M; k++) rows.push(at(k / SR));
    for (let b = 0; b < NS; b++) {
      const fly = b === NS - 1, side = fly ? (nn % 2 ? 1 : -1) * (1.05 + 0.35 * ioLr()) : lerp(-0.92, 0.92, (b + 0.25 + 0.5 * ioLr()) / (NS - 1)), hw = fly ? 0.10 + 0.08 * ioLr() : 0.26 + 0.16 * ioLr();
      const lift = (fly ? 0.9 : 1.10) + 0.5 * ioLr(), p0 = ioLr() * TAU, lm = 0.10 + 0.09 * ioLr(), am = (fringe ? 0.0012 : 0.0032) * (0.6 + 0.8 * ioLr()), end = fly ? 0.55 + 0.4 * ioLr() : 0.84 + 0.16 * ioLr(), v0 = 1.001, uc = u0 + 0.0375 + 0.045 * (ioLr() - 0.5), uw = fly ? 0.007 : 0.0175;
      const R = Math.max(3, Math.ceil(M * end)), pos = [], uv = [], nor = [], idx = [];
      for (let i = 0; i <= R; i++) {
        const q = rows[Math.min(M, i)], tt = i / R, open = sm(0.0, 0.06, q.s), wob = am * open * Math.sin(p0 + q.s / lm * TAU), sq = side * (1 + 0.10 * Math.sin(p0 * 2 + q.s * 23)) , across = q.wd * sq * lerp(0.6, 1, open) + wob, wd = q.wd * hw * (1 - 0.35 * tt);
        for (const e of [-1, 1]) {
          const x = across + e * wd, r = cl(x / (q.wd * 1.02), -1, 1), dome = Math.sqrt(1 - r * r * 0.82), y = q.th * lift * dome - (fly ? 0 : 0.0006) + wob * 0.5;      // the sheet lies on the outside of the lock and curves down at its edges
          pos.push(q.P.x + q.X.x * x + q.Y.x * y, q.P.y + q.X.y * x + q.Y.y * y, q.P.z + q.X.z * x + q.Y.z * y);
          uv.push(uc + e * uw, v0 + 0.998 * tt);
          const nx = r * 0.85 + e * 0.22, ny = dome, X = q.X.x * nx + q.Y.x * ny, Y = q.X.y * nx + q.Y.y * ny, Z = q.X.z * nx + q.Y.z * ny, l = Math.hypot(X, Y, Z) || 1; nor.push(X / l, Y / l, Z / l);
        }
        if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
      }
      dirs(pos, 2, R + 1, () => 0.72 + 0.28 * ioLr() * 0 + 0.28 * (b % 2)); addPart(key, { pos, uv, idx }, wf, { nor });
    }
  }
