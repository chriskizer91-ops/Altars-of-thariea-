// The Stormwall, step 2: where the places stand (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8: "landmarks should be
// full size" (the land stays at one third); Dec 11: "There are mostly ruins" (ruins only, no tents and no people here).
//
// Eleven Altars has no chapter for the Stormwall yet (no sites.js to find its places from the land, as Mirrormere's has),
// only its lore (docs/lore/3-places.md section 7, 5-encounters.md, 2-chapters.md) and its pieces. So each place here is
// found from this land by a small search round a spot chosen on the land's own picture (ANCHORS below: each one is
// Claude's call, from the lore's words, and Christopher can overrule any of them). Every place is full size.
//   - the lighthouse at the end of a broken causeway (2-chapters: "an old lighthouse at the end of a broken causeway"):
//     on the highest rock of the islet off the middle headland's tip; the causeway runs to it from the headland's foot,
//     dry at low tide, broken by a gap the sea washes through near the lighthouse end
//   - the start: Noi's ship sets down on the causeway at low tide (5-encounters: "Noi lands on the causeway at low tide
//     and wants to be gone before it turns"); the witches stand on its landward half, looking at the lighthouse
//   - the great altar on a sea stack joined to the cliffs by a broken arch (3-places: "On a sea stack joined to the cliffs
//     by a broken arch"): a stack raised in the north cove close under the west cliffs, its top level for the altar, and
//     a rock spur from the cliff face toward it that breaks off short of it (a height field cannot hold an open arch:
//     the arch is a spur whose middle has fallen, a call)
//   - the cove hamlets (3-places: "fishing hamlets in the coves"): three ruined houses on each of the two coves' shores
//   - the cliff road: a level track along the middle headland's top to its tip over the causeway
//   - the sea cave: a cleft cut into the foot of the middle headland's south face (a height field cannot hold a roofed
//     cave: the cave is a deep sea-cut cleft, a call)
//   - the wreck on the rocks: a spot in the south cove's shallows (there is no wreck model yet: only the find and the
//     place's name; a gap in the report)
//   - the puffin ledge: a shelf cut into a steep seaward face of the middle headland, 40 to 70 m up (reached by gliding)
//   - Horncliff's ledge: the highest open ground of the north headland (the great beast is step 4: only the spot)
//   - the Wrecklight's spot: the top of the lighthouse, in the lamp room (the great beastie is step 4: only the spot;
//     the great altar will ask it beaten, storm_levels.json asks.wrecklight, false until step 4)
// The camp altars: Mirrormere's rule (mere_layout.js CAMP: Eleven Altars' own spreading for its lesser altars, distances at
// one third), copied, with the first moved near the start as Mirrormere's is (FIRST, copied).
// Coordinates: x east, z south, metres (as the land). Nothing here draws: storm_marks.js builds the places and shapes
// the ground; tests/stormwall/places.mjs checks every spot in node.
const { hypot, atan2, abs, max, min, sin, cos, PI, round } = Math;
const K = 1 / 3;
export const WL0 = 3;

