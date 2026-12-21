// A09 · The Midnight Rookery (Northwood, creepy), after Chris's painting: a wide, low, ten-sided table of black slate on
// one broad low ten-sided step, and on its back a massive standing slab: heavy at the foot, cut with rough-hewn sloping
// sides, its top a ridged point like a roof. A big ten-pointed star is cut right through it inside a copper ten-sided
// line, four long claw marks are gouged below. The table's front carries the same star in copper line.
import * as THREE from 'three';
import { FX, poly, strip, ringFace, prismSides, plain, all, grounded, at, rotY, IDENT, mirX, mirZ, DEG } from './shapes.js';
const { abs, hypot, max, min, sin, cos, atan2, sqrt, pow, floor, round, PI } = Math;

export const B = {
  step: { R: 2.65, y0: -0.3, y1: 0.18 },
  table: { z: 0.17, y0: 0.18, y1: 0.82, lip: 0.2, out: [[1.1, 0.93], [1.57, 0.52], [1.81, 0]], inn: [[1.02, 0.895], [1.44, 0.43], [1.64, 0]] },   // half outlines (x, z)
  emblem: { y: 0.47, R: 0.262, star: 0.205, r: 0.126 },
  slab: { z: -0.5, y0: 0.8, ys: 3.02, ya: 3.9, yr: 3.27, zf: 0.25, ze: 0.13, wf0: 0.82, wfs: 0.715, wo0: 1.09, wos: 0.88 },
  star: { y: 2.51, R: 0.555, r: 0.335, ring: 0.73 },
};
const S = B.slab, T = B.table, ST = B.star;

