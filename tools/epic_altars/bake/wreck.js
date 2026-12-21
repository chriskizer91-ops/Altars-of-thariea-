// A08 · The Wrecklight Shrine (The Stormwall, mournful), after Chris's painting: a big low irregular slab of dark
// wet stone on top of a sea stack, a gold star in a ten-sided outline on its top, a green copper strap with rivets
// round its side. Natural rock steps in front, basalt columns and boulders behind. Set into the rocks behind it: the
// broken stump of a mast with a curved copper bracket (the lantern hangs from it), the ribs of a hull behind to the
// left, and the wrecked prow, plank by plank, sweeping up to the right to its scrolled copper stem.
// Palettes: 0 dark stone with gold, 1 sea-worn timber, 2 copper gone green. The rest is dressing (altars/wreck.js).
import { FX, poly, grid, at, rotY, sc, THREE, DEG, ngonInside } from './shapes.js';
const { abs, hypot, max, min, sin, cos, atan2, sqrt, pow, floor, round, sign, PI } = Math;
const TAU = PI * 2, IDENT = new THREE.Matrix4();
let RS = 11; const rnd = () => { RS = (RS * 16807) % 2147483647; return RS / 2147483647; };

export const B = {
  floor: 0.16, top: 0.8, mid: 0.585, ring: [0, 0.06, 0.82], star: [0.62, 0.35],
  // the slab's corners: [degrees from the front toward +x, metres out]
  slab: [[-20, 1.4], [15, 1.42], [48, 1.52], [80, 1.58], [113, 1.5], [148, 1.36], [180, 1.32], [211, 1.38], [245, 1.5], [278, 1.57], [311, 1.5]],
  mast: { x: -0.62, z: -1.34, r: 0.27, top: 2.7 },
  hang: [0.42, 2.46, -1.0],
  hull: { z: -1.56, yaw: -0.1 },
};
const pol = (a, r) => [sin(a * DEG) * r, cos(a * DEG) * r];
const SLAB = B.slab.map(([a, r]) => pol(a, r));

// ------------------------------------------------------------------ fields
// broken natural rock: fracture facets, bedding, pits, cracks, moss in the hollows, and a wet dark bloom
function rock(seed, o = {}) {
  return (f, ctx) => {
    const [x, y, z] = ctx.p, e = min(ctx.ed.edge, ctx.ed.seam, ctx.ed.inner), k = FX.sst(0, 0.05, e), sd = seed * 3.7;
    FX.stone(f, ctx, { seed, tone: o.tone ?? 0.42, var: 1.15, grain: 0.75, rough: 0.0012, pits: 34, cracks: 1.25, wear: 1.5, moss: o.moss ?? 0.8, mossOpen: o.mossOpen ?? 0.12, veins: 0.6 });
    const F = o.facet ?? 1, wx = x + 0.05 * FX.noise(x * 5, y * 5 + sd, z * 5), wy = y + 0.05 * FX.noise(x * 5 + 9, y * 5, z * 5 + sd);
    const n1 = FX.noise(wx * 3.1 + sd, wy * 3.1, z * 3.1), n2 = FX.noise(wx * 7.3, wy * 7.3 + sd, z * 7.3), n3 = FX.noise(wx * 17, wy * 17, z * 17 + sd), n4 = FX.noise(x * 41 + sd, y * 41, z * 41), n5 = FX.noise(x * 95, y * 95 + sd, z * 95);
    // chipped terraces: the height steps down in broken flakes, sharp on one side
    const h0 = (n1 * 0.75 + n2 * 0.35 + 0.12 * n3) * 2.3, st = h0 - floor(h0), flake = (floor(h0) + FX.sst(0.6, 1, st)) / 2.3, lump = FX.fbm(x * 22 + sd, y * 22, z * 22, 3), bed = FX.noise(x * 1.6 + sd, y * 15, z * 1.6);
    f.d += F * k * (0.02 - 0.026 * flake + 0.009 * abs(n2) + 0.006 * abs(n3) + 0.004 * (0.5 + 0.5 * bed)) + (0.4 + 0.6 * F) * (0.0026 * abs(n4) + 0.0022 * (0.5 + 0.5 * n5) + 0.005 * (0.5 - lump));
    f.tone += 0.12 * n2 + 0.1 * n3 + 0.12 * n4 + 0.12 * n5 + 0.16 * lump - 0.05;
    // little pale crystals and salt
    const g = FX.noise(x * 70 + sd, y * 70, z * 70); if (g > 0.42) f.tone += 0.55 * (g - 0.42) * 2; if (g < -0.45) f.tone -= 0.3 * (-0.45 - g) * 2;
    if (o.foot !== undefined) { const q = FX.sst(o.foot + 0.26, o.foot, y + 0.1 * n2); f.moss = max(f.moss, 0.85 * q * FX.sst(-0.25, 0.25, FX.fbm(x * 5, y * 7, z * 5 + sd, 3))); f.tone -= 0.12 * q; }
    // wet runs down the sides
    if (o.runs) { const w = FX.fbm(ctx.s * 7 + sd, 0.6 * ctx.t, sd, 3); if (w > 0.12) f.tone -= 0.18 * FX.sst(0.12, 0.35, w); if (w < -0.25) f.tone += 0.1 * FX.sst(-0.25, -0.5, w); }
  };
}
// sea-worn timber: grain along s, deep checks, silvered ridges, moss, iron nails. o.k(t): real metres across
function wood(seed, o = {}) {
  return (f, ctx) => {
    const a = o.along === 't' ? ctx.t : ctx.s, c = (o.along === 't' ? ctx.s : ctx.t) + seed * 0.37, [x, y, z] = ctx.p;
    const w1 = FX.fbm(a * 1.1 + seed, c * 5, seed * 0.7, 3), cc = c + 0.022 * w1 + 0.006 * sin(a * 5 + seed);
    const big = FX.noise(cc * 17 + seed, a * 0.55, seed), fine = FX.noise(cc * 62, a * 2.2, seed + 4), hair = FX.noise(cc * 210, a * 6, seed + 9);
    f.d = 0.006 * (o.deep ?? 1) * pow(max(0, 0.5 - big * 0.9), 1.6) + 0.0028 * (0.5 + 0.5 * fine) + 0.0008 * (0.5 + 0.5 * hair);
    f.tone = (o.tone ?? 0.45) + 0.24 * big + 0.26 * fine + 0.2 * hair + 0.14 * FX.fbm(x * 2, y * 2 + seed, z * 2, 2);
    const chk = FX.ridge(cc * 9, a * 0.38, seed + 2, 0.055) * FX.sst(-0.05, 0.25, FX.noise(a * 1.4, c * 3, seed)); if (chk > 0) { f.d += 0.017 * (o.deep ?? 1) * chk; f.ink *= 1 - 0.75 * chk; f.tone -= 0.25 * chk; }
    const m = FX.fbm(x * 3.2 + seed, y * 2.2, z * 3.2, 3); f.moss = (o.moss ?? 0.55) * FX.sst(0.12, 0.42, m); if (o.foot !== undefined) f.moss = max(f.moss, 0.8 * FX.sst(o.foot + 0.5, o.foot, y + 0.4 * m));
    const e = ctx.ed.edge; if (e < 0.05) { f.tone += 0.12 * (1 - e / 0.05); }
    for (const [ns, nt] of o.nails || []) { const d = hypot(ctx.s - ns, ctx.t - nt); if (d < 0.03) { FX.relief(f, d - 0.011, 0.004); if (d < 0.013) { f.metal = 0.75; f.tone = 0.35; } else f.tone -= 0.18 * (1 - d / 0.03); } }
  };
}
// copper gone green: verdigris (the metal plane) flaking off brown copper, raised rims, rivets, a carved wave scroll
function copper(seed, o = {}) {
  return (f, ctx) => {
    const [x, y, z] = ctx.p, { s, t } = ctx, e = ctx.ed.edge;
    const n = FX.fbm(x * 9 + seed, y * 9, z * 9, 4), n2 = FX.fbm(x * 31, y * 31 + seed, z * 31, 2);
    f.d = 0.0016 * (0.5 + 0.5 * n) + 0.0009 * (0.5 + 0.5 * n2); f.tone = 0.42 + 0.35 * n + 0.2 * n2;
    let v = FX.sst(-0.3, 0.02, n + 0.35 * n2);
    if (o.rim !== 0) { const q = o.rim ?? 0.012; if (e < q) { f.d -= 0.003 * FX.sst(q, q * 0.5, e); v *= 0.35 + 0.65 * FX.sst(0, q, e); f.tone += 0.2 * (1 - e / q); } else if (e < q + 0.005) { f.d += 0.002; f.ink *= 0.6; } }
    const R = (d, r) => { if (d < r * 1.7) { const q = max(0, 1 - (d / r) * (d / r)); f.d -= 0.007 * sqrt(q); if (d < r) { v *= 0.15; f.tone = 0.55 + 0.35 * q; f.ink = 1; } else { f.ink *= 0.55; } } };
    if (o.riv) { const p = o.riv, row = o.rows || [0.5], W = ctx.c.size[1]; for (const q of row) { const k = round((s - p / 2) / p) * p + p / 2; R(hypot(s - k, t - q * W), o.rr ?? 0.012); } }
    if (o.scroll) { const W = ctx.c.size[1], P = o.scroll, i = floor(s / P), u = s - (i + 0.5) * P, w = (t - (o.sc ?? 0.5) * W) * (i % 2 ? -1 : 1), r = hypot(u, w), an = atan2(w, u), A = P * 0.36;
      const sp = abs(r - A * (0.25 + 0.75 * (((an + PI) / TAU + 0.5) % 1))); if (r < A) { FX.engrave(f, sp, 0.012, 0.004, 0, 0.6); v *= 1 - 0.4 * FX.sst(0.02, 0.008, sp); } }
    if (o.line) for (const q of o.line) { const d = abs(t - q * ctx.c.size[1]); FX.engrave(f, d, 0.01, 0.0035, 0, 0.55); }
    f.metal = v * (o.green ?? 0.95); f.moss = 0;
  };
}

