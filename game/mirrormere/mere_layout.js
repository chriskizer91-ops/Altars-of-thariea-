// Mirrormere, step 2: where the places stand (Altars of Thariea, Dec 12, 2026). Christopher, Dec 8: "landmarks should be
// full size" (the land stays at one third); Dec 12, on camp altars: "there should have already been rules for the camp
// altars i think fewer if there isnt enough room for more".
//
// Eleven Altars' Mirrormere chapter finds its places from the land itself when it loads (its sites.js, read from its
// clone at build time). Step 1 runs that search on this one-third land (mere_world.js: world.sites2), and it measures in
// real metres, so its spots are used as they are: the moon-watchers' lodge and its two jetties, the three standing
// stones, the Heron Queen's nest, the drowned village, the Pearl Spring and the three lookout cairns, and the drowned
// island in the middle. Each place is full size (mere_marks.js builds it with Eleven Altars' own code), so each spot is
// checked on this smaller land (tests/mirrormere/places.py); where one does not work it is nudged the least it can be:
// NUDGES below, each with its reason and distance (Claude's call; Christopher can overrule any of them). This is the same
// pattern as Home Isle's isle_layout.js (its NUDGES).
//
// Coordinates: x east, z south, metres (as the land: mere_world.js). The great altar faces the standing stones, as in
// Eleven Altars (its index.js: island.face), and its ring of broken pillars leaves its gap toward them.
//
// The camp altars (step 3 builds them; here only their spots are chosen): Eleven Altars' own spreading for Mirrormere's
// lesser altars (sites.js "lesser"), with its distances at one third, as Home Isle's eight camp altars are Eleven Altars'
// spots moved onto the one-third land (the coordinator's call, Dec 12, from Christopher's words above): CAMP below.
// Altars: everything here is new for Mirrormere; the numbers it starts from are Eleven Altars'.
const { hypot, atan2, abs, max, min } = Math;
const K = 1 / 3;

// ---------------------------------------------------------------- nudges (metres east, metres south, and why)
// Filled in after checking every spot on this land (tests/mirrormere/places.py). Empty: every spot stands as Eleven
// Altars' own search finds it.
export const NUDGES = {
  // the lodge: Eleven Altars' search puts it on top of the bluff of the point of land, 21 m above the water and the
  // jetties (its own notes say the same of its own Mirrormere). Brought down to the foot of the bluff, on the shore
  // between its jetties: the nearest spot where its full-size terrace stands on dry ground no more than 2.3 m above the
  // ground at its lake edge (Eleven Altars' terrace sides go 2.6 m down) and its jetties, laid by its own rule, run out
  // over water all the way. Its facing and jetties are worked out again by its own rule from there.
  lodge: [13.0, -8.5, 'on a bluff 21 m above the water and its jetties; brought down to the shore between them'],
};

// Eleven Altars' sites.js, its lodge's facing and its jetties (copied: they are worked out inside findSites), so a nudged
// lodge keeps its jetties either side of it, walked down to the water as there
function normalAt(W, x, z) { const sd = (a, b) => W.shoreAt(a, b), e = 4, gx = sd(x + e, z) - sd(x - e, z), gz = sd(x, z + e) - sd(x, z - e), l = hypot(gx, gz) || 1; return { x: gx / l, z: gz / l }; }
function lodgeAt(W, p) {
  const L = { x: p.x, z: p.z }, n = normalAt(W, L.x, L.z); L.yaw = atan2(-n.x, -n.z); L.out = n;
  L.jetties = [-1, 1].map(k => {
    let x = L.x + L.out.z * 14 * k, z = L.z - L.out.x * 14 * k;
    for (let i = 0; i < 80 && W.shoreAt(x, z) > 0.5; i++) { x -= L.out.x; z -= L.out.z; }
    return { x, z, yaw: atan2(-L.out.x, -L.out.z), len: 34 + (k > 0 ? 10 : 0) };
  });
  return L;
}
// Altars (Mirrormere): a jetty's root, walked back up the shore until the ground where a witch steps onto its deck is no
// more than 0.45 m below the deck (Eleven Altars' deck is 0.55 m over the water and a witch steps up at most 0.55 m;
// its rule stops each jetty where the water begins, which on these steep shores left a step of 0.56 m on one). Each
// metre moved is listed with the nudges (jettyRoots)
const DECK = 0.55, STEP = 0.45, WL0 = 3;
function rootOnLand(W, j) {
  const dx = Math.sin(j.yaw), dz = Math.cos(j.yaw), need = WL0 + DECK - STEP; let k = 0;
  while (k < 16 && W.h(j.x - dx * (k * 0.25 + 0.5), j.z - dz * (k * 0.25 + 0.5)) < need) k++;
  if (!k) return j;
  const back = k * 0.25; return { ...j, x: j.x - dx * back, z: j.z - dz * back, rootBack: back, from: j.from || { x: j.x, z: j.z }, nudged: (j.nudged || 0) + back, why: 'its root walked ' + back.toFixed(2) + ' m back up the shore, so the step up onto its deck is under 0.45 m' };
}
const moved = (p, name) => { const n = NUDGES[name]; return n ? { ...p, x: p.x + n[0], z: p.z + n[1], nudged: hypot(n[0], n[1]), why: n[2], from: { x: p.x, z: p.z } } : { ...p }; };