// ---------------------------------------------------------------- the anchors (metres east, metres south, and why)
export const ANCHORS = {
  lighthouse: { x: -28, z: 566, rock: 4.5, why: 'out in the south cove, 70 m off the hill at its head: its rock raised 4.5 m out of the sea (the islets off the headlands all stand inside the wind\'s reach of the border)' },
  causewayLand: { x: -5, z: 466, why: 'the hill at the head of the south cove: the causeway runs from its foot, straight out to the lighthouse' },
  stack: { x: -79.1, z: -370.4, why: 'the north cove, close under its west cliffs (140 m high there)' },
  hamletSouth: { x: -68, z: 455, why: 'the south cove\'s shingle flat' },
  hamletNorth: { x: -50, z: -322, why: 'the low ground of the north cove, above its island' },
  wreck: { x: -45, z: 486, why: 'rocks in the south cove\'s shallows' },
  cave: { x: -112, z: 545, dir: [-1, 0], why: 'the foot of the south cove\'s west cliffs' },
  ledge: { box: [140, 260, 170, 330], h: [40, 70], away: 30, why: 'a steep seaward face of the middle headland, 40 to 70 m up, 30 m or more from the cliff road' },
  horncliff: { box: [-330, 60, -700, -440], why: 'the north headland\'s highest open ground' },
  road: { from: { x: 110, z: 205 }, to: { x: 232, z: 252 }, why: 'along the middle headland\'s top to its tip over the causeway' },
};
// the sizes of what is shaped (full size: the places are)
export const SIZE = {
  pad: 7.8,                 // the lighthouse's footing: the tower's own disc is 6.9 m round (Eleven Altars' keep.js)
  tower: { r: 6.9, floor: 22.2, top: 24.6, h: 27 },      // the tower piece (heartisle/bake tower: its roof walk 22.2 m up, inside its parapet)
  causeway: { w: 5.0, top: 0.7, gap: 7, gapAt: 0.78, gapDown: 0.6 },      // 5 m wide, 0.7 m over the water (low tide); the break 7 m long, 78% of the way out, 0.6 m under
  stack: { r: 9.0, up: 26, foot: 4, wall: 1.0 },          // its top 9 m round, 26 m over the water, sheer (1 m from top to foot of its edge)
  arch: { w: 4.0, gap: 8, below: 2 },                     // the spur: 4 m wide, its fallen middle 8 m long next to the stack, 2 m under the stack's top
  hamlet: { r: 13, up: 1.2, houses: [[-8, -3, 0.25, 1], [6, 4, -0.1, 0.95], [-3, 9, 1.4, 0.9]] },      // the level ground, how far above the water at least; houses [along, across, turn, size]
  road: { w: 3.2, ease: 3, grade: 1 / 3 },
  cave: { w: 4.5, deep: 14, floor: 0.4, ease: 2 },
  ledge: { r: 4.5, ease: 3, wall: 12 },      // the shelf 4.5 m round; round it the face pushed 6 m up or down (sheer: only a glide reaches it)
};

const d2 = (p, q) => hypot(p.x - q.x, p.z - q.z);
const dry = (W, x, z, up = 0.3) => W.h(x, z) > W.wlAt(x, z) + up;
const slopeAt = (W, x, z, r = 3) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));

