// Harvest Downs, steps 1 to 3: where everything stands (Altars of Thariea, Dec 14, 2026). Plain rules on the land, no
// drawing, so the node tests can run them on the same land the page builds (tests/harvest/land_test.mjs).
//
// Eleven Altars has no Harvest Downs chapter (no sites.js of its own, as Mirrormere and Bogmire have): its region cut gives
// four sites (the windmill, the great barn, the north farm, the east farm: its regions/harvest.js), and its farm kit builds
// the farms on them. Everything else here is found from the land the same way Eleven Altars' chapters find theirs (a fixed
// scan of the ground, so the same land always gives the same places), from the lore (docs/lore/3-places.md, Harvest
// Downs: "On the highest down, inside the chalk horse's eye", "the barrows (old grave mounds); the river ford; the uncut
// field"; 2-chapters.md: "every scarecrow turned to face the same hill, where the last sheaf was never cut"; 5-encounters.md:
// "Noi lands in a fallow field"). Each rule below is a call Christopher can overrule (the report lists them).
// Coordinates: x east, z south, metres (as the land: harvest_world.js). The map (atlas pixels, x east, y south): Harvest
// Downs at (1908, 252), Northwood at (1180, 668) (where they come from), the Stormwall at (4312, 1752) (where they go).
import { MAP_PLACES, campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import { fieldsOf, fieldK } from 'ea/kits/farm/fields.js';

// (Dec 21) the vale's fields are the Tidemark map's own plots, 42.7 m squares of honey and green (128 m on the map; the same
// sums as its ground colours, shared/mapland.js mapTerrain): the crops stand and the hedges run on them. Green plots are
// fallow meadow, honey ones wheat, corn and stubble. The same shape as Eleven Altars' fields.js Fields, read by its farm kit
const PLOT = 128 / 3, hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export class MapFields {
  at(x, z) {
    const i = Math.floor(x / PLOT), j = Math.floor(z / PLOT), u = x - (i + 0.5) * PLOT, v = z - (j + 0.5) * PLOT, m = (((i * 31 + j * 17 + i * j * 3) % 23) + 23) % 23, a = m * 0.13659, h = hash(i, j);
    const eu = PLOT / 2 - Math.abs(u), ev = PLOT / 2 - Math.abs(v), crop = Math.sin(a * 3) < -0.1 ? 'fallow' : h < 0.55 ? 'wheat' : h < 0.8 ? 'corn' : 'stubble';
    return { id: (i + 500) * 1000 + j + 500, crop, edge: Math.min(eu, ev), side: ev < eu ? 0 : 1, u, v, row: j, col: i, h };
  }
  // hedges along some of the plots' sides, in stretches of about `seg` metres, with gaps for gates
  hedges(keep, seg = 10) {
    const out = [], n = Math.round(PLOT / seg), S = PLOT / n;
    for (let j = -20; j < 20; j++) for (let i = -20; i < 20; i++) for (const up of [0, 1]) { if (hash(i * 7 + up * 3, j * 11 + 5) > 0.42) continue;
      for (let k = 0; k < n; k++) { const t = (k + 0.5) * S, x = i * PLOT + (up ? 0 : t), z = j * PLOT + (up ? t : 0); if (hash(Math.round(x), Math.round(z)) < 0.12) continue; if (keep(x, z)) out.push([x, z, up ? PI / 2 : 0, S]); } }
    return out;
  }
}
const { hypot, atan2, abs, max, min, sin, cos, PI, sqrt } = Math;
const K = 1 / 3;
// the map's own directions (atlas pixels; y south as z here)
export const ATLAS = { harvest: [1908, 252], northwood: [1180, 668], stormwall: [4312, 1752] };
export const bearing = (to) => atan2(ATLAS[to][0] - ATLAS.harvest[0], ATLAS[to][1] - ATLAS.harvest[1]);      // yaw: atan2(dx, dz)
const d2 = (p, q) => hypot(p.x - q.x, p.z - q.z);

// ---------------------------------------------------------------- the great altar: on the highest down
// The highest broad ground a witch can walk to: out of the wind (75 m in from the border; the wind starts 60 m in), 25 m
// from the river, 40 m past any farm's yard; "broad": the height is the mean over a ring 12 m round, so a sharp knoll
// loses to a wide summit. The altar stands on its top (harvest_marks.js levels a little ground there).
export const GREAT = { scan: 6, inside: 75, shore: 25, farm: 40, ring: 12 };
export function findGreat(W) {
  const G = GREAT, H = W.HALF; let best = null;
  for (let z = -H + G.scan / 2; z < H; z += G.scan) for (let x = -H + G.scan / 2; x < H; x += G.scan) {
    if (W.wallDist(x, z) < G.inside || W.shoreAt(x, z) < G.shore) continue;
    if (W.sites.some(t => hypot(x - t.x, z - t.z) < t.r + G.farm)) continue;
    let s = W.h(x, z); for (let a = 0; a < 6.28; a += 0.785) s += W.h(x + cos(a) * G.ring, z + sin(a) * G.ring);
    s /= 9; const o = fromMap('harvest', "The great altar at the chalk horse's eye", { x, z }); if (o < 12 && (!best || s > best.h)) best = { x, z, h: s };      // (Dec 21: the top at the map's own spot)
  }
  return best;
}

// ---------------------------------------------------------------- the chalk horse
// A stylised horse in a few long strokes, as old hill figures are cut (a call: the lore names it, no model or picture
// exists). Drawn in metres: u along the hill (the head at 0, the body running on), v down the hill; the eye is a ring at
// (0, 0), round the great altar ("inside the chalk horse's eye"). The figure is laid on the down's face toward the vale,
// so it is seen from below; it is fitted at the largest of a few sizes that lies wholly on dry open ground.
export const HORSE = {
  eye: { r: 7.5, w: 1.6 }, w: 3.2, sizes: [0.8, 0.65, 0.5],
  strokes: [
    [[-20, 6], [-12, -10], [6, -13], [16, -6], [18, 4], [10, 12], [-4, 12], [-20, 6]],      // the head, round the eye
    [[16, -6], [30, -2], [44, 8]], [[14, 10], [26, 16], [40, 24]],                         // the neck
    [[44, 8], [70, 6], [100, 8], [122, 4], [136, -4]],                                     // the back, to the tail
    [[40, 24], [70, 26], [98, 24]],                                                        // the belly
    [[44, 24], [38, 40], [30, 50]], [[54, 26], [52, 44], [46, 56]],                        // the front legs
    [[96, 20], [106, 36], [102, 52]], [[104, 14], [118, 30], [122, 46]],                   // the hind legs
  ],
  clear: { inside: 30, dry: 1.5, farm: 15, slope: 1.0 },
};
// distance from p to the segment ab
function segD(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1, t = max(0, min(1, ((px - ax) * vx + (pz - az) * vz) / l)); return hypot(px - ax - vx * t, pz - az - vz * t); }
export function fitHorse(W, G) {
  const C = HORSE.clear, M = W.middle, a = atan2(M.x - G.x, M.z - G.z);      // down the hill: toward the vale's middle
  const V = { x: sin(a), z: cos(a) };
  for (const s of HORSE.sizes) for (const side of [1, -1]) {
    const U = { x: V.z * side, z: -V.x * side };
    const to = (u, v) => ({ x: G.x + (U.x * u + V.x * v) * s, z: G.z + (U.z * u + V.z * v) * s });
    const strokes = HORSE.strokes.map(L => L.map(([u, v]) => to(u, v)));
    let ok = true;
    for (const L of strokes) { for (let i = 0; i + 1 < L.length && ok; i++) { const n = Math.ceil(d2(L[i], L[i + 1]) / 3);
      for (let k = 0; k <= n && ok; k++) { const x = L[i].x + (L[i + 1].x - L[i].x) * k / n, z = L[i].z + (L[i + 1].z - L[i].z) * k / n;
        if (W.wallDist(x, z) < C.inside || W.h(x, z) < W.wlAt(x, z) + C.dry || W.slopeAt(x, z) > C.slope || W.sites.some(t => hypot(x - t.x, z - t.z) < t.r + C.farm)) ok = false; } } if (!ok) break; }
    if (!ok) continue;
    const pts = strokes.flat(), x0 = min(...pts.map(p => p.x)), x1 = max(...pts.map(p => p.x)), z0 = min(...pts.map(p => p.z)), z1 = max(...pts.map(p => p.z));
    const w = HORSE.w * s, eye = { x: G.x, z: G.z, r: HORSE.eye.r, w: HORSE.eye.w };
    const dist = (x, z) => { let m = abs(hypot(x - eye.x, z - eye.z) - eye.r) - (eye.w - w) / 2; for (const L of strokes) for (let i = 0; i + 1 < L.length; i++) m = min(m, segD(x, z, L[i].x, L[i].z, L[i + 1].x, L[i + 1].z)); return m; };
    const pad = 6, size = max(x1 - x0, z1 - z0) + 2 * pad;
    return { x: G.x, z: G.z, scale: s, side, down: a, w, eye, strokes, length: (136 + 20) * s, box: { x: (x0 + x1) / 2, z: (z0 + z1) / 2, size },
      dist, near: (x, z) => x > x0 - 4 && x < x1 + 4 && z > z0 - 4 && z < z1 + 4 && dist(x, z) < w / 2 + 3 };
  }
  return null;
}
// the horse as a picture for the ground (harvest_place.js uHorse): 1 on the chalk, 0 off it, a soft edge of 0.6 m
export function horseMask(horse, n = 512) {
  const B = horse.box, out = new Uint8Array(n * n), px = B.size / n, half = horse.w / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = B.x - B.size / 2 + (i + 0.5) * px, z = B.z - B.size / 2 + (j + 0.5) * px, d = horse.dist(x, z) - half;
    out[j * n + i] = d < -0.6 ? 255 : d > 0.6 ? 0 : Math.round(255 * (0.6 - d) / 1.2);
  }
  return { data: out, n, box: B };
}

