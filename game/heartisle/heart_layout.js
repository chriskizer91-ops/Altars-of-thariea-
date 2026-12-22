// The Heartisle, steps 1 to 3 (Dec 14, 2026): where everything on the island stands. Made from Mirrormere's
// mere_layout.js (its camp-altar rule, unchanged in kind) with the Heartisle's own places.
//
// Hearthstone Keep stands FULL SIZE (Eleven Altars' own plan, game/src/heartisle/layout.mjs: the ring wall 105 m round
// the great hall, the ten towers, the gate in the north wall, the great hall 22 m to its corners, the keep tower to its
// south, the hall of hats and veils from the gate to the hall). The island round it is a third (heart_data.js), so the
// old road from the gate down to the north shore, and the drowned causeway out from there, are laid again here at a
// third of their length (ROAD below), on the land's own slope.
//
// Frames. Eleven Altars' keep frame: metres from the middle of the great hall's floor, +x east, +z NORTH, bearings
// clockwise from north (x = sin a, z = cos a). This game: +x east, +z SOUTH. So a keep-frame point (x, z) stands at
// (S.x + x, S.z - z) in the world (keepToWorld). heart_keep.js keeps every piece exactly where Eleven Altars has it by
// compass: the keep is mirrored north-south as a whole (its models too), so nothing is turned the wrong way.
//
// Step 4's slots (FIGHTS, ENDING) are marked here and in docs/heartisle/REPORT.md; nothing of step 4 is built.
import { campPins, fromMap } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import { RING, TOWERS, WALLS, GATE, HALL, KEEP_TOWER, STATUE_HALL, CAUSEWAY } from 'ea/heartisle/layout.mjs';

const { hypot, atan2, abs, max, min, sin, cos, PI } = Math;
const DEG = PI / 180;
export { RING, TOWERS, WALLS, GATE, HALL, KEEP_TOWER, STATUE_HALL, CAUSEWAY };

// ---------------------------------------------------------------- the old road and the drowned causeway, at a third
// Keep frame (x east, z north). Eleven Altars' ROAD is [[0,106],[6,250],[12,400],[24,620],[38,780],[48,880],...]: from the
// gate (106 m north of the middle) down to the north shore at its 6th point (COAST = 5, 880 m out), then the causeway on
// the sunken spit to 1420 m. Here the ring is full size (the gate stays at 106 m) and the land a third: the shore is at
// 293 m (880 / 3). The points between were laid on the land's own heights (heart_data.js; tests/heartisle/land_test.mjs
// reads them): the road falls from 43 m at the gate to 30 m at 207 m, 9 m at 260 m, the shore at 293 m (1.7 m, under
// the sea's 3 m), then the causeway runs on across the strait, as Eleven Altars' does.
export const ROAD = [[0, 106], [2.2, 134], [4.6, 164], [8, 207], [12.7, 260], [16, 293], [18, 320], [19.3, 367], [20.3, 420], [21, 473]];
export const COAST = 5;
// (Dec 21) on the Tidemark map the causeway lies on a low sand spit, a hand above the sea: its paving there
export const CAUSE_TOP = 0.5;
// the ground the keep stands on: level at PAD.h (the middle of the headland's slope under its ring), out to the slope by PAD.out
export const PAD = { r: 118, out: 205, foot: 236, h: 33 };

export const keepSite = W => (W.sites || []).find(t => t.name === 'Hearthstone Keep') || (W.sites || [])[0] || null;
export const keepToWorld = (S, x, z) => ({ x: S.x + x, z: S.z - z });
export const worldToKeep = (S, x, z) => ({ x: x - S.x, z: S.z - z });
// a bearing in the keep frame (clockwise from north) as this game's yaw (atan2(dx, dz), z south)
export const yawOfBearing = b => PI - b * DEG;

// ---------------------------------------------------------------- the places (world frame), for marks, growth and the rite
export function placeSpots(W) {
  const S = keepSite(W); if (!S) throw new Error('Heartisle: the keep site is missing from heart_data.js');
  const at = (x, z, o = {}) => ({ ...keepToWorld(S, x, z), ...o });
  const P = { site: S };
  P.keep = at(0, 0, { r: RING.R + 8, name: 'Hearthstone Keep' });
  P.hall = at(0, 0, { r: HALL.R });
  P.altar = at(0, 0, { r: 9.1 });
  P.gate = at(0, GATE.z, { yaw: yawOfBearing(180) });                 // standing in the gate, looking south into the keep
  P.gateOut = at(0, GATE.z + 9);                                       // just outside the gate, on the road
  // each tower's foot, on the inside of the ring (the Rite of Ten Roots is worked from here: 14 m in from the tower's middle)
  P.towers = TOWERS.map(t => { const a = t.bearing * DEG, r = RING.R - 14; return { k: t.k, region: t.region, broken: t.broken, faces: t.faces,
    ...keepToWorld(S, sin(a) * RING.R, cos(a) * RING.R), foot: keepToWorld(S, sin(a) * r, cos(a) * r), yawIn: yawOfBearing(t.bearing + 180) }; });
  P.statueHall = at(0, (STATUE_HALL.z0 + STATUE_HALL.z1) / 2, { w: STATUE_HALL.w, z0: STATUE_HALL.z0, z1: STATUE_HALL.z1 });
  P.keepTower = at(0, -(HALL.R + 7.4), { r: 7.4 });
  // the way down to the room under the keep: at the foot of the great hall's south wall, by the keep tower (ROOM)
  P.stair = at(ROOM.door.x, ROOM.door.z);
  P.coast = at(ROAD[COAST][0], ROAD[COAST][1]);
  P.causeway = at(ROAD[COAST + 2][0], ROAD[COAST + 2][1]);              // out on the drowned causeway, the stones awash
  P.causewayEnd = at(ROAD[ROAD.length - 1][0], ROAD[ROAD.length - 1][1]);
  return P;
}

