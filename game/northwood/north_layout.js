// Northwood, steps 1 and 2: where the start and the places stand (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8:
// "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with the lived in places
// being tents nomadic people" (the logging town and the lodge stay ruins; no tents or people are added); Dec 12, on camp
// altars: "there should have already been rules for the camp altars i think fewer if there isnt enough room for more".
//
// Eleven Altars has no chapter for Northwood (no site search, as its Mirrormere has): its lore names the places, and its
// region's own place file (regions/places/northwood.js) lays out the charcoal clearings. So every spot here is found from
// the land itself by a rule written out below, each rule from Eleven Altars' own words (docs/lore 3-places.md,
// 5-encounters.md, 4-things-to-find.md). Every one is a call Christopher can overrule; the report lists them.
//   - the start: "Noi lands on the ridge where the trees stop" (5-encounters.md): the highest ground a witch can stand on
//     (out of the wind at the wall), on the side of the wood where the map's own pines give way to open grass
//   - the hunting lodge: "a hunting lodge in the middle" (3-places.md): the flattest ground near the wood's middle
//   - the logging town and its sawmill: "a logging town (ruin) on the south edge, with a sawmill" (3-places.md): the
//     flattest stretch of ground along the south of the wood, as far south as a witch can walk
//   - the great altar in the Eldergrove, "in the ring of oldest pines" (3-places.md): level ground deep in the wood, as far
//     from the start as the land allows, so the oldest trees are the last found. A ring of the tallest pines stands round it
//   - the carved owl perch for the Owl's Rite (4-things-to-find.md: its rite tool) beside the great altar
//   - the Bare Crown (the land's great beastie, step 4): "the Bare Crown fight in the ring of oldest pines" (5-encounters.md):
//     its spot inside the ring, in front of the altar. Only marked here (spots.crown); step 4 brings it
//   - the frozen waterfall (3-places.md landmarks; Nightwing's roost, step 4): the tallest steep face in the wood a witch can
//     reach, the ice at its foot
//   - the charcoal clearings: Eleven Altars' own (regions/places/northwood.js clearing(): seven round glades round the wood's
//     middle), used unchanged
//   - the camp altars: Eleven Altars' own spreading for lesser altars (its Mirrormere sites.js "lesser"), at one third, on
//     flat, dry, clear ground only, fewer where there is no room (Mirrormere's CAMP rule, unchanged but for this land's places)
// Coordinates: x east, z south, metres (as the land: north_world.js).
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import { clearing } from 'ea/regions/places/northwood.js';

const { hypot, atan2, abs, max, min, sin, cos, PI } = Math;
const K = 1 / 3;

// how rough the ground is round a spot: the rise from its lowest to its highest point within r (metres)
export function rough(W, x, z, r) {
  let lo = 1e9, hi = -1e9;
  for (let a = 0; a < 6.283; a += 0.524) for (const f of [0, 0.5, 1]) { const h = W.h(x + cos(a) * r * f, z + sin(a) * r * f); lo = min(lo, h); hi = max(hi, h); }
  return hi - lo;
}
const d2 = (p, q) => hypot(p.x - q.x, p.z - q.z);
// out of the wind at the wall (region.js WIND.start: 60 m in from the ridge line), with a margin
export const INSIDE = 75;

// ---------------------------------------------------------------- the start: the ridge where the trees stop
// Scanned every 4 m, at least INSIDE in from the ridge line: ground no rougher than 1.6 m within 6 m (both witches stand
// level), scored by its height, with 8 m more for open grass on the map within 60 m (where the map's pines give way).
// The trees are kept off it (north_place.js: 26 m round), so the sky shows over it
export const START = { scan: 4, inside: INSIDE, rough: 1.6, grassR: 60, grassK: 8, open: 26 };
export function startSpot(W) {
  const H = W.HALF, S = START; let best = null;
  for (let z = -H; z < H; z += S.scan) for (let x = -H; x < H; x += S.scan) {
    const wd = W.wallDist(x, z); if (wd < S.inside || wd > S.inside + 80) continue;
    const rr = rough(W, x, z, 6); if (rr > S.rough) continue;
    let g = 0; for (let a = 0; a < 6.283; a += 0.785) for (const r of [20, 40, 60]) g = max(g, W.weights(x + cos(a) * r, z + sin(a) * r, ['grass']).grass || 0);
    const score = W.h(x, z) + S.grassK * g - rr;
    if (!best || score > best.score) best = { x, z, score, h: W.h(x, z), grass: g, rough: rr, wallDist: wd };
  }
  return best;
}