// ---------------------------------------------------------------- the barrows: old grave mounds on the high ground
// On the upper third of the vale's heights, near flat (under 1 in 5), out of the wind, off the horse and the farms, 45 m
// apart; the three highest. Each a long low mound (full size: 9 m round, 2.4 m high), its doorway of stones turned down the
// hill (the doorway is Eleven Altars' own "Dolmen slab", harvest_marks.js).
export const BARROWS = { n: 3, scan: 6, inside: 65, slope: 0.2, horse: 10, great: 35, farm: 20, gap: 40, r: 9, h: 2.4, upper: 0.66 };
export function findBarrows(W, great, horse) {
  const B = BARROWS, H = W.HALF, land = [];
  for (let z = -H + B.scan / 2; z < H; z += B.scan) for (let x = -H + B.scan / 2; x < H; x += B.scan) {
    if (W.wallDist(x, z) < B.inside || W.h(x, z) < W.wlAt(x, z) + 2) continue;
    land.push({ x, z, h: W.h(x, z) });
  }
  const hs = land.map(p => p.h).sort((a, b) => a - b), cut = hs[Math.floor(hs.length * B.upper)];
  const ok = land.filter(p => p.h >= cut && W.slopeAt(p.x, p.z) < B.slope && d2(p, great) > B.great && !(horse && horse.dist(p.x, p.z) < B.horse) && !W.sites.some(t => hypot(p.x - t.x, p.z - t.z) < t.r + B.farm))
    .map(p => ({ ...p, o: fromMap('harvest', 'The three barrows', p) })).sort((a, b) => a.o - b.o);      // (Dec 21: nearest the map's own spots first)
  const out = [];
  for (const p of ok) { if (out.length >= B.n) break; if (out.every(q => d2(p, q) > B.gap)) out.push(p); }
  const M = W.middle;
  return out.map((p, i) => ({ id: 'barrow' + (i + 1), x: p.x, z: p.z, r: B.r, h: B.h, yaw: atan2(M.x - p.x, M.z - p.z) }));
}

