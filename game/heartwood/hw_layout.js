// The Heartwood, step 2: where everything stands (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8: "landmarks should
// be full size" (the land stays at one third); Dec 12, on camp altars: "fewer if there isnt enough room for more".
//
// Eleven Altars' Heartwood chapter finds every place from the land itself when it loads (chapter/heartwood/sites.js,
// findSites). That search measures two kinds of distance: how big a place is (the ring of the oldest trees round the
// belfry's clearing, 46 m; the great altar 15 to 21 m from the chapel; the oldest oak 15 m beyond it; the cut trunk 10 m
// to its side; the town gate in the town wall, 50 m out), and where on the land a place may go (110 to 170 m in from the
// wall, the hollow giant 160 m from every ruin, the camp altars 230 m apart, ...). Mirrormere could run its chapter's
// search as it is; the Heartwood's cannot: at one third, no ground is 170 m in from its wall. So the search is copied here
// line by line (heartSites), keeping every size of a place full size and taking every "where on the land" distance at one
// third (never less than the wind's reach where it is a distance from the wall). Each change is marked "Altars:" with
// Eleven Altars' own number beside it. Where a spot then does not work it is nudged the least it can be (NUDGES).
//
// Coordinates: x east, z SOUTH, metres (Eleven Altars' own: z north; its search only ever uses distances and the land's
// own shape, so it reads the same either way round, except the town gate's turn, marked below).
// Altars: the Knell (the Heartwood's great beastie, step 4) stands at S.knell, in the fallen belfry's clearing inside the
// ring of the oldest trees, as in Eleven Altars. Step 4 places it there; until then that spot is kept empty (KNELL below).
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
const { hypot, atan2, abs, min, max, cos, sin, PI } = Math;
const K = 1 / 3;
export const RING_R = 46;           // Eleven Altars' ring of the oldest trees round the belfry's clearing (sites.js RING_R), full size
// the "where on the land" distances: Eleven Altars' number, and here (a third; from the wall never under the wind's reach,
// region.js WALL.inner 38 m, plus a little: 45 m)
const IN = (m) => max(m * K, 45);
export const RULE = {
  landingIn: IN(110), landingR: 60, archIn: IN(120), greatIn: IN(140), hollowIn: IN(170), hollowShore: 45 * K, hollowFar: 160 * K, hollowAim: 260 * K,
  bridgeIn: IN(140), lesserIn: IN(160), lesserShore: 14 * K, lesserGap: 230 * K, lesserSlope: 0.3, lesserKeep: 40 * K, lesserFirst: 40 * K, lesserN: 7,
  herdIn: IN(150), herdGap: 300 * K, forestIn: IN(140),
};
// ---------------------------------------------------------------- nudges (metres east, metres south, and why)
// Filled in after checking every spot on this land (tests/heartwood/land_check.mjs). Empty: every spot stands where the
// search above finds it.
export const NUDGES = {};
const moved = (p, name) => { const n = NUDGES[name]; return n ? { ...p, x: p.x + n[0], z: p.z + n[1], nudged: hypot(n[0], n[1]), why: n[2], from: { x: p.x, z: p.z } } : p; };

