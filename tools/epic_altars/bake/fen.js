// A10 · The Drowned Lamp of the Fen (Bogmire Fen), after Chris's painting. One great, low, ten-sided slab of peat-brown
// stone, five metres across, leaning towards whoever walks up to it and sinking into the peat on that side. A raised
// bronze border runs round its rim and a raised bronze ten-pointed star lies across its top, a smaller star inside it.
// The top is crazed like dried peat; the sides are big rough blocks, wet and mossy at the foot.
// Baked with it, so they carry the same very fine detail: the great ram's skull (a lofted skull with real eye sockets
// and an open nose, two long prongs, ridged horns that come round and flare out again), the bronze bowl with its
// scrolled band, and the long bone. META gives the dressing their places.
import { FX, lathe, poly, grid, at, rotY, rotX, rotZ, mirX, DEG, THREE } from './shapes.js';
const { abs, hypot, max, min, sin, cos, tan, PI, atan2, sqrt, pow, floor, round, sign, exp } = Math;
const S = FX.sst, TAU = PI * 2;

// ------------------------------------------------------------------ the slab: where it is and how it leans
export const R = 2.45, AP = R * cos(PI / 10), HS = R * sin(PI / 10), YC = 0.63, PITCH = 6.2, ROLL = 1.8;   // lean 6.5 degrees in all
const BURY = -0.12;                                             // how far the stone goes down into the peat (world y)
const M = at(0, YC, 0).multiply(rotX(PITCH * DEG)).multiply(rotZ(-ROLL * DEG)), ME = M.elements;
const wy = (x, y, z) => ME[1] * x + ME[5] * y + ME[9] * z + ME[13];

// where the big things lie on the slab (slab x, z)
const BOWL = { x: 0.74, z: 0.84, r: 0.45, water: 0.2 }, DISH = { x: 1.62, z: 0.52, r: 0.19 }, NOSE = [0.6, -0.08];
const BONE = { a: [-1.36, 1.14], b: [-0.78, 1.33], r: 0.036 };
const BUNDLE = { a: [-1.86, 0.36], b: [-0.12, 0.8] };

// ------------------------------------------------------------------ cracked skins
const H2 = (x, y, k) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 1440662683)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; };
// Voronoi: the distance to the nearest border between cells (in cell units) and the cell's own random number
const VO = [0, 0, 0, 0];
function voronoi(x, y, k = 1) {
  const X = floor(x), Y = floor(y); let bd = 99, bx = 0, by = 0, mx = 0, my = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const dx = X + i + 0.1 + 0.8 * H2(X + i, Y + j, k) - x, dy = Y + j + 0.1 + 0.8 * H2(X + i, Y + j, k + 9) - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bx = dx; by = dy; mx = X + i; my = Y + j; } }
  let e = 9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const cx = mx + i, cy = my + j; if (!i && !j) continue; const dx = cx + 0.1 + 0.8 * H2(cx, cy, k) - x, dy = cy + 0.1 + 0.8 * H2(cx, cy, k + 9) - y, nx = dx - bx, ny = dy - by, l = hypot(nx, ny); if (l < 1e-6) continue; e = min(e, ((bx + dx) * 0.5 * nx + (by + dy) * 0.5 * ny) / l); }
  VO[0] = e; VO[1] = H2(mx, my, k + 3); VO[2] = H2(mx, my, k + 5); VO[3] = H2(mx, my, k + 7); return VO;
}
// a crazed skin over (u, v) metres: plates `cell` across, cracks w wide and `dep` deep, each plate its own tone and tilt
function crazed(f, u, v, o) {
  const c = o.cell, wx = 0.3 * FX.fbm(u * 5.1 / c * 0.13, v * 5.1 / c * 0.13, o.k, 3) + 0.05 * FX.noise(u * 34, v * 34, o.k), wy_ = 0.3 * FX.fbm(u * 5.1 / c * 0.13 + 9, v * 5.1 / c * 0.13, o.k + 3, 3) + 0.05 * FX.noise(u * 34, v * 34 + 7, o.k);
  const V = voronoi(u / c + wx * 2, v / c + wy_ * 2, o.k), e = V[0] * c, r1 = V[1], r2 = V[2], open = 0.18 + 0.82 * S(-0.3, 0.4, FX.fbm(u * 1.7, v * 1.7, o.k + 2, 2));
  const w = o.w * (0.5 + 0.9 * open), k = S(w, w * 0.15, e);
  f.d += o.dep * k * open + o.pillow * pow(S(c * 0.33, 0, e), 2) + o.step * r2; f.ink *= 1 - 0.62 * k * open; f.tone += (r1 - 0.5) * o.plate - 0.16 * k * open + 0.05 * S(w * 2.6, w * 1.1, e) * (1 - k);
  if (o.moss) f.moss = max(f.moss, k * o.moss * S(0.05, 0.45, FX.fbm(u * 2.2 + 4, v * 2.2, 3, 3)));
  return k;
}
// old bronze: hammered, brown in the hollows, a little green where water has stood
function bronzeSkin(f, ctx, o = {}) {
  const [x, y, z] = ctx.p, n = FX.fbm(x * 9, y * 9, z * 9, 3), n2 = FX.fbm(x * 34, y * 34, z * 34, 2), n3 = FX.noise(x * 140, y * 140, z * 140);
  const verd = S(0.16, 0.42, FX.fbm(x * 5 + 7, y * 5, z * 5, 3)) * (o.verd ?? 0.55);
  f.tone = 0.5 + 0.34 * n + 0.2 * n2 + 0.06 * n3; f.d += 0.0009 * (0.5 + 0.5 * n2) + 0.0004 * n3 + 0.0012 * S(0.2, 0.5, n2);
  f.metal = max(f.metal, 1 - 0.55 * verd - 0.2 * S(0.1, 0.4, -n)); f.moss = max(f.moss, verd * 0.7); f.glow = max(f.glow, (o.glow ?? 0.1) * (0.6 + 0.8 * S(-0.2, 0.4, n)));
}

