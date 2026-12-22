// Bogmire Fen, steps 2 and 3: where the places and the camp altars stand (Altars of Thariea, Dec 14, 2026). Made from
// Mirrormere's mere_layout.js. Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 12,
// on camp altars: "there should have already been rules for the camp altars i think fewer if there isnt enough room for
// more".
//
// Eleven Altars' Bogmire chapter finds its places from the land itself when it loads (its sites.js); bog_sites.js runs
// the same search on this one-third land (bog_world.js: world.sites2). Each place is full size (bog_marks.js builds it
// with Eleven Altars' own code), so each spot is checked on this smaller land (tests/bogmire/land_test.mjs in node, and
// tests/bogmire/places.py on a page, later); where one does not work it is nudged the least it can be: NUDGES below,
// each with its reason (Claude's call; Christopher can overrule any of them), as Home Isle's and Mirrormere's.
//
// The great beastie (the land's gate boss, Christopher's step 4: "the 2 sub bosses and bosses for each of the five level
// Gates"; finish-the-game.md: "the gate boss (the land's great beastie in EA's lore)"): Eleven Altars' great Gnaw of the
// fen, the Lantern Choir, which hangs over the black water behind the great altar (its sites.js "choir"). Marked here as
// P.beastie; nothing stands there until step 4, and until then the great altar lights without it (as Mirrormere's False
// Moon). Old Gulp, the fen's great beast in Eleven Altars' lore ("calmed, never hurt"), is an animal, cured in real time
// in step 4: his seat on the island is marked as P.gulp.
//
// Coordinates: x east, z south, metres (as the land: bog_world.js).
// Altars: everything here is new for Bogmire; the numbers it starts from are Eleven Altars'.
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import { HEART, K } from './bog_sites.js';
const { hypot, atan2, abs, max, min, sin, cos, PI } = Math;

// ---------------------------------------------------------------- nudges (metres east, metres south, and why)
// Filled in after checking every spot on this land (tests/bogmire/land_test.mjs). Empty: every spot stands where the
// search (bog_sites.js) finds it.
export const NUDGES = {};
const moved = (p, name) => { const n = NUDGES[name]; return n ? { ...p, x: p.x + n[0], z: p.z + n[1], nudged: hypot(n[0], n[1]), why: n[2], from: { x: p.x, z: p.z } } : { ...p }; };

// ---------------------------------------------------------------- the places, from Eleven Altars' own search (S)
export function placeSpots(W, S) {
  const P = {};
  P.landing = { x: S.landing.x, z: S.landing.z, yaw: S.landing.yaw };
  P.spawn = { x: S.spawn.x, z: S.spawn.z, yaw: S.spawn.yaw };
  // the dark heart: its peat island (36 m round), the great altar in the middle facing the way in (sites.js altar)
  P.heart = { x: S.heart.x, z: S.heart.z, r: S.heart.r, wl: S.heart.wl, face: S.heart.face };
  P.altar = { x: S.altar.x, z: S.altar.z, rot: S.altar.rot };
  P.ring = moved({ x: S.ring.x, z: S.ring.z }, 'ring');
  P.ring.face = atan2(P.altar.x - P.ring.x, P.altar.z - P.ring.z);      // the rush-lights face the altar (index.js)
  P.gulp = { x: S.gulp.x, z: S.gulp.z };
  P.beastie = { x: S.choir.x, z: S.choir.z, a: S.choir.a, name: 'The Lantern Choir', over: 'the black water behind the great altar' };
  P.dive = { x: S.dive.x, z: S.dive.z };
  for (const k of ['town', 'buoy', 'mire']) if (S[k]) P[k] = moved({ ...S[k] }, k);
  if (S.ferry) P.ferry = { ...S.ferry, ends: S.ferry.ends.map(e => ({ ...e })) };
  if (S.weirs) P.weirs = moved({ ...S.weirs }, 'weirs');
  if (S.huts) P.huts = moved({ ...S.huts }, 'huts');
  P.poles = S.poles.map(p => ({ x: p.x, z: p.z }));
  return P;
}

