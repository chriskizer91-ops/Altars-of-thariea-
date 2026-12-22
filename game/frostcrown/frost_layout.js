// Frostcrown Peaks, step 2: where the places stand (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8: "landmarks
// should be full size" (the land stays at one third); Dec 12, on camp altars: "there should have already been rules for
// the camp altars i think fewer if there isnt enough room for more".
//
// Eleven Altars has no chapter for Frostcrown (no sites.js of its own): its region cut names two ruins (regions/
// frostcrown.js "sites": the ice town and the observatory, used here where it puts them, a third as far out, full size),
// and its lore names the rest (docs/lore/3-places.md, 8. Frostcrown Peaks): "The ice town (ruin) and its well; the
// observatory; Frostmere's frozen shore; the crevasse bridges; the hermit's cave; the summit cairn", the great altar "in
// the ruined observatory's dome, open to the sky", and Noi, who "cannot fly into the whiteout: he lands below the snow
// line and waits with every lamp lit". Where the lore gives no spot, each place is found from the land by a rule written
// here (each a call Christopher can overrule; docs/frostcrown/REPORT.md lists them):
//   - the landing (the start): the lowest open ground of the snowfield on its south side, toward the Stormwall (where
//     Noi flies in from) and the Red Mesas (where he flies on to), well out of the whiteout
//   - the well: "a well above it": the nearest gentle ground 5 to 25 m higher than the town, beyond its edge
//   - Frostmere's frozen shore: Frostmere is Coven's frozen lake to the south-west (the lore's atlas 3180, 1125: about
//     4.8 km off, past the land's edge). Its shore here: the lowest flat ground on the land's south-west side, out of the
//     whiteout, looking toward the lake; a frozen inlet lies flat in its hollow
//   - the hermit's cave: the foot of the steepest rock face near the way up from the landing, its floor levelled
//   - the summit cairn: the highest ground out of the whiteout
//   - the crevasse bridges: the crevasse field (Eleven Altars' own, frost_place.js) where it lies nearest the way from the
//     landing to the ice town; every crevasse piece carries its snow bridge
//   - the Rime Orrery (step 4: NOT built in this wave): "rings of ice turning slowly in the whiteout over the town": its
//     spot is marked here (plan: P.orrery), over the ice town, 40 m up
// Coordinates: x east, z south, metres (as the land: frost_world.js).
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
const { hypot, atan2, abs, max, min, PI } = Math;
const K = 1 / 3;
const deg = (a) => a * PI / 180;

// ---------------------------------------------------------------- the rules (Claude's calls; each can be overruled)
export const RULES = {
  // the landing: on the south side (bearing 130 to 200 degrees from the middle, south = 180), 70 to 120 m in from the
  // wall (the whiteout starts 56 m in; the wall's wind 60 m in), on ground no steeper than 0.12 over 8 m, the lowest
  landing: { from: 130, to: 200, wall: [70, 120], slope: 0.12, r: 10 },
  // the well: 5 to 25 m above the town's ground, 56 to 120 m from its middle (beyond its 50 m), no steeper than 0.25
  well: { above: [5, 25], dist: [56, 120], slope: 0.25, r: 6 },
  // Frostmere's frozen shore: bearing 200 to 260 degrees from the middle (Frostmere lies at 227), 70 to 130 m in from
  // the wall, the lowest flat ground; the frozen inlet 16 m across its middle, the shore levelled out to 24 m
  shore: { from: 200, to: 260, wall: [70, 130], slope: 0.2, ice: 16, r: 24, toward: 227 },
  // the hermit's cave: rock on the map (its weight over 0.4), the ground rising at least 7 m within 14 m on one side
  // (the face), 80 m in from the wall, at least 60 m from the other places; nearest the line from the landing to the town
  cave: { rock: 0.4, rise: 7, over: 14, wall: 80, apart: 60, r: 6 },
  // the summit cairn: the highest ground at least 70 m in from the wall
  cairn: { wall: 70, r: 4 },
  // the Rime Orrery's spot: over the ice town, this high above its ground (step 4)
  orrery: { up: 40 },
};
export const ORRERY_NOTE = 'The Rime Orrery (step 4, not built here): "rings of ice turning slowly in the whiteout over the town" (Eleven Altars\' lore, 3-places.md). Marked over the ice town, 40 m up; the great altar lights without it until step 4 (frost_levels.json rimeOrrery: false).';

