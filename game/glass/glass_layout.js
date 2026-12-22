// The Glass Desert, step 2: where the places stand (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8: "landmarks should
// be full size" (the land stays at one third); Dec 12, on camp altars: "there should have already been rules for the camp
// altars i think fewer if there isnt enough room for more".
//
// Eleven Altars' lore for the Glass Desert (docs/lore/3-places.md section 10, 5-encounters.md, read only) names its places:
// the caravan town (ruin), the dry oasis (the great altar "on a dais of fused glass"), the glass fields that ring in the
// wind, the Old Burn (a crater of black glass, the first war's scar) and the buried caravan; "Noi lands at the caravan
// town's ruin". Eleven Altars' own cut of the desert (regions/glass.js) gives two of them a spot (its "sites": the caravan
// town and the dry oasis) and its place file a third (places/glass.js BURN: the Old Burn); those are used where they are,
// at a third (glass_data.js). The glass fields and the buried caravan have no spot in Eleven Altars: they are found here
// from the land, by the rules below (calls he can overrule). Every spot is worked out from the land's data and height,
// never from a model, so the land can be dressed again without moving any of it.
//
// The great beastie (step 4, not built here): the Hourglass, "which wears a ruined hourglass as tall as a tower; around it
// sand falls upward and time runs wrong" (3-places.md). Its spot is chosen here and marked: the floor of the Old Burn, where
// the First Coven burned the first of the Gnaw (a call he can overrule). Until step 4 nothing stands there and the great
// altar lights without it (glass_levels.json greatAltars.glass.asks.hourglass false).
//
// Coordinates: x east, z south, metres (as the land: glass_world.js).
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import { glassAt, BURN } from './glass_place.js';
const { hypot, atan2, abs, max, min, sin, cos, PI } = Math;
const K = 1 / 3;

// the caravan town's houses (Eleven Altars' ruined town house, kits/bake/pieces/ruinhouse: 8 m by 6 m, at full size), in
// the town's own frame (x along its street, z across; metres), each: [x, z, turn, scale, roof, light (0 amber .. 1 violet)].
// Laid as Eleven Altars lays its own small towns (kits/ruins/index.js PLANS: two rows along a street), six houses round a
// square, their doors to it. A call he can overrule (Eleven Altars has no plan for this town).
export const TOWN = {
  houses: [[-17, -11, PI + 0.04, 1.0, 1, 0.15], [-3, -12, PI - 0.03, 0.95, 0, 0.8], [12, -11, PI + 0.06, 1.05, 1, 0.25],
    [-16, 12, 0.05, 1.0, 0, 0.7], [1, 13, -0.04, 1.0, 1, 0.2], [18, 9, 0.5, 0.9, 0, 0.35]],
  level: 30, ease: 22,      // the town's ground made level this far out (metres), eased back to the land over this much more
};
// the dry oasis: the great altar on a dais of fused glass (a disc of dark glass `dais` metres across round its foot), the
// ground level this far round, the Rite of the Glass's table (Eleven Altars' hourglasses prop) this far in front of it
export const OASIS = { dais: 7.5, level: 13, ease: 18, table: 9.5, tableSide: 4 };
// the start: Noi's ship lands at the caravan town's ruin, just outside it on the side away from the oasis, `out` metres
// from the town's middle, facing the oasis (so the ruins and, past them, the great altar are the first things seen)
export const LANDING = { out: 42 };
// the glass fields that ring in the wind: the spot with the most glass within `r` metres (Eleven Altars' glassAt), at
// least `apart` from the other places and `inside` in from the wall of sandstorm
export const FIELDS = { r: 40, apart: 150, inside: 70, scan: 10 };
// the buried caravan: on open sand (glass under `glass` within `r`), as far as it can be from the other places (Eleven
// Altars' farthest-point spreading, as its lesser altars), `inside` in from the wall, its ground gentle (slope under `slope`)
export const BURIED = { r: 12, glass: 0.15, inside: 80, slope: 0.12, scan: 10 };