// ------------------------------------------------------------------ fields
// a patchwork of split flakes (a Voronoi pattern): which flake, how near its edge, and where in it
const hash = (n, k) => { const x = sin(n * 91.7 + k * 47.3) * 43758.5; return x - floor(x); };
function flake(x, y, sd) {
  const i0 = floor(x), j0 = floor(y); let b = 9, b2 = 9, id = 0, dx = 0, dy = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const q = i * 57 + j * 131 + sd * 17, px = i + 0.1 + 0.8 * hash(q, 5), py = j + 0.1 + 0.8 * hash(q, 6), d = hypot(x - px, y - py); if (d < b) { b2 = b; b = d; id = q; dx = x - px; dy = y - py; } else if (d < b2) b2 = d; }
  return [id, b2 - b, dx, dy];
}
// black slate: layers split away in slanting ledges, thin pale edges, hairline cracks with a copper stain in them
const slate = (seed, o = {}) => (f, ctx) => {
  FX.stone(f, ctx, { seed, tone: (o.tone ?? 0.36) - 0.04, var: 0.8, grain: 0.12, rough: 0.0011, pits: 14, cracks: o.cracks ?? 0.7, wear: o.wear ?? 1.3, moss: o.moss ?? 0.45, mossOpen: o.mossOpen ?? 0, margin: o.margin ?? 0, veins: 0 });
  const a = o.ang ?? 0.5, ca = cos(a), sa = sin(a), s = ctx.s + seed * 1.7, t = ctx.t + seed * 0.9, A = o.ledge ?? 0.005;
  const w1 = 0.05 * FX.fbm(s * 3, t * 3, seed, 3), w2 = 0.05 * FX.fbm(s * 3 + 7, t * 3, seed + 2, 3), u = (s + w1) * ca + (t + w2) * sa, v = -(s + w1) * sa + (t + w2) * ca;
  for (const [ku, kv, amp] of [[3.6, 9.5, 1], [9, 26, 0.55]]) {
    const [id, e, dx, dy] = flake(u * ku, v * kv, seed), h = hash(id, 1), rim = 1 - min(1, e / 0.09);
    f.d += A * amp * (h + 0.9 * (dx * (hash(id, 2) - 0.5) * 2 + dy * (hash(id, 3) - 0.35) * 2));
    f.tone += amp * (0.075 * (h - 0.5) + 0.09 * dy * (hash(id, 3) - 0.2));
    if (rim > 0) { const hi = hash(id, 4); if (hi > 0.55) f.tone += 0.12 * (amp > 0.9 ? 1 : 0.3) * rim * rim; else if (hi < 0.25) { f.ink *= 1 - 0.3 * rim * amp * amp; f.d += 0.001 * rim * amp; } }
  }
  f.tone += 0.06 * FX.fbm(u * 4, v * 46, seed, 2) + 0.07 * FX.fbm(u * 22, v * 60, seed + 4, 2) + 0.09 * FX.fbm(u * 1.6, v * 5, seed + 8, 4);
  // copper in the hairline cracks
  const w = 0.5 * FX.fbm(s * 1.3, t * 1.3, seed, 2), vr = FX.ridge(s * 1.5 + w + seed, t * 1.5 - w, seed * 0.7, 0.007) * FX.sst(0.02, 0.35, FX.fbm(s * 1.1 + 4, t * 1.1, seed, 2));
  if (vr > 0.05) { f.metal = max(f.metal, 0.42 * vr * (o.stain ?? 1)); f.d += 0.0016 * vr; }
};
// a long torn gouge from (ax, ay) to (bx, by): deep in the middle, needle ends, a raised torn lip, ribs along its floor
function gouge(f, s, t, ax, ay, bx, by, w = 0.03, depth = 0.024, bow = 0.03) {
  const dx = bx - ax, dy = by - ay, L = hypot(dx, dy), ux = dx / L, uy = dy / L, u = ((s - ax) * ux + (t - ay) * uy) / L; if (u <= 0 || u >= 1) return;
  const v = -(s - ax) * uy + (t - ay) * ux - bow * sin(u * PI) - 0.004 * FX.fbm(s * 22, t * 22, 3, 3);
  const e = pow(sin(PI * pow(u, 0.8)), 0.75), h = w * e * (0.9 + 0.25 * FX.fbm(u * 14 + ax * 9, 1, 2, 2)); if (abs(v) > h * 1.6 + 0.004) return;
  const q = v / h; if (abs(q) < 1) { const k = 1 - pow(abs(q), 1.5), rib = 0.5 + 0.5 * sin(q * 9 + 3 * FX.fbm(u * 6, q, 5, 2)); f.d += depth * e * k * (0.85 + 0.15 * rib); f.ink *= 1 - 0.78 * k; f.tone = f.tone * (1 - 0.6 * k) + 0.05 * rib * (1 - k); f.metal *= 1 - k; f.moss *= 1 - k; }
  const lip = FX.sst(1.6, 1.05, abs(q)) * FX.sst(0.86, 1.02, abs(q)); f.d -= 0.002 * lip * e; f.tone += 0.24 * lip * e;
}
// the ten-sided copper line, a corner at the top (a regular decagon: distance to its outline)
const DECA = Array.from({ length: 10 }, (_, k) => [sin(k * 36 * DEG), cos(k * 36 * DEG)]).reverse();
const decaD = (x, y, R) => FX.polyD(x / R, y / R, DECA) * R;

// ------------------------------------------------------------------ the standing slab's hewn edges
const N1 = 18, N2 = 14, LV = [];                                  // levels: foot -> shoulder -> point
for (let i = 0; i <= N1; i++) LV.push([0, i / N1]); for (let i = 1; i <= N2; i++) LV.push([1, i / N2]);
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const chip = (seed, i) => { const x = sin(i * 12.99 + seed * 78.2) * 43758.5, r = x - floor(x); return 0.35 * r + 0.65 * pow(max(0, 0.5 + 0.8 * FX.noise(i * 0.55 + seed * 5, seed, 1)), 2); };
function edgePts(sd, seed) {
  const R = [0, S.yr, S.zf], Sf = [S.wfs, S.ys, S.zf], Af = [0, S.ya, 0.07], F = [], E = [];
  LV.forEach(([part, u], i) => {
    const end = part && u === 1 ? 0 : 1, c = chip(seed, i), c2 = chip(seed + 3, i);
    if (!part) { F.push([S.wf0 + (S.wfs - S.wf0) * pow(u, 0.8) - 0.026 * c2 * (u > 0 && u < 1 ? 1 : 0), S.y0 + (S.ys - S.y0) * u, S.zf]); E.push([S.wo0 + (S.wos - S.wo0) * pow(u, 0.75) - 0.1 * c, S.y0 + (S.ys - S.y0) * u, S.ze]); }
    else { const p = lerp(Sf, Af, u); F.push(lerp(p, R, 0.05 * c2 * end * (1 - u * 0.5))); const q = lerp([S.wos, S.ys, S.ze], [0, S.ya, 0], u), k = 0.13 * c * end * (1 - 0.4 * u); q[0] -= k * 0.75; q[1] -= k * 0.65; q[2] = S.ze * (1 - u); E.push(q); }
  });
  const X = P => P.map(([x, y, z]) => [x * sd, y, z]); return { F: X(F), E: X(E) };
}
const RT = edgePts(1, 4), LF = edgePts(-1, 9);
const alongF = (A, B_, T_) => (s01, t) => { const q = t / T_ * (A.length - 1), i = min(A.length - 2, max(0, floor(q))), u = q - i, a = lerp(A[i], A[i + 1], u), b = lerp(B_[i], B_[i + 1], u); return lerp(a, b, s01); };
// a flat chart through three points: outer points given in space, turned into the chart's own plane
function flat(o) {
  const v = p => new THREE.Vector3(...p), a = v(o.a), U = v(o.b).sub(a).normalize(), N = U.clone().cross(v(o.c).sub(a)).normalize(), V = N.clone().cross(U);
  const to = p => { const q = v(p).sub(a); return [q.dot(U), q.dot(V)]; };
  return poly({ ...o, outer: o.pts.map(to), holes: (o.holes3 || []).map(h => h.map(to)), frame: { o: o.a, U: U.toArray(), V: V.toArray() } });
}