// ------------------------------------------------------------------ the top
const segD = FX.segD;
const contact = (x, z) => { // small shadows under what lies on the stone
  let k = 0; const c = (d, r0, r1, a) => { k = max(k, a * S(r1, r0, d)); };
  c(hypot(x - BOWL.x, z - BOWL.z), 0.18, 0.46, 0.75); c(hypot(x - DISH.x, z - DISH.z), 0.1, 0.23, 0.7);
  c(segD(x, z, BUNDLE.a[0] + 0.25, BUNDLE.a[1] + 0.05, BUNDLE.b[0] - 0.2, BUNDLE.b[1] - 0.05), 0.07, 0.3, 0.7); c(segD(x, z, BONE.a[0], BONE.a[1], BONE.b[0], BONE.b[1]), 0.015, 0.09, 0.65);
  c(segD(x, z, 0.24, -1.0, NOSE[0] - 0.06, NOSE[1] - 0.18), 0.12, 0.44, 0.85); return k;
};
const ngonIn = (x, z) => { let d = 9; for (let k = 0; k < 10; k++) { const a = k * 36 * DEG; d = min(d, AP - (x * sin(a) + z * cos(a))); } return d; };
const STAR = { R: 2.0, r: 1.0, w: 0.064 }, STAR2 = { R: 0.86, r: 0.44, w: 0.044 };
function topField(f, ctx) {
  const x = ctx.s, z = -ctx.t, n1 = FX.fbm(x * 0.9, 1, z * 0.9, 3), n2 = FX.fbm(x * 4, 2, z * 4, 3), n3 = FX.fbm(x * 21, 3, z * 21, 3), gr = FX.noise(x * 170, 1, z * 170), rim = ngonIn(x, z);
  f.tone = 0.4 + 0.3 * n1 + 0.17 * n2 + 0.1 * n3 + 0.05 * gr; f.d = 0.0012 * (0.5 + 0.5 * n3) + 0.0005 * gr + 0.0035 * (0.5 - 0.5 * n2);
  crazed(f, x, z, { cell: 0.185, w: 0.0115, dep: 0.0048, pillow: 0.0024, step: 0.0034, plate: 0.36, k: 3, moss: 0.65 });
  crazed(f, x, z, { cell: 0.066, w: 0.005, dep: 0.0018, pillow: 0.0009, step: 0.001, plate: 0.16, k: 17 });
  // a few long breaks right across the slab
  { const g = FX.ridge(x * 0.62 + 0.25 * n2 + 2.3, 0.4, z * 0.62 + 0.2 * n2, 0.011); f.d += 0.009 * g; f.ink *= 1 - 0.6 * g; f.tone -= 0.12 * g; f.moss = max(f.moss, 0.5 * g); }
  // pits and flakes
  { const p = FX.cells(x * 46, 1, z * 46); if (p[0] < 0.24) { const k = 1 - p[0] / 0.24; f.d += 0.002 * k * k; f.tone -= 0.06 * k; } }
  // the shadow line where the bronze is let in, and dirt along it
  const r = hypot(x, z); for (const st of [STAR, STAR2]) if (r < st.R + 0.2) { const d = abs(FX.starD(x, z, st.R, st.r, 10, 18 * DEG)) - st.w / 2; if (d < 0.03) { const k = S(0.03, 0.002, max(0, d)); f.ink *= 1 - 0.5 * k; f.tone -= 0.1 * k; f.d += 0.003 * S(0.008, 0, abs(d)); } }
  { const k = S(0.18, 0.07, rim); f.ink *= 1 - 0.45 * k; f.tone -= 0.08 * k; }
  // moss creeping in from the rim: thick at the back left (the mushrooms), the front left and the right front (the roots)
  const a = atan2(x, z) / DEG, ang = c => { let d = abs(a - c); return d > 180 ? 360 - d : d; };
  const lush = 0.25 + 0.9 * S(34, 8, ang(-136)) + 0.7 * S(26, 6, ang(-32)) + 0.6 * S(24, 6, ang(44)) + 0.5 * S(24, 6, ang(-78));
  f.moss = max(f.moss, min(0.95, lush) * S(0.5 * lush, 0.02, rim + 0.22 * n2 + 0.12 * n3));
  f.moss = max(f.moss, 0.5 * S(0.3, 0.55, n2 + 0.3 * n1));
  // wax spilled by the bowl and a dark red bloom round the red candle's dish
  f.ink *= 1 - contact(x, z); f.d -= 0.0014 * f.moss * (0.6 + 0.6 * FX.noise(x * 90, 5, z * 90));
}

