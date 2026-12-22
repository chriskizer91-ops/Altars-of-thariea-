// The Red Mesas, steps 2 and 3: where the places stand (Altars of Thariea, Dec 14, 2026). Christopher, Dec 8: "landmarks
// should be full size" (the land stays at one third); Dec 11: ruins only, no tents and no living towns; Dec 12, on camp
// altars: "there should have already been rules for the camp altars i think fewer if there isnt enough room for more".
//
// Eleven Altars' lore for the mesas (docs/lore/3-places.md, 5-encounters.md): the cliff dwellings in the canyon walls and
// a sun temple on the highest mesa; the great altar on the temple mesa's top; the Rite of Echoes ("sing three notes so
// that the canyon's echo answers with the song carved on the dais"; its props: three singing stones); landmarks: the
// cliff dwellings, the sun temple, the ten-sided tower, the arch of stone, the slot canyon, the dry falls; "Noi lands on
// a mesa top"; "the Third Sun fight on the temple mesa".
//
// What Eleven Altars already places on its own land (its place, mesas_place.js): the sun temple ruin on its site (the
// cut's "The sun temple", on the highest mesa) and the cliff dwellings in the canyon walls (its kit's own rule, at a
// third). Found here, from the land itself, each the most logical spot the lore leaves (calls Christopher can overrule):
//   - the great altar: in the sun temple's middle, on its platform's top (the place keeps it clear for the altar)
//   - the singing stones: on the temple mesa's rim, where the cliff falls sheer to a canyon floor (so the canyon can
//     echo), the nearest such rim to the temple that is at least STONES.from from it
//   - the slot canyon: a narrow cleft cut into the cliff from a canyon floor (mesas_marks.js shapes it), where the cliff
//     rises tallest close by, the nearest such to the start
//   - the dry falls: a dry wash on the mesa top ending at a sheer lip, with a dry plunge basin at the cliff's foot below
//     (mesas_marks.js shapes both), on a rim well away from the stones and the slot
//   - the Third Sun (step 4's gate fight): marked on the temple mesa, on open level ground near the great altar
// Not built: the ten-sided tower (the lore puts it "near", at about (3525, 1588) on Eleven Altars' map: 3.75 km west of
// the mesas' middle, far outside this land) and the arch of stone (no model in Eleven Altars or this repo: a gap).
// Coordinates: x east, z south, metres.
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
const { hypot, atan2, abs, max, min, sin, cos, PI } = Math;
const K = 1 / 3;

// the numbers each search uses (metres; one third where they measure across the land, real where they measure a
// person, a cliff or a model)
export const STONES = { from: 30, to: 300, drop: 45, within: 45, flat: 0.2, back: 9 };
export const SLOT = { floor: 70, rise: 110, within: 70, len: 72, half: 2.6, flare: 0.05, climb: 0.1, wobble: 4, wave: 34, inside: 90 };
export const FALLS = { rim: 0.2, drop: 60, within: 50, len: 70, half: 3.2, deep: 1.4, lip: 2.6, basinR: 9, basinD: 1.6, apart: 120 };
export const THIRD_SUN = { from: 36, to: 70, flat: 0.12 };
const slope = (W, x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
const d2 = (p, q) => hypot(p.x - q.x, p.z - q.z);
// how far the ground falls (and which way) within `within` metres of a spot: the deepest drop over 24 directions
function dropAt(W, x, z, within) {
  const h0 = W.h(x, z); let best = { drop: 0, a: 0 };
  for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI, dx = sin(a), dz = cos(a); let lo = h0;
    for (let r = 2; r <= within; r += 2) lo = min(lo, W.h(x + dx * r, z + dz * r));
    if (h0 - lo > best.drop) best = { drop: h0 - lo, a }; }
  return best;
}
// is the ground between two spots on one top, never dipping more than `dip` under the lower of the two (the same table)
function sameTop(W, p, q, dip = 8) { const n = Math.ceil(d2(p, q) / 3), h0 = min(W.h(p.x, p.z), W.h(q.x, q.z)); for (let k = 1; k <= n; k++) { const t = k / n; if (W.h(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t) < h0 - dip) return false; } return true; }

