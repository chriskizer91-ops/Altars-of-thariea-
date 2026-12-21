// A06 · The Reaping Hearth (Harvest Downs), after Chris's painting and his four turned views. A squat round base of
// pale chalk stone with a gold blind arcade; on it one great thick millstone, its rim left rough from the hammer, its
// top smooth and wet with a gold ten-sided ring and a gold ten-pointed star, and off the centre, towards the back, a
// sunk fire hollow with a kerb of small stones. Behind it a heavy timber frame. Round it crazy paving.
// The atlas also carries everything whose skin matters most: the timbers' grain, the two great scythes and the hung
// sickles, the embroidered runner and the drapes, the straw of the sheaves and of the seated figure, the crock, the
// brass vase, the loaf and the apples. Each has its own palette (see LOOK.pals in ../altars/reaping.js).
import * as THREE from 'three';
import { FX, face, strip, lathe, slab, plain, all, grounded, ngonInside, circlePts, at, rotY, rotX, rotZ, sc, mirX, mirZ, DEG, IDENT } from './shapes.js';
import { hash3 } from '../../altars2/bake/noise.js';
const { abs, hypot, max, min, sin, cos, atan2, PI, floor, ceil, round, sqrt, pow } = Math;
const { fbm, noise, cells, ridge, sst, clamp } = FX;
const TAU = PI * 2;

// the ten palettes, by number
export const PAL = { twine: 10, soot: 11, stone: 0, flag: 1, wood: 2, steel: 3, cloth: 4, straw: 5, crock: 6, brass: 7, bread: 8, apple: 9 };
export const B = {
  R: 1.75, yT: 1.0, yU: 0.67, base: 1.37,
  fire: { x: 0, z: -0.56, r: 0.45, kerb: 0.52, y: 0.8 },
  star: { z: 0.46, R: 0.94, ring: 1.0 },
  post: { x: 1.76, z: -1.56, w: 0.32, y1: 2.9 }, beam: { y: 2.48, z: -1.48, h: 0.27, L: 2.3 },
  scy: { z: -1.2, head: [-0.36, 2.99], foot: [0.79, 1.02] },
  runner: { a: -34 * DEG, w: 0.54, r0: 0.78, hang: 0.62 },
  drape: { x: -1.5, w: 0.42 },
  sheaf: { x: -1.5, z: 0.95, s: 1 }, sheafT: { x: -0.74, z: -1.16, s: 0.92 }, lying: { x: 1.3, z: 0.5, s: 0.62, yaw: 0 },
  doll: { x: 1.03, z: -0.52, yaw: -0.24 },
  crock: { x: -1.02, z: -0.64, r: 0.235 }, vase: { x: -0.42, z: -1.2 }, loaf: { x: -0.8, z: 0.3, yaw: 0.25 },
  apples: [[-1.24, 0.12, 0.065], [-1.1, 0.26, 0.062], [-1.3, 0.34, 0.06], [-1.13, 0.47, 0.066]],
  flagR: 3.02,
};

// ------------------------------------------------------------------ small helpers
const multi = (list, places) => { for (const c of list) c.inst = places.flatMap(P => c.inst.map(m => P.clone().multiply(m))); return list; };
const spin = (n, off = 0) => Array.from({ length: n }, (_, k) => rotY(off + k * TAU / n));
// a smooth curve through points, looked up fast: at(u) -> [x, y, tx, ty] (u 0..1 by length)
function curve2(pts, N = 160) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'), P = c.getSpacedPoints(N), len = c.getLength();
  const T = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(N, i + 1)], l = hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; });
  const f = u => { const q = clamp(u) * N, i = min(N - 1, floor(q)), k = q - i, a = P[i], b = P[i + 1]; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, T[i][0] + (T[i + 1][0] - T[i][0]) * k, T[i][1] + (T[i + 1][1] - T[i][1]) * k]; };
  f.len = len; return f;
}
// a round bar along a flat curve; rad(u) its radius. s runs round it, t along it
function bar(id, pts, rad, o = {}) {
  const c = curve2(pts), R0 = o.R || rad(0), S = TAU * R0;
  const P = (s, t) => { const u = t / c.len, a = s / R0, [x, y, tx, ty] = c(u), r = rad(clamp(u)), sq = o.square ? o.square(a) : 1, n = cos(a) * r * sq, z = sin(a) * r * sq; return [x - ty * n, y + tx * n, z]; };
  return strip({ id, tag: o.tag || 'wood', S, T: c.len, nu: o.nu || 7, nv: o.nv || 12, P, field: o.field, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'inner' }, dens: o.dens ?? 0.9, rough: o.rough ?? 0.7, pal: o.pal ?? PAL.wood, place: o.place, inst: o.inst });
}
// gold band standing a hair proud of the stone, hammered and a little worn. dist: metres to its middle line
function goldBand(f, dist, w, glow = 0.5, p = [0, 0, 0], h = 0.0035) {
  const q = w / 2; if (dist > q + 0.006) return;
  const ins = sst(q + 0.0008, q - 0.0012, dist), lip = sst(0.005, 0, abs(dist - q - 0.0015));
  f.ink *= 1 - 0.55 * lip * (1 - ins); f.d = f.d * (1 - ins) + ins * (-h * sst(q, q - 0.006, dist) + 0.0012 * fbm(p[0] * 60, p[1] * 60, p[2] * 60, 2)) + 0.003 * lip * (1 - ins);
  f.metal = max(f.metal, ins); f.glow = max(f.glow, ins * glow); if (ins > 0) f.tone = f.tone * (1 - ins) + ins * (0.5 + 0.42 * fbm(p[0] * 9, p[1] * 9 + 3, p[2] * 9, 3) + 0.25 * sst(q - 0.004, q, dist)); f.moss *= 1 - ins;
}
// chalk broken with a hammer: broad lumps, thin ledges where flakes have come away, pocks, and only here and there a
// split running through
function hewn(f, p, seed, k = 1, fr = 8) {
  const [x, y, z] = p, q = fr / 8, lo = fbm(x * 4.2 * q + seed, y * 5.5 * q, z * 4.2 * q, 3), wx = 0.35 * noise(x * 11, y * 11 + seed, z * 11);
  // two sizes of broken face: tilted flats that meet at uneven arrises (the higher of several slanting planes wins)
  const jag = 0.16 * noise(x * 26, y * 26 + seed, z * 26) + 0.08 * noise(x * 60, y * 60, z * 60 + seed), face_ = (fr_, amp) => { const X = (x + 0.02 * wx) * fr_ + seed * 1.7 + jag, Y = y * fr_ * 1.25 + jag, Z = z * fr_ - jag; let h = -9, h2 = -9, id = 0; const xi = floor(X), yi = floor(Y), zi = floor(Z);
    for (let k0 = -1; k0 <= 1; k0++) for (let j0 = -1; j0 <= 1; j0++) for (let i0 = -1; i0 <= 1; i0++) { const cx = xi + i0, cy = yi + j0, cz = zi + k0, r1 = hash3(cx, cy, cz), r2 = hash3(cx + 31, cy, cz), r3 = hash3(cx, cy + 57, cz), dx = X - cx - r1, dy = Y - cy - r2, dz = Z - cz - r3, v = 0.75 * r1 - 0.85 * (dx * dx + dy * dy + dz * dz) + (r2 - 0.5) * dx * 1.1 + (r3 - 0.5) * dy * 1.1 + (r1 - 0.5) * dz * 1.1; if (v > h) { h2 = h; h = v; id = r3; } else if (v > h2) h2 = v; }
    return [amp * (0.55 - h), h - h2, id]; };
  const A1 = face_(6.5 * q, 0.017), A2 = face_(17 * q, 0.0055), m = sst(-0.3, 0.2, fbm(x * 2.6, y * 2.6 + seed, z * 2.6, 2));
  f.d += k * (0.012 * (0.5 - 0.5 * lo) + max(0, A1[0]) + max(0, A2[0]) * m + 0.0028 * (0.5 + 0.5 * fbm(x * 40, y * 40, z * 40, 3)));
  f.tone += k * (0.09 * (A1[2] - 0.5) + 0.05 * (A2[2] - 0.5) * m + 0.12 * lo + 0.05 * sst(0.1, 0, A1[1])); f.ink *= 1 - k * 0.16 * sst(0.06, 0, A1[1]) * m;
  const c = cells(x * 30 + seed, y * 30, z * 30), pk = sst(0.34, 0.12, c[0]) * sst(0.0, 0.3, noise(x * 9, y * 9 + seed, z * 9)); f.d += 0.004 * k * pk; f.ink *= 1 - 0.4 * pk; f.tone -= 0.08 * pk;
  const w = 0.5 * noise(x * 3, y * 3 + seed, z * 3) + 0.22 * noise(x * 13, y * 13, z * 13 + seed), cr = ridge(x * 2.4 + w + seed, y * 1.5 + w, z * 2.4, 0.028) * sst(-0.05, 0.2, noise(x * 1.7, y * 1.7, z * 1.7 + seed)); f.d += 0.009 * cr * k; f.ink *= 1 - 0.65 * cr; f.tone -= 0.1 * cr;
}
// the chalk's own look: warm-pink and grey clouds, brown flecks, white grains, dark drip stains
function chalk(f, ctx, o = {}) {
  FX.stone(f, ctx, { seed: o.seed || 1, tone: o.tone ?? 0.6, var: 0.95, grain: 0.42, rough: 0.0008, pits: 34, cracks: o.cracks ?? 0.7, wear: o.wear ?? 1.4, moss: o.moss ?? 0.3, joint: o.joint, mossOpen: o.mossOpen });
  const [x, y, z] = ctx.p, n = fbm(x * 26, y * 26, z * 26 + 4, 3); f.tone -= 0.22 * sst(0.02, 0.42, fbm(x * 4.3, y * 4.3 + (o.seed || 1), z * 4.3, 4)) + 0.07 * sst(0.1, 0.4, fbm(x * 13, y * 13, z * 13 + 8, 3)); f.tone -= 0.16 * sst(0.2, 0.5, n) - 0.1 * sst(0.25, 0.55, fbm(x * 40 + 9, y * 40, z * 40, 2));
}
const ellD = (x, y, a, b) => (hypot(x / a, y / b) - 1) * min(a, b);
// a wheat ear along +y from (0, 0): stalk, grains either side, whiskers
function wheatD(x, y, len, g0 = 0.45, fat = 1) {
  const stalk = FX.segD(x, y, 0, 0, 0, len * 0.94), a0 = len * g0, gn = 6, gs = (len * 0.95 - a0) / gn; let gr = 9, aw = 9;
  if (abs(x) < len * 0.3 && y > a0 - len * 0.1) for (let k = 0; k < gn; k++) for (const sd of [-1, 1]) {
    const cy = a0 + (k + (sd > 0 ? 0.5 : 0)) * gs, cx = sd * len * 0.045 * fat, a = -sd * 0.5, ca = cos(a), sa = sin(a), qx = (x - cx) * ca + (y - cy) * sa, qy = -(x - cx) * sa + (y - cy) * ca;
    gr = min(gr, ellD(qx, qy, len * 0.034 * fat, len * 0.07)); if (k > 1) aw = min(aw, FX.segD(x, y, cx, cy, cx + sd * len * 0.11, cy + len * 0.2));
  }
  return { stalk, gr, aw };
}
// a sheaf sewn in gold thread: ears fanned over a tie. (x, y) from its foot, h its height
function sewnSheaf(f, x, y, h, p) {
  let sk = 9, gr = 9, aw = 9;
  for (const [an, ln] of [[-0.62, 0.74], [-0.32, 0.92], [0, 1], [0.32, 0.92], [0.62, 0.74]]) {
    const yy = y - h * 0.24, ca = cos(an), sa = sin(an), w = wheatD(x * ca - yy * sa, x * sa + yy * ca, h * 0.76 * ln, 0.42, 1.0); sk = min(sk, w.stalk); gr = min(gr, w.gr); aw = min(aw, w.aw);
    sk = min(sk, FX.segD(x, y, 0, h * 0.24, an * h * 0.34, 0));
  }
  const th = 0.6 + 0.4 * sin((x + y) * 900), put = (d, w) => { const k = sst(w + 0.0012, w - 0.0006, d); if (k > 0) { f.metal = max(f.metal, k); f.d -= 0.0016 * k * (0.6 + 0.4 * th); f.tone = f.tone * (1 - k) + k * (0.35 + 0.5 * th); f.glow = max(f.glow, 0.25 * k); } };
  put(sk, 0.0026); put(gr + 0.0008, 0); put(aw, 0.0009); put(max(abs(x) - h * 0.05, abs(y - h * 0.24) - h * 0.025), 0);
}