// ------------------------------------------------------------------ makers
// a rock (any convex solid) from its cutting planes [nx, ny, nz, d] (the solid is n . p <= d): one flat chart a face
function cut(planes, o) {
  const V = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], out = [];
  const PL = planes.map(([a, b, c, d]) => { const l = hypot(a, b, c); return [a / l, b / l, c / l, d / l]; });
  PL.forEach((N, i) => {
    if (N[1] < -0.6) return;
    let U = N[1] > 0.6 ? [1, 0, 0] : [N[2], 0, -N[0]]; U = V(U, N, -dt(U, N)); const l = hypot(...U); U = U.map(v => v / l);
    const W = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]], O = N.slice(0, 3).map(v => v * N[3]);
    let P = [[-6, -6], [6, -6], [6, 6], [-6, 6]];
    PL.forEach((M, j) => {
      if (j === i) return; const a = dt(M, U), b = dt(M, W), c = M[3] - dt(M, O), Q = [];
      for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], dp = c - a * p[0] - b * p[1], dq = c - a * q[0] - b * q[1]; if (dp >= 0) Q.push(p); if ((dp < 0) !== (dq < 0)) { const h = dp / (dp - dq); Q.push([p[0] + (q[0] - p[0]) * h, p[1] + (q[1] - p[1]) * h]); } }
      P = Q;
    });
    P = P.filter((p, k) => { const q = P[(k + 1) % P.length]; return hypot(p[0] - q[0], p[1] - q[1]) > 0.004; });
    if (P.length < 3) return; let A = 0; P.forEach((p, k) => { const q = P[(k + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0.0024) return;
    const up = N[1] > 0.6, kind = up ? (N[1] > 0.97 ? 'top' : 'cham') : 'side';
    if (o.skip && o.skip(N, kind, i)) return;
    // start the chart's own map at its corner
    const s0 = min(...P.map(p => p[0])), t0 = min(...P.map(p => p[1])), keep = o.abs && kind === 'top';
    const org = keep ? O : [0, 1, 2].map(q => O[q] + s0 * U[q] + t0 * W[q]);
    const field = kind === 'top' ? o.top || o.side : kind === 'cham' ? o.cham || o.side : o.side;
    out.push(poly({ id: `${o.id}_${i}`, tag: o.tag || 'rock', outer: keep ? P : P.map(p => [p[0] - s0, p[1] - t0]), edges: P.map(() => 'edge'), frame: { o: org, U, V: W }, field, sub: kind === 'top' ? (o.topSub ?? 1) : kind === 'side' ? (o.sub ?? 1) : 0, dens: (kind === 'top' ? o.topDens ?? o.dens : typeof o.dens === 'function' ? 0.7 : o.dens) * (o.densOf ? o.densOf(N, kind) : 1), rough: o.rough ?? 0.62, pal: o.pal || 0, inst: o.inst ? [...o.inst] : [IDENT] }));
  });
  return out;
}
// the cutting planes of an upright prism over an outline [[x, z], ...] (any order round), with chamfered top edges
function prismPlanes(pts, y0, y1, o = {}) {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n, L = [];
  const tl = o.tilt || [0, 0];
  L.push([-tl[0], 1, -tl[1], y1 - tl[0] * cx - tl[1] * cz], [0, -1, 0, -y0]);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]; let nx = b[1] - a[1], nz = a[0] - b[0]; const l = hypot(nx, nz); nx /= l; nz /= l; if ((a[0] - cx) * nx + (a[1] - cz) * nz < 0) { nx = -nx; nz = -nz; }
    const d = a[0] * nx + a[1] * nz, bt = typeof o.batter === 'function' ? o.batter(i) : o.batter ?? 0.06;
    L.push([nx, bt, nz, d + bt * y1]);
    const ch = o.cham ? o.cham(i) : 0; if (ch) { const sl = 1.1 + 1.1 * ((i * 37) % 10) / 10, g = 0.16 * sin(i * 2.7 + cx * 5 + 1), c = cos(g), q = sin(g), mx = nx * c - nz * q, mz = nz * c + nx * q, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; L.push([mx, sl, mz, mid[0] * mx + mid[1] * mz + sl * y1 - ch * 1.25]);
      if (o.chip && o.chip(i)) { const e = (a[0] - cx) ** 2 + (a[1] - cz) ** 2, l2 = sqrt(e), ux = (a[0] - cx) / l2, uz = (a[1] - cz) / l2; L.push([ux, 0.8 + 0.5 * sin(i * 3), uz, l2 + cx * ux + cz * uz + (0.8 + 0.5 * sin(i * 3)) * y1 - o.chip(i)]); } }
  }
  return L;
}
// a timber or bar swept along a curve. pts: [x, y, z]; w(u), h(u): its section across `side` and square to it;
// 6 cells round (three on the broad faces' sides). The chart's s runs along it, t round it (in metres of the widest section).
function sweep(o) {
  const cv = new THREE.CatmullRomCurve3(o.pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), S = cv.getLength(); cv.arcLengthDivisions = 400; cv.updateArcLengths();
  const w = typeof o.w === 'function' ? o.w : () => o.w, h = typeof o.h === 'function' ? o.h : () => o.h, side = new THREE.Vector3(...(o.side || [0, 1, 0]));
  const M = 60, fr = []; for (let i = 0; i <= M; i++) { const u = i / M, p = cv.getPointAt(u), T = cv.getTangentAt(u), W = side.clone(); if (o.sideAt) W.set(...o.sideAt(u)); W.addScaledVector(T, -W.dot(T)).normalize(); const N = new THREE.Vector3().crossVectors(T, W); fr.push([p, W, N]); }
  let w0 = 0, h0 = 0; for (let i = 0; i <= 20; i++) { w0 = max(w0, w(i / 20)); h0 = max(h0, h(i / 20)); }
  // the section's corners: [across, thick], round anticlockwise; the thin edges get one cell each, the broad faces two
  const C = [[-0.5, 0.5], [0, 0.51], [0.5, 0.5], [0.5, -0.5], [0, -0.51], [-0.5, -0.5], [-0.5, 0.5]], T = 2 * w0 + 2 * h0, nv = 6;
  const cum = [0, w0 / 2, w0, w0 + h0, w0 * 1.5 + h0, w0 * 2 + h0, T];
  const P = (s, t) => {
    const u = max(0, min(1, s / S)), q = u * M, i = min(M - 1, floor(q)), k = q - i, A = fr[i], Bq = fr[i + 1]; t = ((t % T) + T) % T;
    const j = min(5, floor(t / T * nv)), v = t / T * nv - j, a = C[j], b = C[j + 1], ca = (a[0] + (b[0] - a[0]) * v) * w(u), ch = (a[1] + (b[1] - a[1]) * v) * h(u), out = [0, 0, 0];
    ['x', 'y', 'z'].forEach((c, n) => { out[n] = A[0][c] + (Bq[0][c] - A[0][c]) * k + (A[1][c] + (Bq[1][c] - A[1][c]) * k) * ca + (A[2][c] + (Bq[2][c] - A[2][c]) * k) * ch; }); return out;
  };
  const real = t => { const j = min(5, floor(t / T * nv)), v = t / T * nv - j; return cum[j] + (cum[j + 1] - cum[j]) * v; };
  const field = (f, ctx) => { const t0 = ctx.t; ctx.t = real(t0); o.field(f, ctx, { w0, h0, S }); ctx.t = t0; };
  return [grid({ id: o.id, tag: o.tag || 'timber', S, T, nu: o.nu || 8, nv, P, flip: true, field, edges: { s0: 'edge', s1: 'edge', t0: 'seam', t1: 'seam' }, dens: o.dens ?? 0.6, rough: o.rough ?? 0.7, pal: o.pal ?? 1, inst: o.inst || [IDENT] })];
}
// spiral points to end a bar in a scroll: from p, heading along dir (radians in x-y), turning by `turn` (+1 left, -1 right)
function scrollPts(p, dir, R, turn = 1, turns = 1.25, n = 14) {
  const out = [], cx = p[0] - turn * sin(dir) * R, cy = p[1] + turn * cos(dir) * R, a0 = atan2(p[1] - cy, p[0] - cx);
  for (let i = 1; i <= n; i++) { const u = i / n, a = a0 + turn * u * turns * TAU, r = R * (1 - 0.78 * u); out.push([cx + cos(a) * r, cy + sin(a) * r, p[2]]); } return out;
}