// ------------------------------------------------------------------ the sides: rough blocks of many sizes
// two deep bands of stones under a shallow top course; a band's stone may stand whole or be split, high or low, into two to four.
// Returns the distance to the block's edge and two random numbers of its own. All the way round is 10 L long.
const BAND = [[0.03, -0.2, 0.52], [-0.2, -0.7, 0.62], [-0.7, -1.3, 0.7]], BL = [0, 0, 0];
function block(U, V, Lall) {
  const b = V > BAND[0][1] ? 0 : V > BAND[1][1] ? 1 : 2, [y1, y0, W] = BAND[b], N = round(Lall / W), q = U / Lall * N, jt = i => { const m = ((i % N) + N) % N; return i + 0.62 * (H2(m, b, 4) - 0.5); };
  let i = floor(q); if (q < jt(i)) i--; if (q >= jt(i + 1)) i++; const g = Lall / N, id = ((i % N) + N) % N, a0 = jt(i) * g, a1 = jt(i + 1) * g; let u0 = a0, u1 = a1, v0 = y0, v1 = y1, sub = 0;
  if (b && H2(id, b, 11) > 0.34) { const m = y0 + (y1 - y0) * (0.34 + 0.34 * H2(id, b, 12)), up = V > m; if (up) { v0 = m; sub = 1; } else { v1 = m; sub = 2; }
    if (H2(id, b * 3 + sub, 13) > 0.45) { const c = a0 + (a1 - a0) * (0.3 + 0.4 * H2(id, b * 3 + sub, 14)); if (U > c) { u0 = c; sub += 4; } else u1 = c; } }
  BL[0] = min(U - u0, u1 - U, b === 0 ? 9 : v1 - V, V - v0); BL[1] = H2(id, b * 9 + sub, 1); BL[2] = H2(id, b * 9 + sub, 2); return BL;
}
function sideField(k) {
  const L = 2 * HS;
  return (f, ctx) => {
    const u = ctx.s + k * L, v = ctx.t, U = u + 0.018 * FX.fbm(u * 5, v * 5, 2, 3) + 0.006 * FX.noise(u * 30, v * 30, 1), V = v + 0.075 * FX.noise(u * 1.35, 0.5, 7) + 0.03 * FX.fbm(u * 4, v * 4 + 6, 5, 3) + 0.007 * FX.noise(u * 30, v * 30, 4);
    const B = block(U, V, 10 * L), e = B[0], r1 = B[1], r2 = B[2];
    const [x, y, z] = ctx.p, n1 = FX.fbm(x * 2.3, y * 2.3, z * 2.3, 3), n2 = FX.fbm(x * 9, y * 9, z * 9, 3), n3 = FX.fbm(x * 30, y * 30, z * 30, 2);
    f.tone = 0.42 + 0.22 * n1 + 0.18 * n2 + 0.08 * n3 + 0.32 * (r1 - 0.5); f.d = 0.017 * r2 + 0.009 * (0.5 - 0.5 * n1) + 0.007 * (0.5 - 0.5 * n2) + 0.0018 * (0.5 - 0.5 * n3);
    const jw = 0.007 + 0.007 * S(-0.3, 0.4, n2), j = S(jw, jw * 0.2, e); f.d += 0.011 * pow(S(0.09, 0, e), 2) + 0.0025 * j; f.ink *= 1 - 0.8 * j - 0.25 * S(0.05, 0.01, e) * (1 - j); f.tone += 0.06 * S(0.07, 0.03, e) * (1 - S(0.03, 0.014, e)) - 0.3 * S(jw * 2.2, jw * 0.5, e); f.moss = max(f.moss, 0.55 * j * S(-0.2, 0.3, n2));
    crazed(f, u, v, { cell: 0.17, w: 0.007, dep: 0.0026, pillow: 0.0016, step: 0.003, plate: 0.16, k: 31, moss: 0.4 });
    // wet, black and slimy at the foot; streaks of water and moss down from the rim
    const wyy = wy(x, y, z), foot = S(0.26 + 0.1 * n1, 0.0, wyy); f.tone -= 0.24 * foot; f.ink *= 1 - 0.3 * foot; f.moss = max(f.moss, 0.8 * foot * S(-0.1, 0.35, n2 + 0.2));
    const st = FX.noise(u * 7.3, 0.4, 3) + 0.6 * FX.noise(u * 21, 0.2, 8), len = 0.12 + 0.55 * max(0, st); f.moss = max(f.moss, S(0.12, 0.5, st) * S(-len, -len * 0.25, v) * (0.6 + 0.4 * n2)); f.tone -= 0.1 * S(0.1, 0.5, FX.noise(u * 33, 0.3, 2)) * S(-0.6, -0.1, v);
    { const cr = ctx.ed.edge; if (cr < 0.05) { const q2 = 1 - cr / 0.05; f.dw += 0.016 * q2 * q2; f.tone += 0.07 * q2; } }
    f.ink *= 1 - 0.55 * S(-0.13, -0.045, v); f.d -= 0.002 * f.moss * (0.6 + 0.5 * FX.noise(x * 80, y * 80, z * 80));
  };
}