// ---------------------------------------------------------------- the places' spots
export function placeSpots(W, D) {
  const S = Object.fromEntries((D.eaSites || []).map(s => [s.name, s]));
  const town = { ...S['The caravan town'], name: 'The caravan town' }, oasis = { ...S['The dry oasis'], name: 'The dry oasis' };
  const d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  // the great altar at the oasis faces the caravan town (its arch is seen from the road in)
  const altar = { x: oasis.x, z: oasis.z, face: atan2(town.x - oasis.x, town.z - oasis.z) };
  // the rite's table, in front of the altar and to one side (so the arch stands behind it)
  const fx = sin(altar.face), fz = cos(altar.face);
  const table = { x: oasis.x + fx * OASIS.table + fz * OASIS.tableSide, z: oasis.z + fz * OASIS.table - fx * OASIS.tableSide };
  table.yaw = atan2(oasis.x - table.x, oasis.z - table.z);
  // the landing: out from the town on the side away from the oasis
  const ox = town.x - oasis.x, oz = town.z - oasis.z, ol = hypot(ox, oz) || 1;
  const landing = { x: town.x + ox / ol * LANDING.out, z: town.z + oz / ol * LANDING.out };
  landing.yaw = atan2(oasis.x - landing.x, oasis.z - landing.z);
  const burn = { x: BURN.x, z: BURN.z, r: BURN.r, name: 'The Old Burn' };
  // the Hourglass (step 4): the Old Burn's floor
  const hourglass = { x: BURN.x, z: BURN.z, note: 'step 4: the great Gnaw of the Glass Desert waits here (the Old Burn\'s floor)' };
  const placed = [town, oasis, burn];
  // the glass fields
  const H = W.HALF, F = FIELDS; let fields = null;
  for (let z = -H; z < H; z += F.scan) for (let x = -H; x < H; x += F.scan) {
    if (W.wallDist(x, z) < F.inside || placed.some(p => d(p, { x, z }) < F.apart)) continue;
    let g = 0, n = 0; for (let r = 0; r <= F.r; r += F.r / 3) for (let a = 0; a < 2 * PI; a += PI / 6) { g += glassAt(x + cos(a) * r, z + sin(a) * r); n++; if (r === 0) break; }
    g /= n; if (!fields || g > fields.glass) fields = { x, z, glass: g };
  }
  fields = { ...fields, name: 'The glass fields', r: F.r };
  placed.push(fields);
  // the buried caravan
  const B = BURIED, slope = (x, z, r = 6) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  let buried = null;
  for (let z = -H; z < H; z += B.scan) for (let x = -H; x < H; x += B.scan) {
    if (W.wallDist(x, z) < B.inside || slope(x, z) > B.slope) continue;
    let gl = 0; for (let a = 0; a < 2 * PI; a += PI / 4) gl = max(gl, glassAt(x + cos(a) * B.r, z + sin(a) * B.r)); if (gl > B.glass) continue;
    const far = min(...placed.map(p => d(p, { x, z })), d(landing, { x, z }));
    if (!buried || far > buried.far) buried = { x, z, far };
  }
  buried = buried ? { ...buried, name: 'The buried caravan', yaw: 0.6 } : null;
  return { town, oasis, altar, table, landing, burn, hourglass, fields, buried };
}
// what is cleared of dunes, shards and scrub round each place (metres)
export function clearings(P) {
  return [{ ...P.town, r: TOWN.level + 8 }, { ...P.oasis, r: OASIS.level + 4 }, { ...P.table, r: 4 }, { ...P.landing, r: 10 }, ...(P.buried ? [{ ...P.buried, r: 12 }] : [])];
}

// ---------------------------------------------------------------- the camp altars' spots (step 3 builds them)
// Mirrormere's rule (mere_layout.js CAMP: Eleven Altars' own spreading for its lesser altars, sites.js "lesser", with its
// distances at one third), here on dry ground: scanned every 4 m; at least 60 m in from the wall of sandstorm (the wind's
// reach); flat (no more than 0.16 over 4 m: the altar is full size); clear (no glass within 4 m: the glass fields' shards
// are solid); kept 16.7 m off every place (at least 14: Eleven Altars' "too close"); the first the nearest such spot to the
// landing past 15 m (Eleven Altars' 45 m at a third) and 60 to 90 m' walk from the start (Mirrormere's FIRST, its "near the
// start"); then each next one as far as it can be from those chosen, never nearer than 100 m; up to seven, fewer where no
// spot that far apart is left (his Dec 12 rule)
export const CAMP = { scan: 4, inside: 60, slope: 0.16, keep: max(50 * K, 14), first: { landing: 45 * K, walk: [60, 90] }, gap: 300 * K, n: 7, glass: 0.35, clearR: 4, flatR: 3.5, level: 3.5, ease: 7 };
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP, d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const clear = (x, z) => { for (let a = 0; a < 2 * PI; a += PI / 4) for (const r of [0, C.clearR]) if (glassAt(x + cos(a) * r, z + sin(a) * r) > C.glass) return false; return true; };
  const places = [P.town, P.oasis, P.table, P.landing, P.burn, P.fields, ...(P.buried ? [P.buried] : [])];
  const keepOf = p => (p === P.town ? TOWN.level + 6 : p === P.oasis ? OASIS.level + 4 : p === P.burn ? P.burn.r * 1.35 : p === P.fields ? P.fields.r : 0) + C.keep;
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !clear(x, z)) continue;
    if (places.some(p => d(p, { x, z }) < keepOf(p))) continue;
    land.push({ x, z });
  }
  // the first: of the spots past 15 m from the landing, the one whose walk from the start is nearest 75 m within 60 to 90 m;
  // else the nearest past 15 m
  const s = P.landing, walkOK = p => { const L = d(p, s); return L >= C.first.walk[0] && L <= C.first.walk[1]; };
  const firstList = land.filter(p => d(p, s) > C.first.landing);
  const inWalk = firstList.filter(walkOK);
  const near = (inWalk.length ? inWalk : firstList).reduce((a, b) => (!a || (inWalk.length ? abs(d(b, s) - 75) < abs(d(a, s) - 75) : d(b, s) < d(a, s)) ? b : a), null);
  const out = near ? [near] : [];
  campPins('glass', land, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of land) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const A = P.altar;
  return { spots: out.map((p, i) => ({ id: 'glass-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(A.x - p.x, A.z - p.z), fromLanding: d(p, s),
    nearest: min(...out.filter(q => q !== p).map(q => d(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, rule: C };
}
