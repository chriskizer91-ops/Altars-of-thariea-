  // ---------- Kore refined: the pieces whose outline or painting showed it was simple. Same places, sizes, colours, bones ----------
  const korePic = (key, W, H, fill, srgb, rx, ry) => {      // one of her new pictures on a canvas of its own (see-through where the picture is)
    const c = cvs(Math.round(W * TEXS), Math.round(H * TEXS)), g = c.getContext('2d'); if (fill) { g.fillStyle = fill; g.fillRect(0, 0, c.width, c.height); }
    const t = ctex(c, rx, ry, srgb); t.anisotropy = 8; const im = new Image(); im.onload = () => { g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); t.needsUpdate = true; }; if (KORE_PICS && KORE_PICS[key]) im.src = KORE_PICS[key]; return t; };
  let koreWeave0 = null;
  const koreWeave = (rx, ry) => {                      // a plain weave as bumps: 16 threads each way on a tile (a tile is about 3.5 cm of cloth)
    if (!koreWeave0) {
      const S = 128, N = 16, c = cvs(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, h = new Float32Array(S * S), jit = (i, k) => 0.75 + 0.5 * h1(i * 3.1 + k * 7.7);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * N, v = y / S * N, i = Math.floor(u), j = Math.floor(v), a = Math.sin((u - i) * PI), b = Math.sin((v - j) * PI), over = (i + j) % 2 === 0; h[y * S + x] = Math.max(Math.pow(a, 0.6) * jit(i, 1) * (over ? 0.55 + 0.45 * b : 0.62 - 0.42 * b), Math.pow(b, 0.6) * jit(j, 2) * (over ? 0.62 - 0.42 * a : 0.55 + 0.45 * a)); }
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const gx = h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S], gy = h[((y + S - 1) % S) * S + x] - h[((y + 1) % S) * S + x], k = 1.5, l = Math.hypot(gx * k, gy * k, 1), o = (y * S + x) * 4; d[o] = 127.5 - 127.5 * gx * k / l; d[o + 1] = 127.5 - 127.5 * gy * k / l; d[o + 2] = 127.5 + 127.5 / l; d[o + 3] = 255; }
      g.putImageData(im, 0, 0); koreWeave0 = c;
    }
    const t = ctex(koreWeave0, rx, ry, false); t.anisotropy = 8; return t;
  };
  // a gathered flounce round a limb or the neck: sewn at the inside, it puffs out and then falls along the limb, opening into deep folds toward its lace edge
  // P(a, r, h): the place at angle a, distance r from the middle, h along the axis. rOut: how far out its folds reach on the average; amp: how deep they are; drop: how far it falls
  function koreFrill(P, rIn, rOut, amp, drop, NP, ph, rep, wf) {
    NP = Math.round(NP * (P.more || 1)); const NA = NP * (KORE_HD ? 10 : 7), NR = KORE_HD ? 8 : 6, pos = [], uv = [], idx = [], wob = (a, k, p) => 0.5 * Math.sin(a * k + p + ph) + 0.5 * Math.sin(a * (k + 3) + 1.7 * p + ph * 0.6);
    for (let i = 0; i <= NR; i++) { const s = i / NR, out = Math.pow(Math.sin(Math.min(1, s * 1.12) * PI / 2), 0.80), open2 = sm(0.0, 0.95, s);
      for (let j = 0; j <= NA; j++) {
        const a = (j / NA) * TAU, th = a * NP + ph + 0.55 * wob(a, 2, 0.4), sz = 1 + 0.30 * wob(a, 4, 1.1), f = Math.sin(th), curl = 0.34 / NP * open2 * sz * Math.sin(2 * th) + 0.10 * s * wob(a, 5, 0.3) / NP;
        const r = lerp(rIn, rOut, out) + amp * sz * open2 * (f - 0.15 * Math.sin(3 * th) + 0.12 * wob(a, NP + 5, 0.9)) + amp * 0.35 * (1 - open2) * Math.sin(2 * th) * s, h = drop * (0.12 * s + 0.88 * s * s) + drop * 0.10 * s * f - drop * 0.07 * s * sz + 0.0022 * s * wob(a, 7, 2.2);
        const p = P(a + curl, r, h); pos.push(p[0], p[1], p[2]); uv.push(j / NA * rep, s); KORE_AO.push(lerp(0.34, 1, sm(0.05, 0.75, s)) * lerp(1, 0.30 + 0.70 * sm(-0.95, 0.75, f), open2));
      } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; if ((i + j) % 2) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
    addPart('ruffle', { pos, uv, idx }, wf);
  }
  // a jingle bell: a round shell in two halves with a raised belt where they meet, a slit across the bottom and a round hole at each end of it
  function koreBell(c, r, wf, turn) {
    const tl = V3(0.10 * Math.sin(turn * 3), 0, 0.10 * Math.cos(turn * 5)), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tl.x, turn, tl.z)), P = (x, y, z) => { const v = V3(x, y, z).multiplyScalar(r).applyQuaternion(q); return [c.x + v.x, c.y + v.y, c.z + v.z]; };
    const prof1 = []; for (let i = 0; i <= 7; i++) { const a = 0.04 + (PI / 2 - 0.15) * i / 7; prof1.push([Math.sin(a) * 0.985, Math.cos(a) * 0.985]); }
    prof1.push([0.965, 0.105], [1.055, 0.085], [1.085, 0.03], [1.085, -0.03], [1.055, -0.085], [0.965, -0.105]);
    for (let i = 0; i <= 7; i++) { const a = PI / 2 + 0.11 + (PI / 2 - 0.15) * i / 7; prof1.push([Math.sin(a) * 0.985, Math.cos(a) * 0.985]); }
    const NU = 20, rings = prof1.map(([x, y]) => { const R = []; for (let j = 0; j < NU; j++) { const a = j / NU * TAU; R.push(P(x * Math.sin(a), y, x * Math.cos(a))); } return R; });
    addPart('bells', loft(rings, { capA: true, capB: true }), wf, { out: c });
    const on = (a, w, k) => { const s = Math.sin(a), y = -Math.cos(a), n = Math.sqrt(1 - w * w); return P(s * n * k, y * n * k, w * k); };      // a: from straight down toward either side; w: across the slit
    const pos = [], idx = [], N = 14; for (let i = 0; i <= N; i++) { const a = lerp(-1.05, 1.05, i / N); for (const w of [-0.055, 0.055]) { const p = on(a, w, 0.994); pos.push(p[0], p[1], p[2]); } if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    for (const e of [-1.08, 1.08]) { const k0 = pos.length / 3, m = on(e, 0, 0.996); pos.push(m[0], m[1], m[2]); for (let j = 0; j <= 10; j++) { const b = j / 10 * TAU, p = on(e + 0.17 * Math.cos(b), 0.17 * Math.sin(b), 0.996); pos.push(p[0], p[1], p[2]); if (j < 10) idx.push(k0, k0 + 1 + j, k0 + 2 + j); } }
    addPart('bellslit', { pos, uv: null, idx }, wf);
  }
  // the pouches: a soft leather bag, a flap folded over its front with a sewn edge, a strap end and its gold stud, two flat loops to the belt
  function korePouch() {
    const a = -150 * DEG, y = WAIST - 0.072, [rx, rz] = prof(SKIRT_R, y, true), c = ell(rx + 0.030, rz + 0.030, a, y, 0), wf = () => [BI.hips, 0.6, BI.spine1, 0.4], yaw = Math.atan2(c.x, c.z), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const place = (part, k, ox, oy, oz) => { for (let i = 0; i < part.pos.length; i += 3) { const x = part.pos[i] * k + ox, yy = part.pos[i + 1] * k + oy, z = part.pos[i + 2] * k + oz; part.pos[i] = c.x + x * cy + z * sy; part.pos[i + 1] = c.y + yy; part.pos[i + 2] = c.z - x * sy + z * cy; } return part; };
    const bag = (k, ox, oy, oz) => {
      const O = V3(c.x + ox * cy + oz * sy, c.y + oy, c.z - ox * sy + oz * cy), Y = [[-0.058, 0.55, 0.35], [-0.056, 0.80, 0.70], [-0.049, 0.95, 0.94], [-0.030, 1.03, 1.10], [-0.005, 1.0, 1.04], [0.022, 0.94, 0.90], [0.040, 0.86, 0.72], [0.046, 0.74, 0.45]];
      const N = 36, rings = Y.map(([yy, w, d]) => { const R = ringXZ(0, yy, 0, 0.044 * w, 0.020 * d, 0.017 * d, N, 3.0, (p, t, j) => { const g = 0.0012 * Math.sin(p[0] * 210 + yy * 60) * sm(0.03, -0.03, yy); return [p[0], p[1] - 0.004 * Math.cos(p[0] / 0.044 * 1.3) * sm(-0.02, -0.055, yy), p[2] + Math.sign(p[2]) * g]; }); return R; });
      addPart('leather', place(loft(rings, { capA: true, capB: true, uS: 3, vS: 2 }), k, ox, oy, oz), wf, { out: O });
      const F = (u, t, lift) => {                       // the flap: from the back of the top, over it, and down the front to a rounded point
        const w = u * 0.0465 * (1 - 0.10 * sm(0.55, 1, t)), end = -0.022 + 0.020 * Math.pow(Math.abs(u), 2.4), PTS = [[0.041, -0.016], [0.0505, -0.006], [0.0505, 0.008], [0.040, 0.0205]], L = 0.30;
        let yy, zz; if (t < L) { const q = crom(PTS.map((p) => p[0]), t / L * 3), z = crom(PTS.map((p) => p[1]), t / L * 3); yy = q; zz = z; } else { const f = (t - L) / (1 - L); yy = lerp(0.040, end, f); zz = 0.0205 + 0.0035 * Math.sin(f * PI * 0.8) + 0.001; }
        const rnd2 = Math.pow(Math.abs(u), 6) * 0.006; return [w, yy - rnd2 * 0.4 + (t < L ? lift : 0), zz - rnd2 + (t >= L ? lift : 0)]; };
      const NU = 14, NT = 14, pos = [], uv = [], idx = []; for (let i = 0; i <= NT; i++) for (let j = 0; j <= NU; j++) { const p = F(j / NU * 2 - 1, i / NT, 0.0015); pos.push(p[0], p[1], p[2]); uv.push(j / NU * 1.6, i / NT * 1.6); }
      for (let i = 0; i < NT; i++) for (let j = 0; j < NU; j++) { const A = i * (NU + 1) + j; idx.push(A, A + NU + 1, A + 1, A + 1, A + NU + 1, A + NU + 2); }
      addPart('leather', place({ pos, uv, idx }, k, ox, oy, oz), wf, { out: O });
      const rim = []; for (let i = 0; i <= 12; i++) rim.push(F(-1, 0.2 + 0.8 * i / 12, 0.0008)); for (let j = 1; j < 16; j++) rim.push(F(-1 + 2 * j / 16, 1, 0.0008)); for (let i = 12; i >= 0; i--) rim.push(F(1, 0.2 + 0.8 * i / 12, 0.0008));
      addPart('leather', place(loft(tubeRings(rim.map((p) => V3(p[0], p[1], p[2])), rim.map(() => 0.0016), 6)), k, ox, oy, oz), wf, { weld: true });
      const st = [V3(0, 0.012, 0.0262), V3(0, -0.010, 0.0268), V3(0, -0.030, 0.0262)], sr = tubeRings(st, [[0.0075, 0.0014], [0.0075, 0.0014], [0.0055, 0.0012]], 10, V3(1, 0, 0));
      addPart('leather', place(loft(sr, { capA: true, capB: true }), k, ox, oy, oz), wf, { out: O });
    };
    bag(1, 0, 0, 0); bag(0.64, -0.075, 0.008, -0.026);
    addPart('gold', place(spherePart(V3(0, -0.006, 0.0280), 0.0072, 0.0060, 0.0028, 16, 8), 1, 0, 0, 0), wf, { out: V3(c.x, c.y, c.z) });
    const ring = []; for (let j = 0; j <= 20; j++) { const b = j / 20 * TAU; ring.push(V3(0.0092 * Math.cos(b), -0.006 + 0.0078 * Math.sin(b), 0.0276)); } addPart('gold', place(loft(tubeRings(ring, ring.map(() => 0.0013), 6, V3(0, 0, 1))), 1, 0, 0, 0), wf, { weld: true });
    addPart('gold', place(spherePart(V3(-0.075, 0.004, -0.0075), 0.0046, 0.0042, 0.0022, 12, 6), 1, 0, 0, 0), wf, { out: V3(c.x, c.y, c.z) });
    for (const x of [-0.022, 0.022]) addPart('leather', place(loft(tubeRings([V3(x, 0.040, 0.004), V3(x, 0.062, 0.000), V3(x, 0.086, -0.012)], [[0.0065, 0.0016], [0.0065, 0.0016], [0.0065, 0.0016]], 10, V3(1, 0, 0))), 1, 0, 0, 0), wf, { out: V3(c.x, c.y + 0.06, c.z) });
  }
  // how a sheet wears its picture: the hem and the side edges are measured in metres, so its gold edging is the same width everywhere (before, it was stretched with the cloth).
  // The picture holds the left half; the right half is its mirror (u runs 0 to 2 on a mirrored repeat).
  function koreMetricUV(M, pos, NC, NR, FC, FR, K, fuv) {
    const at = (c, r) => (r * NC + c) * 3, D = (a, b) => Math.hypot(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]), down = new Float32Array(NC * NR), along = new Float32Array(NC * NR);
    for (let c = 0; c < NC; c++) for (let r = NR - 2; r >= 0; r--) down[r * NC + c] = down[(r + 1) * NC + c] + D(at(c, r), at(c, r + 1));
    for (let r = 0; r < NR; r++) for (let c = 1; c < NC; c++) along[r * NC + c] = along[r * NC + c - 1] + D(at(c, r), at(c - 1, r));
    const bi = (A, c0, r0, tc, tr) => { const k = r0 * NC + c0; return lerp(lerp(A[k], A[k + 1], tc), lerp(A[k + NC], A[k + NC + 1], tc), tr); };
    for (let fr = 0; fr < FR; fr++) for (let fc = 0; fc < FC; fc++) {
      const r0 = Math.min(NR - 2, Math.floor(fr / K)), c0 = Math.min(NC - 2, Math.floor(fc / K)), tr = fr / K - r0, tc = fc / K - c0, s = bi(along, c0, r0, tc, tr), T = lerp(along[r0 * NC + NC - 1], along[(r0 + 1) * NC + NC - 1], tr), z = 0.16 + 0.84 * sm(0.03, 0.38, fr / (FR - 1)), w = M.w * z, e = Math.min(0.072 * z, T * 0.3), k = (fr * FC + fc) * 2;      // (z: the edging grows narrow toward her neck, where the cloth is gathered)
      const x = s < e ? s / w : T - s < e ? 2 - (T - s) / w : e / w + (s - e) / (T - 2 * e) * (2 - 2 * e / w); fuv[k] = x; fuv[k + 1] = bi(down, c0, r0, tc, tr) / M.h;
    }
  }
  // the gold edging itself: a twisted cord, a row of round beads and a fine orange line, as before, but each bead round and each strand of the cord drawn. ga: the see-through picture
  function koreTrim(g, ga, W, H, M) {
    const mx = W / M.w, my = H / M.h;
    const run = (hem) => { const z = (hem ? M.s : M.sS) || 1;                             // along the hem, then up the side; t: metres along, q: metres in from the edge, both before M.s makes it all larger
      const L = (hem ? M.w : M.h) / z, X = (t, q) => (hem ? t : q) * z * mx, Y = (t, q) => H - (hem ? q : t) * z * my, R = (g2, t0, t1, q0, q1) => g2.fillRect(Math.min(X(t0, q0), X(t1, q1)), Math.min(Y(t0, q0), Y(t1, q1)), Math.abs(X(t1, q1) - X(t0, q0)), Math.abs(Y(t1, q1) - Y(t0, q0)));
      ga.fillStyle = '#fff'; R(ga, 0, L, 0, 0.0245); g.fillStyle = 'rgba(24,8,10,0.45)'; R(g, 0, L, 0.008, 0.0195);
      g.fillStyle = PAL.goldDk; R(g, 0, L, 0, 0.0088);
      for (let t = -0.01; t < L + 0.01; t += 0.0034) for (const [o, col, w] of [[0, PAL.gold, 0.0026], [-0.0004, PAL.goldHi, 0.0009]]) { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w * z * Math.min(mx, my); g.beginPath(); g.moveTo(X(t + o, 0.0008), Y(t + o, 0.0008)); g.quadraticCurveTo(X(t + o + 0.0030, 0.0030), Y(t + o + 0.0030, 0.0030), X(t + o + 0.0036, 0.0080), Y(t + o + 0.0036, 0.0080)); g.stroke(); }
      const sd = g.createLinearGradient(X(0, 0), Y(0, 0), hem ? X(0, 0) : X(0, 0.0088), hem ? Y(0, 0.0088) : Y(0, 0)); sd.addColorStop(0, 'rgba(60,32,8,0.55)'); sd.addColorStop(0.35, 'rgba(60,32,8,0)'); sd.addColorStop(0.7, 'rgba(60,32,8,0)'); sd.addColorStop(1, 'rgba(60,32,8,0.6)'); g.fillStyle = sd; R(g, 0, L, 0, 0.0088);
      g.fillStyle = PAL.orange; R(g, 0, L, 0.0205, 0.0222); g.fillStyle = PAL.goldHi; for (let t = 0; t < L; t += 0.0042) R(g, t, t + 0.0016, 0.0208, 0.0216);
      const bead = (t, q, r) => { const x = X(t, q), y = Y(t, q), ax = r * z * mx, ay = r * z * my; g.save(); g.translate(x, y); g.scale(ax, ay); const gr = g.createRadialGradient(-0.32, -0.36, 0.05, 0, 0, 1); gr.addColorStop(0, '#fff3cc'); gr.addColorStop(0.28, PAL.goldHi); gr.addColorStop(0.68, PAL.gold); gr.addColorStop(1, PAL.goldDk); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
      const n = Math.round(L / 0.0102); for (let i = 0; i < n; i++) bead((i + 0.5) * L / n, 0.0138, 0.0043);
    };
    run(true); run(false);
  }