// ---------------------------------------------------------------- the places, from Eleven Altars' own search (S)
export function placeSpots(W, S) {
  const P = {};
  P.landing = { x: S.landing.x, z: S.landing.z };
  // the lodge: Eleven Altars' spot; if nudged, its facing and jetties are worked out again by its own rule
  { const L0 = moved(S.lodge, 'lodge'), L = NUDGES.lodge ? lodgeAt(W, L0) : { x: S.lodge.x, z: S.lodge.z, yaw: S.lodge.yaw, out: S.lodge.out, jetties: S.jetties };
    P.lodge = { ...L0, yaw: L.yaw, out: L.out }; P.jetties = L.jetties.map((j, i) => rootOnLand(W, moved(j, 'jetty' + (i + 1)))); }
  P.stones = moved({ x: S.stones.x, z: S.stones.z, yaw: S.stones.yaw }, 'stones');
  // the stones look at the island (sites.js), also when nudged
  P.stones.yaw = atan2(S.island.x - P.stones.x, S.island.z - P.stones.z);
  P.nest = moved({ x: S.nest.x, z: S.nest.z }, 'nest');
  P.village = moved({ x: S.village.x, z: S.village.z }, 'village');
  P.spring = moved({ x: S.spring.x, z: S.spring.z }, 'spring');
  P.cairns = S.cairns.map((c, i) => moved({ x: c.x, z: c.z }, 'cairn' + (i + 1)));
  // the drowned island: where step 1 raised it (Eleven Altars' island.js); facing the stones (index.js island.face)
  P.island = { x: S.island.x, z: S.island.z, r: S.island.r, base: S.island.base, face: atan2(P.stones.x - S.island.x, P.stones.z - S.island.z) };
  return P;
}

// ---------------------------------------------------------------- what is cleared of trees, rocks and ferns round each place
// Eleven Altars' chapter's own clearing (its index.js), at full size (the places are): the lodge 17 m, each jetty's root
// 9 m, the stones 11 m, the nest 9 m, the spring 9 m, each cairn 6 m; willows also 36 m round the lodge and 16 m round
// the jetties' roots. (The landing's 20 m and 62 m are step 1's. The camp altars' 8 m is step 3's, with their models.)
export function clearings(P) {
  return {
    all: [{ ...P.lodge, r: 17 }, ...P.jetties.map(j => ({ ...j, r: 9 })), { ...P.stones, r: 11 }, { ...P.nest, r: 9 }, { ...P.spring, r: 9 }, ...P.cairns.map(c => ({ ...c, r: 6 }))],
    willow: [{ ...P.lodge, r: 36 }, ...P.jetties.map(j => ({ ...j, r: 16 }))],
  };
}

// ---------------------------------------------------------------- the camp altars' spots (step 3 builds them)
// Eleven Altars' sites.js "lesser", line by line, with its distances at one third:
//   ground: scanned every 12 m there, every 4 m here; at least 16 m from the water there, 16/3 m here; at least 150 m in
//     from the ridge line there, 50 m here, but never inside the wind's reach (60 m: the wind is the same, real metres);
//     its flatness test is a slope, the same here (no more than 0.16 over 4 m, as there: the altar is full size)
//   kept off: 50 m from the landing, the lodge, the stones, the nest, the spring and the cairns there, 50/3 m here (at
//     least 14 m, Eleven Altars' own "too close" for building near a place: its index.js siteProblem)
//   the first: the nearest spot to the landing that is 45 m from it and 40 m from the lodge there, 15 m and 13.3 m here
//   then each next one as far as it can be from those already chosen, never nearer than 300 m there, 100 m here; up
//     to seven, fewer where no spot that far apart is left
// Also kept off here (dry and clear): ground under 0.5 m above the water anywhere within 3 m of the spot, the jetties'
// roots, and the drowned island.
export const CAMP = { scan: 12 * K, shore: 16 * K, inside: Math.max(150 * K, 60), slope: 0.16, keep: Math.max(50 * K, 14), first: { landing: 45 * K, lodge: 40 * K }, gap: 300 * K, n: 7, dry: 0.5, foot: 3 };
export function campSpots(W, P, WL) {
  const H = W.HALF, C = CAMP, sd = (x, z) => W.shoreAt(x, z);
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dry = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (sd(x, z) < C.shore || W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dry(x, z)) continue;
    land.push({ x, z });
  }
  const keepOff = [P.landing, P.lodge, P.stones, P.nest, P.spring, ...P.cairns, ...P.jetties];
  const d = (p, q) => hypot(p.x - q.x, p.z - q.z);
  const firstList = land.filter(p => d(p, P.landing) > C.first.landing && d(p, P.lodge) > C.first.lodge);
  const near = firstList.reduce((a, b) => (!a || d(b, P.landing) < d(a, P.landing) ? b : a), null);
  const pool = land.filter(p => keepOff.every(q => d(p, q) > C.keep));
  // Eleven Altars' spread: farthest-point picks, the first given
  const out = near ? [near] : [];
  const far = p => min(...out.map(q => d(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const I = P.island;
  return { spots: out.map((p, i) => ({ id: 'mirrormere-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(I.x - p.x, I.z - p.z), fromLanding: d(p, P.landing),
    nearest: min(...out.filter(q => q !== p).map(q => d(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}