// ---------------------------------------------------------------- the places, found from the land
export function placeSpots(W) {
  const A = ANCHORS, S = SIZE, P = { anchors: A };
  // the lighthouse: the highest ground in its box (2 m scan)
  { const a = A.lighthouse; P.lighthouse = { x: a.x, z: a.z, y: max(W.h(a.x, a.z), WL0 + a.rock), raised: W.h(a.x, a.z) < WL0 + a.rock, why: a.why }; }
  // the causeway: from the hill's foot (walking from the lighthouse toward the hill until the ground stands 0.7 m over
  // the water) to the lighthouse's rock, straight; its break near the lighthouse end
  { const L = P.lighthouse, hy = atan2(A.causewayLand.x - L.x, A.causewayLand.z - L.z); let r = S.pad + 4; while (r < 200 && W.h(L.x + sin(hy) * r, L.z + cos(hy) * r) < WL0 + S.causeway.top) r += 0.5;
    const a = { x: L.x + sin(hy) * r, z: L.z + cos(hy) * r }, len = d2(a, L) - S.pad, yaw = atan2(L.x - a.x, L.z - a.z);
    const b = { x: a.x + sin(yaw) * len, z: a.z + cos(yaw) * len };
    P.causeway = { a, b, len, yaw, w: S.causeway.w, top: WL0 + S.causeway.top, gap: { at: S.causeway.gapAt * len, len: S.causeway.gap } }; }
  // the start: on the causeway, a third of the way out, looking along it to the lighthouse
  { const C = P.causeway, t = 0.32 * C.len; P.start = { x: C.a.x + sin(C.yaw) * t, z: C.a.z + cos(C.yaw) * t, yaw: C.yaw, on: 'causeway' }; P.landing = { ...P.start }; }
  // the great altar's stack: the nearest water 15 to 35 m out from the cliff foot (ground over 60 m within 45 m), deeper
  // than 1.5 m, round the anchor (1 m scan, within 40 m)
  { const a = A.stack; let b = null;
    const cliff = (x, z) => { let best = null; for (let r = 4; r <= 45; r += 1.5) for (let q = 0; q < 24; q++) { const t = q / 24 * 2 * PI, px = x + sin(t) * r, pz = z + cos(t) * r;
      if (W.h(px, pz) > 60 && (!best || r < best.r)) best = { x: px, z: pz, r }; } return best; };
    for (let r = 0; r <= 0; r += 1) for (let q = 0; q < max(1, round(r * 2)); q++) { const t = q / max(1, round(r * 2)) * 2 * PI, x = a.x + sin(t) * r, z = a.z + cos(t) * r;
      const c = cliff(x, z); if (!c) continue;      // (Dec 21: at the Tidemark map's own spot, where it stands on the map)
      const s = r + abs(c.r - 24); if (!b || s < b.s) b = { x, z, s, cliff: c }; }
    if (!b) b = { x: a.x, z: a.z, cliff: { x: a.x - 25, z: a.z, r: 25 } };
    // the cliff end of the spur: up the face from its foot to the stack's top height
    const yaw = atan2(b.cliff.x - b.x, b.cliff.z - b.z), top = WL0 + S.stack.up;
    let r = 0; while (r < 60 && W.h(b.x + sin(yaw) * r, b.z + cos(yaw) * r) < top) r += 0.5;
    P.great = { x: b.x, z: b.z, base: top, face: yaw + PI, toCliff: yaw, spurLen: r, cliff: { x: b.x + sin(yaw) * r, z: b.z + cos(yaw) * r }, why: a.why }; }
  // the hamlets: the flattest dry ground within 30 m of each anchor (2 m scan)
  const flat = (a, R = 30) => { let b = null; for (let z = a.z - R; z <= a.z + R; z += 2) for (let x = a.x - R; x <= a.x + R; x += 2) {
    if (hypot(x - a.x, z - a.z) > R || !dry(W, x, z, 0.15) || W.wallDist(x, z) < 60) continue; const s = slopeAt(W, x, z, 6) + hypot(x - a.x, z - a.z) / 200; if (!b || s < b.s) b = { x, z, s }; } return b || { x: a.x, z: a.z }; };
  P.hamlets = ['hamletSouth', 'hamletNorth'].map(k => { const f = flat(A[k]); return { key: k, x: f.x, z: f.z, y: max(W.h(f.x, f.z), WL0 + S.hamlet.up), face: towardWater(W, f.x, f.z) }; });
  // the wreck: the nearest water 0.3 to 1.3 m deep to its anchor (1 m scan, within 30 m)
  { const a = A.wreck; let b = null; for (let r = 0; r <= 30; r += 1) for (let q = 0; q < max(1, round(r * 2)); q++) { const t = q / max(1, round(r * 2)) * 2 * PI, x = a.x + sin(t) * r, z = a.z + cos(t) * r, dep = W.wlAt(x, z) - W.h(x, z);
    if (dep >= 0.3 && dep <= 1.3 && (!b || r < b.r)) b = { x, z, r }; } P.wreck = b ? { x: b.x, z: b.z } : { x: a.x, z: a.z }; }
  // the sea cave: cut west into the face from the anchor; its mouth where the ground first rises 6 m over the water
  { const a = A.cave, [dx, dz] = a.dir; let r = 0; while (r < 110 && W.h(a.x + dx * r, a.z + dz * r) < WL0 + 8) r += 0.5;
    P.cave = { x: a.x + dx * (r - 2), z: a.z + dz * (r - 2), yaw: atan2(dx, dz), deep: S.cave.deep, w: S.cave.w }; }
  const RA = A.road.from, RB = A.road.to, roadNear = (x, z) => { const vx = RB.x - RA.x, vz = RB.z - RA.z, t = max(0, min(1, ((x - RA.x) * vx + (z - RA.z) * vz) / (vx * vx + vz * vz))); return hypot(x - RA.x - vx * t, z - RA.z - vz * t); };
  // the puffin ledge: the steepest seaward spot in its box at the right height (2 m scan), facing the water
  { const a = A.ledge, [x0, x1, z0, z1] = a.box; let b = null;
    for (let z = z0; z <= z1; z += 2) for (let x = x0; x <= x1; x += 2) { const h = W.h(x, z); if (h < a.h[0] || h > a.h[1] || W.wallDist(x, z) < 60) continue;
      const s = slopeAt(W, x, z, 2), sd = W.shoreAt(x, z); if (s < 1.0 || sd > 45 || roadNear(x, z) < a.away) continue; const sc = -s + sd / 30 + abs(h - 55) / 20; if (!b || sc < b.sc) b = { x, z, h, sc }; }
    P.ledge = b ? { x: b.x, z: b.z, y: b.h, face: towardWater(W, b.x, b.z) } : null; }
  // Horncliff's ledge: the highest ground in its box at least 60 m inside the wind
  { const [x0, x1, z0, z1] = A.horncliff.box; let b = null; for (let z = z0; z <= z1; z += 4) for (let x = x0; x <= x1; x += 4) { if (W.wallDist(x, z) < 60) continue; const h = W.h(x, z); if (!b || h > b.y) b = { x, z, y: h }; }
    P.horncliff = b; }
  // the cliff road: from the headland's top to its tip, the track's level the ground's own, smoothed along it
  { const a = A.road.from, b = A.road.to, n = max(2, round(d2(a, b) / 2)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; pts.push({ x, z, h: W.h(x, z) }); }
    // smoothed (a 30 m window, three times), then held to 1 in 3 at most, forward and back
    for (let pass = 0; pass < 3; pass++) { const h0 = pts.map(p => p.h); for (let i = 1; i < pts.length - 1; i++) { let s = 0, c = 0; for (let j = max(0, i - 7); j <= min(pts.length - 1, i + 7); j++) { s += h0[j]; c++; } pts[i].h = s / c; } }
    const stepL = d2(a, b) / n, G = SIZE.road.grade * stepL;
    for (let i = 1; i < pts.length; i++) pts[i].h = min(max(pts[i].h, pts[i - 1].h - G), pts[i - 1].h + G);
    for (let i = pts.length - 2; i >= 0; i--) pts[i].h = min(max(pts[i].h, pts[i + 1].h - G), pts[i + 1].h + G);
    P.road = { pts, w: SIZE.road.w, end: { x: b.x, z: b.z } }; }
  // the Wrecklight's spot (step 4): the lighthouse's top, in the lamp room
  P.wrecklight = { x: P.lighthouse.x, z: P.lighthouse.z, y: P.lighthouse.y + SIZE.tower.floor, why: 'Eleven Altars: "the Wrecklight fight at the top of the lighthouse with the beam sweeping" (step 4)' };
  return P;
}
// which way is the open water from (x, z): the bearing with the most water within 80 m
export function towardWater(W, x, z) {
  let best = 0, ba = 0; for (let q = 0; q < 36; q++) { const a = q / 36 * 2 * PI; let n = 0; for (let r = 4; r <= 80; r += 4) if (W.h(x + sin(a) * r, z + cos(a) * r) < W.wlAt(x, z)) n++; if (n > best) { best = n; ba = a; } }
  return ba;
}
// the ground under the places (storm_marks.js lays these with shapeGround): each a reach and a function of (x, z, h)
export function groundShapes(W, P) {
  const S = SIZE, out = [], sm = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // the lighthouse's footing: level at its rock's top within the pad, eased out by 4 m (never raised over the rock round it)
  // (raised out of the sea where it stands in the water: its sides rough, falling to the sea bed over 5 m)
  { const L = P.lighthouse; out.push({ name: 'lighthouse rock', x: L.x, z: L.z, reach: S.pad + 7, fn: (x, z, h) => { const d = hypot(x - L.x, z - L.z), a = atan2(x - L.x, z - L.z), rough = 0.9 * sin(a * 5 + 0.7) + 0.5 * sin(a * 11 + 2.1);
    if (d < S.pad) return L.y; const k = 1 - sm(S.pad + rough * 0.3, S.pad + 5 + rough, d); return max(h, h + (L.y - 0.4 - h) * k); } }); }
  // the causeway: a ridge at its top, 5 m wide, its sides falling 1.5 m over 2.5 m; the break lowered under the water
  { const C = P.causeway, ux = sin(C.yaw), uz = cos(C.yaw), mid = { x: (C.a.x + C.b.x) / 2, z: (C.a.z + C.b.z) / 2 };
    out.push({ name: 'causeway', x: mid.x, z: mid.z, reach: C.len / 2 + 8, fn: (x, z, h) => {
      const dx = x - C.a.x, dz = z - C.a.z, al = dx * ux + dz * uz, ac = abs(dx * uz - dz * ux); if (al < 0 || al > C.len || ac > C.w / 2 + 3) return h;
      const g = C.gap, inGap = 1 - sm(g.len / 2 - 1.5, g.len / 2, abs(al - g.at)), T = C.top + (WL0 - S.causeway.gapDown - C.top) * inGap;
      return max(h, T - max(0, ac - C.w / 2) * 0.9);      // its top 5 m wide, its sides 0.9 m down a metre; never lower than the ground was
    } }); }
  // the great altar's stack: a column 9 m round at its top, sheer, from the sea bed; and the spur from the cliff, broken
  { const G = P.great, R = S.stack.r, ux = sin(G.toCliff), uz = cos(G.toCliff), A = S.arch;
    out.push({ name: 'stack', x: G.x, z: G.z, reach: R + S.stack.foot + 2, fn: (x, z, h) => { const d = hypot(x - G.x, z - G.z), rough = 0.6 * sin(atan2(x - G.x, z - G.z) * 7 + 1.3);
      if (d < R) return G.base; const k = 1 - sm(R + rough * 0.4, R + S.stack.wall + S.stack.foot + rough, d); return max(h, h + (G.base - 3 - h) * k * k); } });
    out.push({ name: 'arch', x: (G.x + G.cliff.x) / 2, z: (G.z + G.cliff.z) / 2, reach: G.spurLen / 2 + A.w + 3, fn: (x, z, h) => {
      const dx = x - G.x, dz = z - G.z, al = dx * ux + dz * uz, ac = abs(dx * uz - dz * ux); if (al < R + A.gap || al > G.spurLen + 2 || ac > A.w / 2 + 2) return h;
      const top = G.base - A.below + (al - R - A.gap) * 0.12, k = 1 - sm(A.w / 2 - 0.5, A.w / 2 + 2, ac); return max(h, h + (top - h) * k);
    } }); }
  // the hamlets: level ground round each, at least 1.2 m over the water, eased out over 6 m
  for (const H of P.hamlets) out.push({ name: 'hamlet ' + H.key, x: H.x, z: H.z, reach: S.hamlet.r + 7, fn: (x, z, h) => { const d = hypot(x - H.x, z - H.z); return d < S.hamlet.r ? H.y : d < S.hamlet.r + 6 ? H.y + (h - H.y) * sm(S.hamlet.r, S.hamlet.r + 6, d) : h; } });
  // the cliff road: the track's level along it, 3.2 m wide, eased into the ground over 3 m either side
  { const R_ = P.road, pts = R_.pts, mid = pts[pts.length >> 1], reach = d2(pts[0], pts[pts.length - 1]) / 2 + 8;
    out.push({ name: 'cliff road', x: mid.x, z: mid.z, reach, fn: (x, z, h) => { let bd = 1e9, bh = h;
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], vx = b.x - a.x, vz = b.z - a.z, t = max(0, min(1, ((x - a.x) * vx + (z - a.z) * vz) / (vx * vx + vz * vz))), dd = hypot(x - a.x - vx * t, z - a.z - vz * t); if (dd < bd) { bd = dd; bh = a.h + (b.h - a.h) * t; } }
      const k = 1 - sm(R_.w / 2, R_.w / 2 + S.road.ease, bd); return h + (bh - h) * k; } }); }
  // the sea cave: a cleft into the face, its floor just over the water at the back, under it at the mouth
  { const C = P.cave, ux = sin(C.yaw), uz = cos(C.yaw);
    out.push({ name: 'sea cave', x: C.x + ux * C.deep / 2, z: C.z + uz * C.deep / 2, reach: C.deep / 2 + C.w + 4, fn: (x, z, h) => {
      const dx = x - C.x, dz = z - C.z, al = dx * ux + dz * uz, ac = abs(dx * uz - dz * ux); if (al < -2 || al > C.deep) return h;
      const w = C.w / 2 * (1 - 0.35 * al / C.deep), k = 1 - sm(w, w + S.cave.ease, ac), floor = WL0 - 0.5 + (S.cave.floor + 0.5) * sm(0, C.deep * 0.6, al);
      return min(h, h + (floor - h) * k); } }); }
  // the puffin ledge: a level shelf split off the face by a cleft all round it, so it is reached only by a glide (Eleven
  // Altars' lore: "the only way onto the ledges is a long glide")
  if (P.ledge) { const L = P.ledge, r = S.ledge.r, e = S.ledge.ease; out.push({ name: 'puffin ledge', x: L.x, z: L.z, reach: r + e + 5, fn: (x, z, h) => { const d = hypot(x - L.x, z - L.z); if (d <= r) return L.y;
    const tgt = min(h, L.y - S.ledge.wall), t = sm(r + e, r + e + 4, d); return tgt + (h - tgt) * t; } }); }
  return out;
}
// the causeway's floor where a witch stands on it (null off it): for the start, and the tests
export function causewayAt(P, x, z) {
  const C = P.causeway, ux = sin(C.yaw), uz = cos(C.yaw), dx = x - C.a.x, dz = z - C.a.z, al = dx * ux + dz * uz, ac = abs(dx * uz - dz * ux);
  if (al < 0 || al > C.len || ac > C.w / 2) return null; return { along: al, across: ac, inGap: abs(al - C.gap.at) < C.gap.len / 2 };
}