// ---------------------------------------------------------------- the plan, from the map (before the land is built)
// W: the FrostWorld (its map: mapH, wallDist, weights, middle, sites from the cut)
function bearing(W, x, z) { const a = atan2(x - W.middle.x, -(z - W.middle.z)) * 180 / PI; return ((a % 360) + 360) % 360; }      // 0 north, 90 east, 180 south
function mapSlope(W, x, z, r = 8) { return max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.mapH(x + a, z + b) - W.mapH(x, z)) / r)); }
function scan(W, step, each) { const H = W.HALF; for (let z = -H + step / 2; z < H; z += step) for (let x = -H + step / 2; x < H; x += step) each(x, z); }
const within = (b, from, to) => b >= from && b <= to;

export function plan(W) {
  const R = RULES, P = {};
  const town = W.sites.find(s => /ice town/.test(s.name)), obs = W.sites.find(s => /observatory/.test(s.name));
  P.town = { x: town.x, z: town.z, r: town.r, h: town.h, name: 'The ice town' };
  P.observatory = { x: obs.x, z: obs.z, r: obs.r, h: obs.h, name: 'The observatory' };
  // the landing
  { let best = null; scan(W, 4, (x, z) => {
      const wd = W.wallDist(x, z); if (wd < R.landing.wall[0] || wd > R.landing.wall[1] || !within(bearing(W, x, z), R.landing.from, R.landing.to)) return;
      if (mapSlope(W, x, z) > R.landing.slope) return;
      const h = W.mapH(x, z); if (!best || h < best.h) best = { x, z, h };
    });
    P.landing = { ...best, r: R.landing.r, name: 'Where Noi set down' }; }
  // the well above the town
  { let best = null; scan(W, 2, (x, z) => {
      const d = hypot(x - town.x, z - town.z); if (d < R.well.dist[0] || d > R.well.dist[1]) return;
      const dh = W.mapH(x, z) - town.h; if (dh < R.well.above[0] || dh > R.well.above[1] || mapSlope(W, x, z, 4) > R.well.slope) return;
      if (hypot(x - obs.x, z - obs.z) < obs.r + 30) return;
      const o = fromMap('frostcrown', "The ice town's well", { x, z }); if (!best || o < best.o) best = { x, z, d, o, h: W.mapH(x, z) };      // (Dec 21: nearest the map's own spot)
    });
    if (!best || best.o > 45) scan(W, 2, (x, z) => { const o = fromMap('frostcrown', "The ice town's well", { x, z }); if (mapSlope(W, x, z, 4) > R.well.slope || (best && o >= best.o)) return; best = { x, z, d: hypot(x - town.x, z - town.z), o, h: W.mapH(x, z) }; });
    if (best) P.well = { x: best.x, z: best.z, h: best.h, r: R.well.r, above: +(best.h - town.h).toFixed(1), name: "The ice town's well" }; }
  // Frostmere's frozen shore
  { let best = null; scan(W, 4, (x, z) => {
      const wd = W.wallDist(x, z); if (wd < R.shore.wall[0] || wd > R.shore.wall[1] || !within(bearing(W, x, z), R.shore.from, R.shore.to)) return;
      if (mapSlope(W, x, z, 12) > R.shore.slope) return;
      const h = W.mapH(x, z), o = fromMap('frostcrown', 'The frozen shore', { x, z }); if (!best || o < best.o) best = { x, z, h, o };
    });
    const t = deg(R.shore.toward);
    if (best) P.shore = { ...best, r: R.shore.r, ice: R.shore.ice, look: { x: Math.sin(t), z: -Math.cos(t) }, name: "Frostmere's frozen shore" }; }
  // the summit cairn
  { let best = null; scan(W, 4, (x, z) => { if (W.wallDist(x, z) < R.cairn.wall) return; const h = W.mapH(x, z); if (fromMap('frostcrown', 'The summit cairn', { x, z }) < 30 && (!best || h > best.h)) best = { x, z, h }; });
    P.cairn = { ...best, r: R.cairn.r, name: 'The summit cairn' }; }
  // the hermit's cave: the foot of a rock face, nearest the way up
  { const L = P.landing, T = town, others = [P.town, P.observatory, P.well, P.shore, P.cairn, P.landing].filter(Boolean); let best = null;
    const lineD = (x, z) => { const vx = T.x - L.x, vz = T.z - L.z, l2 = vx * vx + vz * vz, t = max(0, min(1, ((x - L.x) * vx + (z - L.z) * vz) / l2)); return hypot(x - L.x - vx * t, z - L.z - vz * t); };
    scan(W, 4, (x, z) => {
      if (W.wallDist(x, z) < R.cave.wall || W.weights(x, z, ['rock']).rock < R.cave.rock) return;
      if (others.some(o => hypot(o.x - x, o.z - z) < R.cave.apart + (o.r || 0))) return;
      if (mapSlope(W, x, z, 4) > 0.3) return;                                   // its floor: gentle
      let face = null; const h0 = W.mapH(x, z);
      for (let a = 0; a < 16; a++) { const ang = a / 16 * 2 * PI, dx = Math.sin(ang), dz = Math.cos(ang), rise = W.mapH(x + dx * R.cave.over, z + dz * R.cave.over) - h0; if (rise >= R.cave.rise && (!face || rise > face.rise)) face = { dx, dz, rise }; }
      if (!face) return;
      const s = lineD(x, z) - face.rise * 2, o = fromMap('frostcrown', "The hermit's cave", { x, z }); if (!best || o < best.o) best = { x, z, h: h0, s, o, face };
    });
    if (best) P.cave = { x: best.x, z: best.z, h: best.h, r: R.cave.r, yaw: atan2(best.face.dx, best.face.dz), rise: +best.face.rise.toFixed(1), fromWay: +(best.s + best.face.rise * 2).toFixed(1), name: "The hermit's cave" }; }
  P.orrery = { x: town.x, z: town.z, y: town.h + R.orrery.up, note: ORRERY_NOTE };
  P.fieldFrom = { x: W.D.spawn.x, z: W.D.spawn.z };      // Eleven Altars' crevasse field is measured from the cut's own start spot
  P.wayOut = wayOut();
  return P;
}