export function placeSpots(W) {
  const P = {}, T = W.temple || { ...W.sites[0], top: W.sites[0].h + 1.6 };
  P.landing = { ...(W.landing || { x: W.SPAWN.x, z: W.SPAWN.z }) };
  P.temple = { x: T.x, z: T.z, h: T.h, top: T.top };
  // the singing stones: the nearest sheer rim of the temple mesa
  { let best = null;
    for (let r = STONES.from; r <= STONES.to; r += 3) for (let a = 0; a < 2 * PI; a += 3 / r) {
      const x = T.x + sin(a) * r, z = T.z + cos(a) * r;
      if (W.wallDist(x, z) < 70 || slope(W, x, z, 3) > STONES.flat || !sameTop(W, T, { x, z })) continue;
      const dr = dropAt(W, x, z, STONES.within); if (dr.drop < STONES.drop) continue;
      // set back from the lip so the row of stones stands on level ground; facing out over the drop
      const c = { x: x - sin(dr.a) * STONES.back * 0.3, z: z - cos(dr.a) * STONES.back * 0.3, yaw: dr.a, drop: dr.drop, fromTemple: r };
      if (slope(W, c.x, c.z, 3) > STONES.flat) continue;
      c.off = fromMap('mesas', 'The singing stones', c); if (!best || c.off < best.off) best = c;      // (Dec 21: the rim nearest the map's own spot)
    }
    P.stones = best; }
  // the slot canyon's mouth: on a canyon floor, the cliff rising tallest close by; the nearest such to the start
  { let best = null; const H = W.HALF;
    for (let z = -H; z < H; z += 6) for (let x = -H; x < H; x += 6) {
      if (W.wallDist(x, z) < SLOT.inside || W.h(x, z) > SLOT.floor || slope(W, x, z, 3) > 0.2) continue;
      // which way the cliff rises fastest within `within` m
      const h0 = W.h(x, z); let up = { rise: 0, a: 0 };
      for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI; let hi = h0; for (let r = 6; r <= SLOT.within; r += 4) hi = max(hi, W.h(x + sin(a) * r, z + cos(a) * r)); if (hi - h0 > up.rise) up = { rise: hi - h0, a }; }
      if (up.rise < SLOT.rise) continue;
      // the floor at the mouth must be open ground for 12 m behind it (so the slot opens onto the canyon floor)
      if (W.h(x - sin(up.a) * 12, z - cos(up.a) * 12) > h0 + 3) continue;
      const c = { x, z, y: h0, yaw: up.a, rise: up.rise, fromStart: d2({ x, z }, P.landing) };
      if (P.stones && d2(c, P.stones) < 80) continue;
      if ((W.dwellingsAt || []).some(d => d2(c, d) < 45)) continue;      // (clear of the cliff dwellings in the walls)
      c.off = fromMap('mesas', 'The slot canyon', c); if (!best || c.off < best.off) best = c;
    }
    P.slot = best ? { ...best, len: SLOT.len } : null; }
  // the dry falls: a sheer lip on a mesa top, away from the stones and the slot; the wash runs back from it
  { let best = null; const H = W.HALF;
    for (let z = -H; z < H; z += 6) for (let x = -H; x < H; x += 6) {
      if (W.wallDist(x, z) < 90 || slope(W, x, z, 3) > FALLS.rim || W.h(x, z) < 150) continue;
      const dr = dropAt(W, x, z, FALLS.within); if (dr.drop < FALLS.drop) continue;
      const c = { x, z, y: W.h(x, z), yaw: dr.a, drop: dr.drop, fromStart: d2({ x, z }, P.landing) };
      if ((P.stones && d2(c, P.stones) < FALLS.apart) || (P.slot && d2(c, P.slot) < FALLS.apart) || d2(c, T) < 60 || c.fromStart < 60) continue;
      // the wash runs back from the lip over level ground
      let ok = true; for (let r = 6; r <= FALLS.len; r += 6) { const px = x - sin(dr.a) * r, pz = z - cos(dr.a) * r; if (abs(W.h(px, pz) - c.y) > 6 || W.wallDist(px, pz) < 60) { ok = false; break; } }
      if (!ok) continue;
      c.off = fromMap('mesas', 'The dry falls', c); if (!best || c.off < best.off) best = c;
    }
    if (best) { // the foot of the falls: straight out from the lip, where the cliff eases onto the floor below
      let fx = best.x, fz = best.z; for (let r = 2; r < 160; r += 2) { const px = best.x + sin(best.yaw) * r, pz = best.z + cos(best.yaw) * r; fx = px; fz = pz; if (W.h(px, pz) < best.y - best.drop * 0.95 && slope(W, px, pz, 3) < 0.25) break; }
      best.foot = { x: fx, z: fz, y: W.h(fx, fz) }; }
    P.falls = best; }
  // the great altar: the temple's middle, on its platform top, facing the singing stones (as Mirrormere's faces its stones)
  P.altar = { x: T.x, z: T.z, y: T.top, face: P.stones ? atan2(P.stones.x - T.x, P.stones.z - T.z) : 0 };
  // the Third Sun (step 4): open level ground on the temple mesa, near the great altar, away from the stones and the start
  { let best = null;
    for (let r = THIRD_SUN.from; r <= THIRD_SUN.to; r += 2) for (let a = 0; a < 2 * PI; a += 2 / r) {
      const x = T.x + sin(a) * r, z = T.z + cos(a) * r, c = { x, z };
      if (slope(W, x, z, 6) > THIRD_SUN.flat || !sameTop(W, T, c, 4) || W.wallDist(x, z) < 80) continue;
      if (P.stones && d2(c, P.stones) < 40) continue;
      const score = d2(c, P.landing);      // the far side of the temple from where they land
      if (!best || score > best.score) best = { x, z, y: W.h(x, z), score: +score.toFixed(1), fromAltar: r };
    }
    P.thirdSun = best; }
  P.dwellings = (W.dwellingsAt || []).map((d, i) => ({ ...d, name: 'Cliff dwelling ' + (i + 1) }));
  return P;
}