// ---------------------------------------------------------------- what is cleared of trees, reeds and rocks round each place
// Eleven Altars' chapter's own clearing (its index.js), full size (the places are): the huts 12 m, the town 44 m, each
// ferry end 6 m, the weirs 14 m, the buoy 6 m, the mire its own 24 m, the island 30 m (step 1: with the moat, the
// landing and the start), the rush-lights 8 m (Altars: their ring is 6.5 m round and stood among reeds)
export function clearings(P) {
  return [...(P.huts ? [{ ...P.huts, r: 12 }] : []), ...(P.town ? [{ ...P.town, r: 44 }] : []), ...(P.ferry ? P.ferry.ends.map(e => ({ ...e, r: 6 })) : []),
    ...(P.weirs ? [{ ...P.weirs, r: 14 }] : []), ...(P.buoy ? [{ ...P.buoy, r: 6 }] : []), ...(P.mire ? [{ ...P.mire, r: P.mire.r }] : []), { ...P.ring, r: 8 }];
}

// ---------------------------------------------------------------- the camp altars' spots (step 3 builds them)
// Eleven Altars' sites.js "lesser", line by line, with its distances at one third (as Mirrormere's CAMP):
//   ground: scanned every 14 m there, every 14/3 m here; at least 14 m from the water there, 14/3 m here; at least 170 m in
//     from the wall there, 170/3 m here, but never in the wall's band (60 m, as Mirrormere's: the deep black water and the
//     current are the same at the wall); its flatness test is a slope (no more than 0.1 over 4 m, as there: the altar is
//     full size); dry: its ground at least 0.6 m over the water, as there, anywhere within 3 m (Mirrormere's dry foot)
//   kept off: 60 m from the landing, the heart's ring, the town, the ferry, the buoy, the weirs, the mire and the huts
//     there, 20 m here (at least 14 m, Eleven Altars' own "too close": its index.js siteProblem); the heart's moat and
//     60 m past it there, 20 m here (the heart is full size)
//   the first: the nearest spot to the landing that is 40 m from it there, 40/3 m here (and see FIRST below)
//   then each next one as far as it can be from those already chosen, never nearer than 300 m there, 100 m here; up
//     to seven, fewer where no spot that far apart is left
export const CAMP = { scan: 14 * K, shore: 14 * K, inside: max(170 * K, 60), slope: 0.16, keep: max(60 * K, 14), heartPad: 60 * K, first: { landing: 40 * K }, gap: 300 * K, n: 7, dry: 0.4, foot: 3 }      // (Dec 21: 0.4 m over the water, not 0.6: the map's fen lies lower);
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP, sd = (x, z) => W.shoreAt(x, z);
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dry = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + cos(a) * r, pz = z + sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (sd(x, z) < C.shore || W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dry(x, z)) continue;
    if (d({ x, z }, P.heart) < HEART.moatOut + C.heartPad) continue;
    land.push({ x, z });
  }
  const keepOff = [P.landing, P.town, P.ferry, P.buoy, P.weirs, P.mire, P.huts].filter(Boolean);
  const near = land.filter(p => d(p, P.landing) > C.first.landing && keepOff.every(q => d(p, q) > C.keep)).reduce((a, b) => (!a || d(b, P.landing) < d(a, P.landing) ? b : a), null);
  const pool = land.filter(p => keepOff.every(q => d(p, q) > C.keep));
  const out = near ? [near] : [];
  campPins('bogmire', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const A = P.altar;
  return { spots: out.map((p, i) => ({ id: 'bogmire-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(A.x - p.x, A.z - p.z), fromLanding: d(p, P.landing),
    nearest: min(...out.filter(q => q !== p).map(q => d(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}

// ---------------------------------------------------------------- the first camp altar, near the start
// Mirrormere's rule (mere_layout.js FIRST, the coordinator's call, Dec 13: a new player's first camp altar within a short
// walk of the start), kept the same: 60 to 90 m from the start as she walks (every metre of it over the water by 0.3 m,
// no step steeper than 1 in 1), at least 'keep' from every place, 14/3 m from the water, out of the wall's band (60 m),
// dry within 3 m, at least 100 m from the other camp altars; of those, the flattest within 3.5 m, then the nearest to a
// 75 m walk. Its ground is levelled 3.5 m round, eased out to 7 m (bog_marks.js). Used only if Eleven Altars' own first
// is further than 90 m from the start; changes camps.spots[0] in place
export const FIRST = { walk: [60, 90], aim: 75, step: 2, keep: CAMP.keep, shore: CAMP.shore, inside: 60, gap: CAMP.gap, flatR: 3.5, level: 3.5, ease: 7, wet: 0.3, climb: 1.0 };
export function moveFirstCamp(W, P, camps, start) {
  const S = camps.spots; if (!S.length) return null;
  if (hypot(S[0].x - start.x, S[0].z - start.z) <= FIRST.walk[1]) { camps.firstRule = 'kept: Eleven Altars\' own first is within ' + FIRST.walk[1] + ' m of the start'; return null; }
  const f = firstCamp(W, P, start, S.slice(1)); if (!f) { camps.firstRule = 'no spot passed FIRST: Eleven Altars\' own first kept'; return null; }
  const A = P.altar, d = (p, q) => hypot(p.x - q.x, p.z - q.z), was = { x: S[0].x, z: S[0].z, y: S[0].y, fromLanding: S[0].fromLanding };
  S[0] = { ...S[0], x: f.x, z: f.z, y: W.h(f.x, f.z), rot: atan2(A.x - f.x, A.z - f.z), fromLanding: d(f, P.landing), first: f, was };
  for (const p of S) p.nearest = min(...S.filter(q => q !== p).map(q => d(p, q)), 1e9);
  camps.firstRule = FIRST; return S[0];
}
export function firstCamp(W, P, s, others) {
  const F = FIRST, d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  const places = [P.landing, P.heart, P.town, P.ferry, P.buoy, P.weirs, P.mire, P.huts].filter(Boolean);
  const rough = (x, z) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6.283; a += 0.524) for (const r of [0, 1.75, F.flatR]) { const h = W.h(x + cos(a) * r, z + sin(a) * r); lo = min(lo, h); hi = max(hi, h); } return hi - lo; };
  const walk = (x, z) => { const L = d(s, { x, z }), n = Math.ceil(L / 1); let prev = W.h(s.x, s.z), len = 0;
    for (let k = 1; k <= n; k++) { const t = k / n, px = s.x + (x - s.x) * t, pz = s.z + (z - s.z) * t, h = W.h(px, pz);
      if (h < W.wlAt(px, pz) + F.wet) return null; if (abs(h - prev) > F.climb * (L / n)) return null; len += hypot(L / n, h - prev); prev = h; }
    return len; };
  let best = null;
  for (let r = F.walk[0] - 5; r <= F.walk[1]; r += F.step) for (let a = 0; a < 2 * PI; a += F.step / r) {
    const x = s.x + sin(a) * r, z = s.z + cos(a) * r;
    if (W.shoreAt(x, z) < F.shore || W.wallDist(x, z) < F.inside) continue;
    if (places.some(q => d(q, { x, z }) < (q === P.heart ? HEART.moatOut + 10 : F.keep)) || others.some(q => d(q, { x, z }) < F.gap)) continue;
    let ok = true; for (let b = 0; b < 6.283 && ok; b += 0.785) for (const rr of [0, 3]) if (W.h(x + cos(b) * rr, z + sin(b) * rr) < W.wlAt(x, z) + 0.5) ok = false;
    if (!ok) continue;
    const len = walk(x, z); if (len == null || len < F.walk[0] || len > F.walk[1]) continue;
    const c = { x, z, walk: len, straight: r, rough: rough(x, z), nearestPlace: min(...places.map(q => d(q, { x, z }))) };
    if (!best || c.rough < best.rough - 0.05 || (abs(c.rough - best.rough) <= 0.05 && abs(c.walk - F.aim) < abs(best.walk - F.aim))) best = c;
  }
  return best;
}
