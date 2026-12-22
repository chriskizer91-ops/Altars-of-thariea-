// Home Isle, step 2: where the Moonwood's landmarks stand (Altars of Thariea, Dec 8, 2026). Christopher: "Start home
// island. Step 2." and "I think full size the landmark should be full sized."
//
// Every spot is Eleven Altars' own (its layout.js and world.js ALTARS, read from its clone at build time), moved into this
// island's frame: the land is at one third, so a spot at (X, Z) in Eleven Altars' metres (+z north) is (X/3, -Z/3) here
// (x east, z south: the valley lies as its own map and minimap have it; see isle_world.js). The structures themselves are
// full size, so the pieces that belong to one structure keep their full-size distances from it (the Windneedle's two
// wells, the Moonstair's well, the Sky Garden's well, the cave behind the falls), turned the same way round as the land.
// Where a full-size structure would not fit its one-third spot, the spot is nudged; each nudge is listed in NUDGES with
// its distance (Claude's call; Christopher can overrule any of them).
//
// Heights: a structure stands on the ground at its spot. Things that float (the Drift and the Sky Garden) and the tops of
// the updrafts keep Eleven Altars' own heights above the Moonstair's foot (the Drift climbs from the Moonstair), so the
// way up is the same climb as in Eleven Altars.
// This file also says where the ground is levelled or dug for a full-size structure (LEVEL, HOLES), where nothing grows
// (KEEP, NOGRASS), and where there is no still water (DRY). isle_world.js and isle_place.js read it.
// Altars: everything here is new for Home Isle; the numbers it starts from are Eleven Altars'.
import { MOONSTAIR, NEEDLE, WELLS, DRIFT, FALLS, GROTTO, PLATEAU, MESAS, ELDERHOLLOW, COTTAGE, WELLSTAIR, OBSERVATORY, KEEPOUT } from 'ea/layout.js';
import { ALTARS, eaHeightFn } from 'ea/world.js';
import { HOME_SITES } from 'ea/altars2/sites.js';
import { MAP_PLACES } from '../shared/map_places.js';      // where the Tidemark map has this land's places
import FINDS from './finds.json';      // Dec 9: the Drift's fifth island lifted (finds.json driftLift)

const K = 1 / 3;
export const here = (X, Z) => ({ x: X * K, z: -Z * K });          // a spot: one third, z turned round
export const rel = (dX, dZ) => ({ x: dX, z: -dZ });               // a full-size offset within one structure, turned the same way
export const turn = (rotY) => Math.PI - rotY;                     // a structure's own turn (three.js rotation.y), turned the same way
const add = (p, d) => ({ x: p.x + d.x, z: p.z + d.z });
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// the ground in Eleven Altars at one of its spots (its own metres), to keep its heights above the ground
export const eaGround = (X, Z) => eaHeightFn(X, Z);