// the places to find (XP 'findPlace' once each), with how near counts as found (metres, measured in 3D for the cliff
// dwellings: they stand up in the canyon walls, so a witch has to climb or glide up to them)
export function placesToFind(P) {
  const out = [];
  out.push({ id: 'temple', name: 'The sun temple', x: P.temple.x, z: P.temple.z, r: 20 });
  if (P.stones) out.push({ id: 'stones', name: 'The singing stones', x: P.stones.x, z: P.stones.z, r: 12 });
  if (P.slot) { const m = P.slot, k = 0.55; out.push({ id: 'slot', name: 'The slot canyon', x: m.x + sin(m.yaw) * m.len * k, z: m.z + cos(m.yaw) * m.len * k, r: 14 }); }
  if (P.falls) out.push({ id: 'falls', name: 'The dry falls', x: P.falls.x, z: P.falls.z, r: 14, also: P.falls.foot });
  P.dwellings.forEach((d, i) => out.push({ id: 'dwelling' + (i + 1), name: 'A cliff dwelling', x: d.x, z: d.z, y: d.y + 1, r: 12, up: true }));
  return out;
}

// what is cleared of scrub, buttes and canyon-wall pieces round each place (full size, as the places are)
export function clearings(P) {
  const out = [{ ...P.altar, r: 12 }];
  if (P.stones) out.push({ ...P.stones, r: 10 });
  if (P.thirdSun) out.push({ ...P.thirdSun, r: 14 });
  if (P.slot) for (let t = 0; t <= 1.0001; t += 0.1) out.push({ x: P.slot.x + sin(P.slot.yaw) * P.slot.len * t, z: P.slot.z + cos(P.slot.yaw) * P.slot.len * t, r: 9 });
  if (P.falls) { for (let t = 0; t <= 1.0001; t += 0.125) out.push({ x: P.falls.x - sin(P.falls.yaw) * FALLS.len * t, z: P.falls.z - cos(P.falls.yaw) * FALLS.len * t, r: 7 }); out.push({ ...P.falls.foot, r: FALLS.basinR + 4 }); }
  return out;
}