// ------------------------------------------------------------------ the ram's skull
// its own frame: x across, n up out of the forehead, q along it from the poll (0) to the end of the nose (1.27)
const spl = (T, q) => { let i = 1; while (i < T.length - 1 && T[i][0] < q) i++; const p0 = T[max(0, i - 2)], p1 = T[i - 1], p2 = T[i], p3 = T[min(T.length - 1, i + 1)], t = min(1, max(0, (q - p1[0]) / (p2[0] - p1[0]))), out = []; for (let k = 1; k < p1.length; k++) { const m1 = (p2[k] - p0[k]) / ((p2[0] - p0[0]) || 1) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / ((p3[0] - p1[0]) || 1) * (p2[0] - p1[0]), t2 = t * t, t3 = t2 * t; out.push((2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[k] + (t3 - t2) * m2); } return out; };
//               q     half-width  above   below
const PROF = [[0, 0.03, 0.03, 0.04], [0.03, 0.18, 0.1, 0.12], [0.1, 0.275, 0.165, 0.2], [0.2, 0.31, 0.19, 0.25], [0.33, 0.35, 0.182, 0.27], [0.43, 0.33, 0.165, 0.285], [0.54, 0.272, 0.145, 0.29], [0.65, 0.205, 0.127, 0.24], [0.76, 0.15, 0.1, 0.15], [0.88, 0.112, 0.05, 0.1], [0.97, 0.07, 0.02, 0.06], [1.0, 0.02, 0.0, 0.03]];
const pw = (v, e) => sign(v) * pow(abs(v), e);
const ORB = { q: 0.36, x: 0.272, n: 0.1, ax: 0.7, an: 0.66, aq: 0.27 };
const skInfo = { orb: 0, nose: 0, rim: 0 };
const thOf = w => w * TAU + 0.5 * sin(w * TAU);   // finer steps over the face, coarser underneath
function skullP(s, t, SS, TT) {
  const q = t / TT, th = thOf(s / SS), [w, hd, hv] = spl(PROF, q), sx = sin(th), c = -cos(th);
  // a skull's section: flat brow, straight cheeks that draw in below
  let x = w * pw(sx, 0.8) * (c < 0 ? 1 - 0.38 * pow(-c, 1.5) : 1 - 0.1 * c), n = c > 0 ? hd * pow(c, 0.72) : -hv * pow(-c, 0.85), qq = q * 1.0;
  const sd = x >= 0 ? 1 : -1, ax = abs(x);
  // forehead: a groove down the middle, bosses under the horns, a raised brow
  if (c > 0) { n -= 0.014 * exp(-pow(ax / 0.03, 2)) * S(0.12, 0.3, q) * S(0.62, 0.5, q); n += 0.035 * exp(-(pow((ax - 0.13) / 0.09, 2) + pow((q - 0.13) / 0.08, 2))); }
  // the cheek ridge, from under the eye to the jaw teeth
  { const k = exp(-pow((n + 0.055 + 0.16 * (q - 0.45)) / 0.028, 2)) * S(0.34, 0.42, q) * S(0.72, 0.6, q); x += sd * 0.03 * k; }
  // a hollow before the eye
  { const k = exp(-(pow((q - 0.5) / 0.055, 2) + pow((n - 0.045) / 0.045, 2))) * (ax > 0.1 ? 1 : 0); x -= sd * 0.045 * k; }
  // the eye socket: a deep round hole with a proud rim, looking out, up and a little forward
  let orb = 0, rim = 0;
  { const dq = q - ORB.q, dn = n - ORB.n, dx = ax - ORB.x, al = dx * ORB.ax + dn * ORB.an + dq * ORB.aq, d2 = sqrt(max(0, dx * dx + dn * dn + dq * dq - al * al)) * (1 + 0.12 * sin(3 * atan2(dn, dq) + 1));
    if (al > -0.2) { rim = exp(-pow((d2 - 0.112) / 0.022, 2)); orb = S(0.1, 0.07, d2); const m = 0.036 * rim - 0.16 * orb; x += sd * ORB.ax * m; n += ORB.an * m; qq += ORB.aq * m * 0.5; } }
  // the open nose: nasal bones end in two points over it, the hole runs forward to the prongs
  let nose = 0; { const lip = 0.735 + 0.055 * exp(-pow((ax - 0.028) / 0.02, 2)) - 0.09 * S(0.045, 0.1, ax); if (c > -0.25) { const wd = spl(PROF, q)[0]; nose = S(lip, lip + 0.022, q) * S(wd * 0.93, wd * 0.72, ax) * S(-0.25, 0.1, c); n -= nose * (0.13 * S(1.02, 0.86, q) + 0.02); n += 0.016 * exp(-pow((q - lip + 0.015) / 0.02, 2)) * S(0.09, 0.06, ax); } }
  skInfo.orb = orb; skInfo.nose = nose; skInfo.rim = rim;
  return [x, n, qq];
}
const SK = { S: 1.5, T: 1.02 };
function skullField(f, ctx) {
  const [x, n, q] = ctx.p; skullP(ctx.s, ctx.t, SK.S, SK.T); const { orb, nose, rim } = skInfo, ax = abs(x);
  const n1 = FX.fbm(x * 4, n * 4, q * 4, 3), n2 = FX.fbm(x * 14, n * 14, q * 14, 3), n3 = FX.fbm(x * 48, n * 48, q * 22, 3), fib = FX.fbm(x * 75, n * 75, q * 9, 2);
  f.tone = 0.47 + 0.34 * n1 + 0.24 * n2 + 0.1 * n3 + 0.12 * fib; f.d = 0.004 * (0.5 - 0.5 * n2) + 0.0022 * (0.5 - 0.5 * n3) + 0.0014 * (0.5 - 0.5 * fib);
  const line = (d, w, dep) => { const k = S(w, w * 0.2, d) * (0.45 + 0.55 * S(-0.2, 0.2, n1)); f.d += dep * 0.8 * k; f.ink *= 1 - 0.42 * k; f.tone -= 0.16 * k; };
  // sutures: down the brow, across it, round the nose bones; they wander like stitches
  const zig = 0.006 * FX.noise(q * 60, x * 60, 1) + 0.003 * sin(q * 260), zx = 0.007 * FX.noise(x * 70, 3, 1) + 0.003 * sin(x * 240);
  if (n > 0) { line(abs(x - zig), 0.004, 0.003); line(abs(q - 0.245 - 0.12 * ax + zx), 0.004, 0.003); line(abs(ax - 0.052 - 0.05 * S(0.75, 0.5, q) + zig) + (q < 0.46 || q > 0.74 ? 1 : 0), 0.004, 0.003); line(abs(q - 0.47 + 0.6 * ax + zx) + (ax > 0.16 ? 1 : 0), 0.004, 0.003); }
  line(abs(n + 0.02 + 0.3 * (q - 0.5) + zig) + (q < 0.46 || ax < 0.05 ? 1 : 0), 0.004, 0.0025);
  // cracks and flaking
  { const w = 0.5 * n1, r = max(FX.ridge(x * 5 + w, n * 5, q * 2.6 + w, 0.03), 0.8 * FX.ridge(x * 11, n * 11 + w, q * 6, 0.03) * S(-0.1, 0.3, n1)); f.d += 0.004 * r; f.ink *= 1 - 0.45 * r; f.tone -= 0.14 * r; }
  { const p = FX.cells(x * 60, n * 60, q * 60); if (p[0] < 0.3) { const k = (1 - p[0] / 0.3) * S(-0.1, 0.3, n2); f.d += 0.003 * k; f.tone -= 0.15 * k; f.ink *= 1 - 0.3 * k; } }
  { const fl = S(0.22, 0.27, n2 + 0.3 * n1); f.d += 0.0035 * fl; f.tone -= 0.1 * fl; }
  // small nerve holes before the eye
  for (const [hq, hn] of [[0.6, 0.0], [0.565, 0.075]]) { const d = hypot(q - hq, n - hn); if (d < 0.02) { const k = S(0.013, 0.006, d); f.d += 0.012 * k; f.ink *= 1 - 0.8 * k; } }
  // blackened holes; bone rubbed paler on the brow and rims; peat stain creeping up from below
  const hole = max(orb, nose); f.tone = f.tone * (1 - 0.75 * hole); f.ink *= 1 - 0.88 * hole; f.tone += 0.16 * rim * (1 - orb) + 0.1 * S(0.05, 0.16, n);
  const low = S(-0.02, -0.2, n); f.tone -= 0.3 * low; f.ink *= 1 - 0.25 * low; f.moss = max(f.moss, 0.75 * S(0.05, 0.4, n2 + 0.5 * low - 0.1)  * S(0.0, 0.5, low + S(0.16, 0.05, q)));
}
// the two prongs at the end of the nose (one, and its mirror image)
const PRONG = [[0, 0.118, -0.03, 0.62, 0.052, 0.04], [0.2, 0.122, -0.055, 0.76, 0.044, 0.05], [0.42, 0.098, -0.08, 0.92, 0.036, 0.048], [0.62, 0.066, -0.09, 1.05, 0.031, 0.042], [0.82, 0.048, -0.085, 1.17, 0.032, 0.034], [0.94, 0.044, -0.075, 1.24, 0.028, 0.026], [1, 0.043, -0.07, 1.272, 0.004, 0.004]];
const PR = { S: 0.26, T: 0.68 };
const prongP = (s, t) => { const th = s / PR.S * TAU, [x, n, q, a, b] = spl(PRONG, t / PR.T); return [x + a * sin(th), n - b * cos(th), q]; };
function prongField(f, ctx) {
  const [x, n, q] = ctx.p, n1 = FX.fbm(x * 9, n * 9, q * 5, 3), fib = FX.fbm(x * 70, n * 70, q * 8, 3); f.tone = 0.6 + 0.25 * n1 + 0.22 * fib; f.d = 0.003 * (0.5 - 0.5 * fib) + 0.003 * (0.5 - 0.5 * n1);
  const r = FX.ridge(x * 16, n * 16, q * 3, 0.07); f.d += 0.005 * r; f.ink *= 1 - 0.6 * r; f.tone -= 0.2 * r + 0.3 * S(0.8, 0.66, q); f.ink *= 1 - 0.4 * S(0.86, 0.7, q);
}

// ------------------------------------------------------------------ the horns
// in the skull's upright frame (x out to the side, y up, z forward; the slab under it at y 0): out and up from the brow, back
// and down in a heavy coil, forward under it, then flaring out and curling up again at the tip
const HORN = [[0.05, 0.79, 0.02, 0.165], [0.2, 0.855, -0.02, 0.178], [0.41, 0.865, -0.1, 0.18], [0.64, 0.78, -0.19, 0.172], [0.8, 0.59, -0.25, 0.157], [0.82, 0.38, -0.21, 0.138], [0.74, 0.21, -0.07, 0.115], [0.71, 0.115, 0.1, 0.094], [0.82, 0.078, 0.24, 0.074], [0.97, 0.082, 0.28, 0.059], [1.1, 0.16, 0.21, 0.044], [1.15, 0.29, 0.11, 0.032], [1.09, 0.39, 0.06, 0.02], [1.0, 0.38, 0.08, 0.007]];
const HN = 360, HF = (() => {
  const cv = new THREE.CatmullRomCurve3(HORN.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), L = cv.getLength(), out = [];
  cv.arcLengthDivisions = 800; cv.updateArcLengths(); let N = null, pT = null;
  for (let i = 0; i <= HN; i++) { const u = i / HN, t = cv.getUtoTmapping(u), p = cv.getPoint(t), T = cv.getTangent(t).normalize(), k = t * (HORN.length - 1), a = min(HORN.length - 2, floor(k)), r = HORN[a][3] + (HORN[a + 1][3] - HORN[a][3]) * (k - a);
    if (!N) N = new THREE.Vector3(0, 0, 1).addScaledVector(T, -T.z).normalize(); else { const ax = pT.clone().cross(T), s = ax.length(); if (s > 1e-7) N.applyAxisAngle(ax.normalize(), Math.asin(min(1, s))); N.addScaledVector(T, -N.dot(T)).normalize(); }
    pT = T; const B = T.clone().cross(N); out.push([p.x, p.y, p.z, r, N.x, N.y, N.z, B.x, B.y, B.z]); }
  out.L = L; return out; })();
const hornAt = u => { const k = min(HN - 1e-6, max(0, u * HN)), i = floor(k), t = k - i, a = HF[i], b = HF[i + 1]; return a.map((v, j) => v + (b[j] - v) * t); };
const HT = 1.12, HSL = HF.L;
const hornP = (s, t) => { const u = s / HSL, th = t / HT * TAU, F = hornAt(u), kn = 1 + 0.035 * sin(u * HSL * 27 + 0.8 * cos(th)) * (1 - 0.6 * u), r = F[3] * kn * (1 + 0.09 * cos(th * 3 + 0.6) - 0.05 * cos(2 * th)) * S(1.002, 0.985, u * 0.999), c = cos(th) * r, d = sin(th) * r; return [F[0] + F[4] * c + F[7] * d, F[1] + F[5] * c + F[8] * d, F[2] + F[6] * c + F[9] * d]; };
function hornField(f, ctx) {
  const u = ctx.s / HSL, th = ctx.t / HT * TAU, [x, y, z] = ctx.p, a = cos(th), b = sin(th), n1 = FX.fbm(u * 9, a * 1.5, b * 1.5, 3), n2 = FX.fbm(u * 40, a * 4, b * 4, 3), fib = FX.fbm(u * 160, a * 5, b * 5, 2);
  // growth rings: broad ridges, tighter towards the tip, breaking up as they go round
  const ph = 46 * pow(u, 1.18) + 0.28 * n1 + 0.1 * a + 0.09 * n2, fr = ph - floor(ph), ring = H2(floor(ph), 1, 3), prof = pow(sin(PI * pow(fr, 0.72)), 0.7), dep = 0.021 * (1 - 0.72 * u) * (0.6 + 0.6 * ring);
  f.d = dep * (1 - prof) + 0.003 * (0.5 - 0.5 * n2) + 0.0016 * (0.5 - 0.5 * fib); const cut = S(0.13, 0.0, min(fr, 1 - fr)); f.ink = 1 - 0.68 * cut; f.tone = 0.42 + 0.22 * n1 + 0.18 * n2 + 0.14 * fib + 0.3 * prof * S(0.2, 0.75, fr) - 0.2 * cut + 0.16 * (ring - 0.5) + 0.12 * S(0.55, 1, u);
  { const r = FX.ridge(u * 14, a * 2.2 + 3, b * 2.2, 0.035) * S(-0.1, 0.25, n1); f.d += 0.008 * r; f.ink *= 1 - 0.6 * r; f.tone -= 0.15 * r; }
  f.moss = max(f.moss, 0.6 * cut * S(0.05, 0.35, n1)); f.moss = max(f.moss, 0.85 * S(0.12, 0.42, n2 * 0.6 + n1 * 0.6 + 0.25 * S(0.3, 0.05, u) - 0.12) * S(0.55, 0.3, u)); void y; void x; void z;
}

// ------------------------------------------------------------------ the long bone
const LB = { L: hypot(BONE.b[0] - BONE.a[0], BONE.b[1] - BONE.a[1]), S: 0.3 };
const lbP = (s, t) => { const u = t / LB.L, th = s / LB.S * TAU, e = min(u, 1 - u) * LB.L, end = u < 0.5 ? 1 : -1, cap = sqrt(max(0, 1 - pow(max(0, 1 - e / 0.035), 2))), fl = S(0.17, 0.02, e), r = (BONE.r * (0.86 + 0.1 * sin(u * 5)) + 0.032 * fl) * (0.02 + 0.98 * cap), lobe = 1 + fl * (0.3 * cos(2 * th) + (end > 0 ? 0.12 * cos(th - 1) : -0.1 * cos(th + 0.5))); return [r * lobe * sin(th) * (1 + 0.25 * fl), -r * lobe * cos(th), (u - 0.5) * LB.L + 0.02 * fl * cos(2 * th) * (end > 0 ? 1 : -1) * cap]; };
function lbField(f, ctx) {
  const [x, y, z] = ctx.p, e = LB.L / 2 - abs(z), n1 = FX.fbm(x * 12, y * 12, z * 6, 3), fib = FX.fbm(x * 90, y * 90, z * 9, 2), sp = FX.cells(x * 90, y * 90, z * 90)[0], end = S(0.09, 0.03, e);
  f.tone = 0.66 + 0.25 * n1 + 0.14 * fib; f.d = 0.0016 * (0.5 - 0.5 * fib) + 0.002 * (0.5 - 0.5 * n1); { const k = S(0.34, 0.1, sp) * end * S(-0.2, 0.2, n1); f.d += 0.004 * k; f.ink *= 1 - 0.6 * k; f.tone -= 0.25 * k; }
  const r = FX.ridge(x * 14 + 2, y * 14, z * 3, 0.05) * (1 - end); f.d += 0.004 * r; f.ink *= 1 - 0.6 * r; f.tone -= 0.18 * r; f.tone -= 0.25 * S(0.0, -0.035, y); f.ink *= 1 - 0.3 * S(0.0, -0.035, y);
}

// ------------------------------------------------------------------ the bowl
const BP = [[0.001, 0.0], [0.17, 0.0], [0.182, 0.014], [0.165, 0.03], [0.21, 0.048], [0.3, 0.095], [0.375, 0.155], [0.418, 0.215], [0.432, 0.25], [0.45, 0.262], [0.45, 0.276], [0.432, 0.281], [0.418, 0.262], [0.396, 0.212], [0.34, 0.15]];
const BCUM = BP.reduce((a, p, i) => (a.push(i ? a[i - 1] + hypot(p[0] - BP[i - 1][0], p[1] - BP[i - 1][1]) : 0), a), []);
function bowlField(f, ctx) {
  bronzeSkin(f, ctx, { verd: 0.45, glow: 0.12 }); const Sg = TAU / 8 * 0.45, s = ctx.s, t = ctx.t, t0 = BCUM[5] + 0.022, H = BCUM[8] - t0 - 0.012, tc = t0 + H / 2;
  if (t > t0 - 0.02 && t < t0 + H + 0.02) { // running scrolls between two lines
    let d = 9; for (let k = -1; k <= 4; k++) { const cx = (k + 0.5) * Sg / 4, up = k % 2 ? -1 : 1, x = (s - cx), y = (t - tc) * up, r = hypot(x, y + 0.006), a = (atan2(x, y) + PI) / TAU, sp = abs(((r / 0.0145 - a) % 1 + 1) % 1 - 0.5) * 0.0145; if (r < 0.036) d = min(d, 0.00725 - sp > 0 ? abs(sp) : 9); d = min(d, abs(hypot(x - Sg / 8, y - 0.012) - 0.036) + (y > 0.0 ? 0 : 0.02)); }
    FX.engrave(f, d, 0.0085, 0.0042, 0, 0.75); const k = S(0.0, H * 0.5, abs(t - tc)); f.tone += 0.12 * (1 - k); }
  for (const q of [t0 - 0.006, t0 + H + 0.006]) FX.engrave(f, abs(t - q), 0.007, 0.0035, 0, 0.7);
  f.tone -= 0.25 * S(BCUM[4] + 0.04, BCUM[3], t); if (t > BCUM[11]) { f.tone -= 0.2 * S(BCUM[11], BCUM[13], t); f.ink *= 1 - 0.4 * S(BCUM[11], BCUM[13], t); }
}

// ------------------------------------------------------------------ all of it
const PH = 42 * DEG, YAW = 20 * DEG, KS = 1.17;   // how steeply the skull's nose drops, and which way it looks
// the skull rests on the end of its nose: that point (q 1.25, n -0.09) goes to NOSE on the slab
const NX = [1.24, -0.115], YP = 0.012 + NX[0] * sin(PH) - NX[1] * cos(PH), ZP = -(NX[0] * cos(PH) + NX[1] * sin(PH));
const M_UP = M.clone().multiply(at(NOSE[0], 0, NOSE[1])).multiply(rotY(YAW)).multiply(new THREE.Matrix4().makeScale(KS, KS, KS)).multiply(at(0, 0, ZP));       // the skull's upright frame, under its poll
const M_SK = M_UP.clone().multiply(at(0, YP, 0)).multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, cos(PH), sin(PH)), new THREE.Vector3(0, -sin(PH), cos(PH))));
const M_HR = M_UP.clone().multiply(at(0, -0.008, 0));   // the horns: their lowest coil just touches the stone
const W3 = (m, p) => { const v = new THREE.Vector3(...p).applyMatrix4(m); return [+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)]; };