// ------------------------------------------------------------------ the prow's shape (before it is turned and set down)
const lerp = (a, b, u) => a + (b - a) * u;
const STEM = [[1.42, 0.45], [1.5, 0.8], [1.66, 1.18], [1.9, 1.56], [2.2, 1.92], [2.5, 2.2]];
const stemAt = v => { const q = max(0, min(1, v)) * (STEM.length - 1), i = min(STEM.length - 2, floor(q)); return [lerp(STEM[i][0], STEM[i + 1][0], q - i), lerp(STEM[i][1], STEM[i + 1][1], q - i)]; };
// u from the broken end (at the mast) to the stem, v from the keel to the rail, sd the side of the ship
const hullP = (u, v, sd = 1) => { const [sx, sy] = stemAt(v), yl = lerp(0.42, 1.46, v), x = lerp(-0.42, sx, u), y = lerp(yl - 0.02 * sin(u * 3), sy, pow(u, 1.75)); return [x, y, sd * (0.03 + 0.31 * (1 - pow(u, 1.7)) * (0.3 + 0.7 * pow(v, 0.8)))]; };
const HM = at(-0.42, -0.05, B.hull.z).multiply(rotY(B.hull.yaw)).multiply(at(0.42, 0, 0));
const mz = new THREE.Matrix4().makeScale(1, 1, -1);
const apply = (m, p) => { const v = new THREE.Vector3(...p).applyMatrix4(m); return [v.x, v.y, v.z]; };