// ------------------------------------------------------------------ the millstone's lumpy round: five equal parts
// how far out the rim stands at angle a (from +z towards +x) and height y; the same every fifth of the way round
const rimR = (a, y) => { const q = a * 5, n = 0.55 * noise(cos(q) * 1.5 + 3, y * 3.4, sin(q) * 1.5) + 0.45 * noise(cos(q) * 3.1, y * 7 + 2, sin(q) * 3.1 + 5); return B.R - 0.02 + 0.034 * n; };
const baseR = (a, y) => { const q = a * 5, n = noise(cos(q) * 1.7 + 11, y * 3, sin(q) * 1.7); return B.base + 0.02 * n + 0.035 * sst(0.16, 0, y); };

// ------------------------------------------------------------------ wood, steel, cloth, straw
function woodF(seed, o = {}) {
  return (f, ctx) => {
    const [x, y, z] = ctx.p, t = ctx.t, a = o.cross ? o.cross(x, y, z) : [x, z];
    const wv = 0.02 * noise(a[0] * 4 + seed, t * 1.3, a[1] * 4), g = fbm((a[0] + wv) * 42 + seed, t * 1.7, (a[1] + wv) * 42, 3), g2 = noise((a[0] + wv) * 130, t * 4 + seed, a[1] * 130);
    f.tone = 0.42 + 0.34 * g + 0.12 * g2 + 0.12 * fbm(x * 3, y * 3, z * 3 + seed, 2); f.d = 0.0022 * (0.5 - 0.5 * g) + 0.0008 * (0.5 - g2 * 0.5);
    // long checks opened by the weather, and an axe's flat strokes
    const cr = ridge((a[0] + wv) * 11 + seed, t * 0.75, (a[1] + wv) * 11, 0.055) * sst(0.0, 0.3, fbm(x * 2 + seed, t * 1.1, z * 2, 2)); f.d += (o.check ?? 0.009) * cr; f.ink *= 1 - 0.75 * cr; f.tone -= 0.25 * cr;
    const fine = ridge((a[0] + wv) * 34, t * 1.5 + seed, a[1] * 34, 0.07); f.d += 0.0018 * fine; f.ink *= 1 - 0.35 * fine;
    if (o.adze) { const q = t / o.adze + 0.6 * noise(a[0] * 3, t * 2, a[1] * 3 + seed), e = abs(q - round(q)); f.d += 0.004 * (1 - 4 * e * e) * 0.5; f.ink *= 1 - 0.25 * sst(0.06, 0, e); f.tone += 0.07 * sst(0.1, 0.02, e); }
    if (o.knots) for (const [ks, kt, r] of o.knots) { const d = hypot(ctx.s - ks, (t - kt) * 0.6); if (d < r * 2.5) { f.tone += 0.1 * sin(d * 420) * sst(r * 2.5, r, d) - 0.2 * sst(r, r * 0.4, d); f.d += 0.004 * sst(r * 0.6, 0, d); f.ink *= 1 - 0.5 * sst(r * 0.5, 0, d); } }
    if (o.edge) { const e = o.edge(ctx); f.tone += 0.22 * e; f.d += 0.004 * e * (0.5 + 0.5 * noise(x * 14, y * 14, z * 14)); }
    if (o.foot) { const k = sst(0.35, 0, y); f.tone -= 0.12 * k; f.moss = max(f.moss, k * sst(-0.1, 0.3, fbm(x * 9, y * 9, z * 9 + seed, 2))); }
  };
}
// end grain: rings and splits from the middle
const endF = seed => (f, ctx) => { const r = hypot(ctx.s, ctx.t), a = atan2(ctx.s, ctx.t), rr = r + 0.012 * fbm(ctx.s * 9 + seed, ctx.t * 9, 1, 2); f.tone = 0.46 + 0.16 * sin(rr * 420) + 0.1 * noise(ctx.s * 60, ctx.t * 60, seed); f.d = 0.0015 * (0.5 + 0.5 * sin(rr * 420));
  const k = ridge(a * 1.6 + seed, r * 2, seed, 0.05) * sst(0.01, 0.05, r); f.d += 0.008 * k; f.ink *= 1 - 0.7 * k; f.tone -= 0.2 * k + 0.1 * sst(0.03, 0, ctx.ed.edge); };