// ---------------------------------------------------------------- the Chalk Mare's skyline (step 4 marks it only)
// The lore: "the Chalk Mare on the skyline, then the chase". The highest open ground at least 120 m from the great altar,
// so she is seen against the sky from the vale. Nothing stands there in this step.
export function findMare(W, great) {
  const H = W.HALF; let best = null;
  for (let z = -H + 4; z < H; z += 8) for (let x = -H + 4; x < H; x += 8) {
    if (W.wallDist(x, z) < 70 || hypot(x - great.x, z - great.z) < 120 || W.sites.some(t => hypot(x - t.x, z - t.z) < t.r + 30)) continue;
    const h = W.h(x, z), s = h - 0.2 * fromMap('harvest', 'The chalk mare', { x, z }); if (!best || s > best.s) best = { x, z, h, s };      // (Dec 21: by the map's own spot)
  }
  return best;
}

// ---------------------------------------------------------------- the ford: where they leave for the Stormwall
// (Dec 21) The Tidemark map has no river round the vale: Harvest Downs is open farmland that runs on to woods, downs and the
// north coast. It keeps "the ford" as a place, on the hillside toward the Stormwall, so that is what stands here: a spring
// pool on the slope, 14 m long and 7 m across, knee deep, with stepping stones, at the map's own spot (harvest_world.js
// digs it). The way out to the Stormwall lies across it once the great altar is lit (harvest_growth.js wayOut).
export const FORD = { wide: 5, depth: 0.45, a: 8, b: 3.6, bank: 0.35 };
export function findFord(W, to = 'stormwall') {
  const [px, pz] = MAP_PLACES.harvest['The ford'][0], M = W.middle, want = bearing(to); let best = null;
  for (let z = pz - 18; z <= pz + 18; z += 2) for (let x = px - 18; x <= px + 18; x += 2) {
    if (W.wallDist(x, z) < 14) continue; const s = W.slopeAt(x, z) * 60 + hypot(x - px, z - pz); if (!best || s < best.s) best = { x, z, s };
  }
  if (!best) return null;
  // across: the way the border lies (wallDist falls outward)
  const e = 3, gx = W.wallDist(best.x - e, best.z) - W.wallDist(best.x + e, best.z), gz = W.wallDist(best.x, best.z - e) - W.wallDist(best.x, best.z + e), l = hypot(gx, gz) || 1;
  const out = { x: gx / l, z: gz / l }, at = (k) => ({ x: best.x + out.x * k, z: best.z + out.z * k }), a = at(-FORD.b - 2), b = at(FORD.b + 2);
  // the water stands level with the lowest of its banks, so nothing runs over
  let lo = 1e9, sum = 0; for (let q = 0; q < 6.28; q += 0.392) { const u = cos(q) * FORD.a, v = sin(q) * FORD.b, h = W.h(best.x + out.z * u + out.x * v, best.z - out.x * u + out.z * v); lo = min(lo, h); sum += h / 16.03; }
  return { x: best.x, z: best.z, yaw: atan2(out.x, out.z), out, inner: a, outer: b, span: d2(a, b), wl: (lo + sum) / 2 - 0.1, bearing: atan2(best.x - M.x, best.z - M.z), want };
}
// how far out of the pool's middle (1 at its edge)
export const fordT = (F, x, z) => { const dx = x - F.x, dz = z - F.z; return hypot((dx * F.out.z - dz * F.out.x) / FORD.a, (dx * F.out.x + dz * F.out.z) / FORD.b); };

