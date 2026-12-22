// Where everything in Bogmire Fen stands: Eleven Altars' own search (chapter/bogmire/sites.js, findSites), copied here and
// made to work on the fen at one third. Eleven Altars finds every place from the land when the page loads (so a newer cut
// carries its chapter along); this does the same, in the same order and by the same tests.
// Altars (Bogmire): what changed for one third, each a proposal (as Mirrormere's camp rule, mere_layout.js CAMP):
//   - distances that measure the LAND (how far in from the wall, how far apart places are, how far a search reaches)
//     are a third (the land is a third)
//   - the PLACES keep their own size (Christopher, Dec 8: "landmarks should be full size"): the dark heart (its peat
//     island 36 m round, its moat out to 78 m, the ring of drowned thickets, Eleven Altars' HEART, used as it is), the
//     stilt town's pool, the ferry's crossing, the weirs' channel, the mire, the huts. Where the one-third land has no
//     channel or pool as wide as a full-size place needs, the search takes the widest there is, and the page shapes the
//     ground under the place (bog_marks.js), as Mirrormere shapes the lodge's bank
//   - the ground a witch stands on is full size ("6 to 30 m from the water" and the like stay as Eleven Altars has them,
//     or are eased where the one-third land has nothing that wide: each such number is marked "eased")
//   - Eleven Altars' z is north; here z is south (bog_data.js). Its lore spot for the stilt town is turned the same way
// The great beastie's spot (Christopher's step 4): Eleven Altars' Lantern Choir hangs over the black water behind the
// great altar (S.choir), and Old Gulp, the fen's great beast (calmed, never hurt), sits on the island (S.gulp). Both are
// marked here; nothing stands there until step 4.
// Coordinates: x east, z south, metres.
import { HEART } from 'ea/chapter/bogmire/sites.js';
import { MAP_PLACES, fromMap } from '../shared/map_places.js';
export { HEART };
const { hypot, atan2, abs, min, max, PI, cos, sin } = Math;
export const K = 1 / 3;      // the land's scale (bog_data.js scale.k)