// ---------------------------------------------------------------- the structures (full size, at their one-third spots)
const ms = here(MOONSTAIR.x, MOONSTAIR.z), nd = here(NEEDLE.x, NEEDLE.z);
// (Dec 21) the cave behind the falls stands where the Tidemark map has the Hidden Library, in the north side of the map's hill:
// the falls pour from the terrace over it, straight downhill to the north, into a small pool. Its floor is CAVE.floor up (Eleven
// Altars' cave has its floor at 3.7 m: isle_marks.js lifts the whole model by the difference)
export const CAVE = { floor: 36, ea: GROTTO.floor, lid: PLATEAU.h * K + 2 - GROTTO.floor };
const fdir = { x: 0, z: -1 };                                                                  // the way out, from the falls
const hl = MAP_PLACES['home-isle']['Hidden Library'][0];
const grotto = { x: hl[0], z: hl[1], r: GROTTO.r, floor: CAVE.floor }, falls = { x: hl[0] + fdir.x * 15, z: hl[1] + fdir.z * 15 };
export const POOL = { x: falls.x + fdir.x * 3.5, z: falls.z + fdir.z * 3.5, rx: 8.5, rz: 7, wl: CAVE.floor - 0.7 };
const garden = here(DRIFT[DRIFT.length - 1].x, DRIFT[DRIFT.length - 1].z);
export const SPOTS = {
  moonstair: { ...ms, name: 'Moonstair', h: MOONSTAIR.h, turns: MOONSTAIR.turns, r: 7 },
  needle: { ...nd, name: 'Windneedle', h: NEEDLE.h, r: 7 },
  elderhollow: { ...here(ELDERHOLLOW.x, ELDERHOLLOW.z), name: 'Elderhollow', r: 11 },
  cottage: { ...here(COTTAGE.x, COTTAGE.z), name: 'Thimble Cottage', rot: turn(-Math.PI / 2), r: 12 },
  wellstair: { ...here(WELLSTAIR.x, WELLSTAIR.z), name: 'Wellstair', r: WELLSTAIR.r, depth: WELLSTAIR.depth },
  observatory: { ...here(OBSERVATORY.x, OBSERVATORY.z), name: 'Starfall Observatory', rot: turn(5.85 - Math.PI), r: 8 },
  beacon: { ...here(MESAS[2].x, MESAS[2].z), name: 'Lantern Mesa beacon', r: 1.2 },
  library: { ...grotto, name: 'Hidden Library', falls, dir: fdir, plateauTop: CAVE.floor + CAVE.lid },
  garden: { ...garden, name: 'Sky Garden', y: DRIFT[DRIFT.length - 1].y, rr: DRIFT[DRIFT.length - 1].r },
};
// the Moonstair's foot in Eleven Altars, for the heights of what floats and of the updrafts' tops
export const MS_EA_GROUND = () => eaGround(MOONSTAIR.x, MOONSTAIR.z);

// ---------------------------------------------------------------- the updraft wells (Eleven Altars' WELLS, all four)
// [which structure, full-size offset from it, the top of its wind in Eleven Altars (absolute)]; the top here keeps its
// height above that structure's foot
export const WELL_SPOTS = [
  { of: 'needle', at: add(nd, rel(WELLS[0].x - NEEDLE.x, WELLS[0].z - NEEDLE.z)), eaLift: WELLS[0].lift, eaFoot: [NEEDLE.x, NEEDLE.z] },
  { of: 'needle', at: add(nd, rel(WELLS[1].x - NEEDLE.x, WELLS[1].z - NEEDLE.z)), eaLift: WELLS[1].lift, eaFoot: [NEEDLE.x, NEEDLE.z] },
  { of: 'moonstair', at: add(ms, rel(WELLS[2].x - MOONSTAIR.x, WELLS[2].z - MOONSTAIR.z)), eaLift: WELLS[2].lift, eaFoot: [MOONSTAIR.x, MOONSTAIR.z] },
  // the Sky Garden's well: in Eleven Altars beside the last island, 46 m from the garden's middle; kept at that distance
  // from the garden here (its one-third spot would stand under the garden)
  { of: 'garden', at: add(garden, rel(WELLS[3].x - DRIFT[5].x, WELLS[3].z - DRIFT[5].z)), eaLift: WELLS[3].lift, eaFoot: [MOONSTAIR.x, MOONSTAIR.z] },
];

// ---------------------------------------------------------------- the Drift: five floating islands up to the Sky Garden
// Each at its one-third spot, full size, at Eleven Altars' own height above the Moonstair's foot. At one third the first
// island would touch the Moonstair's top and the fifth would sit inside the Sky Garden's rock, so those two are nudged
// (NUDGES below) along the line from the garden, just far enough to stand clear.
const DRIFT_NUDGE = [
  { i: 0, away: ms, need: 7 + 9 + 4 },          // clear of the Moonstair's top (its parapet 7 m out, the island 9 m)
  { i: 4, away: garden, need: 22 + 9 + 3 },     // clear of the Sky Garden's rock (22 m), the island 9 m, 3 m between
];
export const DRIFT_SPOTS = DRIFT.map((d, i) => {
  const p = here(d.x, d.z), o = { ...p, y: d.y, r: d.r, garden: !!d.garden, name: d.name || 'The Drift ' + (i + 1), spot: { ...p } };
  for (const n of DRIFT_NUDGE) if (n.i === i) { const dd = dist(o, n.away); if (dd < n.need) { const k = n.need / dd; o.x = n.away.x + (o.x - n.away.x) * k; o.z = n.away.z + (o.z - n.away.z) * k; } }
  if (FINDS.driftLift && FINDS.driftLift.i === i) { o.y += FINDS.driftLift.up; o.lifted = FINDS.driftLift.up; }   // Christopher, Dec 9: 'Lift the Drift's top island'
  if (FINDS.driftStep && FINDS.driftStep.i === i) { o.y += FINDS.driftStep.up; o.lifted = FINDS.driftStep.up; }   // Dec 9: so the fourth still steps up to the garden
  return o;
});