export function charts() {
  const L = [];
  // ---- the step: one broad, low, ten-sided platform of wet flagstones
  const sideL = 2 * B.step.R * sin(PI / 10), apR = B.step.R * cos(PI / 10);
  const riser = v => all(slate(10 + v, { tone: 0.36, moss: 1.0, ang: 0.15 }), (f, ctx) => { for (const c of v ? [0.31, 0.72] : [0.52]) FX.joint(f, abs(ctx.s - c * sideL), 0.005, 0.9, ctx.p); }, grounded(0, 0.09, 3 + v));
  L.push(...prismSides({ n: 10, R: B.step.R, y0: B.step.y0, y1: B.step.y1, field: riser, variants: 2, id: 'st', tag: 'step', dens: 0.85, sub: 1 }));
  const tread = v => (f, ctx) => {
    const { s, t } = ctx, x = s - sideL / 2, r = apR - t;            // t runs inward from the edge
    slate(14 + v, { tone: 0.33, moss: 1.0, mossOpen: 0.2, ang: v ? 0.4 : 2.4, ledge: 0.0035 })(f, ctx);
    const w = 0.012 * FX.fbm(s * 5, t * 5, v, 2);
    FX.joint(f, abs(t - 0.42 + w), 0.005, 0.9, ctx.p); FX.joint(f, abs(t - (v ? 0.98 : 1.1) + w), 0.005, 0.8, ctx.p);
    if (t < 0.42) { for (const c of v ? [-0.12] : [-0.28, 0.3]) FX.joint(f, abs(x - c + w), 0.005, 0.9, ctx.p); }
    else if (t < 1.05) FX.joint(f, abs(x - (v ? 0.2 : -0.06) + w), 0.005, 0.8, ctx.p);
    // the joint to the next wedge
    const half = r * Math.tan(PI / 10); FX.joint(f, max(0, half - abs(x)), 0.0045, 0.8, ctx.p);
  };
  for (let v = 0; v < 2; v++) { const c = ringFace({ n: 10, R: B.step.R, Ri: 0.62, y: B.step.y1, field: tread(v), id: 'tr' + v, tag: 'step', dens: 0.9, sub: 3, rough: 0.5 })[0]; c.inst = c.inst.filter((_, k) => k % 2 === v); L.push(c); }

  // ---- the table: a wide ten-sided body under a thick lip
  const ring = (pts) => [[-pts[0][0], pts[0][1]], pts[0], pts[1], pts[2], [pts[1][0], -pts[1][1]], [pts[0][0], -pts[0][1]], [-pts[0][0], -pts[0][1]], [-pts[1][0], -pts[1][1]], [-pts[2][0], 0], [-pts[1][0], pts[1][1]]];
  const inner = T.inn;
  const PO = ring(T.out), PI_ = ring(inner), mir = [IDENT, mirX];
  const PT = at(0, 0, T.z), put = l => l.map(m => PT.clone().multiply(m));
  // sides: 0 the front, 1 and 2 the turning sides (mirrored left and right), 3 the back
  const around = (P, y0, y1, id, field, dens) => {
    const quad = (i, nm, inst, fld, dn) => { const a = P[i], b = P[(i + 1) % 10], l = hypot(b[0] - a[0], b[1] - a[1]); L.push(poly({ id: id + nm, tag: 'table', outer: [[0, 0], [l, 0], [l, y1 - y0], [0, y1 - y0]], edges: [id === 'bd' ? 'inner' : 'edge', 'edge', 'edge', 'edge'], frame: { o: [a[0], y0, a[1]], U: [(b[0] - a[0]) / l, 0, (b[1] - a[1]) / l], V: [0, 1, 0] }, field: fld(l), sub: 2, dens: dn, inst: put(inst) })); };
    quad(0, 'F', [IDENT], field(0), dens * 1.35); quad(1, 'A', mir, field(1), dens); quad(2, 'B', mir, field(2), dens); quad(3, 'C', mir, field(3), dens * 0.6); quad(4, 'D', mir, field(4), dens * 0.6); quad(5, 'E', [IDENT], field(5), dens * 0.5);
  };
  // the copper star in its ten-sided line runs across the table's front, over the lip's edge and the body below it
  const emblem = (f, x, y) => {
    const E = B.emblem, r = hypot(x, y); if (r > E.R * 1.1) return; const sd = FX.starD(x, y, E.star, E.r, 10, 0);
    FX.inlay(f, abs(decaD(x, y, E.R)), 0.0075, 0.7); FX.inlay(f, abs(sd), 0.0068, 0.7); if (sd < 0) f.tone -= 0.08;
  };
  const lipF = k => l => (f, ctx) => { slate(30 + k, { tone: 0.4, ang: 0.25, moss: 0.6, wear: 1.7 })(f, ctx); for (const c of k === 0 ? [0.14, 0.33, 0.69, 0.88] : k === 5 ? [0.3, 0.7] : [0.55]) FX.joint(f, abs(ctx.s - c * l), 0.004, 0.5, ctx.p); if (k === 0) emblem(f, ctx.s - l / 2, ctx.t + T.y1 - T.lip - B.emblem.y); };
  const bodyF = k => l => (f, ctx) => { slate(40 + k, { tone: 0.3, ang: 0.6, moss: 0.9 })(f, ctx); for (const c of k === 0 ? [0.12, 0.3, 0.7, 0.88] : k === 5 ? [0.3, 0.7] : [0.5]) FX.joint(f, abs(ctx.s - c * l), 0.0045, 0.8, ctx.p); grounded(T.y0, 0.12, 5 + k)(f, ctx); if (k === 0) emblem(f, ctx.s - l / 2, ctx.t + T.y0 - B.emblem.y); };
  around(PO, T.y1 - T.lip, T.y1, 'lp', lipF, 1.0); around(PI_, T.y0, T.y1 - T.lip + 0.01, 'bd', bodyF, 0.85);
  const topF = (f, ctx) => {
    const { s, t } = ctx, z = -t; slate(50, { tone: 0.35, ang: 0.35, moss: 0.5, mossOpen: 0.1, ledge: 0.0022, wear: 1.7 })(f, ctx);
    // big plates of slate laid side by side
    for (const c of [-0.62, 0.66]) FX.joint(f, abs(s - c - 0.02 * FX.fbm(t * 3, c, 1, 2)), 0.0035, 0.4, ctx.p);
    FX.joint(f, abs(z + 0.02 - 0.015 * FX.fbm(s * 3, 2, 1, 2)), 0.0035, 0.4, ctx.p);
  };
  L.push(poly({ id: 'tt', tag: 'table', outer: PO.map(([x, z]) => [x, -z]), frame: { o: [0, T.y1, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: topF, sub: 3, dens: 1.05, rough: 0.42, inst: put([IDENT]) }));
  L.push(poly({ id: 'tu', tag: 'table', outer: PO.slice().reverse().map(([x, z]) => [x, z]), frame: { o: [0, T.y1 - T.lip, 0], U: [1, 0, 0], V: [0, 0, 1] }, field: plain(51, { tone: 0.2, moss: 0 }), sub: 1, dens: 0.12, inst: put([IDENT]) }));

  // ---- the standing slab
  const PS = at(0, 0, S.z), front = [IDENT], both = [IDENT, mirZ], ps = l => l.map(m => PS.clone().multiply(m));
  const lowF = e => e.F.slice(0, N1 + 1), upF = e => e.F.slice(N1), star3 = FX.starPoly(0, ST.y, ST.R, ST.r, 10, 0).reverse();
  const outline = [...lowF(RT).map(p => [p[0], p[1]]), [0, S.yr], ...lowF(LF).reverse().map(p => [p[0], p[1]])];
  const face = (bk) => (f, ctx) => {
    const { s, t } = ctx, y = t - ST.y, sd = FX.starD(s, y, ST.R, ST.r, 10, 0);
    slate(70 + bk, { tone: 0.34, ang: 0.75, ledge: 0.0075, moss: 0.5, cracks: 0.9, wear: 1.5 })(f, ctx);
    f.tone -= 0.07 * FX.sst(0.02, -0.02, decaD(s, y, ST.ring));
    FX.inlay(f, abs(decaD(s, y, ST.ring)), 0.0135, 0.7);
    FX.inlay(f, abs(sd - 0.006), 0.013, 0.6);
    // cracks running from the star's points out to the copper line, as in the painting
    { const an = atan2(s, y), k = round(an / (36 * DEG)), da = an - k * 36 * DEG, r = hypot(s, y); if (r > ST.R + 0.02 && r < ST.ring * 0.98) FX.engrave(f, abs(sin(da) * r + 0.012 * FX.fbm(r * 9, k, 2, 2)), 0.005, 0.0022, 0, 0.6); }
    if (bk) return;
    // the claw marks: four long rakes from upper right to lower left
    gouge(f, s, t, 0.13, 1.72, -0.38, 1.2, 0.034, 0.03, 0.03); gouge(f, s, t, 0.29, 1.69, -0.30, 1.06, 0.042, 0.036, 0.04); gouge(f, s, t, 0.36, 1.55, -0.16, 0.98, 0.036, 0.032, 0.04); gouge(f, s, t, 0.02, 1.76, -0.29, 1.5, 0.017, 0.014, 0.015);
    // the ridge line above the star
    if (t > ST.y + ST.R) FX.engrave(f, abs(s), 0.006, 0.0016, 0, 0.4);
    grounded(S.y0, 0.1, 12)(f, ctx);
  };
  L.push(poly({ id: 'sF', tag: 'slab', outer: outline, holes: [star3], edges: outline.map((_, i) => (i === outline.length - 1 ? 'inner' : i === N1 || i === N1 + 1 ? 'seam' : 'edge')), frame: { o: [0, 0, S.zf], U: [1, 0, 0], V: [0, 1, 0] }, field: face(0), sub: 1, dens: 1.35, inst: ps(front) }));
  L.push(poly({ id: 'sB', tag: 'slab', outer: outline, holes: [star3], edges: outline.map((_, i) => (i === outline.length - 1 ? 'inner' : i === N1 || i === N1 + 1 ? 'seam' : 'edge')), frame: { o: [0, 0, S.zf], U: [1, 0, 0], V: [0, 1, 0] }, field: face(1), sub: 1, dens: 0.7, inst: ps([mirZ]) }));
  // the star's walls: slate, with copper beaten round the front and back edges
  { const n = star3.length, D = 2 * S.zf; for (let i = 0; i < n; i++) { const a = star3[i], b = star3[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
    L.push(poly({ id: 'sw' + i, tag: 'slab', outer: [[0, 0], [l, 0], [l, D], [0, D]], frame: { o: [b[0], b[1], -S.zf], U: [-dx, -dy, 0], V: [0, 0, 1] }, field: (f, ctx) => { slate(80 + i, { tone: 0.5, ang: 1.2, moss: 0.2, stain: 0.5 })(f, ctx); const e = min(ctx.t, D - ctx.t); if (e < 0.03) { f.metal = max(f.metal, 0.9 * FX.sst(0.034, 0.026, e)); f.glow = max(f.glow, 0.5 * FX.sst(0.034, 0.02, e)); } }, sub: 1, dens: 0.62, inst: ps([IDENT]) })); } }
  // the ridged point: two sloping faces in front (and behind), meeting along the middle
  const roof = v => (f, ctx) => slate(90 + v, { tone: v ? 0.56 : 0.34, ang: v ? 0.9 : 2.2, ledge: 0.009, moss: 0.5, wear: 1.5 })(f, ctx);
  { const R = [0, S.yr, S.zf], A = [0, S.ya, 0.07];
    L.push(flat({ id: 'rfR', tag: 'slab', a: R, b: [S.wfs, S.ys, S.zf], c: A, pts: [R, ...upF(RT)], edges: ['seam', ...upF(RT).slice(1).map(() => 'edge'), 'edge'], field: roof(1), sub: 1, dens: 1.0, inst: ps(both) }));
    const ul = upF(LF).reverse(); L.push(flat({ id: 'rfL', tag: 'slab', a: R, b: A, c: [-S.wfs, S.ys, S.zf], pts: [R, ...ul], edges: ['edge', ...ul.slice(1).map(() => 'edge'), 'seam'], field: roof(0), sub: 1, dens: 1.0, inst: ps(both) })); }
  // the hewn sides: a broken slope between the face and the edge, and the slab's thin outer side
  const H1 = hypot(S.wo0 - S.wos, S.ys - S.y0) + hypot(S.wos, S.ya - S.ys), hewn = v => (f, ctx) => {
    slate(100 + v, { tone: 0.5, ang: 1.0 + v * 0.3, ledge: 0.016, wear: 2.2, moss: 0.7, mossOpen: 0.25 })(f, ctx);
    const c = FX.cells(ctx.s * 9 + v, ctx.t * 5, v); f.d += 0.006 * FX.sst(0.1, 0.6, c[0]); f.tone += 0.05 * (c[0] - 0.3); grounded(S.y0, 0.14, 20 + v)(f, ctx); };
  [[RT, false], [LF, true]].forEach(([e, flip], v) => {
    const c1 = alongF(e.F, e.E, H1), Wc = 0.25; L.push(...strip({ id: 'hw' + v, tag: 'slab', S: Wc, T: H1, nu: 4, nv: 2 * (LV.length - 1), flip, P: (s, t) => { const p = c1(s / Wc, t), b = 4 * (s / Wc) * (1 - s / Wc) * FX.sst(0, 0.2, t) * FX.sst(H1, H1 - 0.5, t), k = b * (0.05 * FX.fbm(t * 2.6 + v * 9, s * 5, v, 3) + 0.022 * FX.noise(t * 9, s * 9, v + 3)); return [p[0] + (flip ? -k : k) * 0.6, p[1], p[2] + k]; }, field: hewn(v), edges: { s0: 'edge', s1: 'edge', t0: 'inner', t1: 'seam' }, dens: 0.95, inst: ps(both) }));
    const back = e.E.map(([x, y, z]) => [x, y, -z]), c2 = alongF(e.E, back, H1), Ws = 2 * S.ze; L.push(...strip({ id: 'sd' + v, tag: 'slab', S: Ws, T: H1, nu: 2, nv: LV.length - 1, flip, P: (s, t) => c2(s / Ws, t), field: hewn(v + 2), edges: { s0: 'edge', s1: 'edge', t0: 'inner', t1: 'seam' }, dens: 0.8, inst: ps([IDENT]) }));
  });
  return L;
}

export const SIZE = [2048, 2048], GROUND = 0, AO_FAR = 1.8, HI_STEP = 0.0027;
export const META = {
  floorY: B.step.y1, stepR: B.step.R, stepA: B.step.R * cos(PI / 10),
  table: { y: T.y1, z: T.z, out: T.out, lipY: T.y1 - T.lip, front: T.z + T.out[0][1], bodyFront: T.z + T.inn[0][1], inn: T.inn },
  slab: { z: S.z, front: S.z + S.zf, back: S.z - S.zf, y0: T.y1, ys: S.ys, ya: S.ya, wf0: S.wf0, wfs: S.wfs, wo0: S.wo0, wos: S.wos },
  star: { y: ST.y, R: ST.R, ring: ST.ring },
  edgeR: RT.E.map(p => p.map(x => +x.toFixed(4))), edgeL: LF.E.map(p => p.map(x => +x.toFixed(4))), frontR: RT.F.map(p => p.map(x => +x.toFixed(4))), frontL: LF.F.map(p => p.map(x => +x.toFixed(4))),
};