// ---------------------------------------------------------------- the room under the keep (step 2 here, step 4 fights)
// Eleven Altars' lore (3-places.md, 5-encounters.md): the Cold Heart waits in the room under the keep, round the root of
// the island, where the Hollow Scythe lies (catalog: "the Heartisle: the root under the keep"). Eleven Altars never built
// it, and how the witches get down is Christopher's to say (its open question). Here, a call he can overrule: a stair
// down at the foot of the great hall's south wall into a round undercroft under the greatest altar (its size below). It is its own room: taking the stair fades to it and back (heart_keep.js, heart_play.js).
// Step 4 (Dec 14): made larger, 44 m across, 20 m high, its floor 26 m under the hall's, so that the Gnaw's Cold Heart
// (Eleven Altars' gnaw.js at its own rootScale 3: the root 15.6 m tall, its coils 6.6 m out from the root, its door of
// threads 11.7 m out) stands in it whole and the witches can stand and fight in front of it (also a call he can overrule).
export const ROOM = { depth: 26, r: 22, h: 20, door: { x: 0, z: -(22 - 4.5) } };

// ---------------------------------------------------------------- step 4: where each fight stands (built Dec 14)
// By Eleven Altars' lore (5-encounters.md: ten Blight Wraiths, one at each tower of the ring; the Cold Heart in the room
// under the keep, the final fight) and the level plan (the last gate: Easy, Medium, Hard or Crazy, then the final fight;
// its picker stands at the stair's head). heart_fight.js builds them; the Hearth Swan (the catalog's great beast here)
// is calmed in the world, not fought (heart_beasts.js).
export const FIGHTS = {
  wraiths: TOWERS.map(t => ({ k: t.k, tower: t.region, what: 'Blight Wraith', where: "at the tower's foot, inside the ring", step: 4, built: true })),
  lastGate: { what: 'the last gate: Easy, Medium, Hard or Crazy, then the final fight', where: "at the stair's head, in the great hall", step: 4, built: true },
  coldHeart: { what: 'the Cold Heart (the final fight)', where: 'in the room under the keep', step: 4, built: true },
};
// where the ending begins: the moment the eleventh altar (the greatest altar) is lit. heart_growth.js lightGreat() calls
// ending() there: a few plain cards in Eleven Altars' own words, then play again.
export const ENDING = { at: 'the greatest altar, lit', calls: 'HeartGrowth.ending()', built: true };

// ---------------------------------------------------------------- the camp altars (Mirrormere's rule, the Heartisle's places)
// Eleven Altars' spread at a third (scan every 4 m, 5.3 m from the water, 60 m in from the frame's edge, slope under
// 0.16, dry 3 m round, then farthest-point picks 100 m apart, seven at most: Christopher's Dec 12 rule, fewer if there is
// no room). Kept off the keep (inside its ring wall and 15 m outside it) and off the old road (10 m); the first is the
// nearest such spot to the start that is 15 m clear of it.
const K = 1 / 3;
export const CAMP = { scan: 12 * K, shore: 16 * K, inside: 60, slope: 0.16, keep: max(50 * K, 14), ring: RING.R + 15, road: 10, first: { start: 15 }, gap: 300 * K, n: 7, dry: 0.5, foot: 3 };
export function campSpots(W, P, roadAt) {
  const H = W.HALF, C = CAMP, sd = (x, z) => W.shoreAt(x, z), S = P.site;
  const slope = (x, z, r = 4) => max(...[[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => abs(W.h(x + a, z + b) - W.h(x, z)) / r));
  const dry = (x, z) => { for (let a = 0; a < 6.283; a += 0.785) for (const r of [0, C.foot]) { const px = x + cos(a) * r, pz = z + sin(a) * r; if (W.h(px, pz) < W.wlAt(px, pz) + C.dry) return false; } return true; };
  const d = (p, q) => hypot(p.x - q.x, p.z - q.z), start = P.start || P.coast;
  const land = [];
  for (let z = -H + C.scan / 2; z < H; z += C.scan) for (let x = -H + C.scan / 2; x < H; x += C.scan) {
    if (sd(x, z) < C.shore || W.wallDist(x, z) < C.inside || slope(x, z) > C.slope || !dry(x, z)) continue;
    if (hypot(x - S.x, z - S.z) < C.ring) continue;
    const r = roadAt && roadAt(W, x, z); if (r && r.d < C.road) continue;
    land.push({ x, z });
  }
  const pool = land.filter(p => d(p, start) > C.keep);
  const first = land.filter(p => d(p, start) > C.first.start).reduce((a, b) => (!a || d(b, start) < d(a, start) ? b : a), null);
  const out = first ? [first] : [];
  campPins('heartisle', pool, out, C);      // (Dec 21) the map's own spots first
  const far = p => min(...out.map(q => d(p, q)), 1e9);
  while (out.length < C.n) { let b = null, bd = -1; for (const p of pool) { const dd = far(p); if (dd > bd) { bd = dd; b = p; } } if (!b || bd < C.gap) break; out.push(b); }
  // each faces the keep's great hall, as Mirrormere's face the drowned island
  return { spots: out.map((p, i) => ({ id: 'heartisle-camp-' + (i + 1), kind: 'lesser', x: p.x, z: p.z, y: W.h(p.x, p.z), rot: atan2(S.x - p.x, S.z - p.z), fromStart: d(p, start),
    nearest: min(...out.filter(q => q !== p).map(q => d(p, q)), 1e9), slope: slope(p.x, p.z) })), land: land.length, pool: pool.length, rule: C };
}