// ---------------------------------------------------------------- the eleven little altars (world.js ALTARS)
export const ALTAR_SPOTS = ALTARS.map((a, i) => ({ ...here(a.x, a.z), name: a.name, kind: a.kind, rot: turn(a.rot || 0), i }));

// ---------------------------------------------------------------- Altars (step 3): the lesser altars and the great altar
// Eleven Altars' eight lesser altar sites (altars2/sites.js), at one third, each turned to face the valley's middle as
// there. Where a site would not fit at full size it is nudged: SITE_NUDGE (metres east, south; Claude's call, checked by
// tests/home-isle/altar_sites.py). The great altar: Eleven Altars stands it 24 m from the observatory's middle toward the
// valley's middle, facing the middle (main.js greatSite); the same 24 m here (full size), from the observatory here.
export const SITE_NUDGE = {};
export const SITE_SPOTS = (() => {
  const out = HOME_SITES.map(s => { const p = here(s.x, s.z), n = SITE_NUDGE[s.id] || [0, 0];
    return { id: s.id, kind: 'lesser', x: p.x + n[0], z: p.z + n[1], rot: turn(s.rot), spot: p, nudge: Math.hypot(n[0], n[1]) }; });
  const o = SPOTS.observatory, d = Math.hypot(o.x, o.z), k = (d - 24) / d, x = o.x * k, z = o.z * k;
  out.push({ id: 'great-home', kind: 'great', x, z, rot: Math.atan2(-x, -z), spot: { x, z }, nudge: 0 });
  return out;
})();