// the places' level ground (added to the region kit's own sites: region.js levels each out to r, eased back over 25 m)
export function sites(P) {
  const out = [];
  for (const k of ['landing', 'well', 'shore', 'cave', 'cairn']) if (P[k]) out.push({ name: P[k].name, x: P[k].x, z: P[k].z, r: P[k].r, h: P[k].h, own: k });
  return out;
}

// the way on: toward the Red Mesas (atlas 3900, 1528 against Frostcrown's 3532, 796: south and a little east). Noi's
// ship waits below the snow line; the end card shows once the great altar is lit and they walk out that way
const MESAS = [3900, 1528], HERE = [3532, 796];
export function wayOut() {
  const dx = MESAS[0] - HERE[0], dz = MESAS[1] - HERE[1], b = atan2(dx, -dz) * 180 / PI;      // 0 north, clockwise; atlas y is south
  return { bearing: +(((b % 360) + 360) % 360).toFixed(1), half: 40 };
}

// ---------------------------------------------------------------- the ground under the places (frost_place.js calls these)
const sm = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function shapeGround(P) {
  const S = P.shore;
  return (world, x, z, h) => {
    if (S) { const d = hypot(x - S.x, z - S.z); if (d < S.ice + 6) { const k = sm(S.ice, S.ice + 6, d), flat = S.h - 0.35; h = h * k + flat * (1 - k); } }      // the frozen inlet: flat ice a hand below the shore
    return h;
  };
}
export function paintGround(P) {
  const S = P.shore;
  return (world, x, z, BM, BM2, o) => {
    if (!S) return; const d = hypot(x - S.x, z - S.z); if (d > S.ice + 1) return;
    const k = 1 - sm(S.ice - 2, S.ice + 1, d); BM2[o + 2] = k * 255; BM2[o + 3] *= 1 - k * 0.8; BM[o] *= 1 - k; BM[o + 1] *= 1 - k; BM[o + 3] *= 1 - k;
  };
}
// what the kit keeps off: drifts, ice walls and crevasse pieces off every place (its size and 6 m more), and ice walls
// off a 7 m wide way from the landing to the town (so the first walk is not blocked)
export function keepClearRule(P) {
  const spots = [P.town, P.observatory, P.well, P.shore, P.cave, P.cairn, P.landing].filter(Boolean);
  const L = P.landing, T = P.town;
  return (x, z, kind) => {
    if (spots.some(s => hypot(x - s.x, z - s.z) < (s.r || 6) + 6)) return true;
    if (kind !== 'icewall') return false;
    const vx = T.x - L.x, vz = T.z - L.z, l2 = vx * vx + vz * vz, t = max(0, min(1, ((x - L.x) * vx + (z - L.z) * vz) / l2));
    return hypot(x - L.x - vx * t, z - L.z - vz * t) < 3.5;
  };
}
export function whereRule(P) {
  const list = [P.town, P.observatory, P.well, P.shore, P.cave, P.cairn, P.landing].filter(Boolean);
  return (p) => { for (const s of list) if (hypot(p.x - s.x, p.z - s.z) < (s.r || 6) + 12) return s.name; return null; };
}

