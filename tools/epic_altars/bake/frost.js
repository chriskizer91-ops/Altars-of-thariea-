// A07 · The Frostcrown Oracle (Frostcrown Peaks), built from Chris's picture. A broad ten-sided dais of three worn
// steps; its wet dark floor carries one great ten-pointed star and a ring of gold; in the middle a low, wide ten-sided
// table with a gold star framed on every side; round the back five square pillars with chamfered shafts, gold stars,
// moon-phase friezes and stepped caps. Slate-violet stone, frost (the palette's "moss") on every rim and ledge.
// The ice crown, the threads, the scythe, bell, bangle, cloth, candles and flowers are dressing (altars/frost.js).
import { FX, poly, prismSides, ringFace, plain, all, at, rotY, DEG, ap, hs } from './shapes.js';
const { abs, hypot, max, min, sin, cos, atan2, PI, floor, round, sqrt } = Math;
const sst = FX.sst, S18 = sin(PI / 10), C18 = cos(PI / 10);

export const B = {
  dais: [{ R: 4.08, y0: -0.04, y1: 0.15 }, { R: 3.74, y0: 0.15, y1: 0.3 }, { R: 3.4, y0: 0.3, y1: 0.45 }],
  star: { R: 2.98, r: 1.62, ring: 3.06 },
  foot: { R0: 1.31, R1: 1.24, y0: 0.45, y1: 0.54 }, body: { R: 1.2, y0: 0.54, y1: 1.05 }, slab: { R: 1.38, y0: 1.05, y1: 1.19 },
  pil: { r: 3.2, ang: [72, 116, 180, 244, 288], ped: 0.62, y0: 0.3, y1: 0.68, y2: 0.8, sh: 0.42, ch: 0.055, y3: 2.56, y4: 2.62, cap: 0.54, y5: 2.83, crn: 0.6, y6: 2.89, t1: 0.42, y7: 3.03, t2: 0.1, y8: 3.18 },
};

// ---- carving helpers
// frost: pale rime in soft patches with feathered ends, thickest where `amt` says (0..1)
function rime(f, ctx, amt, seed = 1) {
  if (amt <= 0.02) return;
  const [x, y, z] = ctx.p, n = 0.5 + 0.5 * FX.fbm(x * 4.3 + seed, y * 4.3, z * 4.3, 3) + 0.22 * FX.fbm(x * 19, y * 19 + seed, z * 19, 2);
  const m = sst(1.02 - amt, 1.32 - amt, n + 0.12); if (m <= 0) return;
  f.moss = max(f.moss, m * 0.8); f.d -= 0.0035 * m * (0.6 + 0.6 * FX.fbm(x * 40, y * 40, z * 40 + seed, 2)); f.ink = f.ink + (1 - f.ink) * 0.5 * m;
}
// frost along the worn outside edges of a face, reaching `w` in from them
const edgeRime = (amt = 0.6, w = 0.07, seed = 1) => (f, ctx) => rime(f, ctx, amt * sst(w, 0, ctx.ed.edge), seed);
// icy streaks running down from the top of a face of height H
const drips = (H, amt = 0.6, reach = 0.25, seed = 1) => (f, ctx) => {
  const n = 0.5 + 0.5 * FX.noise(ctx.s * 17 + seed, 1.7, seed), k = 0.5 + 0.5 * FX.noise(ctx.s * 41 + seed, 4.1, seed), L = reach * (0.2 + 1.1 * n * n), dn = H - ctx.t;
  if (dn < L) { const m = amt * sst(L, L * 0.55, dn) * sst(0.25, 0.7, k + 0.35 * (1 - dn / L)); f.moss = max(f.moss, m); f.d -= 0.004 * m; }
};
// the slate: dark violet, clouded, split with cracks and pale veins
// clouds, stains and hairline pale veins in the slate's colour, and a chiselled, flaked skin
const mottle = (seed, k = 1) => (f, ctx) => {
  const [x, y, z] = ctx.p, a = FX.fbm(x * 9 + seed, y * 9, z * 9, 3), b = FX.fbm(x * 34, y * 34 + seed, z * 34, 2), w = 0.4 * FX.fbm(x * 3, y * 3, z * 3 + seed, 2);
  const vein = FX.ridge(x * 5.5 + w + seed, y * 5.5 - w, z * 5.5, 0.022) * sst(-0.05, 0.3, FX.fbm(x * 2.2, y * 2.2 + 5, z * 2.2, 2)), flake = sst(0.1, 0.16, FX.fbm(x * 7 + 3, y * 7 + seed, z * 7, 3));
  f.tone += k * (0.17 * a + 0.12 * b + 0.2 * vein - 0.05 * flake); f.d += k * (0.0022 * flake + 0.0012 * vein); f.ink *= 1 - 0.12 * k * flake;
};
const slate = (seed, o = {}) => (f, ctx) => { slate0(seed, o)(f, ctx); mottle(seed)(f, ctx); };
const slate0 = (seed, o = {}) => plain(seed, { tone: 0.4, var: 1.15, grain: 0.5, rough: 0.0011, pits: 34, margin: 0, cracks: 1.15, wear: 1.25, moss: 0.35, ...o });
// a frame line round a rectangle x0..x1, y0..y1 whose corners are cut in (concave): signed distance, negative inside
function cutRect(x, y, w, h, c) {
  const ax = abs(x) - w, ay = abs(y) - h, d = max(ax, ay) <= 0 ? max(ax, ay) : hypot(max(ax, 0), max(ay, 0));
  return max(d, c - hypot(abs(x) - w, abs(y) - h));
}