// ---------------------------------------------------------------- the uncut field
// "Every scarecrow turned to face the same hill, where the last sheaf was never cut" (2-chapters.md). The uncut field is a
// field of standing wild wheat (Eleven Altars' fields.js crop 'wheat') at the foot of the great altar's hill: of the
// wheat fields of 2000 m2 or more (counted on a 5 m grid where the ground is wholly field), the one with the most wheat for
// its distance from the great altar (area / (1 + metres / 100)). Its middle: the field's own point nearest its centre.
// Here the Reaper's Scythe lies (the catalog: "Harvest Downs: the uncut field"), and here the Gleaner stands (step 4).
export const UNCUT = { scan: 5, k: 0.6, area: 1200, inside: 60 };
export function findUncut(W, great) {
  const F = fieldsOf(W), H = W.HALF, by = new Map();
  for (let z = -H + 2.5; z < H; z += UNCUT.scan) for (let x = -H + 2.5; x < H; x += UNCUT.scan) {
    if (W.wallDist(x, z) < UNCUT.inside) continue;
    const f = F.at(x, z); if (f.crop !== 'wheat') continue;
    if (fieldK(W, x, z, W.weights(x, z, ['farm']), W.slopeAt(x, z)) < UNCUT.k) continue;
    let o = by.get(f.id); if (!o) by.set(f.id, o = { id: f.id, n: 0, sx: 0, sz: 0, pts: [] });
    o.n++; o.sx += x; o.sz += z; o.pts.push({ x, z });
  }
  let best = null;
  for (const o of by.values()) { const area = o.n * UNCUT.scan * UNCUT.scan; if (area < UNCUT.area) continue;
    const c = { x: o.sx / o.n, z: o.sz / o.n }, s = area / (1 + d2(c, great) / 100) / (1 + fromMap('harvest', 'The uncut field', c) / 60);
    if (!best || s > best.s) best = { ...o, area, c, s }; }
  if (!best) return null;
  const mid = best.pts.reduce((a, p) => (d2(p, best.c) < d2(a, best.c) ? p : a), best.pts[0]);
  const id = best.id;
  return { id, x: mid.x, z: mid.z, area: best.area, toGreat: d2(mid, great), inField: (x, z) => F.at(x, z).id === id };
}