// Altars (the Heartwood): the ground a witch walks on without a scramble. Eleven Altars' map of the Heartwood is steep in
// places (its hills and lake banks, a third as long and a third as high, so just as steep): about a quarter of the land
// inside the wall is steeper than 42 degrees. The witches climb any slope, but the start should not sit in a pocket that
// can only be left by a scramble, and the camp altars should be reached on foot. GENTLE: the largest stretch of ground
// that is dry (or wadeable: under 0.9 m), inside the wall and less steep than 1.2 (50 degrees), on a 4 m grid.
export const GENTLE = { step: 4, steep: 1.2, wade: 0.9 };
export function gentleGround(W) {
  const G = GENTLE.step, N = Math.ceil(W.SIZE / G), H0 = W.HALF, ok = new Uint8Array(N * N), part = new Int32Array(N * N).fill(-1);
  const st = (x, z, d = 2) => max(abs(W.h(x + d, z) - W.h(x - d, z)), abs(W.h(x, z + d) - W.h(x, z - d))) / (2 * d);
  // (the ruins' walls stand in the way: a spot their walls push a witch more than a metre off is not walked)
  const wall = (x, z) => { if (!W.place || !W.place.collide) return false; const p = { x, y: W.h(x, z), z }; W.place.collide(W, p, 0.35); return hypot(p.x - x, p.z - z) > 1; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -H0 + (i + 0.5) * G, z = -H0 + (j + 0.5) * G; if (W.wallDist(x, z) > 4 && W.h(x, z) - W.wlAt(x, z) > -GENTLE.wade && st(x, z) < GENTLE.steep && !wall(x, z)) ok[j * N + i] = 1; }
  let bestN = 0, bestC = -1, c = 0;
  for (let k0 = 0; k0 < N * N; k0++) { if (!ok[k0] || part[k0] >= 0) continue; let n = 0; const q = [k0]; part[k0] = c;
    while (q.length) { const k = q.pop(); n++; const i = k % N, j = (k / N) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N || b >= N) continue; const kk = b * N + a; if (ok[kk] && part[kk] < 0) { part[kk] = c; q.push(kk); } } }
    if (n > bestN) { bestN = n; bestC = c; } c++; }
  const on = (x, z) => { const i = Math.floor((x + H0) / G), j = Math.floor((z + H0) / G); return i >= 0 && j >= 0 && i < N && j < N && part[j * N + i] === bestC; };
  // near(x, z, r): gentle ground within r metres (a spot on a small bump or step at the edge of it still counts)
  const near = (x, z, r = 4) => { for (let dz = -r; dz <= r; dz += G) for (let dx = -r; dx <= r; dx += G) if (on(x + dx, z + dz)) return true; return false; };
  return { on, near, cells: bestN };
}