export function charts() {
  const L = [];
  // the top, in one piece
  { const outer = Array.from({ length: 10 }, (_, k) => { const a = (18 + k * 36) * DEG; return [sin(a) * (R - 0.03), -cos(a) * (R - 0.03)]; });
    L.push(poly({ id: 'top', tag: 'slab', outer, edges: outer.map(() => 'inner'), frame: { o: [0, 0, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: topField, sub: 3, dens: 1, rough: 0.52, inst: [M] })); }
  // the ten sides, each cut off just under the ground
  for (let k = 0; k < 10; k++) {
    const a = k * 36 * DEG, N = [sin(a), 0, cos(a)], U = [cos(a), 0, -sin(a)], o = [N[0] * AP - U[0] * HS, 0, N[2] * AP - U[2] * HS], q = s => (BURY - ME[13] - ME[1] * (o[0] + U[0] * s) - ME[9] * (o[2] + U[2] * s)) / ME[5], W = 2 * HS;
    L.push(poly({ id: 'side' + k, tag: 'slab', outer: [[0, q(0)], [W, q(W)], [W, 0], [0, 0]], edges: ['inner', 'edge', 'inner', 'edge'], frame: { o, U, V: [0, 1, 0] }, field: sideField(k), sub: 2, dens: k >= 3 && k <= 7 ? 0.62 : 0.92, rough: 0.62, inst: [M] }));
  }
  // the raised bronze border: over the rim and a hand's breadth in
  { const pr = [[0.013, -0.052], [0.016, -0.028], [0.016, -0.004], [0.008, 0.013], [-0.02, 0.017], [-0.048, 0.016], [-0.074, 0.013], [-0.082, 0.004], [-0.085, -0.006]], T = 0.165, W = 2 * HS, n = pr.length - 1, P = (s, t) => { const u = min(n - 1e-6, max(0, t / T * n)), i = floor(u), e = u - i, d = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * e, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * e, r = AP + d; return [(2 * s / W - 1) * r * tan(PI / 10), y, r]; };
    const fld = (f, ctx) => { bronzeSkin(f, ctx, { verd: 0.6, glow: 0.12 }); const y = ctx.p[1], r = ctx.p[2] - AP, c = ctx.ed.seam; FX.engrave(f, abs(c), 0.006, 0.004, 0, 0.6); FX.engrave(f, abs(r + 0.016) + (y < 0.006 ? 1 : 0), 0.006, 0.0022, 0, 0.6); FX.engrave(f, abs(r + 0.063) + (y < 0.006 ? 1 : 0), 0.006, 0.0022, 0, 0.6);
      { const p = 0.253, q = abs(ctx.s - W / 2), d = hypot(q - round((q - p / 2) / p) * p - p / 2, r + 0.04); if (y > 0.006 && d < 0.02) { FX.relief(f, d - 0.011, 0.004); FX.engrave(f, abs(d - 0.013), 0.005, 0.002, 0, 0.6); } } const dent = S(0.3, 0.5, FX.noise(ctx.s * 9, r * 14, 3)); f.d += 0.004 * dent; f.tone -= 0.12 * dent; };
    L.push(grid({ id: 'rim', tag: 'bronze', S: W, T, nu: 3, nv: n, P, field: fld, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'inner' }, dens: 1.25, rough: 0.45, inst: Array.from({ length: 10 }, (_, k) => M.clone().multiply(rotY(k * 36 * DEG))) })); }
  // the two raised stars: one arm's edge, turned and mirrored twenty times
  for (const [st, id, h, dn] of [[STAR, 'star', 0.012, 1.15], [STAR2, 'star2', 0.01, 1.25]]) {
    const A = [0, st.R], B = [st.r * sin(18 * DEG), st.r * cos(18 * DEG)], len = hypot(B[0] - A[0], B[1] - A[1]), hh = abs(A[0] * (B[1] - A[1]) - A[1] * (B[0] - A[0])) / len, w = st.w, pr = [[w / 2 + 0.006, -0.004], [w / 2, h * 0.75], [w / 2 - 0.01, h], [0, h * 1.06], [-w / 2 + 0.01, h], [-w / 2, h * 0.75], [-w / 2 - 0.006, -0.004]], n = pr.length - 1, T = w + 0.03;
    const P = (s, t) => { const u = min(n - 1e-6, max(0, t / T * n)), i = floor(u), e = u - i, d = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * e, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * e, k = 1 + d / hh, q = s / len; return [(A[0] + (B[0] - A[0]) * q) * k, y, (A[1] + (B[1] - A[1]) * q) * k]; };
    const fld = (f, ctx) => { bronzeSkin(f, ctx, { verd: 0.45, glow: 0.14 }); const q = (ctx.t / T - 0.5) * T; FX.engrave(f, abs(abs(q) - w * 0.3), 0.005, 0.0022, 0, 0.6); FX.engrave(f, ctx.ed.seam, 0.005, 0.003, 0, 0.6); const dent = S(0.28, 0.5, FX.noise(ctx.s * 8 + 4, q * 20, 5)); f.d += 0.003 * dent; f.tone -= 0.12 * dent; };
    const inst = []; for (let k = 0; k < 10; k++) { const m = M.clone().multiply(rotY((18 + k * 36) * DEG)); inst.push(m, m.clone().multiply(mirX)); }
    L.push(grid({ id, tag: 'bronze', S: len, T, nu: id === 'star' ? 4 : 2, nv: n, P, field: fld, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'inner' }, dens: dn, rough: 0.45, inst }));
  }
  // the skull, its prongs, the horns
  const none = { s0: 'seam', s1: 'seam', t0: 'seam', t1: 'seam' };
  L.push(grid({ id: 'skull', tag: 'skull', S: SK.S, T: SK.T, nu: 54, nv: 44, P: (s, t) => skullP(s, t, SK.S, SK.T), field: skullField, edges: none, dens: 1.15, rough: 0.72, pal: 1, inst: [M_SK] }));
  L.push(grid({ id: 'prong', tag: 'skull', S: PR.S, T: PR.T, nu: 8, nv: 12, P: prongP, field: prongField, edges: none, dens: 1.1, rough: 0.72, pal: 1, inst: [M_SK, M_SK.clone().multiply(mirX)] }));
  L.push(grid({ id: 'horn', tag: 'skull', S: HSL, T: HT, nu: 60, nv: 9, P: hornP, flip: true, field: hornField, edges: none, dens: 0.86, rough: 0.6, pal: 2, inst: [M_HR, M_HR.clone().multiply(mirX)] }));
  // the long bone
  { const [ax, az] = BONE.a, [bx, bz] = BONE.b, m = M.clone().multiply(at((ax + bx) / 2, 0.05, (az + bz) / 2)).multiply(rotY(atan2(bx - ax, bz - az)));
    L.push(grid({ id: 'bone', tag: 'bone', S: LB.S, T: LB.L, nu: 8, nv: 16, P: lbP, field: lbField, edges: none, dens: 1.0, rough: 0.65, pal: 3, inst: [m] })); }
  // the bowl
  L.push(...lathe({ profile: BP, seg: 8, nu: 3, nv: 28, field: bowlField, place: M.clone().multiply(at(BOWL.x, 0.0, BOWL.z)).multiply(rotY(0.2)), id: 'bowl', tag: 'bowl', dens: 1.25, rough: 0.45, pal: 4, edges: { t0: 'inner', t1: 'inner' } }));
  return L;
}

