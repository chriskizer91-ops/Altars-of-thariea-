// The Honeysuckle Isle as a "place" for Eleven Altars' RegionWorld (Dec 22, 2026; made from the Heartisle's heart_place.js):
// the Tidemark map's ground, colours, shore and small trees (shared/mapland.js), the tower's ground made level on the
// ridge, and the lantern road climbing to it. The tower and the great trees are honey_marks.js's.
import { mapTerrain, mapSpecies, mapTree } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { covenTreeKinds } from '../shared/trees.js';
import { fbm, smooth } from 'ea/noise.js';
import { TOWER, LANDING, ROAD, roadAt, roadY } from './honey_layout.js';

const { hypot, atan2, max, min } = Math;
export function honeyPlace(data, Q) {
  const place = { marks: null,      // (honey_marks.js hands itself in: what is solid)
    walls: [],
    water: { deep: [0.006, 0.03, 0.05], sky: 0.3, murk: 0.15 },
    terrain: mapTerrain(mapPictures()),
    spawn() { return { x: LANDING.x, z: LANDING.z, yaw: atan2(TOWER.x - LANDING.x, TOWER.z - LANDING.z) }; },
    ground(world, x, z, h) {
      const d = hypot(x - TOWER.x, z - TOWER.z);
      if (d < TOWER.out) { const t = smooth(TOWER.r, TOWER.out, d); h = TOWER.y * (1 - t) + h * t + (d > TOWER.r ? fbm(x * 0.07, z * 0.07, 2) * 0.3 * t : 0); }
      const r = roadAt(x, z);
      if (r && d > TOWER.r - 12) { const k = 1 - smooth(ROAD.w + 0.9, ROAD.w + 13, r.d), end = 1 - smooth(ROAD.to - 2, ROAD.to + 6, r.z); const bed = 1 - smooth(ROAD.w - 0.5, ROAD.w + 0.25, r.d); h = h * (1 - k * end) + (roadY(r.z) - 0.22 * bed) * k * end; }
      return h;
    },
    grassK: () => 0.9,
    // (no grass or litter through the paving, and little under the tower's own roots)
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      const r = roadAt(x, z), k = r ? 1 - smooth(ROAD.w - 0.2, ROAD.w + 0.9, r.d) : 0, t = 1 - smooth(16, 24, hypot(x - TOWER.x, z - TOWER.z)), q = max(k, t);
      if (q > 0) { BM[o] *= 1 - q; BM[o + 2] *= 1 - q; }
    },
    treeK: 1,
    // the map's own small firs and oaks, thinned: her woods are the great wisterias
    tree(world, x, z, h, sd, R) { if (R() > 0.2 || sd < 5) return false; const r = roadAt(x, z); return hypot(x - TOWER.x, z - TOWER.z) > 52 && !(r && r.d < 13) && mapTree(world.weights(x, z), R); },
    species(world, x, z, sp, w, sd, R) { return mapSpecies(w, R, world, x, z); },
    treeScale(sp, R) { return 0.62 + R() * 0.35; },
    lilyK: 0, reedK: 0.1,
    kinds: Q2 => covenTreeKinds(Q2),
    scatter(world, K) {
      for (const n in K) { if (n === 'lily') continue; K[n].items = K[n].items.filter(t => { if (hypot(t[0] - TOWER.x, t[2] - TOWER.z) < 40) return false; const r = roadAt(t[0], t[2]); return !(r && r.d < 6.2) && world.slopeAt(t[0], t[2]) < 1.3; }); }
    },
    scatterLabel: 'The Honeysuckle woods',
    collide: (world, p, r) => { if (place.marks) place.marks.collide(p, r); },
    extraTris: () => 0,
    where(world, p) {
      const m = place.marks && place.marks.where(p); if (m) return m;
      const sd = world.shoreAt(p.x, p.z), r = roadAt(p.x, p.z);
      return sd < -2 ? 'In the sea' : r && r.d < 6 ? 'On the lantern road' : sd < 6 ? 'On the shore' : 'In the Honeysuckle woods';
    },
  };
  void min; return place;
}