// ---------------------------------------------------------------- the start: where Noi's ship lands
// "Noi lands in a fallow field" (5-encounters.md). They come from Northwood, so the ship sets down on the Northwood side of
// the vale: of the fallow fields' flat points (under 1 in 8, 90 m in from the border, out of the wind, 40 m past the farms),
// the one furthest toward Northwood. The witches face the great altar's hill.
export const START = { scan: 4, inside: 90, slope: 0.12, farm: 40, keep: 30, k: 0.6 };
export function findStart(W, great, avoid = []) {
  const F = fieldsOf(W), H = W.HALF, M = W.middle, b = bearing('northwood'), dir = { x: sin(b), z: cos(b) }; let best = null;
  for (let z = -H + 2; z < H; z += START.scan) for (let x = -H + 2; x < H; x += START.scan) {
    if (W.wallDist(x, z) < START.inside || W.slopeAt(x, z) > START.slope) continue;
    if (W.h(x, z) < W.wlAt(x, z) + 1) continue;
    if (W.sites.some(t => hypot(x - t.x, z - t.z) < t.r + START.farm) || avoid.some(p => d2(p, { x, z }) < (p.r || 0) + START.keep)) continue;
    const f = F.at(x, z); if (f.crop !== 'fallow' || f.edge < 6) continue;
    if (fieldK(W, x, z, W.weights(x, z, ['farm']), W.slopeAt(x, z)) < START.k) continue;
    const s = (x - M.x) * dir.x + (z - M.z) * dir.z;
    if (!best || s > best.s) best = { x, z, s };
  }
  if (!best) return null;
  return { x: best.x, z: best.z, yaw: atan2(great.x - best.x, great.z - best.z), toward: 'northwood' };
}

// ---------------------------------------------------------------- the camp altars
// Eleven Altars' own spreading for its chapters' lesser altars (chapter/mirrormere/sites.js and bogmire/sites.js "lesser":
// flat dry ground, the first near the landing, then each as far as it can be from those chosen, up to seven, fewer where no
// spot that far apart is left), with its distances at one third as Mirrormere's (game/mirrormere/mere_layout.js CAMP, the
// same numbers): scanned every 4 m; 16/3 m from the water; 60 m in from the border (the wind); no steeper than 0.16 over
// 4 m; dry within 3 m; 16.7 m from every place; the first the nearest flat spot more than 15 m from the start; then 100 m
// apart at least. Here also kept off the horse (8 m from its chalk) and the barrows' mounds.
export const CAMP = { scan: 12 * K, shore: 16 * K, inside: 60, slope: 0.16, keep: max(50 * K, 14), first: 45 * K, gap: 300 * K, n: 7, dry: 0.5, foot: 3, horse: 8 };
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP;
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dry = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + cos(a) * r, pz = z + sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const keepOff = placesList(P);
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (W.shoreAt(x, z) < C.shore || W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dry(x, z)) continue;
    if (P.horse && P.horse.dist(x, z) < C.horse) continue;
    if (W.sites.some(t => hypot(x - t.x, z - t.z) < t.r + 4)) continue;
    land.push({ x, z });
  }
  const pool = land.filter(p => keepOff.every(q => d2(p, q) > (q.r || 0) + C.keep));
  const near = pool.filter(p => d2(p, P.start) > C.first).reduce((a, b) => (!a || d2(b, P.start) < d2(a, P.start) ? b : a), null);
  const out = near ? [near] : [];
  campPins('harvest', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d2(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const G = P.great;
  return { spots: out.map((p, i) => ({ id: 'harvest-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(G.x - p.x, G.z - p.z), fromStart: d2(p, P.start),
    nearest: min(...out.filter(q => q !== p).map(q => d2(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}
// every place, as points with a radius (for keeping things apart)
export function placesList(P) {
  const L = [{ ...P.start, r: 6 }, { ...P.great, r: 14 }];
  for (const s of P.farms || []) L.push({ x: s.x, z: s.z, r: s.r });
  for (const b of P.barrows || []) L.push({ x: b.x, z: b.z, r: b.r });
  if (P.ford) L.push({ x: P.ford.inner.x, z: P.ford.inner.z, r: 4 });
  if (P.uncut) L.push({ x: P.uncut.x, z: P.uncut.z, r: 6 });
  return L;
}

// ---------------------------------------------------------------- everything, in order
export function findPlaces(W) {
  const P = {};
  P.farms = W.sites.map(t => ({ name: t.name, x: t.x, z: t.z, r: t.r }));
  P.great = findGreat(W);
  P.horse = fitHorse(W, P.great);
  P.barrows = findBarrows(W, P.great, P.horse);
  P.mare = findMare(W, P.great);
  P.ford = findFord(W, 'stormwall');
  P.uncut = findUncut(W, P.great);
  P.gleaner = P.uncut ? { x: P.uncut.x, z: P.uncut.z, step: 4, what: 'the Gleaner (great Gnaw) stands here; beaten before the great altar can be lit (step 4)' } : null;
  P.start = findStart(W, P.great, [...P.barrows, { ...P.great, r: 14 }]);
  return P;
}
void sqrt;