export const SIZE = [2048, 2048], GROUND = 0, AO_FAR = 1.4, HI_STEP = 0.0023;
const hornW = sd => { const m = sd > 0 ? M_HR : M_HR.clone().multiply(mirX), out = []; for (let i = 0; i <= 60; i++) { const F = hornAt(i / 60); out.push([...W3(m, F), +(F[3] * KS).toFixed(4)]); } return out; };
// lines over the brow for the gold wires and the flowers (points just off the bone)
const onSkull = (deg, q, off = 0.008) => { let k = deg / 360; for (let i = 0; i < 12; i++) k -= (thOf(k) - deg * DEG) / (TAU * (1 + 0.5 * cos(k * TAU))); const s = k * SK.S, t = q * SK.T, p = skullP(s, t, SK.S, SK.T), e = 1e-3, a = skullP(s + e, t, SK.S, SK.T), b = skullP(s, t + e, SK.S, SK.T), u = a.map((v, i) => v - p[i]), w = b.map((v, i) => v - p[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n) || 1; return W3(M_SK, p.map((v, i) => v + n[i] / l * off)); };
const lineOn = (L, n = 10) => { const out = []; for (let i = 0; i <= n; i++) { const k = i / n * (L.length - 1), a = min(L.length - 2, floor(k)), t = k - a; out.push(onSkull(L[a][0] + (L[a + 1][0] - L[a][0]) * t, L[a][1] + (L[a + 1][1] - L[a][1]) * t)); } return out; };
const WEB = [[[95, 0.14], [140, 0.2], [180, 0.26], [225, 0.19], [265, 0.14]], [[118, 0.1], [160, 0.32], [180, 0.44], [205, 0.31], [242, 0.1]], [[100, 0.2], [150, 0.4], [182, 0.6], [212, 0.42], [262, 0.2]], [[180, 0.08], [172, 0.25], [186, 0.42], [180, 0.62]], [[140, 0.12], [190, 0.36], [214, 0.52]], [[222, 0.12], [168, 0.37], [146, 0.52]]].map(l => lineOn(l));
export const META = {
  web: WEB, brow: [[178, 0.2], [196, 0.27], [164, 0.255], [205, 0.17], [150, 0.17]].map(([d, q]) => onSkull(d, q, 0.012)), poll: W3(M_SK, [0, 0.05, 0.04]),
  mSlab: M.toArray(), R, AP, HS, yc: YC, pitch: PITCH, roll: ROLL, bury: BURY, bowl: BOWL, dish: DISH, bone: BONE, bundle: BUNDLE, nose: NOSE,
  mSkull: M_SK.toArray(), hornR: hornW(1), hornL: hornW(-1),
};