// ---------------------------------------------------------------- after the land is built: camps, the crevasse bridges
// The camp altars: Eleven Altars' own spreading for lesser altars (its Mirrormere chapter's sites.js "lesser", as
// Mirrormere's mere_layout.js CAMP), with its distances at one third: ground scanned every 4 m, at least 60 m in from the
// wall (out of the wind and the whiteout), no steeper than 0.16 over 4 m (the altar is full size), kept 16.7 m off every
// place (and its size), off the crevasse field (nothing cracked within 6 m) and 9 m off the ice walls; the first near the
// landing, then each next as far as it can be from those already chosen, never nearer than 100 m; up to seven, fewer
// where no spot that far apart is left. The first one: Mirrormere's FIRST rule (60 to 90 m walk from the start, no step
// steeper than 1 in 1, the flattest within 3.5 m, then the nearest to 75 m; its water tests left out: no water here).
export const CAMP = { scan: 12 * K, inside: 60, slope: 0.16, keep: max(50 * K, 14), gap: 300 * K, n: 7, crack: 6, ice: 9 };
export const FIRST = { walk: [60, 90], aim: 75, flatR: 3.5, climb: 1.0 };
export function campSpots(W, P) {
  const C = CAMP, H = W.HALF, pl = W.place;
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const cracked = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, 3, C.crack]) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (pl.crevAt(px, pz) > 0.02 || pl.crevWall(W, px, pz) > 0.02) return true; } return false; };
  const ice = []; { const k = W.kinds && W.kinds.icewall; if (k) for (const a of k.cells) for (const i of a) ice.push([k.pos[i * 4], k.pos[i * 4 + 2]]); }
  const iceNear = (x, z) => ice.some(([a, b]) => hypot(a - x, b - z) < C.ice);
  const places = [P.landing, P.town, P.observatory, P.well, P.shore, P.cave, P.cairn].filter(Boolean);
  const d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (W.wallDist(x, z) < C.inside || slope(x, z) > C.slope) continue;
    land.push({ x, z });
  }
  const pool = land.filter(p => places.every(q => d(p, q) > C.keep + (q.r || 0)) && !cracked(p.x, p.z) && !iceNear(p.x, p.z));
  const out = [];
  const first = firstCamp(W, P, pool); if (first) out.push(first);
  campPins('frostcrown', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const G = P.observatory;
  return { spots: out.map((p, i) => ({ id: 'frostcrown-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(G.x - p.x, G.z - p.z), fromLanding: +d(p, P.landing).toFixed(1),
    nearest: +min(...out.filter(q => q !== p).map(q => d(p, q)), 1e9).toFixed(1), slope: +slope(p.x, p.z).toFixed(3), walk: p.walk })), land: land.length, pool: pool.length, rule: C };
}
function firstCamp(W, P, pool) {
  const F = FIRST, s = P.landing;
  const rough = (x, z) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.283; a += 0.524) for (const r of [0, 1.75, F.flatR]) { const h = W.h(x + Math.cos(a) * r, z + Math.sin(a) * r); lo = min(lo, h); hi = max(hi, h); } return hi - lo; };
  const walk = (x, z) => { const L = hypot(x - s.x, z - s.z), n = Math.ceil(L); let prev = W.h(s.x, s.z), len = 0;
    for (let k = 1; k <= n; k++) { const t = k / n, h = W.h(s.x + (x - s.x) * t, s.z + (z - s.z) * t); if (abs(h - prev) > F.climb * (L / n)) return null; len += hypot(L / n, h - prev); prev = h; }
    return len; };
  let best = null;
  for (const p of pool) {
    const r = hypot(p.x - s.x, p.z - s.z); if (r < F.walk[0] - 5 || r > F.walk[1]) continue;
    const len = walk(p.x, p.z); if (len == null || len < F.walk[0] || len > F.walk[1]) continue;
    const c = { x: p.x, z: p.z, walk: +len.toFixed(1), rough: rough(p.x, p.z) };
    if (!best || c.rough < best.rough - 0.05 || (abs(c.rough - best.rough) <= 0.05 && abs(c.walk - F.aim) < abs(best.walk - F.aim))) best = c;
  }
  return best;
}
// the crevasse bridges: the crevasse piece nearest the way from the landing to the town (each piece carries a snow
// bridge across its crack: Eleven Altars' kits/bake/pieces crevasse)
export function bridgeSpot(W, P) {
  const k = W.kinds && W.kinds.crevasse; if (!k) return null;
  const L = P.landing, T = P.town; let best = null;
  const lineD = (x, z) => { const vx = T.x - L.x, vz = T.z - L.z, l2 = vx * vx + vz * vz, t = max(0, min(1, ((x - L.x) * vx + (z - L.z) * vz) / l2)); return hypot(x - L.x - vx * t, z - L.z - vz * t); };
  for (const a of k.cells) for (const i of a) { const x = k.pos[i * 4], z = k.pos[i * 4 + 2]; if (W.wallDist(x, z) < 70) continue; const s = lineD(x, z); if (!best || s < best.s) best = { x, z, s, y: k.pos[i * 4 + 1] }; }
  return best ? { x: best.x, z: best.z, y: best.y, r: 12, fromWay: +best.s.toFixed(1), name: 'The crevasse bridges' } : null;
}