// (Dec 21) how far a spot is from the Tidemark map's own spot for a place: each search below takes the nearest good ground to it
const offMap = (name, x, z) => fromMap('bogmire', name, { x, z });
export function findSites(W) {
  const H = W.HALF, sd = (x, z) => W.shoreAt(x, z), inside = (x, z) => W.wallDist(x, z), wl = (x, z) => W.wlAt(x, z);
  const depth = (x, z) => wl(x, z) - W.h(x, z);
  const slope = (x, z, r = 5) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const scan = (step, fn, lim = H) => { const out = []; for (let z = -lim + step / 2; z < lim; z += step) for (let x = -lim + step / 2; x < lim; x += step) { if (inside(x, z) < 40 * K) continue; const v = fn(x, z); if (v !== null && v !== undefined && v !== false) out.push(typeof v === 'object' ? { x, z, ...v } : { x, z, s: v }); } return out; };
  const around = (c, R, step, fn) => { const out = []; for (let z = c.z - R; z <= c.z + R; z += step) for (let x = c.x - R; x <= c.x + R; x += step) { const v = fn(x, z); if (v !== null && v !== undefined && v !== false) out.push({ x, z, s: v }); } return out; };
  const best = (L, key = 's') => L.reduce((a, b) => (!a || b[key] > a[key] ? b : a), null);
  const spread = (L, n, minGap, avoid = [], first = null) => {
    const out = first ? [first] : []; const far = p => min(...[...out, ...avoid].map(q => hypot(p.x - q.x, p.z - q.z)), 1e9);
    while (out.length < n) { let b = null, bd = -1; for (const p of L) { const d = far(p); if (d > bd) { bd = d; b = p; } } if (!b || bd < minGap) break; out.push(b); }
    return out;
  };
  const S = { eased: [] };
  // the dark heart: the region's kept site (levelled, dry, cleared by the region builder)
  const site = W.sites.find(t => /dark heart/i.test(t.name)) || W.sites[0] || { x: W.middle.x, z: W.middle.z, r: 36 };
  S.heart = { x: site.x, z: site.z, r: HEART.island, wl: wl(site.x, site.z) };
  const nearHeart = (x, z, pad = 0) => hypot(x - S.heart.x, z - S.heart.z) < HEART.moatOut + pad;
  // the landing: a peat island near the cut's start (the region kit's: the land's middle): the flattest dry ground with
  // water round it, room for the ship. Altars: the search reaches a third as far (160 m / 3), and stays a third as far in
  // from the wall and from the heart's ring; the shore test (8 to 34 m from the water) is eased to 5 to 24 m: at one
  // third few peat islands are 16 m across
  const sp = W.SPAWN;
  const landingAt = (R, s0, s1) => best(around(sp, R, 2, (x, z) => { const d = hypot(x - sp.x, z - sp.z), s = sd(x, z); if (d > R || s < s0 || s > s1 || inside(x, z) < 120 * K || nearHeart(x, z, 140 * K)) return null; return -(slope(x, z, 6) * 40 + d * 0.012 / K + abs(s - 14) * 0.04); }));
  S.landing = landingAt(160 * K, 5, 24);
  if (!S.landing) { S.landing = landingAt(160, 4, 30); S.eased.push('landing: searched 160 m round the middle'); }
  { const e = 4, gx = sd(S.landing.x + e, S.landing.z) - sd(S.landing.x - e, S.landing.z), gz = sd(S.landing.x, S.landing.z + e) - sd(S.landing.x, S.landing.z - e), l = hypot(gx, gz) || 1;
    S.landing.out = { x: gx / l, z: gz / l }; S.landing.yaw = atan2(S.heart.x - S.landing.x, S.heart.z - S.landing.z) + PI / 2; }
  // the witches, when they come on foot: a few steps from the landing, looking toward the dark heart
  { const a = atan2(S.heart.x - S.landing.x, S.heart.z - S.landing.z); S.spawn = { x: S.landing.x + sin(a) * 10, z: S.landing.z + cos(a) * 10, yaw: a };
    if (sd(S.spawn.x, S.spawn.z) < 3) S.spawn = { x: S.landing.x + S.landing.out.x * 8, z: S.landing.z + S.landing.out.z * 8, yaw: a };
    if (sd(S.spawn.x, S.spawn.z) < 1) S.spawn = { x: S.landing.x, z: S.landing.z, yaw: a }; }
  // the way in: the side of the heart facing the landing; the Lantern Choir hangs over the moat on the far side
  S.heart.face = atan2(S.landing.x - S.heart.x, S.landing.z - S.heart.z);
  const onIsland = (a, r) => ({ x: S.heart.x + sin(S.heart.face + a) * r, z: S.heart.z + cos(S.heart.face + a) * r });
  S.altar = { ...onIsland(0, 0), rot: S.heart.face };                          // the great altar in the island's middle, facing the way in
  S.ring = { ...onIsland(PI * 0.62, 17) };                                      // the rite's ring of rush-lights, to one side
  S.gulp = { ...onIsland(-PI * 0.55, 19) };                                     // Old Gulp's seat, on the other side (step 4)
  S.choir = { ...onIsland(PI, 46), a: S.heart.face + PI };                      // the great Gnaw, over the black water behind the altar (step 4)
  S.dive = { ...onIsland(0, (HEART.band[0] + HEART.band[1]) / 2) };            // where to go under the thickets: toward the landing
  // the drowned stilt town: the deepest wide pool on the side of the fen nearest the lore's spot (out past the wall).
  // Altars: the lore spot at one third, z turned south; the pool's test reads a third as far out (7 and 13 m, not 20 and
  // 40) and asks 1 m of depth, not 1.4 (the page deepens the town's pool to its own full size: bog_marks.js)
  const A = W.D.atlas, mpp = A.metresPerPixel;
  const LORE = { x: (1752 - A.centre[0]) * mpp, z: (2512 - A.centre[1]) * mpp };
  const pool = (x, z, r1 = 20 * K, r2 = 40 * K, dd = 1.0) => { let n = 0; for (let a = 0; a < 8; a++) for (const r of [r1, r2]) if (depth(x + cos(a * PI / 4) * r, z + sin(a * PI / 4) * r) > dd) n++; return n / 16; };
  S.town = best(scan(4, (x, z) => { if (depth(x, z) < 1.2 || inside(x, z) < 150 * K || nearHeart(x, z, 120 * K)) return null; const p = pool(x, z); if (p < 0.5) return null; return p * 150 - offMap('The drowned stilt town', x, z) * 3; }));
  if (!S.town) { S.town = best(scan(4, (x, z) => { if (depth(x, z) < 0.6 || inside(x, z) < 150 * K || nearHeart(x, z, 120 * K)) return null; return pool(x, z, 4, 8, 0.4) * 150 - offMap('The drowned stilt town', x, z) * 3; })); S.eased.push('town: the widest pool with 0.6 m of water'); }
  S.town.lore = LORE;
  // the ferry chain: across a channel, the crossing nearest the way from the landing to the heart. Altars: the channels
  // are a third as wide, so a crossing of 10 to 40 m (Eleven Altars: 25 to 70 m, best near 40); the chain is as long as
  // the crossing is (the posts, chain and sunk raft are full size)
  const mid = { x: (S.landing.x + S.heart.x) / 2, z: (S.landing.z + S.heart.z) / 2 };
  const cross = (x, z, w0 = 10, w1 = 40) => { // a straight crossing of water through (x, z), dry ground at both ends
    let bestC = null;
    for (let k = 0; k < 8; k++) { const a = k * PI / 8, dx = sin(a), dz = cos(a); let r1 = 0, r2 = 0;
      while (r1 < w1 && depth(x + dx * r1, z + dz * r1) > 0.2) r1 += 1; while (r2 < w1 && depth(x - dx * r2, z - dz * r2) > 0.2) r2 += 1;
      if (r1 >= w1 || r2 >= w1 || r1 + r2 < w0 || r1 + r2 > w1) continue; if (!bestC || r1 + r2 < bestC.w) bestC = { w: r1 + r2, a, r1, r2 }; }
    return bestC;
  };
  S.ferry = best(scan(4, (x, z) => { if (depth(x, z) < 0.8 || inside(x, z) < 160 * K || nearHeart(x, z, 60 * K)) return null; const c = cross(x, z); if (!c) return null; return { s: -offMap('The ferry chain and sunk raft', x, z) * 3 - abs(c.w - 20), c }; }));
  if (S.ferry) { const c = S.ferry.c; S.ferry.yaw = c.a; S.ferry.ends = [{ x: S.ferry.x + sin(c.a) * (c.r1 + 3), z: S.ferry.z + cos(c.a) * (c.r1 + 3) }, { x: S.ferry.x - sin(c.a) * (c.r2 + 3), z: S.ferry.z - cos(c.a) * (c.r2 + 3) }]; }
  // the bell buoy: out in the widest open water
  S.buoy = best(scan(5, (x, z) => { if (depth(x, z) < 1.2 || inside(x, z) < 160 * K || nearHeart(x, z, 80 * K) || hypot(x - S.town.x, z - S.town.z) < 250 * K) return null; return pool(x, z) * 60 - offMap('The bell buoy', x, z) * 2; }));
  // the eel weirs: a narrow channel (Eleven Altars: 8 to 24 m across; Altars: 5 to 20), a line of stakes across it, away
  // from the other places
  const used = [S.landing, S.heart, S.town, S.ferry, S.buoy].filter(Boolean);
  S.weirs = best(scan(4, (x, z) => { const d = depth(x, z); if (d < 0.5 || d > 3 || inside(x, z) < 160 * K || used.some(u => hypot(x - u.x, z - u.z) < 220 * K)) return null;
    let k0 = null; for (let k = 0; k < 8; k++) { const a = k * PI / 8, dx = sin(a), dz = cos(a); let r1 = 0, r2 = 0; while (r1 < 20 && depth(x + dx * r1, z + dz * r1) > 0.2) r1 += 1; while (r2 < 20 && depth(x - dx * r2, z - dz * r2) > 0.2) r2 += 1; if (r1 < 20 && r2 < 20 && r1 + r2 > 5 && (!k0 || r1 + r2 < k0.w)) k0 = { w: r1 + r2, a }; }
    return k0 ? { s: -k0.w * 0.5 - offMap('The eel weirs', x, z) * 2, w: k0.w, a: k0.a } : null; }));
  if (S.weirs) S.weirs.yaw = S.weirs.a;
  used.push(S.weirs);
  // the mire: a wide, flat stretch of peat just above the water (soft black mud, it sucks at your feet). Altars: its
  // ground is read a third as far out (3 and 7 m, not 10 and 20); the page lays the mire's full-size flat (r 24 m)
  S.mire = best(scan(5, (x, z) => { const d = depth(x, z); if (d > -0.1 || d < -1.6 || slope(x, z, 6) > 0.12 || inside(x, z) < 180 * K || used.filter(Boolean).some(u => hypot(x - u.x, z - u.z) < 200 * K)) return null;
    let n = 0; for (let a = 0; a < 8; a++) for (const r of [10 * K, 20 * K]) { const dd = depth(x + cos(a * PI / 4) * r, z + sin(a * PI / 4) * r); if (dd < -0.05 && dd > -1.8) n++; } return n - offMap('The black mire', x, z) * 0.6; }));
  if (S.mire) S.mire.r = 24;
  used.push(S.mire);
  // the peat cutters' huts: on dry ground at the mire's far side from the landing (the huts and the mire are full size:
  // 38 m from the mire's middle, as Eleven Altars; Altars: and never on the mire's own 24 m, plus 8 m)
  if (S.mire) { const q = MAP_PLACES.bogmire["The peat cutters' huts"][0], a = atan2(q[0] - S.mire.x, q[1] - S.mire.z);
    S.huts = best(around({ x: S.mire.x + sin(a) * 38, z: S.mire.z + cos(a) * 38 }, 30, 2, (x, z) => (sd(x, z) > 3 && depth(x, z) < -0.35 && inside(x, z) > 60 * K && hypot(x - S.mire.x, z - S.mire.z) > S.mire.r + 8 ? -slope(x, z, 4) * 30 - hypot(x - S.mire.x, z - S.mire.z) * 0.02 : null))) || { x: S.mire.x + sin(a) * 36, z: S.mire.z + cos(a) * 36 };
    S.huts.yaw = a + PI; }
  // the dead lamp-poles: along the channels' banks all over the fen; every flame leans toward the dark heart. Altars:
  // a third as far apart (110 m / 3) and as far in from the wall; as many as there is room for, up to Eleven Altars' 46
  S.poles = spread(scan(4, (x, z) => { const s = sd(x, z); return s > -3 && s < 4 && inside(x, z) > 120 * K && !nearHeart(x, z, 30 * K) ? 1 : null; }), 46, 110 * K, [S.landing]);
  // where the beasts live (step 4: spots only, as Eleven Altars has them, at a third)
  const avoidStart = [S.landing, S.spawn];
  const shallow = (x, z) => { const d = depth(x, z); return d > 0.15 && d < 1.0; };
  S.bitterns = spread(scan(4, (x, z) => (shallow(x, z) && inside(x, z) > 110 * K && !nearHeart(x, z, 20 * K) ? 1 : null)), 10, 140 * K, avoidStart);
  S.toads = spread(scan(4, (x, z) => { const s = sd(x, z); return s > 1 && s < 10 && inside(x, z) > 110 * K && !nearHeart(x, z, 20 * K) ? 1 : null; }), 9, 160 * K, [...S.bitterns, ...avoidStart]);
  S.voles = spread(scan(4, (x, z) => { const s = sd(x, z); return s > 0.5 && s < 5 && inside(x, z) > 110 * K && !nearHeart(x, z, 20 * K) ? 1 : null; }), 6, 220 * K, [...S.toads, ...avoidStart]);
  S.eels = spread(scan(4, (x, z) => (depth(x, z) > 1.2 && sd(x, z) > -30 && inside(x, z) > 110 * K && !nearHeart(x, z, 10 * K) ? 1 : null)), 8, 170 * K, []);
  S.lanterns = S.poles.filter((_, i) => i % 6 === 1).slice(0, 6);
  S.caps = spread(scan(4, (x, z) => { const s = sd(x, z); return s > 7 && inside(x, z) > 140 * K && depth(x, z) < -1.0 && !nearHeart(x, z, 20 * K) ? 1 : null; }), 6, 260 * K, avoidStart);
  S.snarls = S.poles.filter((p, i) => i % 4 === 2 && hypot(p.x - S.landing.x, p.z - S.landing.z) > 70 * K).slice(0, 9);
  S.walkers = spread(scan(5, (x, z) => (depth(x, z) > 1.4 && inside(x, z) > 150 * K && !nearHeart(x, z, 40 * K) ? 1 : null)), 5, 380 * K, avoidStart);
  S.first = spread(around(S.spawn, 170 * K, 3, (x, z) => { const d = hypot(x - S.spawn.x, z - S.spawn.z), s = sd(x, z); return d > 70 * K && d < 170 * K && s > 0.5 && s < 9 && inside(x, z) > 110 * K ? 1 : null; }), 3, 40 * K, avoidStart);
  S.calm = around(S.spawn, 80 * K, 2, (x, z) => { const d = hypot(x - S.spawn.x, z - S.spawn.z), s = sd(x, z); return d > 22 * K && d < 80 * K && s > 1 && s < 30 ? 1 : null; }).filter((_, i) => i % 11 === 0).slice(0, 4);
  return S;
}