// a forged blade: t = 0 at the spine, 1 at the edge (as a share of the width)
const bladeF = (len, T, seed) => (f, ctx) => {
  const v = ctx.t / T, s = ctx.s, n = fbm(s * 9 + seed, v * 3, seed, 3), n2 = fbm(s * 40, v * 9, seed + 3, 3), h = cells(s * 26 + seed, v * 5, 1)[0];
  f.tone = 0.42 + 0.3 * n + 0.14 * n2 + 0.1 * (0.5 - h); f.d = 0.0016 * h + 0.0009 * n2;
  const rust = sst(0.05, 0.4, fbm(s * 7, v * 4 + seed, 7, 3)) * sst(0.85, 0.45, v); f.moss = 0.8 * rust; f.d += 0.0008 * rust;
  const e = sst(0.76, 0.84, v + 0.03 * noise(s * 12, 2, seed)); f.metal = max(f.metal, e); f.tone = f.tone * (1 - e) + e * (0.55 + 0.35 * noise(s * 70, v * 6, 3)); f.moss *= 1 - e; f.d += 0.002 * e;
  FX.engrave(f, abs(v - 0.2) * T, 0.006, 0.0025, 0, 0.5);
  const k = s / 0.13, j = abs(k - round(k)) * 0.13; if (v > 0.2 && v < 0.76 && s > 0.1) FX.engrave(f, j + abs(v - 0.44) * 0.004, 0.004, 0.0014, 0, 0.45); // the smith's fold marks
  for (let i = 0; i < 5; i++) { const cs = len * (0.12 + 0.15 * i); FX.engrave(f, FX.starD(s - cs, (v - 0.44) * T, T * 0.13, T * 0.055, 10), 0.003, 0.0012, 0, 0.3); }
  const nick = sst(0.93, 1, v) * sst(0.25, 0.45, noise(s * 30 + seed, 5, 5)); f.d += 0.004 * nick; f.tone -= 0.3 * nick;
};
const clothF = (seed, o = {}) => (f, ctx) => {
  const { s, t } = ctx, wv = sin(s * 1500) * sin(t * 1500), n = fbm(s * 7 + seed, t * 5, seed, 3);
  f.tone = 0.46 + 0.22 * n + 0.05 * wv + (o.fold ? 0.16 * o.fold(s, t) : 0); f.d = 0.0004 * (1 - wv) + 0.0012 * fbm(s * 16, t * 9 + seed, 2, 2);
  const slub = noise(s * 260, t * 9, seed); f.tone += 0.05 * slub; f.moss = 0;
};
const gilt = (f, dist, w, s) => { const k = sst(w / 2 + 0.0008, w / 2 - 0.0008, dist); if (k <= 0) return; const th = 0.5 + 0.5 * sin(s * 700); f.metal = max(f.metal, k); f.tone = f.tone * (1 - k) + k * (0.35 + 0.45 * th); f.d -= 0.0014 * k * (0.5 + 0.5 * th); f.glow = max(f.glow, 0.3 * k); };
// straw laid along t: N strands round the piece's S metres
function strawF(S, N, seed, o = {}) {
  const pitch = S / N;
  return (f, ctx) => {
    const [x, y, z] = ctx.p; let best = 9, tone = 0, dep = 0;
    for (let L = 0; L < 2; L++) { // two layers: the under one shows between the strands of the upper
      const q = ctx.s / pitch + L * 0.5 + (o.wob ?? 0.5) * noise(x * 7 + L * 9, ctx.t * 2.6 + seed, z * 7), i = ((floor(q) % N) + N) % N, fr = q - floor(q) - 0.5, len = 0.24 + 0.3 * hash3(i, L, seed), jt = ctx.t / len + hash3(i, 7, seed + L), sg = floor(jt), h2 = hash3(i, sg, seed + 5 + L);
      if (L === 0 && h2 < 0.16) continue; const c = sqrt(max(0, 1 - 4 * fr * fr)), d = (L ? 0.005 : 0) + pitch * 0.45 * (1 - c); if (d < best) { best = d; dep = d; tone = 0.36 + 0.5 * hash3(i, sg, seed + 9) + 0.1 * c - 0.2 * L - 0.12 * sst(0.3, 0.5, abs(fr)); const nd = abs(jt - sg - 0.5) * len; if (nd < 0.004) tone -= 0.14; }
    }
    f.d = dep; f.tone = tone + 0.12 * fbm(x * 6, y * 6, z * 6 + seed, 2); f.ink = 1 - 0.55 * sst(0.0015, 0.006, dep);
  };
}
// a wound cord across the straw between t0 and t1 (metal = the cord's colour): twine or red wool
function cord(f, t, t0, t1, s, rows, slope = 0.12) {
  if (t < t0 || t > t1) return; const h = (t1 - t0) / rows, q = (t - t0) / h + slope * sin(s * 34), fr = q - floor(q) - 0.5, c = sqrt(max(0, 1 - 4 * fr * fr)), tw = 0.5 + 0.5 * sin((s * 1.0 + (t - t0) * 1.4) * 900);
  f.d = -0.004 * c + 0.0012 * tw; f.moss = 1; f.tone = 0.3 + 0.5 * c + 0.2 * tw; f.ink = 0.45 + 0.55 * c; f.metal = 0;
}