// ---------------------------------------------------------------- the places
// LODGE: within 70 m of the wood's middle (region.js world.middle), the spot whose ground is least rough within 9 m.
// TOWN: south of the middle by at least half the wood's depth, INSIDE to INSIDE + 60 in from the ridge line: the spot least
// rough within 26 m (the street and its houses), the furthest south of those within 0.3 m of the least. Its street runs
// across the slope. SAWMILL: at the street's east end. GREAT: at least 110 m in from the ridge line, ground no rougher than
// 1.2 m within 12 m (the ring's floor), at least 120 m from the lodge, the town and the start: the farthest from the start.
// FALLS: at least 90 m in from the ridge line and 80 m from every other place: the steepest face (the most height lost over
// 14 m outward, at least 5 m: at one third the wood's steepest faces lose under 6 m over 14 m), the ice standing at its
// foot facing out, its top meeting the ground above.
export const PLACES = { lodge: { r: 70, flat: 9 }, town: { flat: 26, tie: 0.3, south: 0.5 }, great: { inside: 110, flat: 12, rough: 1.2, keep: 120 }, falls: { inside: 90, keep: 80, run: 14, drop: 5 }, scan: 4 };
export function placeSpots(W, start) {
  const H = W.HALF, C = PLACES, P = { start: { x: start.x, z: start.z } }, mid = W.middle;
  const scan = (fn) => { for (let z = -H; z < H; z += C.scan) for (let x = -H; x < H; x += C.scan) fn(x, z); };
  // the hunting lodge
  { let b = null; scan((x, z) => { if (hypot(x - mid.x, z - mid.z) > C.lodge.r) return; const r = rough(W, x, z, C.lodge.flat), o = r * 6 + fromMap('northwood', 'The hunting lodge', { x, z }); if (!b || o < b.o) b = { x, z, rough: r, o }; });      // (Dec 21: near the map's own spot, on the levellest ground there)
    P.lodge = b; }
  // the logging town (and its sawmill)
  { let L = []; scan((x, z) => { const wd = W.wallDist(x, z); if (wd < INSIDE || wd > INSIDE + 60 || z < mid.z + W.deep * C.town.south) return; L.push({ x, z, rough: rough(W, x, z, C.town.flat) }); });
    const t = L.map(p => ({ ...p, o: p.rough * 6 + fromMap('northwood', 'The logging town', p) })).reduce((a, p) => (!a || p.o < a.o ? p : a), null);      // (Dec 21: as the lodge)
    // the street runs across the slope (Eleven Altars' ruinScatter: from the map's own shape)
    const e = 30, gx = W.mapH(t.x + e, t.z) - W.mapH(t.x - e, t.z), gz = W.mapH(t.x, t.z + e) - W.mapH(t.x, t.z - e);
    t.street = atan2(-gx, gz) || 0; P.town = t;
    const sx = cos(t.street), sz = -sin(t.street);      // along the street (its +x in the street's own frame)
    P.sawmill = { x: t.x + sx * 30, z: t.z + sz * 30, yaw: t.street }; }
  // the great altar in the Eldergrove
  { let b = null; scan((x, z) => {
      if (W.wallDist(x, z) < C.great.inside) return;
      const p = { x, z }; if (d2(p, P.lodge) < C.great.keep || d2(p, P.town) < C.great.keep || d2(p, P.start) < C.great.keep) return;
      const r = rough(W, x, z, C.great.flat); if (r > C.great.rough * 1.6) return;
      const far = d2(p, P.start), o = r * 6 + fromMap('northwood', 'The great altar in Eldergrove', p); if (!b || o < b.o) b = { x, z, rough: r, far, o }; });      // (Dec 21: nearest the map's own spot)
    P.great = b; }
  // the great altar faces the way most players come: toward the lodge in the middle (its arch seen as they come)
  P.great.face = atan2(P.lodge.x - P.great.x, P.lodge.z - P.great.z);
  const fx = sin(P.great.face), fz = cos(P.great.face), rx = cos(P.great.face), rz = -sin(P.great.face);
  // the owl perch: 7 m to the altar's right and 2 m forward, turned to face the same way (Eleven Altars: the rite's tool)
  P.perch = { x: P.great.x + rx * 7 + fx * 2, z: P.great.z + rz * 7 + fz * 2, yaw: P.great.face };
  // the Bare Crown (step 4): inside the ring, 11 m in front of the altar. Marked only
  P.crown = { x: P.great.x + fx * 11, z: P.great.z + fz * 11, note: "the Bare Crown's spot (step 4): inside the ring of oldest pines, before the great altar" };
  // the ring of oldest pines: 15 tall pines on a circle 19 m round the altar, a gap toward the lodge (the way in)
  P.ring = { x: P.great.x, z: P.great.z, r: 19, n: 15, gap: P.great.face };
  // the frozen waterfall
  { let b = null; scan((x, z) => {
      if (W.wallDist(x, z) < C.falls.inside) return;
      const p = { x, z }; if ([P.start, P.lodge, P.town, P.great].some(q => d2(p, q) < C.falls.keep)) return;
      const e = 2, gx = W.h(x + e, z) - W.h(x - e, z), gz = W.h(x, z + e) - W.h(x, z - e), g = hypot(gx, gz); if (g < 1e-3) return;
      const ox = -gx / g, oz = -gz / g, drop = W.h(x, z) - W.h(x + ox * C.falls.run, z + oz * C.falls.run);
      if (drop < C.falls.drop) return;
      const f = drop - fromMap('northwood', 'The frozen waterfall', p) * 0.05; if (!b || f > b.f) b = { x, z, drop, f, out: { x: ox, z: oz } }; });
    if (b) {
      // the ice stands at the face's foot (where the ground stops falling, walked out along the slope), its back to the face
      let x = b.x, z = b.z; for (let k = 0; k < 30; k++) { const nx = x + b.out.x, nz = z + b.out.z; if (W.h(x, z) - W.h(nx, nz) < 0.25) break; x = nx; z = nz; }
      P.falls = { x, z, top: { x: b.x, z: b.z }, drop: b.drop, yaw: atan2(b.out.x, b.out.z) };
    } }
  // the charcoal clearings: Eleven Altars' own seven (regions/places/northwood.js), read back from its function
  clearing(W, 0, 0); P.clearings = (W._clear || []).map((c, i) => ({ x: c.x, z: c.z, r: c.r, n: i + 1 }));
  return P;
}