export function charts() {
  RS = 11; const L = [];
  // ---------------------------------------------------------------- the ledge: a rough ring of natural rock slabs
  const under = rock(5, { tone: 0.2, facet: 0.4 });
  L.push(...cut(prismPlanes(Array.from({ length: 10 }, (_, k) => pol(18 + k * 36, 2.45)), -0.3, 0.1, { batter: 0 }), { id: 'und', tag: 'ledge', side: under, dens: 0.12, topDens: 0.12, sub: 0, topSub: 0 }));
  const wedge = (id, r0, r1, seed, ch) => {
    const h = 19, pts = [pol(-h, 1.2), pol(h, 1.2), pol(h, r1), pol(h * 0.2, (r0 + r1) / 2 + 0.1), pol(-h, r0)];
    return cut(prismPlanes(pts, -0.35, B.floor, { batter: i => (i === 2 || i === 3 ? 0.18 : 0), cham: i => (i === 2 ? ch : i === 3 ? 0.05 : i === 1 || i === 4 ? 0.02 : 0) }), { id, tag: 'ledge', side: rock(seed, { runs: 1, foot: 0 }), top: rock(seed + 1, { tone: 0.44, moss: 0.9, mossOpen: 0.3, facet: 0.8 }), dens: 0.62, topDens: 0.62, sub: 1, topSub: 2, skip: (N, k) => k === 'side' && N[2] < -0.5 });
  };
  const W = [wedge('w0', 2.62, 2.74, 20, 0.07), wedge('w1', 2.78, 2.6, 23, 0.1), wedge('w2', 2.66, 2.72, 26, 0.04)];
  for (let k = 0; k < 10; k++) for (const c of W[[0, 1, 2, 0, 1, 2, 1, 0, 2, 1][k]]) { if (!c.placed) { c.inst = []; c.placed = 1; } c.inst.push(rotY((k * 36 + 2.2 * sin(k * 4.1)) * DEG).multiply(at(0, -0.007 * ((k * 3) % 4), 0))); }
  for (const w of W) L.push(...w);

  // ---------------------------------------------------------------- the slab: a lower course, and the great top stone
  const topF = (f, ctx) => {
    const x = ctx.p[0] - B.ring[0], y = -(ctx.p[2] - B.ring[1]), r = hypot(x, y);
    rock(40, { tone: 0.38, facet: 0.34, moss: 0.35, mossOpen: 0.05 })(f, ctx);
    f.tone += 0.1 * FX.fbm(ctx.p[0] * 5, ctx.p[2] * 5, 3, 3);
    // the ten-sided outline and the ten-pointed star, inlaid in old gold: a bright line and a thin one inside it
    const g = ngonInside(10, B.ring[2], x, y), sd = FX.starD(x, y, B.star[0], B.star[1], 10, 0);
    if (g > 0) f.d *= 0.7; 
    FX.inlay(f, abs(g), 0.021, 0.4); FX.engrave(f, abs(g - 0.034), 0.007, 0.0016, 0.1); FX.engrave(f, abs(g + 0.03), 0.006, 0.0014);
    FX.inlay(f, abs(sd), 0.019, 0.5); FX.engrave(f, abs(sd + 0.03), 0.006, 0.0014, 0.1);
    if (f.metal > 0.05) f.tone += 0.16 * FX.noise(x * 30, y * 30, 2);
  };
  const sideT = rock(43, { tone: 0.42, runs: 1, moss: 0.7 }), sideB = rock(46, { tone: 0.36, runs: 1, foot: 0.2, moss: 0.9 });
  const backLow = N => (N[2] < -0.35 ? 0.35 : 1);
  L.push(...cut(prismPlanes(SLAB, B.mid - 0.03, B.top, { batter: i => 0.05 + 0.1 * ((i * 7) % 3), cham: i => [0.035, 0.055, 0.03, 0.065, 0.04][i % 5], chip: i => [0, 0.09, 0, 0.12, 0.07][(i + 1) % 5] }), { id: 'st', tag: 'slab', side: sideT, top: topF, cham: rock(44, { tone: 0.5 }), dens: 0.95, topDens: 1.05, sub: 1, topSub: 3, abs: 1, densOf: (N, k) => (k === 'top' ? 1 : backLow(N)), rough: 0.5 }));
  const BODY = SLAB.map(([x, z]) => [x * 0.962, z * 0.962]);
  L.push(...cut(prismPlanes(BODY, 0.05, B.mid, { batter: 0 }), { id: 'sb', tag: 'slab', side: sideB, dens: 0.85, topDens: 0.1, sub: 1, topSub: 0, densOf: (N, k) => backLow(N) }));
  // the copper strap round the lower course: level at 0.6, a brace falling to the left, a pointed dip in front
  const strap = (i, a, b, id) => {   // a, b: [fraction along side i, height of the strap's middle]
    const p = BODY[i], q = BODY[(i + 1) % BODY.length], Ls = hypot(q[0] - p[0], q[1] - p[1]), ex = [(q[0] - p[0]) / Ls, 0, (q[1] - p[1]) / Ls]; let n = [-ex[2], 0, ex[0]]; if (n[0] * p[0] + n[2] * p[1] < 0) n = n.map(v => -v);
    // walk so that U x (up) looks outward
    const cr = [-ex[2], 0, ex[0]], flip = cr[0] * n[0] + cr[2] * n[2] < 0; void flip;
    const w = 0.115, off = 0.014, s0 = a[0] * Ls, s1 = b[0] * Ls, dy = b[1] - a[1], ds = s1 - s0, pad = 0.006;
    const ps = [[s0 - (a[0] === 0 ? pad : 0), a[1] - w / 2], [s1 + (b[0] === 1 ? pad : 0), b[1] - w / 2], [s1 + (b[0] === 1 ? pad : 0), b[1] + w / 2], [s0 - (a[0] === 0 ? pad : 0), a[1] + w / 2]];
    void dy; void ds;
    // U must run anticlockwise seen from outside: U x Y = n
    const U0 = [n[2], 0, -n[0]], sg = U0[0] * ex[0] + U0[2] * ex[2] > 0 ? 1 : -1, U = U0;
    let pts = ps.map(([s, y]) => [s * sg, y]); if (sg < 0) pts = pts.reverse();
    const mx = min(...pts.map(v => v[0])), my = min(...pts.map(v => v[1])); pts = pts.map(v => [v[0] - mx, v[1] - my]);
    const orgS = mx * sg; const org = [p[0] + ex[0] * orgS + n[0] * off, my, p[1] + ex[2] * orgS + n[2] * off];
    const sl = (b[1] - a[1]) / (s1 - s0) * sg, base = pts.reduce((m, v) => min(m, v[1] - sl * v[0]), 9), LL = max(...pts.map(v => v[0]));
    const body = copper(60 + i, { rim: 0.011 }), field = (f, ctx) => {
      body(f, ctx); const m = (ctx.t - sl * ctx.s - base) / w, nr = max(1, round(LL / 0.13)), pk = LL / nr, c = (floor(ctx.s / pk) + 0.5) * pk, d = hypot(ctx.s - c, (m - 0.5) * w);
      if (d < 0.024) { const r = 0.014, q = max(0, 1 - (d / r) ** 2); f.d -= 0.008 * sqrt(q); if (d < r) { f.metal *= 0.12; f.tone = 0.6 + 0.35 * q; f.ink = 1; } else f.ink *= 0.55; }
      FX.engrave(f, abs(abs(m - 0.5) * w - 0.037), 0.005, 0.0022, 0, 0.5);
    };
    L.push(poly({ id, tag: 'copper', outer: pts, edges: pts.map(() => 'edge'), frame: { o: org, U, V: [0, 1, 0] }, field, sub: 0, dens: BODY[i][1] + BODY[(i + 1) % 11][1] < -0.6 ? 0.45 : 1.5, rough: 0.5, pal: 2, inst: [IDENT] }));
  };
  const SY = 0.475, n = BODY.length;
  for (let i = 0; i < n; i++) {
    if (i === 0) { strap(0, [0, SY], [0.42, SY], 'cs0a'); strap(0, [0.42, SY], [0.7, 0.285], 'cs0b'); strap(0, [0.7, 0.285], [1, SY], 'cs0c'); }
    else if (i === n - 1) { strap(i, [0.02, 0.24], [1, SY], 'cs' + i); }   // the brace: low at the left, rising to the front
    else strap(i, [0, SY], [1, SY], 'cs' + i);
  }

  // ---------------------------------------------------------------- the natural steps against its foot
  const step = (id, pts, y1, seed, o = {}) => L.push(...cut(prismPlanes(pts, 0.05, y1, { batter: 0.1, cham: i => [0.03, 0.06, 0.025, 0.045][i % 4], chip: i => [0.1, 0, 0.08][i % 3], tilt: o.tilt }), { id, tag: 'steps', side: rock(seed, { runs: 1, foot: 0.16 }), top: rock(seed + 1, { tone: 0.44, moss: 0.8, mossOpen: 0.22, facet: 0.8 }), dens: 0.8, topDens: 0.85, sub: 1, topSub: 1 }));
  step('s0', [[0.62, 1.0], [0.66, 1.72], [1.12, 1.76], [1.62, 1.36], [1.74, 0.9], [1.3, 0.6]], 0.42, 50);
  step('s1', [[-0.62, 1.1], [-0.55, 1.86], [0.2, 1.98], [0.8, 1.86], [0.86, 1.1]], 0.28, 53, { tilt: [0.01, -0.01] });
  step('s2', [[-0.5, 1.2], [-0.62, 1.8], [-1.2, 1.62], [-1.62, 1.12], [-1.3, 0.7]], 0.27, 56, { tilt: [0.03, -0.02] });
  step('s3', [[1.4, 0.75], [1.98, 0.72], [2.04, 0.1], [1.9, -0.5], [1.4, -0.6]], 0.36, 59, { tilt: [-0.02, 0.02] });
  // the little square stone beside the mast with a shell on it
  L.push(...cut(prismPlanes([[-0.26, -1.2], [0.06, -1.16], [0.1, -1.46], [-0.24, -1.5]], 0.3, 1.0, { batter: 0.05, cham: i => 0.02 + 0.01 * (i % 2) }), { id: 'sq', tag: 'steps', side: rock(62, { tone: 0.46 }), dens: 0.7, sub: 0, topSub: 0 }));

  // ---------------------------------------------------------------- basalt: six-sided columns in a stepped crowd behind
  const hexR = 0.2, colH = 1.9, HX = v => { const pts = Array.from({ length: 6 }, (_, k) => { const a = 30 + k * 60, r = hexR * (0.98 + 0.05 * sin(k * 2.7 + v * 1.9)); return pol(a, r); }); return cut(prismPlanes(pts, -colH, 0, { batter: 0.004, cham: i => (i + v) % 2 ? 0 : 0.035, tilt: [0.05 * (v - 1), 0.07 * (1 - v)] }), { id: 'hx' + v, tag: 'basalt', side: rock(70 + v * 3, { tone: 0.44, runs: 1, moss: 0.8, mossOpen: 0.25 }), top: rock(71 + v * 3, { tone: 0.5, moss: 0.9, mossOpen: 0.5 }), dens: 0.34, topDens: 0.6, sub: 0, topSub: 0, inst: [] }); };
  const HXS = [HX(0), HX(1), HX(2)], cols = []; let q = 0;
  const dx = hexR * 1.74, dz = hexR * 1.51;
  for (let j = -12; j <= 6; j++) for (let i = -9; i <= 9; i++) {
    const x = (i + (abs(j) % 2) * 0.5) * dx, z = j * dz, r = hypot(x, z), a = atan2(x, z) / DEG;   // a: -180..180, 0 = front
    if (r > 2.52 || abs(a) < 97) continue; const back = abs(a) > 97;
    // leave the slab, the mast and the hull's belly clear; outside them the crowd steps down to the ledge
    if (hypot(x / 1.5, z / 1.32) < 0.98) continue;
    if (hypot(x + 0.62, z + 1.34) < 0.34) continue;
    const s = apply(HM.clone().invert(), [x, 0, z]), inHull = s[0] > -0.6 && s[0] < 1.75 && abs(s[2]) < 0.5;
    const left = FX.sst(-0.3, -1.6, x), j1 = 0.5 + 0.5 * FX.noise(x * 2.3 + 4, z * 2.3, 1.7), j2 = rnd();
    let y = back ? lerp(0.55, 1.34, left) + 0.42 * (j1 - 0.45) + 0.16 * (j2 - 0.5) - 0.65 * FX.sst(2.0, 2.55, r) * (1 - 0.35 * left) : 0.5;
    if (x > 0.9) y -= 0.18; if (abs(a) < 112) y -= 0.3;
    if (inHull) y = min(y, 0.5 + 0.2 * j2 + 0.2 * FX.sst(0.4, -0.4, s[0])); y = max(0.3, y);
    cols.push([x, y, z]); const set = HXS[q % 3]; q++;
    const m = at(x + 0.02 * (rnd() - 0.5), y, z + 0.02 * (rnd() - 0.5)).multiply(rotY(floor(rnd() * 6) * PI / 3)); for (const c of set) c.inst.push(m);
  }
  for (const s of HXS) { for (const c of s) c.inst = c.inst.filter(Boolean); L.push(...s); }

  // ---------------------------------------------------------------- boulders: two shapes, many places
  const bould = (id, seed, kn) => { RS = seed; const P = [[0, -1, 0, 0.3]]; for (let k = 0; k < kn; k++) { const a = (k + 0.7 * rnd()) / kn * TAU, up = 0.12 + 0.24 * rnd(); P.push([sin(a), up, cos(a), 0.44 + 0.1 * rnd()]); } for (let k = 0; k < 4; k++) { const a = (k + rnd()) / 4 * TAU; P.push([sin(a) * 0.8, 0.9, cos(a) * 0.8, 0.66 + 0.1 * rnd()]); } P.push([0.12, 1, 0.1, 0.72]); return cut(P, { id, tag: 'boulder', side: rock(seed, { runs: 1, foot: -0.05, moss: 0.9, mossOpen: 0.3 }), dens: 0.62, topDens: 0.62, sub: 0, topSub: 0, inst: [] }); };
  const B1 = bould('b1', 83, 7), B2 = bould('b2', 91, 6);
  const put = (b, x, y, z, s, ry, sy = 1, sx = 1) => { const m = at(x, y, z).multiply(rotY(ry * DEG)).multiply(sc(s * sx, s * sy, s)); for (const c of b) c.inst.push(m); };
  put(B1, -2.02, 0.12, -0.62, 1.0, 20, 1.75, 0.9);      // the tall rock at the left of his picture
  put(B2, -2.34, 0.05, -0.3, 0.66, 80, 1.1);
  put(B1, -1.68, 0.1, -0.12, 0.62, 150, 0.8);
  put(B2, -2.15, 0.05, -1.35, 1.0, 10, 1.2);
  put(B1, 1.95, 0.05, -0.85, 0.85, 200, 0.75); put(B2, 2.38, 0.02, -0.55, 0.6, 130, 0.9);
  put(B2, -2.42, -0.06, 2.12, 0.72, 40, 0.75);      // the loose rocks in front, on the grass
  put(B1, -2.95, -0.06, 1.55, 0.5, 100, 0.8); put(B1, 2.75, -0.06, 1.75, 0.55, 250, 0.7); put(B2, 3.02, -0.06, 0.6, 0.7, 290, 0.6);
  // low broken pieces round the ledge's outer edge, so it is a rock and not a wheel
  for (const [a, r, sz, h, t] of [[-31, 2.66, 0.62, 0.24, 0], [-9, 2.74, 0.5, 0.2, 1], [14, 2.7, 0.66, 0.22, 0], [38, 2.72, 0.7, 0.26, 1], [62, 2.7, 0.55, 0.2, 0], [84, 2.72, 0.7, 0.28, 1], [-56, 2.74, 0.7, 0.26, 1], [-78, 2.7, 0.6, 0.24, 0], [118, 2.66, 0.8, 0.5, 0], [146, 2.62, 0.75, 0.45, 1], [176, 2.6, 0.8, 0.5, 0], [-152, 2.62, 0.8, 0.6, 1]]) { const [x, z] = pol(a, r); put(t ? B2 : B1, x, -0.03, z, sz, a * 7, h); }
  L.push(...B1, ...B2);

  // ---------------------------------------------------------------- the mast: a great broken stump, splintered at the top
  const M = B.mast, mS = TAU * M.r, MH = 2.7;
  const mastR = (a, y) => M.r * (1 + 0.05 * sin(a * 3 + 1) + 0.035 * sin(a * 7 + 2) + 0.4 * pow(max(0, 1 - (y - 0.2) / 1.15), 2.2) * (0.75 + 0.35 * sin(a * 4 + 0.6)) - 0.07 * (y / MH));
  const jag = a => { const k = a / TAU * 20, i = floor(k), f = k - i, h = j => { const x = sin((((j % 20) + 20) % 20) * 12.99) * 437.5; return x - floor(x); }; return lerp(h(i), h(i + 1), f); };
  const mField = (() => { const w = wood(3, { along: 't', deep: 1.5, tone: 0.44, foot: 0.5, moss: 0.35 }); return (f, ctx) => { w(f, ctx); for (const [y, h] of [[0.98, 0.0], [1.9, 0.0]]) void y, h; }; })();
  L.push(grid({ id: 'mast', tag: 'mast', S: mS, T: MH, nu: 20, nv: 9, P: (s, t) => { const a = s / M.r, u = t / MH, top = 2.2 + 0.36 * jag(a), y = 0.25 + u * (top - 0.25), r = mastR(a, y); return [M.x + sin(a) * r, y, M.z + cos(a) * r]; }, field: mField, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'edge' }, dens: 0.62, rough: 0.7, pal: 1, inst: [IDENT] }));
  // splinters standing in the break: three charts, many turned copies
  const spl = (id, seed, h, w) => sweep({ id, tag: 'mast', pts: [[0, 0, 0], [0.004, h * 0.4, 0.006], [0.012, h * 0.75, -0.004], [0.02, h, 0.004]], side: [1, 0, 0], w: u => w * (1 - 0.12 * u) * (u > 0.88 ? 1 - 0.6 * (u - 0.88) / 0.12 : 1), h: u => w * 0.6 * (u > 0.85 ? max(0.08, 1 - (u - 0.85) / 0.15) : 1), nu: 4, field: wood(seed, { tone: 0.5, deep: 0.8, moss: 0.25 }), dens: 0.4, inst: [] });
  const S1 = spl('sp1', 12, 0.7, 0.13), S2 = spl('sp2', 15, 0.5, 0.085);
  for (let k = 0; k < 26; k++) { const o = k < 17, ring = o ? 0.222 : 0.1, a = k * 0.739 + (o ? 0 : 0.4), y = 1.78 + (o ? 0.3 * jag(a) : 0.1 + 0.2 * jag(a * 2)), m = at(M.x + sin(a) * ring, y, M.z + cos(a) * ring).multiply(rotY(a + 0.4 * sin(k * 5))).multiply(new THREE.Matrix4().makeRotationX(o ? 0.05 * sin(k * 3) : -0.02)).multiply(sc(1, 0.75 + 0.55 * jag(k * 1.7), 1)); for (const c of (k % 2 ? S1 : S2)) c.inst.push(m); }
  L.push(...S1, ...S2);
  // the copper collar and the curved bracket the lantern hangs from
  const collar = (id, y0, h, r) => L.push(grid({ id, tag: 'copper', S: TAU * r / 5, T: h, nu: 4, nv: 1, P: (s, t) => { const a = s / r, R = mastR(a, y0 + t) * 0 + r; return [M.x + sin(a) * R, y0 + t, M.z + cos(a) * R]; }, field: copper(30, { riv: 0.09, rr: 0.011 }), edges: { s0: 'seam', s1: 'seam', t0: 'edge', t1: 'edge' }, dens: 1.1, rough: 0.5, pal: 2, inst: Array.from({ length: 5 }, (_, k) => at(M.x, 0, M.z).multiply(rotY(k * TAU / 5)).multiply(at(-M.x, 0, -M.z))) }));
  collar('col0', 2.04, 0.1, 0.287);
  const hg = B.hang, br = (u) => [lerp(M.x + 0.24, hg[0], u), 0, lerp(M.z + 0.1, hg[2], u)];
  const bp = [[0, 1.86], [0.0, 2.12], [0.05, 2.4], [0.2, 2.6], [0.5, 2.71], [0.8, 2.7], [1.0, 2.59]].map(([u, y]) => { const p = br(u); return [p[0], y, p[2]]; });
  const cop = (seed, o = {}) => (f, ctx, g) => { const T = 2 * g.w0 + 2 * g.h0, sv = ctx.c.size; ctx.c.size = [sv[0], T]; const bodyT = ctx.t; copper(seed, { rim: 0 })(f, ctx);
    // carved edge lines and rivets on the two sides that show (+z and -z), or on the broad faces
    const faces = o.flat ? [[0, g.w0], [g.w0 + g.h0, g.w0]] : [[g.w0, g.h0], [2 * g.w0 + g.h0, g.h0]];
    for (const [t0, W] of faces) { const m = bodyT - t0; if (m < 0 || m > W) continue;
      for (const e of [0.17, 0.83]) FX.engrave(f, abs(m - e * W), 0.012, 0.0045, 0, 0.55);
      if (o.curl) { const Pq = o.curl, i = floor(ctx.s / Pq), uu = ctx.s - (i + 0.5) * Pq, up = i % 2 ? 1 : -1, ww = (m - W * 0.5) * up, A0 = min(W * 0.4, Pq * 0.42), rr = hypot(uu, ww), an = (atan2(ww, uu) + PI) / TAU, sp = min(abs(rr - A0 * (0.3 + 0.62 * an)), rr < A0 * 0.35 ? rr : 9);
        if (rr < A0) { FX.relief(f, sp - 0.007, 0.006); if (sp < 0.007) { f.tone += 0.25; f.metal *= 0.8; } else { f.tone -= 0.12; f.ink *= 0.8; } } if (abs(uu) > Pq * 0.44) { const e = hypot(Pq / 2 - abs(uu), ww); if (e < 0.012) { f.d -= 0.007 * sqrt(1 - (e / 0.012) ** 2); f.metal *= 0.15; f.tone = 0.75; } } continue; }
      const p = o.p ?? 0.12, k = round(ctx.s / p) * p, d = hypot(ctx.s - k, m - W / 2), r = o.r ?? 0.014; if (d < r) { f.d -= 0.009 * sqrt(1 - (d / r) ** 2); f.metal *= 0.12; f.tone = 0.72; f.ink = 1; } else if (d < r * 1.7) f.ink *= 0.6;
      if (m < 0.018 || m > W - 0.018) { f.metal *= 0.7; f.tone += 0.12; f.d -= 0.003; } }
    ctx.c.size = sv; };
  L.push(...sweep({ id: 'brk', tag: 'copper', pts: bp, sideAt: () => [0.35, 0, -1], w: u => 0.12 - 0.04 * u, h: u => 0.19 - 0.115 * u, nu: 14, pal: 2, rough: 0.5, dens: 1.35, field: cop(33, { curl: 0.15 }) }));
  // ---------------------------------------------------------------- the hull's ribs, behind to the left
  const rib = (id, pts, w, seed, inst) => L.push(...sweep({ id, tag: 'ribs', pts, side: [0, 0, 1], w: u => w * 0.8 * (u > 0.9 ? 1 - 4 * (u - 0.9) : 1), h: u => w * (1.05 - 0.25 * u) * (u > 0.86 ? max(0.1, 1 - (u - 0.86) / 0.155) : 1), nu: 9, field: wood(seed, { tone: 0.46, deep: 1.25, moss: 0.75 }), dens: 0.5, inst }));
  const rp = (bx, z, h, lean) => [[bx, 0.45, z], [bx + 0.02, 1.05, z + 0.02], [bx + 0.13 * lean, 1.05 + h * 0.45, z + 0.03], [bx + 0.36 * lean, 1.05 + h * 0.8, z + 0.03], [bx + 0.68 * lean, 1.05 + h, z]];
  rib('rb0', rp(-2.22, -1.42, 1.36, 1), 0.2, 21, [IDENT]); rib('rb1', rp(-1.86, -1.62, 1.34, 0.98), 0.2, 24, [IDENT]); rib('rb2', rp(-1.5, -1.78, 1.24, 0.92), 0.19, 27, [IDENT]);
  rib('rb3', rp(-2.5, -1.12, 0.86, 0.9), 0.17, 29, [IDENT]);
  const bar = (id, a, b, seed) => L.push(...sweep({ id, tag: 'ribs', pts: [a, a.map((v, k) => lerp(v, b[k], 0.35) + (k === 1 ? 0.02 : 0)), a.map((v, k) => lerp(v, b[k], 0.7) + (k === 1 ? 0.03 : 0)), b], side: [0, 1, 0], w: u => 0.1 * (u > 0.93 ? 0.4 : u < 0.05 ? 0.4 : 1), h: 0.05, nu: 6, field: wood(seed, { tone: 0.42 }), dens: 0.4 }));
  bar('bar0', [-2.6, 1.52, -1.2], [-0.8, 1.68, -1.9], 31); bar('bar1', [-2.35, 1.9, -1.32], [-1.02, 2.02, -1.88], 32); bar('bar2', [-2.7, 1.22, -1.1], [-0.7, 1.3, -1.92], 33);

  // ---------------------------------------------------------------- the prow: planks, rail, stem post, copper scrolls
  const both = [HM, HM.clone().multiply(mz)], near = [HM], NP = 9;
  for (let k = 0; k < NP; k++) {
    const v = (k + 0.5) / NP, u0 = [0.02, 0.0, 0.05, 0.02, 0.0, 0.1, 0.04, 0.0, 0.26][k], hole = { 4: [0.42, 0.55], 6: [0.52, 0.62], 2: [0.6, 0.7] }[k];
    const runs = hole ? [[u0, hole[0]], [hole[1], 1.0]] : [[u0, 1.0]];
    runs.forEach(([a, b], ri) => {
      const pts = []; const N = 7; for (let i = 0; i <= N; i++) { const u = lerp(a, b, i / N); pts.push(hullP(u, v + 0.012 * sin(k * 2.3 + u * 7), 1)); }
      const wd = u => { const uu = lerp(a, b, u), p = hullP(uu, v - 0.5 / NP), q = hullP(uu, v + 0.5 / NP); let w = hypot(p[0] - q[0], p[1] - q[1]) * 0.6 + abs(p[1] - q[1]) * 0.38; w *= 0.93 + 0.05 * sin(k * 5 + u * 9); const e0 = a > 0.001 || ri ? 0.1 : 0.12, x0 = min(1, u / e0), x1 = b < 1 ? min(1, (1 - u) / 0.12) : 1; const jg = 1 + 0.1 * sin(u * 47 + k * 3); return max(0.02, w * (0.45 + 0.55 * min(1, x0 * 1.8)) * (0.45 + 0.55 * min(1, x1 * 1.8)) * (x0 < 1 || x1 < 1 ? jg : 1)); };
      L.push(...sweep({ id: `pl${k}_${ri}`, tag: 'prow', pts, side: [0, 1, 0], w: wd, h: u => (0.034 + 0.008 * (k % 3)) * min(1, 0.15 + u * 22) * (b < 1 ? min(1, 0.15 + (1 - u) * 22) : 1), nu: runs.length > 1 ? 5 : 9, field: (f, ctx, g) => { wood(100 + k * 3 + ri, { tone: 0.4 + 0.05 * ((k * 7) % 3), deep: 1.0, moss: 0.3 })(f, ctx); const kn = round(ctx.s / 0.42) * 0.42; for (const e of [0.25, 0.75]) for (const side of [0, g.w0 + g.h0]) { const d = hypot(ctx.s - kn, ctx.t - side - e * g.w0); if (d < 0.026) { if (d < 0.01) { f.d -= 0.004; f.metal = 0.8; f.tone = 0.3; } else { f.tone -= 0.22 * (1 - d / 0.026); f.d += 0.002 * (1 - d / 0.026); } } } }, dens: 0.62, inst: k < 2 ? near : both }));
    });
  }
  // frames inside the prow, seen through the gaps
  L.push(...sweep({ id: 'fr0', tag: 'prow', pts: [0.02, 0.25, 0.5, 0.75, 1.02].map(v => { const p = hullP(0.3, v); return [p[0], p[1], p[2] - 0.05]; }), side: [1, 0, 0], w: 0.09, h: 0.06, nu: 4, field: wood(131, { tone: 0.34 }), dens: 0.3, inst: [HM, HM.clone().multiply(mz), HM.clone().multiply(at(0.55, 0.03, 0)).multiply(sc(1, 1.12, 0.78)), HM.clone().multiply(at(0.55, 0.03, 0)).multiply(sc(1, 1.12, -0.78))] }));
  // the rail along the top, broken off at the left, running on to the tip
  const railY = u => { const p = hullP(u, 1.0); return [p[0], p[1] + 0.05, p[2]]; };
  const tipA = [2.92, 2.5, 0], rail = [0.34, 0.5, 0.66, 0.82, 0.96].map(u => { const p = railY(u); return [p[0], p[1], p[2] * 0.95]; });
  L.push(...sweep({ id: 'rail', tag: 'prow', pts: rail, side: [0, 0.35, 1], w: u => 0.13 * min(1, 0.2 + u * 9), h: u => 0.085 * min(1, 0.3 + u * 8), nu: 9, field: wood(141, { tone: 0.5, deep: 1.1 }), dens: 0.62, inst: both }));
  // the stem post: a heavy curved timber from the keel up to the tip
  const stemPts = [[1.4, 0.2, 0], [1.47, 0.62, 0], [1.6, 1.02, 0], [1.82, 1.42, 0], [2.12, 1.83, 0], [2.46, 2.2, 0]];
  L.push(...sweep({ id: 'stem', tag: 'prow', pts: stemPts, side: [0, 0, 1], w: 0.13, h: 0.2, nu: 9, field: wood(145, { tone: 0.44, deep: 1.3, foot: 0.4 }), dens: 0.75, inst: near }));
  // copper over the end of the stem, ending in its little scroll
  const dirT = atan2(0.3, 0.46), tip = [2.34, 2.12, 0], end = [2.78, 2.44, 0], sp = scrollPts([2.93, 2.5, 0], 0.05, 0.085, -1, 1.3, 12); void tipA; void dirT;
  L.push(...sweep({ id: 'tip', tag: 'copper', pts: [[1.98, 1.86, 0], [2.16, 2.02, 0], tip, [2.56, 2.31, 0], end, [2.93, 2.5, 0], ...sp], side: [0, 0, 1], w: u => 0.18 - 0.08 * u, h: u => (u < 0.5 ? 0.21 - 0.12 * u : 0.15 - 0.105 * (u - 0.5) / 0.5), nu: 24, pal: 2, rough: 0.5, dens: 1.1, field: cop(37, { p: 0.1, r: 0.016 }), inst: near }));
  // the great bracket under it: an S from the rail's end down the stem, a scroll at each end
  const hi = scrollPts([2.52, 2.02, 0], 0.62, 0.1, -1, 1.2, 10).reverse(), lo = scrollPts([1.58, 1.02, 0], PI + 0.95, 0.075, 1, 1.15, 9);
  L.push(...sweep({ id: 'bkt', tag: 'copper', pts: [...hi, [2.52, 2.02, 0], [2.34, 1.9, 0], [2.17, 1.72, 0], [2.04, 1.52, 0], [1.86, 1.34, 0], [1.7, 1.2, 0], [1.58, 1.02, 0], ...lo], side: [0, 0, 1], w: 0.2, h: u => 0.04 + 0.12 * pow(sin(PI * u), 0.8), nu: 30, pal: 2, rough: 0.5, dens: 1.0, field: cop(39, { curl: 0.17 }), inst: near }));
  // a riveted copper plate lying along the rail
  const plate = [0.56, 0.68, 0.8, 0.94].map(u => { const p = railY(u); return [p[0], p[1] - 0.015, p[2] * 0.95 + 0.055]; });
  L.push(...sweep({ id: 'plt', tag: 'copper', pts: plate, side: [0, 1, 0], w: u => 0.15 * min(1, 0.45 + u * 6), h: 0.02, nu: 6, pal: 2, rough: 0.5, dens: 1.1, field: cop(41, { flat: 1, p: 0.11, r: 0.013 }), inst: both }));
  // three copper bands down the planks, following the hull
  for (const [i, u] of [[0, 0.9]]) L.push(...sweep({ id: 'bnd' + i, tag: 'copper', pts: [0.18, 0.4, 0.6, 0.8, 0.97].map(v => { const p = hullP(u, v); return [p[0], p[1], p[2] + 0.028]; }), side: [1, -0.4, 0], w: 0.1, h: 0.018, nu: 7, pal: 2, rough: 0.5, dens: 0.9, field: cop(45, { flat: 1, p: 0.1, r: 0.012 }), inst: both }));
  return L;
}

export const SIZE = [2048, 2048], GROUND = 0, AO_FAR = 2.0, HI_STEP = 0.0028;
const hp = (u, v, off = 0) => { const p = hullP(u, v); return apply(HM, [p[0], p[1], p[2] + off]); };
export const META = {
  floorY: B.floor, floorR: 2.6, topY: B.top, ring: B.ring, slab: SLAB, body: SLAB.map(([x, z]) => [x * 0.962, z * 0.962]), strapY: 0.475,
  mast: B.mast, hang: B.hang, stepTop: 0.42, frontTop: 0.28, leftTop: 0.27, sqTop: [-0.09, 1.0, -1.33],
  rail: [0.36, 0.5, 0.65, 0.8, 0.95].map(u => { const p = hullP(u, 1); return apply(HM, [p[0], p[1] + 0.1, p[2]]); }),
  side: [[0.5, 0.55], [0.62, 0.5], [0.7, 0.62]].map(([u, v]) => hp(u, v, 0.03)), tip: apply(HM, [3.0, 2.42, 0]), under: apply(HM, [2.3, 1.75, 0.08]),
};