// the hermit's cave: Eleven Altars has no cave model (no cave piece in its kits, places or props). Here (Claude's call,
// can be overruled) it is a cleft: two of Frostcrown's own ice walls (kits/frost icewall, 14 m wide, 9 m tall) standing
// out from the foot of the rock face either side of the cave's spot, 11 m apart, their faces turned to each other, so
// the way in runs between them to the rock; the land's own collision (each ice wall's 4.5 m post) leaves a way about
// 3 m wide between them
export const CAVE = { apart: 11, out: 3, scale: 0.9, sink: 0.6 };      // out: the walls' middles this far out from the foot of the face
export function caveWalls(W, P, Kd) {
  const c = P.cave; if (!c || !Kd.icewall) return [];
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), sx = Math.cos(c.yaw), sz = -Math.sin(c.yaw), out = [];
  for (const sd of [-1, 1]) {
    const x = c.x + sx * sd * CAVE.apart / 2 - fx * CAVE.out, z = c.z + sz * sd * CAVE.apart / 2 - fz * CAVE.out;
    // the piece's own +x along the cleft (toward the rock), its face (-z) toward the other wall
    const rot = Math.atan2(-fz, fx) + (sd > 0 ? Math.PI : 0), it = [x, W.h(x, z) - CAVE.sink, z, rot, CAVE.scale];
    Kd.icewall.items.push(it); out.push(it);
  }
  return out;
}

// ---------------------------------------------------------------- what the place and the world are handed
// layout.plan(world) makes the plan and binds the hooks frost_place.js reads (its ground, paint, kit and names)
export const layout = {
  plan(W) { const P = plan(W); bindLayout(P); return P; },
  sites,
  start(world) { const L = world.P.landing, T = world.P.town; return { x: L.x, z: L.z, yaw: atan2(T.x - L.x, T.z - L.z) }; },
  fieldFrom: null,
};
export function bindLayout(P) {
  layout.P = P;
  layout.fieldFrom = P.fieldFrom;
  layout.shapeGround = shapeGround(P);
  layout.paint = paintGround(P);
  layout.keepClear = keepClearRule(P);
  layout.where = whereRule(P);
  layout.cave = (W, Kd) => caveWalls(W, P, Kd);
  return layout;
}