export function charts() {
  const L = [];
  const F = B.fire, T = B;
  // ================================================================ the paving: broken flags, each one its own stone
  { let s = 77; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const seeds = []; for (const [r, n, keep, off] of [[1.0, 7, 0, 0.1], [1.82, 12, 1, 0.28], [2.42, 16, 1, 0], [2.92, 19, 1, 0.2], [3.5, 22, 0, 0.1]]) for (let k = 0; k < n; k++) { const a = (k + off + (R() - 0.5) * 0.62) / n * TAU, q = r + (R() - 0.5) * 0.42; seeds.push([sin(a) * q, cos(a) * q, keep]); }
    seeds.forEach(([x, z, keep], i) => {
      if (!keep) return; const rr = hypot(x, z), ang = atan2(x, z) / DEG;
      if (rr > 2.62 && R() < 0.34) return;                                     // a few of the outer ones are gone to grass
      let poly = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]].map(([a, b]) => [x + a, z + b]);
      seeds.forEach(([X, Z], j) => { if (j === i) return; const nx = X - x, nz = Z - z, l = hypot(nx, nz), c = (nx / l) * (x + X) / 2 + (nz / l) * (z + Z) / 2 - (0.014 + 0.016 * R()); const out = [];
        for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = p[0] * nx / l + p[1] * nz / l - c, dq = q[0] * nx / l + q[1] * nz / l - c; if (dp <= 0) out.push(p); if ((dp < 0) !== (dq < 0)) { const u = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } } poly = out; });
      // keep inside the paving's edge, break the straight sides, knock off the corners
      poly = poly.map(([a, b]) => { const r = hypot(a, b), m = min(1, T.flagR / r); return [a * m, b * m]; });
      const pts = []; for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], l = hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.05) continue; const nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, c = min(0.06, l * 0.22) * (0.4 + R()) / l, m = Math.max(1, round(l / 0.23));
        for (let i0 = 0; i0 <= m; i0++) { const u = c + (1 - 2 * c) * i0 / m, j = (i0 && i0 < m ? 1 : 0.4) * (R() - 0.35) * 0.035, sg = nx * (x - p[0]) + nz * (z - p[1]) > 0 ? 1 : -1; pts.push([p[0] + (q[0] - p[0]) * u + nx * j * sg, p[1] + (q[1] - p[1]) * u + nz * j * sg]); } }
      let o = pts.map(([a, b]) => [a - x, -(b - z)]), A = 0; for (let k = 0; k < o.length; k++) { const p = o[k], q = o[(k + 1) % o.length]; A += p[0] * q[1] - q[0] * p[1]; } if (A < 0) o = o.reverse();
      const h = 0.03 + 0.022 * R(), tn = 0.42 + 0.2 * R(), tl = (R() - 0.5) * 0.03, tl2 = (R() - 0.5) * 0.03;
      const flagF = (f, ctx) => { chalk(f, ctx, { seed: 20 + i, tone: tn, wear: 0, moss: 0.9, mossOpen: 0.3, cracks: 1.0 }); const [px, , pz] = [ctx.s + x, 0, z - ctx.t], lm = fbm(px * 5, i, pz * 5, 3); f.d += 0.008 * (0.5 + 0.5 * lm); hewn(f, [px, i * 0.7, pz], 6, 0.5, 6); { const e = sst(0.09, 0, ctx.ed.edge + 0.05 * noise(px * 11, 3, pz * 11)); f.d += 0.012 * e * e; f.tone -= 0.06 * e; f.tone += 0.12 * fbm(px * 2.2, 5, pz * 2.2, 3); }
        f.moss = max(f.moss, sst(0.045, 0.0, ctx.ed.edge) * sst(-0.25, 0.25, fbm(px * 7, 2, pz * 7, 2)) * 0.95); };
      const pl = at(x, 0, z).multiply(rotX(-PI / 2 + tl)).multiply(rotY(tl2));
      L.push(...slab({ outline: o, z0: -0.03, z1: h, back: false, smooth: true, sub: 0, id: 'fg' + i, tag: 'flags', pal: PAL.flag, dens: rr < 2.1 ? 0.56 : 0.46, sideDens: 0.3, rough: 0.36, place: pl, front: flagF, side: (f, ctx) => { chalk(f, ctx, { seed: 40 + i, tone: tn - 0.1, moss: 0.9, mossOpen: 0.7 }); } }));
      void ang;
    }); }

  // ================================================================ the base: a squat drum, a gold blind arcade
  const nB = 20, wA = TAU * T.base / nB, S5 = TAU * T.base / 5, Hb = T.yU + 0.01, SP = 0.235, AC = 0.13, YF = 0.13;
  const baseF = (f, ctx) => {
    const { s, t } = ctx; chalk(f, ctx, { seed: 5, tone: 0.56, moss: 0.35, joint: 0.004, wear: 0.4 }); hewn(f, ctx.p, 3, 0.62, 7);
    const x = s - (floor(s / wA) + 0.5) * wA, hw = wA / 2, rho = hw + AC, y = t - SP;
    const p = ctx.p; let d = 9;
    if (y >= 0) d = abs(max(hypot(x - AC * -1, y), hypot(x + AC * -1, y)) - rho); else if (t > YF) d = hw - abs(x);
    // sunk a touch inside each arch, so the arcade reads as carved
    const inn = y >= 0 ? rho - max(hypot(x + AC, y), hypot(x - AC, y)) : hw - abs(x); f.d += 0.006 * sst(0.02, 0.035, inn) * sst(YF - 0.05, YF + 0.05, t);
    goldBand(f, d, 0.033, 0.42, p, 0.005);
    // the arrow foot of every gold pillar, a small boss where the arches spring
    const fx = hw - abs(x), fy = t - YF + 0.005; goldBand(f, max(0, abs(fx) * 1.0 + abs(fy) * 0.62 - 0.018), 0.012, 0.42, p, 0.006);
    const stain = sst(0.12, 0.5, fbm(s * 6, t * 0.8, 3, 3)) * sst(0.1, 0.6, t); f.tone -= 0.12 * stain * (1 - f.metal);
    grounded(0, 0.2, 5)(f, ctx); f.ink *= 1 - 0.35 * sst(0.1, 0, Hb - t) * (1 - f.metal * 0.5);
  };
  L.push(...strip({ id: 'bs', tag: 'table', S: S5, T: Hb, nu: 10, nv: 3, P: (s, t) => { const a = (s - S5 / 2) / T.base, r = baseR(a, t); return [sin(a) * r, t, cos(a) * r]; }, field: baseF, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'inner' }, dens: 1.15, rough: 0.72, inst: spin(5) }));

  // ================================================================ the millstone: rim, underside, top
  const SR = TAU * T.R / 5, prof = [[-0.055, 0], [-0.012, 0.028], [0, 0.07], [0, 0.2], [-0.002, 0.285], [-0.014, 0.318], [-0.032, 0.33]], cum = [0]; for (let i = 1; i < prof.length; i++) cum.push(cum[i - 1] + hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1])); const TR = cum[cum.length - 1];
  const profAt = t => { let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const u = clamp((t - cum[i - 1]) / (cum[i] - cum[i - 1])); return [prof[i - 1][0] + (prof[i][0] - prof[i - 1][0]) * u, prof[i - 1][1] + (prof[i][1] - prof[i - 1][1]) * u]; };
  const rimP = (s, t) => { const a = (s - SR / 2) / T.R, [dr, dy] = profAt(t), r = rimR(a, T.yU + dy) + dr; return [sin(a) * r, T.yU + dy, cos(a) * r]; };
  const rimF = (f, ctx) => { chalk(f, ctx, { seed: 8, tone: 0.6, wear: 0.8, joint: 0.006, moss: 0.15 }); hewn(f, ctx.p, 9, 1.15, 7.5);
    const g = ctx.t / TR; f.tone += 0.14 * sst(0.8, 0.98, g) * (0.6 + 0.6 * noise(ctx.s * 22, 3, 3)); f.d += 0.014 * sst(0.78, 0.97, g) * pow(max(0, noise(ctx.s * 9, 7, 2)), 0.7);
    const drip = sst(0.15, 0.45, fbm(ctx.s * 13, ctx.t * 1.0, 8, 3)); f.tone -= 0.2 * drip * sst(1, 0.75, g); f.tone -= 0.14 * sst(0.25, 0, g); };
  L.push(...strip({ id: 'rm', tag: 'table', S: SR, T: TR, nu: 16, nv: 7, P: rimP, field: rimF, edges: { s0: 'seam', s1: 'seam', t0: 'edge', t1: 'edge' }, dens: 1.2, rough: 0.66, inst: spin(5) }));
  L.push(...lathe({ profile: [[T.base - 0.05, T.yU], [T.R - 0.07, T.yU]], seg: 5, nu: 16, nv: 1, id: 'un', tag: 'table', dens: 0.25, edges: { t0: 'inner', t1: 'edge' }, field: (f, ctx) => { chalk(f, ctx, { seed: 12, tone: 0.4, moss: 0.3 }); hewn(f, ctx.p, 5, 0.8); } }));
  const rimTop = []; for (let k = 0; k < 80; k++) { const a = -k / 80 * TAU, p = rimP(((((a % (TAU / 5)) + TAU / 5 + TAU / 10) % (TAU / 5))) * T.R, TR), r = hypot(p[0], p[2]); rimTop.push([sin(a) * r, -cos(a) * r]); }
  const S0 = T.star, topF = (f, ctx) => {
    const { s, t } = ctx, x = s, z = -t, r = hypot(x, z), p = ctx.p;
    chalk(f, ctx, { seed: 14, tone: 0.6, wear: 1.1, moss: 0.1, cracks: 0.75 });
    f.d += 0.0035 * (0.5 + 0.5 * fbm(x * 5, 2, z * 5, 3)); { const c = cells(x * 9 + 0.2 * noise(x * 6, 1, z * 6), 3, z * 9); f.d += 0.0022 * c[0] * c[0] * sst(0.9, 1.5, r); f.ink *= 1 - 0.18 * sst(0.1, 0, c[1] - c[0]) * sst(0.8, 1.4, r); }
    // the millstone was built up of great wedges: four joints, a few shorter ones near the rim
    for (const [a, r0] of [[0, 1.44], [90, 0], [-90, 0], [36, 1.45], [-36, 1.45], [72, 1.5], [-108, 1.45], [108, 1.45], [144, 1.45], [-144, 1.45], [180, 0.4]]) { const sa = sin(a * DEG), ca = cos(a * DEG), al = x * sa + z * ca; if (al > r0 && al > 0) FX.joint(f, abs(x * ca - z * sa + 0.006 * noise(al * 7, a, 1)), 0.0035, 0.2, p); }
    const yy = z - S0.z, sd = FX.starD(x, yy, S0.R, S0.R * 0.56, 10, 0), rg = ngonInside(10, S0.ring, x, -yy);
    f.tone += 0.04 * sst(0, 0.05, rg);
    goldBand(f, abs(sd), 0.03, 0.55, p, 0.002); goldBand(f, abs(rg - 0.012), 0.032, 0.55, p, 0.002);
    FX.engrave(f, abs(sd + 0.045), 0.005, 0.0014, 0.1); FX.engrave(f, abs(rg + 0.035), 0.006, 0.0014, 0.05);
    // soot round the fire, fading out in tongues towards the front
    const fr = hypot(x - F.x, z - F.z), so = sst(0.82, 0.5, fr + 0.16 * fbm(x * 7, z * 7, 3, 3)); f.tone -= 0.3 * so; f.metal *= 1 - 0.3 * so;
  };
  L.push(...face({ id: 'tp', tag: 'table', outer: rimTop, holes: [circlePts(F.kerb, F.x, -F.z, 32)], holeEdges: 'inner', frame: { o: [0, T.yT, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: topF, sub: 1, dens: 1.08, rough: 0.4 }));
  // the fire hollow and its kerb of ten small stones
  const hollow = (f, ctx) => {
    const [px, y, pz] = ctx.p, r = hypot(px, pz); chalk(f, { ...ctx, p: [px + 3, y, pz] }, { seed: 16, tone: 0.72, moss: 0, wear: 0.6, cracks: 1.1 }); hewn(f, [px, y * 2, pz], 2, 0.4, 10);
    const n10 = TAU * F.kerb / 20, j = abs(ctx.s - (floor(ctx.s / n10) + 0.5) * n10); if (r > F.r - 0.03) FX.joint(f, n10 / 2 - j, 0.005, 0, ctx.p);
    f.tone -= 0.62 * sst(F.r + 0.03, F.r - 0.05, r + 0.03 * noise(px * 15, y * 15, pz * 15)); f.ink *= 1 - 0.45 * sst(F.r, F.r - 0.05, r); if (r < F.r - 0.04) { FX.joint(f, abs(y - (T.yT - 0.09)), 0.005, 0, ctx.p); const g = fbm(px * 12, pz * 12, 5, 3); f.glow = max(f.glow, 0.7 * sst(-0.05, 0.3, g) * sst(0.4, 0.12, r)); }
  };
  L.push(...lathe({ profile: [[F.kerb, T.yT - 0.004], [F.kerb - 0.006, T.yT + 0.022], [F.r + 0.012, T.yT + 0.024], [F.r, T.yT + 0.008], [F.r - 0.02, T.yT - 0.1], [F.r - 0.06, F.y + 0.02], [F.r - 0.16, F.y], [0.001, F.y - 0.005]], seg: 5, nu: 5, nv: 8, id: 'fh', tag: 'table', pal: PAL.soot, dens: 0.95, rough: 0.6, edges: { t0: 'inner', t1: 'seam' }, field: hollow, place: at(F.x, 0, F.z) }));

  // ================================================================ the timber frame
  const PO = T.post, BE = T.beam, hwp = PO.w / 2, sq = (a, h) => { const c = abs(cos(a)), s = abs(sin(a)); return h / pow(pow(c, 9) + pow(s, 9), 1 / 9); };
  const timber = (id, h, len, seed, o) => { const Sx = TAU * h * 1.22, P = (s, t) => { const a = s / (h * 1.22) - PI, q = sq(a, h) * (1 + 0.055 * noise(cos(a) * 1.4 + seed, t * 1.5, sin(a) * 1.4)) * (1 - 0.06 * sst(len - 0.03, len, t)); return [sin(a) * q + 0.012 * noise(seed, t * 0.9, 1), t, cos(a) * q]; };
    return strip({ id, tag: 'frame', S: Sx, T: len, nu: 12, nv: o.nv, P, pal: PAL.wood, rough: 0.62, dens: o.dens, edges: { s0: 'seam', s1: 'seam', t0: 'inner', t1: 'edge' }, field: woodF(seed, { ...o, edge: ctx => { const a = ctx.s / (h * 1.22), m = abs(((a / (PI / 2)) % 1 + 1) % 1 - 0.5); return sst(0.08, 0.0, m) * (0.5 + 0.5 * noise(ctx.s * 20, ctx.t * 6, seed)); } }) }); };
  const posts = [at(-PO.x, 0, PO.z), at(PO.x, 0, PO.z).multiply(rotY(PI / 2))];
  L.push(...multi(timber('ps', hwp, PO.y1, 3, { nv: 9, dens: 0.72, adze: 0.21, foot: 1, check: 0.013, knots: [[0.3, 1.2, 0.022], [0.75, 2.1, 0.02], [0.62, 0.8, 0.018], [0.68, 1.75, 0.016]] }), posts));
  const capOut = h => { const P = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, q = sq(a, h) * 0.94; P.push([cos(a) * q, sin(a) * q]); } return P; };
  const capF = endF(2);
  L.push(...multi(face({ id: 'pe', tag: 'frame', outer: capOut(hwp), frame: { o: [0, PO.y1, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: capF, pal: PAL.wood, sub: 0, dens: 0.6, rough: 0.7 }), posts));
  const beamAt = [at(0, BE.y, BE.z).multiply(rotZ(-PI / 2)), at(0, BE.y, BE.z).multiply(rotY(PI)).multiply(rotZ(-PI / 2))];
  L.push(...multi(timber('bm', BE.h / 2, BE.L, 8, { nv: 7, dens: 0.8, adze: 0.26, check: 0.013, knots: [[0.45, 0.6, 0.02], [0.42, 1.5, 0.018], [0.6, 1.1, 0.016]] }), beamAt));
  L.push(...multi(face({ id: 'be', tag: 'frame', outer: capOut(BE.h / 2), frame: { o: [0, BE.L, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: capF, pal: PAL.wood, sub: 0, dens: 0.6, rough: 0.7 }), beamAt));

  // ================================================================ two great scythes, crossed; four sickles
  const SC = T.scy, scyAt = [at(0, 0, SC.z + 0.05), at(0, 0, SC.z - 0.03).multiply(mirX)];
  const [hx, hy] = SC.head, [fx, fy] = SC.foot, dxx = fx - hx, dyy = fy - hy, dl = hypot(dxx, dyy), ux = dxx / dl, uy = dyy / dl;
  const alongP = (k, off) => [hx + dxx * k - uy * off, hy + dyy * k + ux * off];
  const snF = (f, ctx) => { woodF(12, { check: 0.005, adze: 0.12 })(f, ctx); f.tone += 0.08; const u = ctx.t; // iron socket at the head, wound cord below it
    if (u < 0.2) { const h = cells(ctx.s * 40, u * 30, 2)[0]; f.tone = 0.18 + 0.12 * h; f.d = 0.002 * h; f.ink = 0.9; for (const b of [0.015, 0.1, 0.185]) if (abs(u - b) < 0.012) { f.d = -0.004; f.tone = 0.32; } }
    else if (u < 0.3) { const q = (u - 0.2) / 0.0125, c = sqrt(max(0, 1 - 4 * (q - floor(q) - 0.5) ** 2)); f.d = -0.003 * c; f.tone = 0.3 + 0.35 * c; f.ink = 0.5 + 0.5 * c; } };
  L.push(...multi(bar('sn', [alongP(0, 0), alongP(0.3, 0.012), alongP(0.65, -0.018), alongP(1, 0)], u => 0.036 * (u < 0.09 ? 1.12 : 1 - 0.1 * u), { tag: 'scythes', field: snF, nu: 6, nv: 9, dens: 0.95 }), scyAt));
  // a blade: the outer curve `pts` from heel to tip, `wd(u)` its width, inwards on the side `sd`
  const blade = (id, pts, wd, W, seed, th, o) => { const c = curve2(pts), P = (s, t) => { const u = s / c.len, v = t / W, [x, y, tx, ty] = c(u), w = wd(u) * v, z = th * min(1, v * 7) * (1 - 0.85 * sst(0.15, 1, v)) * (1 - 0.6 * u); return [x - ty * w, y + tx * w, z]; };
    return strip({ id, tag: o.tag, S: c.len, T: W, nu: o.nu, nv: o.nv || 4, P, field: bladeF(c.len, W, seed), edges: { s0: 'inner', s1: 'edge', t0: 'edge', t1: 'edge' }, pal: PAL.steel, rough: 0.42, dens: o.dens, inst: [IDENT, mirZ] }); };
  L.push(...multi(blade('sb', [[hx + 0.05, hy + 0.05], [hx - 0.13, hy + 0.045], [-0.72, 2.95], [-0.98, 2.78], [-1.22, 2.53], [-1.37, 2.29], [-1.45, 2.07]], u => 0.158 * pow(1 - pow(u, 2.4), 0.8) * (0.72 + 0.28 * sst(0, 0.14, u)) + 0.003, 0.158, 4, 0.016, { tag: 'scythes', nu: 16, nv: 3, dens: 1.35 }), scyAt));
  // the sickles hang from a ring at (0, 0): a head, a short grip, the blade curling out to -x
  const sk = (y, x, s, m) => at(x, y, BE.z + 0.165).multiply(m ? sc(-s, s, s) : sc(s, s, s)), sickAt = [sk(2.2, -2.13, 1.05), sk(1.86, -2.0, 1.0), sk(2.2, 2.0, 1.0, 1), sk(1.86, 2.15, 1.05, 1)]; sickAt[1].multiply(at(0, 0, 0.06)); sickAt[3].multiply(at(0, 0, 0.06));
  L.push(...multi(blade('kb', [[0.03, -0.045], [-0.1, -0.02], [-0.215, -0.07], [-0.3, -0.18], [-0.32, -0.32], [-0.28, -0.45], [-0.215, -0.55]], u => 0.076 * pow(1 - pow(u, 2.2), 0.8) * (0.7 + 0.3 * sst(0, 0.15, u)) + 0.002, 0.076, 9, 0.01, { tag: 'sickles', nu: 9, dens: 1.2, nv: 3 }), sickAt));
  const gripF = (f, ctx) => { woodF(15, { check: 0.003 })(f, ctx); for (const b of [0.03, 0.11, 0.30]) { const d = abs(ctx.t - b); if (d < 0.016) { f.d = -0.004 * sqrt(1 - (d / 0.016) ** 2); f.tone = 0.35 + 0.3 * sst(0.012, 0, d); } } if (ctx.t < 0.1) f.tone = 0.3 + 0.2 * noise(ctx.s * 60, ctx.t * 60, 1); };
  L.push(...multi(bar('kg', [[0.03, -0.02], [0.03, -0.15], [0.03, -0.37]], u => (u < 0.24 ? 0.026 : 0.02 + 0.007 * sin(u * 9)) * (u > 0.97 ? 0.6 : 1), { tag: 'sickles', field: gripF, nu: 5, nv: 6, dens: 0.9, R: 0.025 }), sickAt));

  // ================================================================ cloth: the runner with the sewn sheaf, the drapes
  const RU = T.runner, w = RU.w, lay = sqrt(T.R * T.R) - RU.r0, RT = lay + 0.03 + RU.hang;
  const runP = (s, t) => { const x = s - w / 2, re = sqrt(T.R * T.R - x * x) + 0.022, l2 = re - RU.r0, ty = T.yT + 0.011; if (t < l2) return [x, ty + 0.0035 * noise(x * 9, t * 7, 3) * sst(0, 0.1, l2 - t) - 0.004 * sst(0.05, 0, l2 - t), RU.r0 + t];
    const q = t - l2, b = 0.025, k = min(1, q / (b * PI / 2)) * PI / 2, dn = max(0, q - b * PI / 2), fo = sst(0, 0.35, dn); return [x * (1 - 0.05 * fo) + 0.01 * fo * sin(dn * 7), ty - 0.004 - b * (1 - cos(k)) - dn, re + b * sin(k) + fo * (0.022 * sin(x * 21 + 1) + 0.012 * sin(x * 9 + dn * 6)) + 0.03 * fo]; };
  const runF = (f, ctx) => { const { s, t } = ctx, x = s - w / 2; clothF(3)(f, ctx); const e = min(s, w - s), b = RT - t;
    gilt(f, abs(e - 0.018), 0.008, t); gilt(f, abs(e - 0.045), 0.0035, t); gilt(f, abs(b - 0.022), 0.01, s); gilt(f, abs(b - 0.052), 0.004, s); gilt(f, abs(t - 0.02), 0.008, s); if (e < 0.018) f.tone -= 0.06;
    sewnSheaf(f, x, b - 0.13, 0.4, ctx.p);                                         // on the part that hangs
    { const y = lay - 0.2 - t; sewnSheaf(f, x, y - 0.0, 0.36, ctx.p); }              // and one lying on the stone
    for (const sx of [-1, 1]) for (const bb of [0.1, 0.56]) { const d = FX.starD(x - sx * (w / 2 - 0.085), b - bb, 0.024, 0.009, 5, 0); const k = sst(0.001, -0.001, d); if (k > 0) { f.metal = max(f.metal, k); f.tone = 0.6; f.d -= 0.001 * k; } }
    f.ink *= 1 - 0.3 * sst(0.03, 0, abs(t - lay - 0.03)); };
  { const m = rotY(RU.a), v = new THREE.Vector3(), put = (s, t) => { v.set(...runP(s, t)).applyMatrix4(m); return [v.x, v.y, v.z].map(q => +q.toFixed(4)); };
    META.fringe = Array.from({ length: 45 }, (_, i) => put(w * (i + 0.5) / 45, RT)); META.fringeOut = [sin(RU.a), cos(RU.a)]; }
  META.rim = Array.from({ length: 73 }, (_, i) => [1, 0.94, 0.84, 0.72].map(y => +rimR(i * 5 * DEG, y).toFixed(4)));   // by angle, every 5 degrees, at four heights
  L.push(...strip({ id: 'ru', tag: 'cloth', S: w, T: RT, nu: 8, nv: 18, P: runP, flip: true, field: runF, pal: PAL.cloth, rough: 0.82, dens: 1.35, edges: { s0: 'edge', s1: 'edge', t0: 'edge', t1: 'edge' }, place: rotY(RU.a) }));
  // a drape hung over the beam: up its back, over it, and down the front in deep folds
  const bt = BE.y + BE.h / 2 + 0.012, bf = BE.z + BE.h / 2 + 0.02, bk = BE.z - BE.h / 2 - 0.02;
  const drape = (id, wd, down, back, folds, dens, seed, hem) => { const len = back + (bf - bk) + down, S = wd * 1.7;
    const P = (s, t) => { const u = s / S - 0.5; let y, z, q; if (t < back) { y = bt - back + t; z = bk; q = -sst(0, back, back - t); } else if (t < back + bf - bk) { y = bt; z = bk + t - back; q = 0; } else { q = (t - back - bf + bk) / down; y = bt - q * down * (1 + 0.24 * u + 0.05 * sin(u * 9 + seed)); z = bf; }
      const aq = abs(q), sp = 0.62 + 0.38 * sst(0, 0.55, aq), a = u * folds * TAU + seed + 1.4 * q, dir = q < 0 ? -1 : q > 0 ? 1 : 0, fd = (0.012 + 0.062 * sst(0, 0.16, aq)) * (0.5 + 0.5 * sin(a) + 0.18 * sin(a * 2.3 + seed)); return [u * wd * sp + 0.016 * cos(a) * sst(0, 0.3, aq) + 0.04 * q * sin(seed), y + (dir === 0 ? 0.006 + 0.012 * sin(a) : 0), z + dir * fd]; };
    const fold = (s, t) => sin((s / S - 0.5) * folds * TAU + seed) * sst(back, back + 0.3, t);
    const F_ = (f, ctx) => { const { s, t } = ctx; clothF(seed, { fold })(f, ctx); const e = min(s, S - s), b = len - t; gilt(f, abs(e - 0.02), 0.009, t); gilt(f, abs(e - 0.042), 0.003, t); if (hem) { gilt(f, abs(b - 0.025), 0.012, s); gilt(f, abs(b - 0.06), 0.004, s); gilt(f, abs(b - 0.15), 0.004, s); const k = (floor(s / 0.075) + 0.5) * 0.075; if (b > 0.06 && b < 0.15) { const o = wheatD(s - k, b - 0.068, 0.075, 0.3, 1.5), d = min(o.gr, o.stalk - 0.001), g = sst(0.001, -0.001, d); if (g > 0) { f.metal = max(f.metal, g); f.tone = 0.6; f.d -= 0.001 * g; } } }
      const gs = 0.13, i = floor(s / gs), j = floor(t / gs), cx = (i + 0.5) * gs, cy = (j + 0.5 + (i % 2) * 0.5) * gs, d = FX.starD(s - cx, t - cy, 0.013, 0.005, 5), g = sst(0.001, -0.001, d); if (g > 0 && b > 0.17) { f.metal = max(f.metal, g); f.tone = 0.55; } };
    const base = { S, T: len, nv: Math.ceil(len / 0.2), P, pal: PAL.cloth, rough: 0.85, tag: 'cloth', edges: { s0: 'edge', s1: 'edge', t0: 'edge', t1: 'edge' }, nu: ceil(folds * 3.4) };
    // the back of the cloth is a second, plainer skin
    return [strip({ ...base, id, field: F_, flip: true, dens }), strip({ ...base, id: id + 'k', P: (s, t) => { const p = P(s, t); return [p[0], p[1], p[2] - (t < back ? -0.004 : 0.004)]; }, field: clothF(seed + 1, { fold }), dens: 0.22 })].flat(); };
  L.push(...multi(drape('d1', 0.4, 1.1, 0.45, 4, 0.62, 2, 1), [at(-1.47, 0, 0), at(1.5, 0, 0).multiply(mirX)]));
  L.push(...multi(drape('d2', 0.26, 2.05, 0.3, 3, 0.55, 5, 1), [at(2.05, 0, 2 * BE.z).multiply(rotY(PI))]));

  // ================================================================ straw: the sheaves' bound stalks, the figure
  const shP = [[0.27, 0], [0.225, 0.12], [0.165, 0.28], [0.115, 0.42], [0.105, 0.47], [0.11, 0.52], [0.15, 0.62], [0.21, 0.72], [0.17, 0.76], [0.02, 0.77]], S3 = TAU * 0.27 / 3;
  const shF = (f, ctx) => { strawF(S3, 15, 4, { wob: 0.6 })(f, ctx); const y = ctx.p[1]; cord(f, y, 0.425, 0.515, ctx.s, 5, 0.5); if (y > 0.7) { f.ink *= 0.6; f.tone -= 0.12; } f.tone -= 0.15 * sst(0.1, 0, y); };
  const lyM = at(T.lying.x, T.yT + 0.05, T.lying.z).multiply(rotY(T.lying.yaw)).multiply(rotX(-0.03)).multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0.78, 0, 0.62), new THREE.Vector3(-0.62, 0.03, 0.78), new THREE.Vector3(0, -0.62, 0))).multiply(sc(0.62, 0.78, 0.62)).multiply(at(0, -0.47, 0));
  L.push(...multi(lathe({ profile: shP, seg: 3, nu: 5, nv: 8, id: 'sh', tag: 'straw', field: shF, pal: PAL.straw, rough: 0.7, dens: 0.95, edges: { t0: 'inner', t1: 'inner' } }), [at(T.sheaf.x, 0.03, T.sheaf.z), at(T.sheafT.x, T.yT, T.sheafT.z).multiply(rotY(0.7)).multiply(sc(T.sheafT.s)), lyM]).map((c, i) => { c.inst = c.inst.map((m, k) => ({ m, pal: k < 6 ? PAL.twine : PAL.straw })); return c; }));
  // the seated straw figure: skirt, bodice, head, arms
  const DO = T.doll, doM = at(DO.x, T.yT, DO.z).multiply(rotY(DO.yaw));
  const skP = [[0.4, 0.015], [0.37, 0.05], [0.27, 0.15], [0.17, 0.25], [0.105, 0.325]], bdP = [[0.108, 0.31], [0.09, 0.345], [0.1, 0.4], [0.118, 0.46], [0.105, 0.51], [0.06, 0.545], [0.052, 0.575]], hdP = [[0.05, 0.565], [0.09, 0.59], [0.112, 0.65], [0.112, 0.7], [0.1, 0.76], [0.06, 0.8], [0.001, 0.81]];
  L.push(...lathe({ profile: skP, seg: 3, nu: 6, nv: 5, id: 'dk', tag: 'straw', field: strawF(TAU * 0.4 / 3, 26, 6, { wob: 0.9 }), pal: PAL.straw, rough: 0.7, dens: 0.95, edges: { t0: 'inner', t1: 'inner' }, place: doM }));
  L.push(...lathe({ profile: bdP, seg: 2, nu: 7, nv: 8, id: 'db', tag: 'straw', pal: PAL.straw, rough: 0.7, dens: 1.3, edges: { t0: 'inner', t1: 'inner' }, place: doM, field: (f, ctx) => { strawF(TAU * 0.118 / 2, 16, 7, { wob: 0.3 })(f, ctx); const y = ctx.p[1], x = ctx.p[0]; cord(f, y, 0.322, 0.366, ctx.s, 4, 0.35); cord(f, y, 0.535, 0.572, ctx.s, 3, 0.3); const xd = min(abs(x - (y - 0.44) * 0.75), abs(x + (y - 0.44) * 0.75)) * 0.8; if (y > 0.36 && y < 0.54 && xd < 0.0075) { const c = sqrt(1 - (xd / 0.0075) ** 2); f.moss = 1; f.d = -0.004 * c; f.tone = 0.3 + 0.5 * c; f.ink = 0.5 + 0.5 * c; } } }));
  L.push(...lathe({ profile: hdP, seg: 2, nu: 7, nv: 8, id: 'dh', tag: 'straw', pal: PAL.straw, rough: 0.7, dens: 1.3, edges: { t0: 'inner', t1: 'inner' }, place: doM, field: (f, ctx) => { strawF(TAU * 0.112 / 2, 21, 8, { wob: 0.15 })(f, ctx); f.tone += 0.06; const y = ctx.p[1]; if (abs(y - 0.757) < 0.012) { const q = (ctx.s * 60 + y * 90) % 1; f.d = -0.004; f.tone = 0.5 + 0.35 * abs(q - 0.5) * 2; f.ink = 0.8; } } }));
  const armPts = [[0.07, 0.505], [0.15, 0.475], [0.225, 0.37], [0.29, 0.25], [0.335, 0.175]];
  L.push(...multi(bar('da', armPts, u => 0.034 + 0.006 * sin(u * PI) + 0.022 * sst(0.75, 1, u), { tag: 'straw', nu: 6, nv: 8, R: 0.037, pal: PAL.straw, dens: 1.1, field: (f, ctx) => { strawF(TAU * 0.037, 15, 9, { wob: 0.4 })(f, ctx); const L_ = ctx.t; cord(f, L_, 0.135, 0.16, ctx.s, 3, 0.2); cord(f, L_, 0.325, 0.35, ctx.s, 3, 0.2); } }), [doM.clone().multiply(at(0, 0, 0.015)).multiply(rotY(-0.25)), doM.clone().multiply(at(0, 0, 0.015)).multiply(rotY(0.25)).multiply(mirX)]));

  // ================================================================ crock, vase, loaf, apples
  const CR = T.crock, k0 = CR.r, crP = [[0.78, 0], [0.86, 0.05], [0.98, 0.55], [1.0, 1.05], [0.96, 1.4], [0.8, 1.66], [0.74, 1.74], [0.74, 1.8], [0.84, 1.86], [0.85, 1.95], [0.78, 1.98], [0.7, 1.9], [0.68, 1.5]].map(([a, b]) => [a * k0, b * k0]);
  const crF = (f, ctx) => { const [x, y, z] = ctx.p, a = atan2(x, z), h = y / k0, n = fbm(x * 14, y * 14, z * 14, 3); f.tone = 0.6 + 0.3 * n; f.d = 0.0009 * (0.5 + 0.5 * fbm(x * 50, y * 50, z * 50, 2)); const c = cells(x * 55, y * 55, z * 55)[0]; if (c < 0.2 && noise(x * 20, y * 20, z * 20) > 0.05) { f.d += 0.0015; f.tone -= 0.3; } f.d += 0.0008 * sin(y * 420);
    const q = a * 24 / TAU * 1.0, i = floor(q), fr = q - i - 0.5, ii = ((i % 12) + 12) % 12, run = 1.34 - 0.34 * hash3(ii, 3, 5) * (1 - 4 * fr * fr) * (hash3(ii, 9, 1) > 0.3 ? 1 : 0.2), g = sst(run - 0.01, run + 0.015, h); // glaze poured from the rim, run down in drips
    f.metal = g; if (g > 0) { f.tone = f.tone * (1 - g) + g * (0.35 + 0.4 * n + 0.25 * sst(1.7, 1.95, h)); f.d = f.d * (1 - g) - 0.004 * g * (0.7 + 0.5 * sst(run + 0.12, run, h)); } if (h < 0.14) { f.metal = max(f.metal, 0.5); f.tone -= 0.2; } if (hypot(x, z) < k0 * 0.71) f.ink *= 0.35; f.glow = 0; };
  L.push(...lathe({ profile: crP, seg: 2, nu: 8, nv: 17, id: 'ck', tag: 'things', field: crF, pal: PAL.crock, rough: 0.42, dens: 0.95, edges: { t0: 'inner', t1: 'inner' }, place: at(CR.x, T.yT, CR.z) }));
  const vk = 0.155, vaP = [[0.6, 0], [0.68, 0.06], [0.6, 0.16], [0.46, 0.22], [0.72, 0.4], [0.97, 0.75], [1.0, 1.0], [0.9, 1.3], [0.64, 1.55], [0.52, 1.68], [0.52, 1.8], [0.72, 1.94], [0.7, 2.0], [0.5, 1.92], [0.45, 1.6]].map(([a, b]) => [a * vk, b * vk]);
  const vaF = (f, ctx) => { const [x, y, z] = ctx.p, a = atan2(x, z), h = y / vk, n = fbm(x * 18, y * 18, z * 18, 3); f.metal = 1; f.tone = 0.4 + 0.45 * n; f.d = 0.0014 * cells(x * 40, y * 40, z * 40)[0]; f.glow = 0;
    for (const b of [0.16, 0.42, 1.34, 1.72]) FX.engrave(f, abs(h - b) * vk, 0.005, 0.0016, 0, 0.5);
    const c = 8, u = (((a / TAU * c) % 1) + 1) % 1 - 0.5, X = u * TAU / c * vk * 0.95, Y = (h - 0.55) * vk; let d = FX.segD(X, Y, 0, 0, 0, 0.1); for (const [ly, an] of [[0.02, 0.8], [0.045, 0.75], [0.068, 0.7], [0.09, 0.6]]) for (const sd of [-1, 1]) { const ca = cos(sd * an), sa = sin(sd * an), qx = X * ca - (Y - ly) * sa, qy = X * sa + (Y - ly) * ca; d = min(d, ellD(qx, qy - 0.017, 0.0055, 0.018)); } FX.relief(f, d - 0.001, 0.003); if (d < 0.0015) f.tone += 0.3; FX.engrave(f, abs(d - 0.003), 0.003, 0.0012, 0, 0.5); if (hypot(x, z) < vk * 0.53 && h > 1.6) f.ink *= 0.4; };
  L.push(...lathe({ profile: vaP, seg: 2, nu: 7, nv: 17, id: 'vs', tag: 'things', field: vaF, pal: PAL.brass, rough: 0.4, dens: 1.1, edges: { t0: 'inner', t1: 'inner' }, place: at(T.vase.x, T.yT, T.vase.z) }));
  // the handles of both: one small loop, used four times
  const hd = bar('hn', [[0.0, 0.0], [0.05, 0.03], [0.095, 0.0], [0.1, -0.07], [0.055, -0.13], [0.0, -0.15]], u => 0.014 + 0.004 * abs(u - 0.5), { tag: 'things', nu: 5, nv: 7, R: 0.016, dens: 0.8, rough: 0.4, pal: PAL.crock, field: (f, ctx) => { f.metal = 1; f.tone = 0.45 + 0.35 * fbm(ctx.s * 40, ctx.t * 12, 3, 2); f.d = 0.001 * noise(ctx.s * 90, ctx.t * 30, 3); f.glow = 0; } });
  { const c = hd[0], mk = (o, y, r, s, pal, yaw) => [0, PI].map(a => ({ m: at(o.x, T.yT + y, o.z).multiply(rotY(yaw + a)).multiply(at(r, 0, 0)).multiply(sc(s)), pal })); c.inst = [...mk(CR, k0 * 1.62, k0 * 0.8, 1.0, PAL.crock, 0.2), ...mk(T.vase, vk * 1.66, vk * 0.56, 0.95, PAL.brass, -0.15)]; L.push(c); }
  const loP = [[0.18, 0.0], [0.215, 0.04], [0.216, 0.1], [0.185, 0.165], [0.12, 0.208], [0.05, 0.226], [0.001, 0.228]];
  const loF = (f, ctx) => { const [x, y, z] = ctx.p, n = fbm(x * 11, y * 11, z * 11, 3), r = hypot(x, z); f.tone = 0.3 + 0.3 * n + 0.1 * sst(0, 0.1, y); f.d = 0.004 * (0.5 + 0.5 * n) + 0.001 * fbm(x * 60, y * 60, z * 60, 2);
    const fl = sst(-0.12, 0.25, fbm(x * 8, y * 8 + 5, z * 8, 2) + 0.16 * sst(0.08, 0.2, y)) * (0.75 + 0.25 * noise(x * 90, y * 90, z * 90)); // flour
    const c = cells(x * 30, y * 30, z * 30); f.ink *= 1 - 0.25 * sst(0.1, 0, c[1] - c[0]); f.moss = 0.72 * fl * sst(0.02, 0.06, y);
    const zz = z - 0.075, u = x * 0.87 + zz * 0.5, v = -x * 0.5 + zz * 0.87, w1 = 0.027 * sst(0.21, 0.04, abs(u)) + 0.004, w2 = 0.025 * sst(0.21, 0.04, abs(v)) + 0.004, g1 = abs(v + 0.02 * sin(u * 12)) - w1, g2 = abs(u - 0.015 * sin(v * 14)) - w2, g = min(g1, g2), k = sst(0.004, -0.008, g); // a cross cut deep, its torn crumb showing
    if (r < 0.2 && y > 0.03) { f.d += 0.02 * k; f.moss *= 1 - k; f.ink *= 1 - 0.3 * k * sst(0, -0.01, g); f.tone = f.tone * (1 - k) + k * (0.5 + 0.3 * fbm(x * 45, y * 45, z * 45, 2)); const lip = sst(0.012, 0, abs(g - 0.005)); f.d -= 0.005 * lip; f.tone -= 0.12 * lip; f.moss *= 1 - 0.5 * lip; } };
  L.push(...lathe({ profile: loP, seg: 1, nu: 18, nv: 7, id: 'lf', tag: 'things', field: loF, pal: PAL.bread, rough: 0.8, dens: 0.75, edges: { t0: 'inner', t1: 'inner' }, place: at(T.loaf.x, T.yT + 0.012, T.loaf.z).multiply(rotY(T.loaf.yaw)).multiply(sc(1.3, 1, 0.98)) }));
  const apP = [[0.001, 0.09], [0.35, 0.0], [0.6, 0.04], [0.9, 0.4], [1.0, 0.9], [0.9, 1.4], [0.6, 1.72], [0.3, 1.74], [0.12, 1.6], [0.001, 1.48]].map(([a, b]) => [a * 0.063, b * 0.063]);
  const apF = (f, ctx) => { const [x, y, z] = ctx.p.map(v => v / 0.063), a = atan2(x, z), st = 0.5 + 0.5 * noise(sin(a) * 9, y * 0.8, cos(a) * 9), st2 = noise(sin(a) * 26, y * 1.6, cos(a) * 26); f.tone = 0.08 + 0.3 * st * st + 0.1 * st2 + 0.3 * sst(0.5, 1.1, sin(a - 0.6)) * sst(0.4, 0.9, y); const c = cells(x * 9, y * 9, z * 9)[0]; if (c < 0.12) f.tone += 0.2; f.d = 0; const cp = hypot(x, z); if (cp < 0.3 && y > 1) { f.moss = sst(0.3, 0.1, cp); f.ink = 0.5 + 0.5 * sst(0, 0.3, cp); } };
  L.push(...multi(lathe({ profile: apP, seg: 1, nu: 9, nv: 7, id: 'ap', tag: 'things', field: apF, pal: PAL.apple, rough: 0.3, dens: 1.1, edges: { t0: 'inner', t1: 'inner' } }), T.apples.map(([x, z, r], i) => at(x, T.yT, z).multiply(rotY(i * 1.9 + 0.4)).multiply(rotX(0.12)).multiply(sc(r / 0.063)))));
  return L;
}

export const SIZE = [2048, 2048], GROUND = 0, AO_FAR = 1.6, HI_STEP = 0.0026;
export const META = { ...B, topY: B.yT, topR: B.R, floorY: 0.055, floorR: B.flagR, sickles: [[-2.13, 2.2], [-2.0, 1.86], [2.0, 2.2], [2.15, 1.86]] };