// ---------------------------------------------------------------- what is cleared round each place (trees, rocks, ferns)
// Eleven Altars' own clearing for its places (its chapter index.js: 17 m round a lodge, 11 m round standing stones, 9 m
// round a small place), at full size (the places are): the lodge 17 m, the town 34 m (its street of houses), the sawmill
// 14 m, the great altar 15 m (inside the ring), the perch 4 m, the ice 10 m in front of it
export function clearings(P) {
  const out = [{ ...P.lodge, r: 17 }, { ...P.town, r: 34 }, { ...P.sawmill, r: 14 }, { ...P.great, r: 15 }, { ...P.perch, r: 4 }];
  if (P.falls) out.push({ x: P.falls.x + sin(P.falls.yaw) * 5, z: P.falls.z + cos(P.falls.yaw) * 5, r: 10 });
  return out;
}

// ---------------------------------------------------------------- the camp altars' spots (step 3 builds them)
// Mirrormere's rule (Eleven Altars' sites.js "lesser", its distances at one third), unchanged but for the places kept off:
// scanned every 4 m; at least 60 m in from the ridge line (the wind); no steeper than 0.16 over 4 m (the altar is full
// size); dry within 3 m; kept 16.7 m off every place and out of the charcoal clearings; the first the nearest to the start
// that is 15 m from it; then each as far as it can be from those chosen, never nearer than 100 m; up to seven, fewer
// where no spot that far apart is left. Each turned to face the great altar
export const CAMP = { scan: 12 * K, inside: max(150 * K, 60), slope: 0.16, keep: max(50 * K, 14), first: { start: 45 * K }, gap: 300 * K, n: 7, dry: 0.5, foot: 3 };
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP;
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dry = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + cos(a) * r, pz = z + sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const keepOff = [P.start, P.lodge, P.town, P.sawmill, P.great, P.perch, P.crown, ...(P.falls ? [P.falls] : [])];
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dry(x, z)) continue;
    if (P.clearings.some(c => hypot(x - c.x, z - c.z) < c.r + 3)) continue;
    if (hypot(x - P.great.x, z - P.great.z) < P.ring.r + 8) continue;
    land.push({ x, z });
  }
  const first = land.filter(p => d2(p, P.start) > C.first.start).reduce((a, b) => (!a || d2(b, P.start) < d2(a, P.start) ? b : a), null);
  const pool = land.filter(p => keepOff.every(q => d2(p, q) > C.keep));
  const out = first ? [first] : [];
  campPins('northwood', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d2(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const G = P.great;
  return { spots: out.map((p, i) => ({ id: 'northwood-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(G.x - p.x, G.z - p.z), fromStart: d2(p, P.start),
    nearest: min(...out.filter(q => q !== p).map(q => d2(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}

// ---------------------------------------------------------------- the logging town's plan (Eleven Altars' ruins kit, laid here)
// Houses along the street (offsets in the street's own frame: x along it, z across; turn; size; with what is left of a
// roof): Eleven Altars' "walled town" plan (kits/ruins/index.js PLANS), cut to five houses for a small logging town; the
// sawmill is the sixth, larger and roofless, at the street's east end, with logs (Eleven Altars' fallen pines) stacked
// beside it. A few stretches of the old town wall at the street's west end. Each a call Christopher can overrule
export const TOWN = {
  houses: [[-24, -12, 0, 1, 1], [-8, -13, 0.05, 1.05, 0], [8, -12, -0.04, 0.95, 1], [-18, 13, PI, 1, 0], [-2, 14, PI + 0.04, 1.1, 1]],
  sawmill: [30, 0, -PI / 2, 1.35, 0],
  logs: [[30, -10, 0.1, 1.0], [33, -11.5, 0.12, 0.95], [27, -11.8, 0.05, 1.05], [30, 10, -0.1, 1.0], [34, 11, -0.06, 0.9]],
  walls: [[-40, -8, PI / 2], [-40, 4, PI / 2], [-36, 16, PI / 2 - 0.3]],
};
export function townPlan(P) {
  const t = P.town, ca = cos(t.street), sa = sin(t.street), at = (ox, oz) => ({ x: t.x + ox * ca + oz * sa, z: t.z - ox * sa + oz * ca });
  const houses = TOWN.houses.map(([ox, oz, rot, s, roof]) => ({ ...at(ox, oz), rot: rot + t.street, s, roof: !!roof }));
  const [mx, mz, mr, ms] = TOWN.sawmill, mill = { ...at(mx, mz), rot: mr + t.street, s: ms, roof: false, mill: true };
  const logs = TOWN.logs.map(([ox, oz, rot, s]) => ({ ...at(ox, oz), rot: rot + t.street, s }));
  const walls = TOWN.walls.map(([ox, oz, rot]) => ({ ...at(ox, oz), rot: rot + t.street }));
  return { houses: [...houses, mill], logs, walls };
}