// ---------------------------------------------------------------- the camp altars' spots (Mirrormere's rule, mere_layout.js CAMP, copied)
// Eleven Altars' sites.js "lesser", with its distances at one third: scanned every 4 m; at least 16/3 m from the water;
// at least 60 m in from the border (the wind's reach); no more than 0.16 slope over 4 m; dry within 3 m; kept 16.7 m
// off every place; the first the nearest to the landing at least 15 m from it; then each next one as far as it can be
// from those already chosen, never nearer than 100 m; up to seven.
export const CAMP = { scan: 12 * K, shore: 16 * K, inside: Math.max(150 * K, 60), slope: 0.16, keep: Math.max(50 * K, 14), first: { landing: 45 * K }, gap: 300 * K, n: 7, dry: 0.5, foot: 3 };
// the camp altars on the Tidemark map (its places of the Altars age), after the first (which stays near the start)
export const MAP_CAMPS = [[54, -658], [-350, -178], [318, 278], [34, 106], [254, -458], [-202, -398]];
export function keepOffList(P) { return [P.lighthouse, P.start, P.great, P.wreck, P.cave, P.horncliff, ...P.hamlets, ...(P.ledge ? [P.ledge] : []), P.road.end, P.causeway.a, P.causeway.b].filter(Boolean); }
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP, sd = (x, z) => W.shoreAt(x, z);
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dryAll = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + cos(a) * r, pz = z + sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (sd(x, z) < C.shore || W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dryAll(x, z)) continue;
    land.push({ x, z });
  }
  const keepOff = keepOffList(P);
  const firstList = land.filter(p => d2(p, P.landing) > C.first.landing && keepOff.every(q => d2(p, q) > C.keep));
  const near = firstList.reduce((a, b) => (!a || d2(b, P.landing) < d2(a, P.landing) ? b : a), null);
  const pool = land.filter(p => keepOff.every(q => d2(p, q) > C.keep));
  const out = near ? [near] : [];
  // (Dec 21) where the Tidemark map has this land's camp altars: the nearest good ground to each, before the spreading rule
  for (const [mx, mz] of MAP_CAMPS) { let b = null; for (const p of pool) { const dd = hypot(p.x - mx, p.z - mz); if (dd < 60 && (!b || dd < b.dd) && out.every(q => d2(p, q) >= C.gap)) b = { p, dd }; } if (b && out.length < C.n) out.push(b.p); }
  const far = p => min(...out.map(q => d2(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const G = P.great;
  return { spots: out.map((p, i) => ({ id: 'stormwall-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(G.x - p.x, G.z - p.z), fromLanding: d2(p, P.landing),
    nearest: min(...out.filter(q => q !== p).map(q => d2(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}
// Mirrormere's first camp altar near the start (mere_layout.js FIRST and firstCamp, copied): 60 to 90 m from the start as
// she walks, on dry land all the way. On the Stormwall the start is on the causeway, below the headland: the walk may
// wade (FIRST.wet: -0.9, the causeway's break and the shingle at low tide), and the climb stays 1 in 1
export const FIRST = { walk: [40, 110], aim: 75, step: 2, keep: CAMP.keep, shore: CAMP.shore, inside: 60, gap: CAMP.gap, flatR: 3.5, level: 3.5, ease: 7, wet: -0.9, climb: 1.0 };
export function firstCamp(W, P, s, others) {
  const F = FIRST, places = keepOffList(P).filter(q => q !== P.start);
  const rough = (x, z) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.283; a += 0.524) for (const r of [0, 1.75, F.flatR]) { const h = W.h(x + cos(a) * r, z + sin(a) * r); lo = min(lo, h); hi = max(hi, h); } return hi - lo; };
  const walk = (x, z) => { const L = d2(s, { x, z }), n = Math.ceil(L); let prev = max(W.h(s.x, s.z), W.wlAt(s.x, s.z)), len = 0;
    for (let k = 1; k <= n; k++) { const t = k / n, px = s.x + (x - s.x) * t, pz = s.z + (z - s.z) * t, h = W.h(px, pz);
      if (h < W.wlAt(px, pz) + F.wet) return null; const y = max(h, W.wlAt(px, pz)); if (abs(y - prev) > F.climb * (L / n)) return null; len += hypot(L / n, y - prev); prev = y; }
    return len; };
  let best = null;
  for (let r = F.walk[0] - 5; r <= F.walk[1]; r += F.step) for (let a = 0; a < 2 * PI; a += F.step / r) {
    const x = s.x + sin(a) * r, z = s.z + cos(a) * r;
    if (W.shoreAt(x, z) < F.shore || W.wallDist(x, z) < F.inside) continue;
    if (places.some(q => d2(q, { x, z }) < F.keep) || others.some(q => d2(q, { x, z }) < F.gap)) continue;
    let ok = true; for (let b = 0; b < 6.283 && ok; b += 0.785) for (const rr of [0, 3]) if (W.h(x + cos(b) * rr, z + sin(b) * rr) < W.wlAt(x, z) + 0.5) ok = false;
    if (!ok) continue;
    const len = walk(x, z); if (len == null || len < F.walk[0] || len > F.walk[1]) continue;
    const c = { x, z, walk: len, straight: r, rough: rough(x, z) };
    if (!best || c.rough < best.rough - 0.05 || (abs(c.rough - best.rough) <= 0.05 && abs(c.walk - F.aim) < abs(best.walk - F.aim))) best = c;
  }
  return best;
}
export function moveFirstCamp(W, P, camps, start) {
  const S = camps.spots; if (!S.length) return null;
  const f = firstCamp(W, P, start, S.slice(1)); if (!f) return null;
  const G = P.great, was = { x: S[0].x, z: S[0].z, y: S[0].y, fromLanding: S[0].fromLanding };
  S[0] = { ...S[0], x: f.x, z: f.z, y: W.h(f.x, f.z), rot: atan2(G.x - f.x, G.z - f.z), fromLanding: d2(f, P.landing), first: f, was };
  for (const p of S) p.nearest = min(...S.filter(q => q !== p).map(q => d2(p, q)), 1e9);
  camps.firstRule = FIRST; return S[0];
}