export function heartSites(W) {
  const H = W.HALF, sd = (x, z) => W.shoreAt(x, z), inside = (x, z) => W.wallDist(x, z), wl = (x, z) => W.wlAt(x, z);
  const dry = (x, z, m = 0.6) => W.h(x, z) > wl(x, z) + m;
  const slope = (x, z, r = 5) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const scan = (step, fn) => { const out = []; for (let z = -H + step / 2; z < H; z += step) for (let x = -H + step / 2; x < H; x += step) { const v = fn(x, z); if (v !== null && v !== undefined && v !== false) out.push(typeof v === 'object' ? { x, z, ...v } : { x, z, s: v }); } return out; };
  const around = (c, R, step, fn) => { const out = []; for (let z = c.z - R; z <= c.z + R; z += step) for (let x = c.x - R; x <= c.x + R; x += step) { const v = fn(x, z); if (v !== null && v !== undefined && v !== false) out.push({ x, z, s: v }); } return out; };
  const best = (L, key = 's') => L.reduce((a, b) => (!a || b[key] > a[key] ? b : a), null);
  const spread = (L, n, minGap, avoid = [], first = null) => {
    const out = first ? [first] : []; const far = p => min(...[...out, ...avoid].map(q => hypot(p.x - q.x, p.z - q.z)), 1e9);
    while (out.length < n) { let b = null, bd = -1; for (const p of L) { const d = far(p); if (d > bd) { bd = d; b = p; } } if (!b || bd < minGap) break; out.push(b); }
    return out;
  };
  const normal = (x, z) => { const e = 4, gx = sd(x + e, z) - sd(x - e, z), gz = sd(x, z + e) - sd(x, z - e), l = hypot(gx, gz) || 1; return { x: gx / l, z: gz / l }; };
  const site = name => W.sites.find(t => t.name === name) || W.sites[0];
  const houses = (W.ruins && W.ruins.houses) || [];
  const nearestHouse = p => houses.reduce((a, h) => (!a || hypot(h.x - p.x, h.z - p.z) < hypot(a.x - p.x, a.z - p.z) ? h : a), null);
  const clearOfHouses = (x, z, r) => houses.every(h => hypot(h.x - x, h.z - z) > r + 7.5 * h.s);
  const R = RULE, S = { houses, rule: R }, soft = gentleGround(W);
  S.gentleCells = soft.cells;
  S.town = site('The walled town'); S.chapel = site('The chapel'); S.belfry = site('The fallen belfry'); S.lakeside = site('The lakeside houses');
  const sitesAll = [S.town, S.chapel, S.belfry, S.lakeside];

  // the landing: Noi comes down by a green lake, on the flattest dry ground near the cut's start, back from the water.
  // Altars: within 60 m of the start (Eleven Altars: 110 m), at least 45 m in from the wall (110 m), and on the gentle
  // ground (GENTLE), so the witches can walk away from it without a scramble
  const sp = W.SPAWN;
  // (Altars: where no such spot is within 60 m, the search reaches twice and three times as far; and not on a ruin site)
  const landingAt = (LR, steep = 0.28) => best(around(sp, LR, 3, (x, z) => { const d = hypot(x - sp.x, z - sp.z), s = sd(x, z); if (d > LR || s < 9 || s > 45 || inside(x, z) < R.landingIn || !dry(x, z, 1.5) || !soft.on(x, z) || slope(x, z, 6) > steep || sitesAll.some(t => hypot(x - t.x, z - t.z) < t.r + 10)) return null; return -(slope(x, z, 6) * 40 + d * 0.02 + abs(s - 18) * 0.05 ); }));      /* Altars: on the gentle ground (GENTLE) */
  S.landing = landingAt(R.landingR) || landingAt(R.landingR * 2) || landingAt(R.landingR * 3) || landingAt(R.landingR * 3, 9) || { x: sp.x, z: sp.z, s: 0, fallback: true };
  { const n = normal(S.landing.x, S.landing.z); S.landing.yaw = atan2(n.x, n.z) + PI / 2; S.landing.out = n; }
  S.spawn = { x: S.landing.x + S.landing.out.x * 10, z: S.landing.z + S.landing.out.z * 10, yaw: atan2(-S.landing.out.x, -S.landing.out.z) };
  S.lake = { x: S.landing.x - S.landing.out.x * 30, z: S.landing.z - S.landing.out.z * 30 };

  // the fallen belfry: the Knell stands in its clearing, away from the ruined house the kit put there; the ring of the
  // oldest trees closes the clearing in, with one way through: the high root arch (all full size)
  { const B = S.belfry, h = nearestHouse(B); let ax = 1, az = 0; if (h) { const l = hypot(B.x - h.x, B.z - h.z) || 1; ax = (B.x - h.x) / l; az = (B.z - h.z) / l; }
    S.knell = { x: B.x + ax * 5, z: B.z + az * 5, yaw: atan2(-ax, -az) };
    S.tower = { x: S.knell.x + ax * 10 + az * 3, z: S.knell.z + az * 10 - ax * 3, yaw: atan2(ax, az) };
    S.ring = { x: B.x, z: B.z, r: RING_R }; }
  // the arch: where the ground outside the ring is easiest to stand on, turned toward the walled town (the old road).
  // Altars: the ground outside it at least 45 m in from the wall (Eleven Altars: 120 m)
  { const Rg = S.ring, toTown = atan2(S.town.z - Rg.z, S.town.x - Rg.x); let bestA = null, bs = -1e9;
    for (let k = 0; k < 72; k++) { const a = k / 72 * PI * 2, ox = Rg.x + cos(a) * (Rg.r + 14), oz = Rg.z + sin(a) * (Rg.r + 14);
      if (inside(ox, oz) < R.archIn || !dry(ox, oz, 1)) continue;
      const da = abs(((a - toTown + PI * 3) % (PI * 2)) - PI), s = -slope(ox, oz, 6) * 30 - abs(W.h(ox, oz) - W.h(Rg.x + cos(a) * Rg.r, Rg.z + sin(a) * Rg.r)) * 0.6 - da * 6;
      if (s > bs) { bs = s; bestA = a; } }
    const a = bestA ?? toTown; S.arch = { a, x: Rg.x + cos(a) * Rg.r, z: Rg.z + sin(a) * Rg.r, foot: { x: Rg.x + cos(a) * (Rg.r + 7), z: Rg.z + sin(a) * (Rg.r + 7) }, inner: { x: Rg.x + cos(a) * (Rg.r - 8), z: Rg.z + sin(a) * (Rg.r - 8) } };
    S.arch.yaw = atan2(cos(a), sin(a)); }
  S.hart = { x: (S.knell.x * 0.45 + S.arch.inner.x * 0.55), z: (S.knell.z * 0.45 + S.arch.inner.z * 0.55) };

  // the great altar: by the ruined chapel, on its level ground, clear of the house's walls; the oldest oak beyond it, its
  // roots running under the dais; the cut trunk of the Rite of the Rings in the chapel yard beside them (all full size).
  // Altars: at least 45 m in from the wall (Eleven Altars: 140 m)
  { const C = S.chapel, h = nearestHouse(C) || { x: C.x, z: C.z, s: 1 };
    S.chapelHouse = h;
    const cand = []; for (let k = 0; k < 48; k++) for (const r of [15, 17, 19, 21]) { const a = k / 48 * PI * 2, x = C.x + cos(a) * r, z = C.z + sin(a) * r;
      if (!clearOfHouses(x, z, 5.2) || !dry(x, z, 1.2) || inside(x, z) < R.greatIn) continue; cand.push({ x, z, s: -slope(x, z, 5) * 60 - abs(r - 17) * 0.3 - hypot(x - S.belfry.x, z - S.belfry.z) * 0.002 }); }
    const g = moved(best(cand) || { x: C.x + 18, z: C.z }, 'great');
    const ox = g.x - h.x, oz = g.z - h.z, ol = hypot(ox, oz) || 1;
    S.great = { x: g.x, z: g.z, rot: atan2(h.x - g.x, h.z - g.z), nudged: g.nudged, why: g.why };
    S.oak = { x: g.x + ox / ol * 15, z: g.z + oz / ol * 15 };
    const side = [1, -1].map(k => ({ x: g.x + (-oz / ol) * 10 * k + ox / ol * 3, z: g.z + (ox / ol) * 10 * k + oz / ol * 3 })).map(p => ({ ...p, s: -slope(p.x, p.z, 3) * 50 + (clearOfHouses(p.x, p.z, 2) ? 0 : -100) + (dry(p.x, p.z, 1) ? 0 : -100) }));
    S.rings = moved(best(side), 'rings'); S.rings.yaw = atan2(g.x - S.rings.x, g.z - S.rings.z); }

  // the walled town's gate: in the gap the ruins kit left in the town wall for the road (ruins/index.js PLANS), half
  // swallowed by an old trunk. Altars: the kit lays the town out by the map's slope with Eleven Altars' own formula
  // (ruinScatter), which runs unchanged here on this land's z-south heights, so the same formula finds its gap here
  { const T = S.town, e = 30, gx = W.mapH(T.x + e, T.z) - W.mapH(T.x - e, T.z), gz = W.mapH(T.x, T.z + e) - W.mapH(T.x, T.z - e), a0 = atan2(-gx, gz) || 0;
    const a = 0.05 * PI * 2 + a0, r = 50; S.gate = { x: T.x + cos(a) * r, z: T.z + sin(a) * r, yaw: -a + PI / 2, out: { x: cos(a), z: sin(a) } };
    S.gate.trunk = { x: S.gate.x + cos(S.gate.yaw) * 4.2, z: S.gate.z - sin(S.gate.yaw) * 4.2 }; }

  // the hollow giant: an old tree you can climb inside, on flat forest floor away from the ruins and the lakes.
  // Altars: 45 m in from the wall (170 m), 15 m from the water (45 m), 53 m from every ruin's edge and the landing (160 m
  // from their middles), aiming for 87 m (260 m)
  S.hollow = moved(best(scan(4, (x, z) => { if (inside(x, z) < R.hollowIn || sd(x, z) < 6) return null; const byMap = fromMap('heartwood', 'The hollow giant', { x, z }) < 45; if (sd(x, z) < R.hollowShore && !byMap || slope(x, z, 6) > (byMap ? 0.42 : 0.25)) return null;
    const far = min(...sitesAll.map(t => hypot(x - t.x, z - t.z) - t.r), hypot(x - S.landing.x, z - S.landing.z), hypot(x - S.ring.x, z - S.ring.z) - RING_R - 10);
    const o = fromMap('heartwood', 'The hollow giant', { x, z }); if (far < R.hollowFar && o > 45) return null; if (far < 14) return null; return W.b(x, z, 1) - o * 0.06 - slope(x, z, 6) * 6; /* (Dec 21: by the map's own spot) */ })) || { x: S.town.x - 70, z: S.town.z - 70 }, 'hollow');

  // the root bridge: roots grown right across a narrow neck of a green lake, bank to bank (full size: 14 to 38 m across).
  // Altars: scanned every 4 m (8 m), 45 m in from the wall (140 m)
  { let bb = null;
    for (const p of scan(4, (x, z) => (sd(x, z) < -3 && inside(x, z) > R.bridgeIn ? 1 : null))) {
      for (let k = 0; k < 12; k++) { const a = k / 12 * PI, dx = cos(a), dz = sin(a); let L1 = -1, L2 = -1;
        for (let t = 1; t < 40; t += 1) { if (L1 < 0 && sd(p.x + dx * t, p.z + dz * t) > 1) L1 = t; if (L2 < 0 && sd(p.x - dx * t, p.z - dz * t) > 1) L2 = t; if (L1 > 0 && L2 > 0) break; }
        if (L1 < 0 || L2 < 0) continue; const span = L1 + L2; if (span < 14 || span > 38) continue;
        const A = { x: p.x + dx * (L1 + 3), z: p.z + dz * (L1 + 3) }, B = { x: p.x - dx * (L2 + 3), z: p.z - dz * (L2 + 3) };
        if (!dry(A.x, A.z, 0.8) || !dry(B.x, B.z, 0.8)) continue;
        const s = -abs(span - 24) * 0.4 - abs(W.h(A.x, A.z) - W.h(B.x, B.z)) * 0.8 - slope(A.x, A.z, 4) * 8 - slope(B.x, B.z, 4) * 8 - abs(L1 - L2) * 0.3 - fromMap('heartwood', 'The root bridge', p) * 0.25;      // (Dec 21: nearest the map's own spot)
        if (!bb || s > bb.s) bb = { s, a: A, b: B, wl: wl(p.x, p.z), mid: { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 } }; } }
    S.bridge = bb; }

  // the Rootway trees (full size, by their places)
  const exitOf = (p, toward, d = 5) => { const dx = toward.x - p.x, dz = toward.z - p.z, l = hypot(dx, dz) || 1; return { x: p.x + dx / l * d, z: p.z + dz / l * d }; };
  const byLake = best(around(S.landing, 60, 4, (x, z) => { const d = hypot(x - S.landing.x, z - S.landing.z), s = sd(x, z); if (d < 26 || d > 60 || s < 8 || !dry(x, z, 1.5) || slope(x, z, 4) > 0.3) return null; return -abs(d - 38) * 0.1 - slope(x, z, 4) * 20; })) || { x: S.landing.x + 30, z: S.landing.z };
  // (Altars: at a third the lakeside houses' disc is ringed by lake on most sides; where nothing dry is found within 70 m
  // it may stand at the edge of the houses' own ground (its reach less 8 m) on ground up to 0.45 steep, then
  // the search reaches 110 m, then 150 m on ground up to 0.5 steep; the spot must be on the gentle ground, and 45 m in from the wall)
  const lakesideAt = (LR, sl = 0.3, dmin = S.lakeside.r + 10) => best(around(S.lakeside, LR, 4, (x, z) => { const d = hypot(x - S.lakeside.x, z - S.lakeside.z); if (d < dmin || d > LR || inside(x, z) < IN(0) || !dry(x, z, 1.5) || slope(x, z, 4) > sl || !clearOfHouses(x, z, 4) || !soft.on(x, z)) return null; return -abs(d - 48) * 0.1 - slope(x, z, 4) * 20; }));
  const byLakeside = lakesideAt(70) || lakesideAt(70, 0.45, S.lakeside.r - 8) || lakesideAt(110) || lakesideAt(150, 0.5) || { x: S.lakeside.x + 50, z: S.lakeside.z };
  S.trees = [
    { id: 'lake', name: 'the green lake, by the landing', x: byLake.x, z: byLake.z, r: 3.4 },
    { id: 'oak', name: 'the oldest oak, by the chapel', x: S.oak.x, z: S.oak.z, r: 6.5, big: true },
    { id: 'gate', name: 'the town gate', x: S.gate.trunk.x, z: S.gate.trunk.z, r: 4.8, big: true },
    { id: 'belfry', name: "the belfry's clearing", x: S.ring.x + cos(S.arch.a + 1.9) * (RING_R - 9), z: S.ring.z + sin(S.arch.a + 1.9) * (RING_R - 9), r: 3.4, inRing: true },
    { id: 'hollow', name: 'the hollow giant', x: S.hollow.x, z: S.hollow.z, r: 8, big: true },
    { id: 'lakeside', name: 'the lakeside houses', x: byLakeside.x, z: byLakeside.z, r: 3.4 },
  ];
  for (const t of S.trees) {
    const toward = t.id === 'oak' ? { x: 2 * S.oak.x - S.great.x, z: 2 * S.oak.z - S.great.z } : t.id === 'gate' ? S.town : t.id === 'belfry' ? S.knell : t.id === 'lakeside' ? S.lakeside : t.id === 'lake' ? S.landing : { x: t.x + 10, z: t.z };
    t.exit = exitOf(t, toward, t.r + 2.6);
  }

  // the camp altars (Eleven Altars' lesser altars): flat, dry, clear ground spread round the Heartwood, the first close to
  // the landing. Altars: scanned every 4 m (12 m); 4.7 m from the water (14 m); 53 m in from the wall (160 m); kept 13 m off
  // the places (40 m); the first at least 13 m from the landing (40 m); 77 m apart (230 m); up to seven (Eleven Altars'
  // own count), fewer where no spot that far apart is left. Sizes kept full: a site's own reach plus 22 m, the ring plus 20 m.
  const keepOff = [S.landing, S.great, S.oak, S.rings, S.gate, S.hollow, ...S.trees, ...(S.bridge ? [S.bridge.mid] : [])];
  const land = scan(4, (x, z) => { const s = sd(x, z); if (s < R.lesserShore || inside(x, z) < R.lesserIn || slope(x, z, 4) > R.lesserSlope || !dry(x, z, 1) || !soft.on(x, z)) return null;
    if (sitesAll.some(t => hypot(x - t.x, z - t.z) < t.r + 22) || hypot(x - S.ring.x, z - S.ring.z) < RING_R + 20) return null; return 1; });
  const near = best(land.filter(p => hypot(p.x - S.landing.x, p.z - S.landing.z) > R.lesserFirst).map(p => ({ ...p, s: -hypot(p.x - S.landing.x, p.z - S.landing.z) })));
  // (Dec 21) the map's own spots first, then the spreading rule
  const pool = land.filter(p => keepOff.every(q => hypot(p.x - q.x, p.z - q.z) > R.lesserKeep)), got = campPins('heartwood', pool, near ? [near] : [], { n: R.lesserN, gap: R.lesserGap });
  while (got.length < R.lesserN) { let b = null, bd = -1; for (const p of pool) { const dd = min(...got.map(q => hypot(p.x - q.x, p.z - q.z)), 1e9); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < R.lesserGap) break; got.push(b); }
  S.lesser = got
    .map((p, i) => ({ id: 'heartwood-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, rot: atan2(S.great.x - p.x, S.great.z - p.z) }));
  S.landPool = land.length;
  // Altars: where the Knell stands (step 4: until then nothing stands there; the great altar lights without it)
  S.knellSpot = { x: S.knell.x, z: S.knell.z, yaw: S.knell.yaw, note: 'the Knell, the great beastie, in the fallen belfry\'s clearing (step 4)' };
  // Altars (step 4, Dec 14): where the beasts live, Eleven Altars' own search (chapter/heartwood/sites.js, its last lines)
  // with the "where on the land" distances at a third (IN, K) and the ruins and the ring full size: red deer herds on the
  // open ground by the lakes, owls, badgers and boar under the trees, Sapwights among the oldest trunks, the old grey
  // badger digging under the walled town, four calm ones near the start. Searched after every other spot, so none of
  // those moves. (Eleven Altars' martens are left out of this land: their model is the largest of all; snarls and
  // Rotwardens are met as staged fights, hw_fight.js, not placed.)
  { const avoidStart = [S.landing, S.spawn], ringFar = (x, z, k = 14) => hypot(x - S.ring.x, z - S.ring.z) > RING_R + k;
    const ground = (x, z, minIn = R.forestIn) => inside(x, z) > minIn && dry(x, z, 0.8) && ringFar(x, z) && slope(x, z, 4) < 0.45;
    S.herds = spread(scan(6, (x, z) => { const s = sd(x, z); if (s < 22 * K || s > 170 * K || !ground(x, z, R.herdIn) || W.b(x, z, 1) > 0.65 || slope(x, z, 6) > 0.25) return null; return 1; }), 4, R.herdGap, avoidStart);
    const forest = scan(5, (x, z) => (ground(x, z) && sd(x, z) > 20 * K && W.b(x, z, 1) > 0.3 ? 1 : null));
    S.owls = spread(forest, 8, 200 * K, [...avoidStart, ...S.herds]);
    S.badgers = spread(forest, 6, 230 * K, [...avoidStart, ...S.owls]);
    S.boars = spread(forest, 5, 260 * K, [...avoidStart, ...S.herds, ...S.badgers]);
    S.sapwights = spread(forest.filter(p => sitesAll.every(t => hypot(p.x - t.x, p.z - t.z) > t.r + 30 * K)), 4, 300 * K, [...avoidStart, S.hollow]);
    S.oldBadger = (() => { const T = S.town; const c = best(around(T, 70, 4, (x, z) => { const d = hypot(x - T.x, z - T.z); if (d < 20 || d > 44 || !clearOfHouses(x, z, 3) || !dry(x, z)) return null; return -abs(d - 30); })); return c || { x: T.x + 30, z: T.z }; })();
    S.calm = around(S.spawn, 60, 4, (x, z) => { const d = hypot(x - S.spawn.x, z - S.spawn.z); return d > 24 && d < 60 && sd(x, z) > 6 * K && ground(x, z, IN(120)) ? 1 : null; }).filter((_, i) => i % 9 === 0).slice(0, 4); }
  return S;
}

// ---------------------------------------------------------------- what is cleared of trees, rocks and ferns
// Eleven Altars' chapter's own clearing (its index.js start), full size: the landing 22 m, the start 9 m, the great altar
// 9 m, the oak 9 m, the cut trunk 4 m, the gate 7 m, the hollow giant 18 m, the arch's foot 10 m, the Knell 8 m, the stump
// 7 m, every 8 m round the ring, each Rootway tree its size and 3 m, each camp altar 8 m, the bridge's ends 5 m
export function clearings(S) {
  const ring = []; for (let a = 0; a < PI * 2; a += 8 / RING_R) ring.push({ x: S.ring.x + cos(a) * RING_R, z: S.ring.z + sin(a) * RING_R, r: 6 });
  return [{ ...S.landing, r: 22 }, { ...S.spawn, r: 9 }, { ...S.great, r: 9 }, { ...S.oak, r: 9 }, { ...S.rings, r: 4 }, { ...S.gate, r: 7 }, { ...S.hollow, r: 18 }, { ...S.arch.foot, r: 10 }, { ...S.knell, r: 8 }, { ...S.tower, r: 7 },
    ...ring, ...S.trees.map(t => ({ ...t, r: t.r + 3 })), ...S.lesser.map(l => ({ ...l, r: 8 })), ...(S.bridge ? [{ ...S.bridge.a, r: 5 }, { ...S.bridge.b, r: 5 }] : [])];
}