// ---------------------------------------------------------------- what the ground needs for full-size structures
// LEVEL: ground levelled to the ground's own mean height round the spot, fully inside r0, blending out by r1 (Eleven
// Altars' LEVEL numbers, full size, since the structures are). Low ground is raised to stay 0.5 m above the lake.
// (its levelled height, h, is worked out by isle_world.js: the mean of the ground on the ring r0 out, or with mid, the
// ground at the spot itself)
const lv = (p, r0, r1, mid = false) => ({ x: p.x, z: p.z, r0, r1, mid });
export const LEVEL = [
  lv(SPOTS.moonstair, 12, 28), lv(SPOTS.needle, 14, 32), lv(SPOTS.elderhollow, 14, 30), lv(SPOTS.cottage, 13, 28), lv(SPOTS.wellstair, 14, 30),
  // the Starfall Observatory on the Low Mesa: the mesa's top at one third is about 12 m across its middle; widened to 15 m
  // so the full-size observatory (8 m round) and its fallen stones stand on it
  lv(SPOTS.observatory, 13, 32, true),
  ...WELL_SPOTS.map(w => lv(w.at, 4, 9)),
  // the great altar, the Lovers' Bower (Dec 21, 2026): its paving is flat and only a hand high, so the ground under it is too
  lv(SITE_SPOTS.find(s => s.kind === 'great'), 5.5, 14, true),
  // (Dec 21) on the map's hill the ground slopes nearly everywhere: a small level place for each altar, the beacon and the start
  ...ALTAR_SPOTS.map(a => lv(a, 2.6, 8, true)), ...SITE_SPOTS.filter(s => s.kind !== 'great').map(a => lv(a, 3.4, 10, true)), lv(SPOTS.beacon, 2.5, 8, true), lv({ x: 0, z: 175 }, 5, 16, true),
];
// HOLES: dug ground. The Wellstair's shaft (full size: 6 m across... 12 m deep), and the Hidden Library's cave (full size:
// its floor 14 m round its middle, Eleven Altars' own way of digging it)
export const HOLES = { wellstair: SPOTS.wellstair, grotto,
  // a terrace cut level over the cave (its lid joins it), running out into the hill behind; and a short gully in front of the
  // falls, full width (18 m) at the pool, down to the open hillside
  plateau: { x: grotto.x, z: grotto.z, r0: GROTTO.r + 9, r1: GROTTO.r + 28, top: CAVE.floor + CAVE.lid, falls, dir: fdir },
  gorgeHead: { falls, dir: fdir, len: 30, hw0: 9, hw1: 4, wall: 5, floor: POOL.wl - 0.7, lip: 9, fall: 0.12 },
};
// DRY: no still water here (the shaft's floor lies below the lake's level)
export const DRY = [{ x: SPOTS.wellstair.x, z: SPOTS.wellstair.z, r: WELLSTAIR.r + 4 }];
// KEEP: nothing that stands (trees, rocks, bushes, ferns, mushrooms) within these. Eleven Altars' KEEPOUT, full size, at
// the spots here; and round every well and the cave's lid
const KO = (X, Z) => KEEPOUT.find(k => k.x === X && k.z === Z).r;
export const KEEP = [
  { ...SPOTS.moonstair, r: KO(MOONSTAIR.x, MOONSTAIR.z) }, { ...SPOTS.needle, r: KO(NEEDLE.x, NEEDLE.z) },
  { ...SPOTS.elderhollow, r: KO(ELDERHOLLOW.x, ELDERHOLLOW.z) }, { ...SPOTS.cottage, r: KO(COTTAGE.x, COTTAGE.z) },
  { ...SPOTS.wellstair, r: KO(WELLSTAIR.x, WELLSTAIR.z) }, { ...SPOTS.observatory, r: 15 },
  { ...grotto, r: GROTTO.r + 12 }, { ...falls, r: 8 },
  ...WELL_SPOTS.map(w => ({ ...w.at, r: 4 })),
  ...ALTAR_SPOTS.map(a => ({ ...a, r: 2.6 })),
  // Altars (step 3): the lesser altars (the table, its standing stone and the flowers round it) and the great altar's dais
  ...SITE_SPOTS.map(s => ({ x: s.x, z: s.z, r: s.kind === 'great' ? 6.5 : 2.6 })),
];
// NOGRASS: floors the grass must not grow through (Eleven Altars' NOGRASS, full size), and the cave's floor
export const NOGRASS = [
  { ...SPOTS.elderhollow, r: 6.2 }, { ...SPOTS.cottage, r: 5.2 }, { ...SPOTS.observatory, r: 8.6 }, { ...SPOTS.wellstair, r: 10.6 },
  { ...SPOTS.moonstair, r: 7.0 }, { ...SPOTS.needle, r: 7.5 }, { ...grotto, r: GROTTO.r + 3 },
  ...WELL_SPOTS.map(w => ({ ...w.at, r: 2.6 })),
  ...SITE_SPOTS.filter(s => s.kind === 'great').map(s => ({ x: s.x, z: s.z, r: 4.2 })),      // Altars (step 3): the great altar's star floor
];

// ---------------------------------------------------------------- nudges, for the report: [what, from (its one-third spot), to, metres]
export const NUDGES = [
  ...DRIFT_SPOTS.filter(d => dist(d, d.spot) > 0.05).map(d => ({ what: d.name, from: d.spot, to: { x: d.x, z: d.z }, m: dist(d, d.spot) })),
  ...WELL_SPOTS.map((w, i) => { const s = here(WELLS[i].x, WELLS[i].z); return { what: 'Updraft well (' + w.of + ')', from: s, to: w.at, m: dist(s, w.at) }; }).filter(n => n.m > 0.05),
  { what: 'Hidden Library (the cave behind the falls)', from: here(GROTTO.x, GROTTO.z), to: grotto, m: dist(here(GROTTO.x, GROTTO.z), grotto) },
];