// ---------------------------------------------------------------- the camp altars' spots
// Mirrormere's rule (game/mirrormere/mere_layout.js CAMP: Eleven Altars' own spreading for its lesser altars, its
// sites.js "lesser", with its distances at one third), with no water here (the mesas are dry: Eleven Altars' place
// says "no still water anywhere"): ground scanned every 4 m; at least 60 m in from the wall (out of the wind); its
// flatness a slope of no more than 0.16 over 4 m (the altar is full size); 16.7 m off every place; the first the nearest
// spot to the landing at least 15 m from it; then each next one as far as it can be from those already chosen, never
// nearer than 100 m; up to seven, fewer where no spot that far apart is left. Also: level within 3 m (no step of more
// than 0.5 m under the altar's foot).
export const CAMP = { scan: 12 * K, inside: Math.max(150 * K, 60), slope: 0.16, keep: Math.max(50 * K, 14), first: { landing: 45 * K }, gap: 300 * K, n: 7, foot: 3, step: 0.5 };
export function campSpots(W, P) {
  const H = W.HALF, C = CAMP;
  const level = (x, z) => { const h0 = W.h(x, z); for (let a = 0; a < 6.283; a += 0.785) if (abs(W.h(x + cos(a) * C.foot, z + sin(a) * C.foot) - h0) > C.step) return false; return true; };
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (W.wallDist(x, z) < C.inside || slope(W, x, z) > C.slope || !level(x, z)) continue;
    land.push({ x, z });
  }
  const keepOff = [P.landing, P.altar, P.temple, P.stones, P.thirdSun, P.slot, P.falls, P.falls && P.falls.foot, ...P.dwellings.map(d => d.floor)].filter(Boolean);
  // the temple's ruin is 11 m round its middle (its platform): a camp altar keeps clear of it as well
  const pool = land.filter(p => keepOff.every(q => d2(p, q) > C.keep) && d2(p, P.temple) > 11 + C.keep);
  const firstList = pool.filter(p => d2(p, P.landing) > C.first.landing);
  const near = firstList.reduce((a, b) => (!a || d2(b, P.landing) < d2(a, P.landing) ? b : a), null);
  const out = near ? [near] : [];
  campPins('mesas', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d2(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  const A = P.altar;
  return { spots: out.map((p, i) => ({ id: 'mesas-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(A.x - p.x, A.z - p.z), fromLanding: d2(p, P.landing),
    nearest: min(...out.filter(q => q !== p).map(q => d2(p, q)), 1e9), slope: slope(W, p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}

// ---------------------------------------------------------------- step 4: where the animals live (Dec 14, 2026)
// Eleven Altars has no chapter for the mesas, so nothing places its animals; here they are placed where their catalog
// rows say they live (creatures2/catalog.js, "9. The Red Mesas"), found from the land's own shape (calls Christopher can
// overrule). The ground is scanned every 12 m, at least 40 m in from the wall, and sorted into:
//   plain   the low ground between the mesas (under BEASTS.low m), nearly level: jackrabbits ("in the shade of a rock"),
//           collared lizards and rattlesnakes ("basking on the warm rock"), Old Shellback ("grazing the desert flowers on
//           the plain": the open plain spot farthest from every place, at least BEASTS.shellbackFrom from the landing)
//   top     the mesa tops (over BEASTS.high m), nearly level: jackrabbits and lizards too (the witches land on a top)
//   ledge   a level spot on a top within BEASTS.rim m of a drop of BEASTS.drop m or more (the mesas' cliffs are broad
//           slopes of scree at one third, so the rim is measured over 45 m): bighorn sheep ("grazing the
//           dry grass on the ledges") and vultures ("sunning on a ledge"; they circle where the mirror husks flash)
//   canyon  the low ground within BEASTS.rim m of a wall rising BEASTS.rise m or more: Forge-Sparks ("drifting along the
//           canyon at dusk")
// Each kind's spots are spread out (each next as far as it can be from the ones chosen, of its kind), none within
// BEASTS.keep m of a place, a camp altar, the landing, the great altar or the Third Sun. One in BEASTS.calmEvery of the
// small kinds is already calm (as Eleven Altars' Mirrormere leaves every fifth heron calm), and BEASTS.calmNear calm ones
// wait near the landing (as its four calm ones there).
export const BEASTS = { scan: 12, inside: 40, low: 60, high: 180, flat: 0.15, rim: 45, drop: 30, rise: 50, keep: 30, shellbackFrom: 200,
  counts: { jackrabbit: 8, lizard: 6, rattlesnake: 5, bighorn: 6, vulture: 4, forgespark: 5 }, phone: { jackrabbit: 6, lizard: 4, rattlesnake: 4, bighorn: 4, vulture: 3, forgespark: 4 },
  where: { jackrabbit: ['plain', 'top'], lizard: ['plain', 'top'], rattlesnake: ['plain'], bighorn: ['ledge'], vulture: ['ledge'], forgespark: ['canyon'] },
  calmEvery: 4, calmNear: 3, calmNearR: [25, 60] };
function riseAt(W, x, z, within) {      // how far the ground rises within `within` m (a cliff's foot)
  const h0 = W.h(x, z); let hi = h0;
  for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; for (let r = 3; r <= within; r += 3) hi = max(hi, W.h(x + sin(a) * r, z + cos(a) * r)); }
  return hi - h0;
}
export function beastSites(W, P, camps, phone = false) {
  const B = BEASTS, H = W.HALF || 700, cells = { plain: [], top: [], ledge: [], canyon: [] };
  const keepOff = [P.landing, P.altar, P.temple, P.stones, P.thirdSun, P.slot, P.falls, P.falls && P.falls.foot, ...(P.dwellings || []).map(d => d.floor || d), ...(camps || [])].filter(Boolean);
  for (let z = -H + B.scan / 2; z < H; z += B.scan) for (let x = -H + B.scan / 2; x < H; x += B.scan) {
    if (W.wallDist(x, z) < B.inside || slope(W, x, z) > B.flat) continue;
    const p = { x, z }; if (keepOff.some(q => d2(p, q) < B.keep)) continue;
    const h = W.h(x, z);
    if (h < B.low) { cells.plain.push(p); if (riseAt(W, x, z, B.rim) > B.rise) cells.canyon.push(p); }
    else if (h > B.high) { cells.top.push(p); if (dropAt(W, x, z, B.rim).drop > B.drop) cells.ledge.push(p); }
  }
  const out = [], taken = [];
  const spread = (pool, n, from = []) => { const got = []; while (got.length < n) { let b = null, bd = -1; for (const p of pool) { const dd = min(...[...from, ...got].map(q => d2(p, q)), 1e9); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < B.scan) break; got.push(b); } return got; };
  // Old Shellback first: the open plain spot farthest from every place, far from the landing
  const plainFar = cells.plain.filter(p => d2(p, P.landing) > B.shellbackFrom && slope(W, p.x, p.z, 10) < B.flat);
  const sb = spread(plainFar, 1, keepOff)[0];
  if (sb) { out.push({ sp: 'shellback', x: sb.x, z: sb.z, cursed: true, where: 'plain' }); taken.push(sb); }
  const counts = phone ? B.phone : B.counts;
  for (const [sp, n] of Object.entries(counts)) {
    const pool = B.where[sp].flatMap(k => cells[k]);
    spread(pool, n, [...taken]).forEach((p, i) => { const small = sp !== 'bighorn' && sp !== 'vulture'; out.push({ sp, x: p.x, z: p.z, cursed: !(small && i % B.calmEvery === B.calmEvery - 1), where: B.where[sp].find(k => cells[k].includes(p)) }); taken.push(p); });
  }
  // calm ones near the landing (on its top)
  const near = cells.top.filter(p => { const d = d2(p, P.landing); return d > B.calmNearR[0] && d < B.calmNearR[1]; });
  spread(near, B.calmNear, taken).forEach((p, i) => out.push({ sp: ['jackrabbit', 'lizard', 'jackrabbit'][i % 3], x: p.x, z: p.z, cursed: false, where: 'landing' }));
  return { list: out, cells: Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, v.length])) };
}