export function charts() {
  const L = [], D = B.dais, n = 10;
  const turns = (v, vars = 2) => Array.from({ length: 10 }, (_, k) => k).filter(k => k % vars === v).map(k => rotY(k * 36 * DEG));
  // ---------------------------------------------------------------- the three steps
  const riser = (seed, H) => v => all(slate(seed + v * 3, { tone: 0.42, cuts: 0.62, wear: 1.7 }), drips(H, 0.75, 0.13, seed + v), edgeRime(0.75, 0.05, seed + v), (f, ctx) => rime(f, ctx, 0.35 * sst(0.05, 0, ctx.t), seed));
  const tread = (seed, dep) => (f, ctx) => {
    slate(seed, { tone: 0.47, joint: 0.004, wear: 1.7, tool: { a: 0.3, pitch: 0.016, depth: 0.0006 } })(f, ctx);
    const cell = 0.7, j = abs(ctx.s + seed * 0.13 - round((ctx.s + seed * 0.13) / cell) * cell); if (ctx.t > 0.01) FX.joint(f, j, 0.004, 0.5, ctx.p);
    rime(f, ctx, 0.12 + 0.4 * sst(0.1, 0, ctx.ed.edge) + 0.45 * sst(dep * 0.55, dep, ctx.t), seed);
  };
  for (let i = 0; i < 3; i++) {
    L.push(...prismSides({ n, R: D[i].R, y0: D[i].y0, y1: D[i].y1, field: riser(10 + i * 7, D[i].y1 - D[i].y0), variants: 2, id: 'd' + i + 's', tag: 'dais', dens: 0.9, sub: 1 }));
    if (i < 2) L.push(...ringFace({ n, R: D[i].R, Ri: D[i + 1].R, y: D[i].y1, field: tread(14 + i * 7, (D[i].R - D[i + 1].R) * C18), id: 'd' + i + 't', tag: 'dais', dens: 0.9, sub: 1 }));
  }
  // ---------------------------------------------------------------- the floor: ten wedges (two kinds), wet and dark, the gold star across them
  const Rf = D[2].R, af = Rf * C18, hf = Rf * S18, ai = 1.0, hi = ai * hf / af, SR = B.star;
  const floorF = v => (f, ctx) => {
    const x = ctx.s, z = af - ctx.t, r = hypot(x, z), a = atan2(x, z);
    FX.stone(f, ctx, { seed: 21 + v * 5, tone: 0.2, var: 1.2, grain: 0.35, rough: 0.0007, pits: 18, cracks: 1.0, wear: 1.4, joint: 0.0045, moss: 0.25 });
    mottle(4 + v, 0.8)(f, ctx);
    // paving: rings of flags with staggered cross joints
    const rr = [1.72, 2.14, 2.54, 2.9]; for (const q of rr) FX.joint(f, abs(z - q), 0.004, 0.2, ctx.p);
    { const row = rr.filter(q => z > q).length, cu = [1, 2, 2, 3, 3][row], w = z * hf / af, u = (x / w + 1) / 2 * cu + (row % 2 ? 0.0 : 0.0), j = abs(u - round(u)) / cu * 2 * w; if (cu > 1 && round(u) > 0 && round(u) < cu) FX.joint(f, j, 0.004, 0.2, ctx.p);
      f.tone += 0.07 * sin(row * 2.7 + floor(u) * 4.1 + v * 1.9); }
    // the star (a point to every side) and the ring, wide bright gold with a cut line inside
    const sd = FX.starD(x, z, SR.R, SR.r, 10, 0);
    FX.engrave(f, abs(sd + 0.055), 0.008, 0.002, 0.25); FX.inlay(f, abs(sd), 0.05, 0.42);
    FX.inlay(f, abs(r - SR.ring), 0.026, 0.36);
    void a;
    rime(f, ctx, 0.3 * sst(0.35, 0.0, ctx.t) + 0.6 * sst(0.07, 0, ctx.ed.edge) + 0.28 * sst(1.45, 1.2, r), 7 + v);
    if (f.moss > 0) f.metal *= 1 - 0.7 * f.moss;
  };
  for (let v = 0; v < 2; v++) L.push(poly({ id: 'floor' + v, tag: 'floor', outer: [[-hf, 0], [hf, 0], [hi, af - ai], [-hi, af - ai]], edges: ['edge', 'seam', 'inner', 'seam'], frame: { o: [0, D[2].y1, af], U: [1, 0, 0], V: [0, 0, -1] }, field: floorF(v), sub: 2, dens: 1.0, rough: 0.3, inst: turns(v) }));

  // ---------------------------------------------------------------- the table
  const F = B.foot, Bd = B.body, T = B.slab;
  L.push(...prismSides({ n, R0: F.R0, R1: F.R0, y0: F.y0, y1: F.y0 + 0.05, field: all(slate(30, { tone: 0.42 }), (f, ctx) => rime(f, ctx, 0.55, 3)), id: 'tf', tag: 'table', dens: 1.0 }));
  L.push(...prismSides({ n, R0: F.R0, R1: Bd.R + 0.005, y0: F.y0 + 0.05, y1: F.y1, field: all(slate(31, { tone: 0.5 }), (f, ctx) => rime(f, ctx, 0.62, 4)), id: 'tg', tag: 'table', dens: 1.0 }));
  const bodyF = v => (f, ctx) => {
    const w = 2 * Bd.R * S18, H = Bd.y1 - Bd.y0, x = ctx.s - w / 2, y = ctx.t - H / 2;
    slate(32 + v * 4, { tone: 0.42, var: 1.0, cracks: 0.9, wear: 0.9 })(f, ctx);
    const fr = cutRect(x, y, w / 2 - 0.045, H / 2 - 0.045, 0.045);          // the framed panel, sunk
    FX.carve(f, fr, 0.014, 0.3); FX.inlay(f, abs(fr + 0.026), 0.007, 0.35);
    const p2 = cutRect(x, y, w / 2 - 0.09, H / 2 - 0.085, 0.05); FX.engrave(f, abs(p2), 0.006, 0.002, 0.1);
    const sd = FX.starD(x, y, 0.186, 0.112, 8, 0);                    // the gold star, a line star, its heart a little raised
    FX.relief(f, sd, 0.004); FX.inlay(f, abs(sd), 0.0125, 0.55); FX.engrave(f, abs(sd + 0.022), 0.004, 0.0014, 0.3);
    for (const ex of [-1, 1]) FX.relief(f, abs(x - ex * (w / 2 - 0.012)) - 0.012, 0.006);
    drips(H, 0.7, 0.2, 5 + v)(f, ctx); rime(f, ctx, 0.62 * sst(0.1, 0, ctx.t) + 0.3 * sst(0.03, 0, abs(fr)), 11 + v);
  };
  L.push(...prismSides({ n, R: Bd.R, y0: Bd.y0, y1: Bd.y1, field: bodyF, variants: 2, id: 'tb', tag: 'table', dens: 1.45, sub: 1 }));
  L.push(...ringFace({ n, R: T.R, Ri: Bd.R - 0.02, y: T.y0, down: true, field: slate(40, { tone: 0.3 }), id: 'tu', tag: 'table', dens: 0.5 }));
  L.push(...prismSides({ n, R: T.R, y0: T.y0, y1: T.y1, field: v => all(slate(41 + v, { tone: 0.5, wear: 2.0 }), (f, ctx) => { const d = abs(ctx.t - 0.028); FX.engrave(f, d, 0.01, 0.004); }, drips(T.y1 - T.y0, 0.85, 0.13, 9 + v), edgeRime(0.8, 0.05, 12 + v)), variants: 2, id: 'tc', tag: 'table', dens: 1.35, sub: 1 }));
  const at_ = T.R * C18, ht = T.R * S18;
  const topF = v => (f, ctx) => {
    const x = ctx.s, z = at_ - ctx.t, r = hypot(x, z);
    FX.stone(f, ctx, { seed: 45 + v * 3, tone: 0.44, var: 1.1, grain: 0.35, rough: 0.0006, pits: 22, cracks: 1.0, wear: 1.9, joint: 0.0032, moss: 0.3 });
    mottle(8 + v, 1)(f, ctx);
    FX.engrave(f, abs(z - 1.08), 0.007, 0.002, 0.1); FX.joint(f, abs(r - 0.42), 0.003, 0.2, ctx.p);
    rime(f, ctx, 0.12 + 0.62 * sst(0.14, 0.0, ctx.t), 15 + v);
  };
  for (let v = 0; v < 2; v++) L.push(poly({ id: 'top' + v, tag: 'table', outer: [[-ht, 0], [ht, 0], [0, at_]], edges: ['edge', 'seam', 'seam'], frame: { o: [0, T.y1, at_], U: [1, 0, 0], V: [0, 0, -1] }, field: topF(v), sub: 2, dens: 1.35, rough: 0.34, inst: turns(v) }));

  // ---------------------------------------------------------------- a pillar (used five times)
  const P = B.pil, q2 = Math.SQRT2, spots = P.ang.map(a => rotY(a * DEG).multiply(at(0, 0, P.r))), quart = [0, 1, 2, 3].map(k => rotY(k * PI / 2));
  const inst = spots.flatMap(m => quart.map(k => m.clone().multiply(k)));
  const wall = (id, w0, w1, y0, y1, field, dens = 1, c = 0, sub = 0) => { // one side of a square block (w0 wide below, w1 above), corners cut by c
    const a0 = w0 / 2, a1 = w1 / 2, H = y1 - y0, Lh = hypot(H, a1 - a0), h0 = a0 - c, h1 = a1 - c;
    L.push(poly({ id, tag: 'pillar', outer: [[-h0, 0], [h0, 0], [h1, Lh], [-h1, Lh]], edges: ['inner', 'edge', 'edge', 'edge'], frame: { o: [0, y0, a0], U: [1, 0, 0], V: [0, H / Lh, (a1 - a0) / Lh] }, field, sub, dens, inst }));
    if (c) { const o = [a0 - c, y0, a0], U = [1 / q2, 0, -1 / q2]; L.push(poly({ id: id + 'c', tag: 'pillar', outer: [[0, 0], [c * q2, 0], [c * q2, H], [0, H]], edges: ['inner', 'edge', 'edge', 'edge'], frame: { o, U, V: [0, 1, 0] }, field: all(slate(70, { tone: 0.5, wear: 0.8 }), (f, ctx) => rime(f, ctx, 0.24 + 0.36 * sst(0.4, 0, ctx.t) + 0.3 * sst(H - 0.3, H, ctx.t), 31)), sub: 0, dens: 0.8, inst })); }
  };
  const ledge = (id, w0, w1, y, down, field) => { // the flat ring between two square blocks (w0 outer, w1 inner)
    const a = w0 / 2, b = w1 / 2, d = a - b, outer = down ? [[-b, 0], [b, 0], [a, d], [-a, d]] : [[-a, 0], [a, 0], [b, d], [-b, d]];
    L.push(poly({ id, tag: 'pillar', outer, edges: down ? ['inner', 'seam', 'edge', 'seam'] : ['edge', 'seam', 'inner', 'seam'], frame: down ? { o: [0, y, b], U: [1, 0, 0], V: [0, 0, 1] } : { o: [0, y, a], U: [1, 0, 0], V: [0, 0, -1] }, field, sub: 0, dens: 0.5, inst }));
  };
  const icy = (seed, amt) => all(slate(seed, { tone: 0.5 }), (f, ctx) => rime(f, ctx, amt, seed));
  // pedestal: a block with a sunk pointed panel, then a sloped shoulder
  wall('p0', P.ped, P.ped, P.y0, P.y1, (f, ctx) => {
    slate(50, { tone: 0.42, wear: 1.8 })(f, ctx); const H = P.y1 - P.y0, x = ctx.s, y = ctx.t - H / 2 - 0.02;
    const fr = cutRect(x, y, 0.23, 0.13, 0.045); FX.carve(f, fr, 0.014, 0.4); FX.inlay(f, abs(fr + 0.02), 0.005, 0.25);
    rime(f, ctx, 0.1 + 0.55 * sst(0.16, 0, ctx.t) + 0.4 * sst(0.05, 0, ctx.ed.edge), 17); drips(H, 0.8, 0.22, 3)(f, ctx);
  }, 1.0);
  wall('p1', P.ped, P.sh + 0.03, P.y1, P.y2, icy(52, 0.72), 0.9);
  // the shaft: chamfered, a long sunk panel edged in gold, the star near its head
  wall('p2', P.sh, P.sh, P.y2, P.y3, (f, ctx) => {
    const H = P.y3 - P.y2, x = ctx.s, y = ctx.t; slate(54, { tone: 0.38, var: 1.25, wear: 0.9, tool: { a: 1.3, pitch: 0.014, depth: 0.0006 } })(f, ctx);
    const w = P.sh / 2 - P.ch, fr = cutRect(x, y - H / 2, w - 0.022, H / 2 - 0.06, 0.035); FX.carve(f, fr, 0.012, 0.35); FX.inlay(f, abs(fr + 0.018), 0.0055, 0.32);
    const cy = H - 0.42, a = 0.72; const sd = FX.starD(x, (y - cy) * a, 0.1, 0.056, 8, 0); FX.inlay(f, abs(sd), 0.009, 0.6); FX.engrave(f, abs(sd + 0.016), 0.004, 0.0014, 0.3);
    f.tone += 0.05 * sst(0.1, 0.9, FX.fbm(ctx.p[0] * 6, ctx.p[1] * 3, 5, 3));
    rime(f, ctx, 0.02 + 0.6 * sst(0.4, 0, y) + 0.34 * sst(0.02, 0, ctx.ed.edge), 21); drips(H, 0.6, 0.3, 6)(f, ctx);
  }, 1.05, P.ch, 1);
  // the capital: a neck, the moon frieze (white with frost), a cornice, two set-back tiers
  wall('p3', P.sh, P.cap, P.y3, P.y4, icy(56, 0.62), 0.8);
  wall('p4', P.cap, P.cap, P.y4, P.y5, (f, ctx) => {
    slate(57, { tone: 0.4, wear: 1.0 })(f, ctx); const H = P.y5 - P.y4, x = ctx.s, y = ctx.t - H / 2, st = 0.105, k = max(-2, min(2, round(x / st))), dx = x - k * st, r = hypot(dx, y), R = 0.047;
    FX.carve(f, r - R - 0.004, 0.012, 0.45); if (r < R * 0.93) { f.tone = 0.72 + 0.2 * FX.fbm(ctx.p[0] * 30, ctx.p[1] * 30, 4, 2); }
    const ph = [-0.62, 0, 9, 0, 0.62][k + 2]; // waxing crescent, half, full, half, waning crescent
    const lit = k === 0 ? r - R * 0.92 : abs(k) === 1 ? max(r - R * 0.92, -Math.sign(k) * dx * 1 - 0.002) : max(r - R * 0.92, R * 0.86 - hypot(dx + Math.sign(k) * R * 0.55, y)); void ph;
    if (lit < 0.002) { const m = sst(0.002, -0.004, lit); f.d -= 0.015 * m; f.moss = max(f.moss, 0.95 * m); f.ink = 1; f.tone += 0.25 * m; f.glow = max(f.glow, 0.1 * m); }
    for (const e of [-1, 1]) { FX.relief(f, abs(y - e * (H / 2 - 0.018)) - 0.01, 0.006); if (abs(y - e * (H / 2 - 0.018)) < 0.012) f.moss = max(f.moss, 0.55); }
    rime(f, ctx, 0.34 + 0.4 * sst(0.035, 0, ctx.ed.edge), 23);
  }, 1.7);
  wall('p5', P.cap, P.crn, P.y5, P.y5 + 0.025, icy(58, 0.6), 0.6);
  wall('p6', P.crn, P.crn, P.y5 + 0.025, P.y6, icy(59, 0.66), 1.0);
  ledge('p7', P.crn, P.t1, P.y6, false, icy(60, 0.85));
  wall('p8', P.t1, P.t1 - 0.05, P.y6, P.y7, icy(61, 0.6), 0.8);
  wall('p9', P.t1 - 0.05, P.t2, P.y7, P.y8, icy(62, 0.8), 0.8);
  L.push(poly({ id: 'pt', tag: 'pillar', outer: [[-P.t2 / 2, -P.t2 / 2], [P.t2 / 2, -P.t2 / 2], [P.t2 / 2, P.t2 / 2], [-P.t2 / 2, P.t2 / 2]], frame: { o: [0, P.y8, 0], U: [1, 0, 0], V: [0, 0, -1] }, field: icy(63, 0.9), sub: 0, dens: 0.6, inst: spots }));
  return L;
}

export const SIZE = [2048, 2048], GROUND = 0, AO_FAR = 2.4, HI_STEP = 0.0036;
export const META = {
  steps: B.dais.map(t => ({ R: t.R, y: t.y1, y0: t.y0 })),
  floorY: B.dais[2].y1, floorR: B.dais[2].R * C18, topY: B.slab.y1, topR: B.slab.R, topA: B.slab.R * C18, slabY: B.slab.y0, bodyR: B.body.R,
  pillars: B.pil.ang.map(a => [sin(a * DEG) * B.pil.r, cos(a * DEG) * B.pil.r, a]),
  pil: { r: B.pil.r, ped: B.pil.ped, y0: B.pil.y0, y2: B.pil.y2, sh: B.pil.sh, y3: B.pil.y3, y4: B.pil.y4, cap: B.pil.cap, y5: B.pil.y5, crn: B.pil.crn, y6: B.pil.y6, t1: B.pil.t1, y7: B.pil.y7, y8: B.pil.y8 },
};
