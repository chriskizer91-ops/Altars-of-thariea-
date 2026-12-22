// Home Isle as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its own regions
// use to say how a land looks and what grows on it. Made from the test meadow's meadow_place.js. Here:
//   - (Dec 21) the ground, its colours, its shores and its trees are Christopher's Tidemark map's (shared/mapland.js)
//   - the start: Eleven Altars' own spot (its SPAWN, by the Moon Circle Altar), high on the map's hill
//   - the spots Eleven Altars' landmarks and altars stand on are kept clear (step 2 builds them)
// Altars: everything here is new for Home Isle unless it says it is the meadow's.
import * as THREE from 'three';
import { mapTerrain, mapSpecies, mapTree } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { covenTreeKinds } from '../shared/trees.js';
import { KEEP, NOGRASS, SPOTS } from './isle_layout.js';
import { smooth } from 'ea/noise.js';

const TREEISH = (n) => /^c_/.test(n) || ['oak', 'birch', 'willow', 'pine', 'cap', 'rock'].includes(n);
const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function islePlace(data, Q) {
  // the kept spots: Eleven Altars' landmarks (its KEEPOUT radii) and its eleven little altars, at one third. Nothing that
  // stands (trees, rocks, bushes, ferns, mushrooms) is put on them (place.tree and scatter below); grass still grows there.
  // Their ground is already level: the valley's own code levels it. (Not the region kit's "sites": those also bare the
  // grass and make dry land, which would drain the falls' pool.)
  // Altars (step 2): and the full-size landmarks' own keep-outs (isle_layout.js: Eleven Altars' KEEPOUT, full size)
  const keep = [...data.landmarks, ...data.altars, ...KEEP];
  data.sites = [];
  const cap = data.altars.find(a => a.name === 'Glowcap Altar');
  return {
    walls: [],
    // the map's ground and colours (shared/mapland.js)
    terrain: mapTerrain(mapPictures(), {
      // Altars (step 2): the Hidden Library's cave is in shadow under its lid (Eleven Altars' own cave shading, world.js; its
      // uCave is set to this island's cave by isle_marks.js)
      lit: `{ float cv=(1.-smoothstep(uCave.z*0.8,uCave.z,distance(vW.xz,uCave.xy)))*step(vW.y,uCave.w);
        col=mix(col,c*vec3(0.25,0.32,0.5)*0.5+vec3(0.02,0.05,0.08)*vnoise(vW.xz*0.7+vW.y),cv*0.9); }`,
    }),
    ground: (world, x, z, h) => world.shaped(x, z, h),
    spawn(world) { return { x: data.spawn.x, z: data.spawn.z, yaw: Math.atan2(data.spawn.lookX - data.spawn.x, data.spawn.lookZ - data.spawn.z) }; },
    // trees where the map has woods, none on a kept spot
    tree(world, x, z, h, sd, R) { for (const t of keep) if (Math.hypot(x - t.x, z - t.z) < t.r + 4) return false; return mapTree(world.weights(x, z), R); },
    // which tree: the map's kinds of ground; the bare thorny trees where the shore meets the sea wind; and the giant glowcaps
    // round the Glowcap Altar, which is named for them
    species(world, x, z, sp, w, sd, R) {
      if (cap && Math.hypot(x - cap.x, z - cap.z) < 34 && R() < 0.4) return 'cap';
      return sd < 14 && R() < 0.3 ? 'c_thorn' + (R() < 0.5 ? '0' : '1') : mapSpecies(w, R, world, x, z);
    },
    kinds: (Q2) => covenTreeKinds(Q2),
    // no wall of trees: the sea is the edge; no lilies or reeds on the sea
    scatter(world, K) {
      for (const n of ['lily', 'reed']) if (K[n]) K[n].items = [];
      // Altars: no rock or bush stuck on a cliff face (on the map's steepest sea cliffs they stood out from the wall)
      for (const n of ['rock', 'bush', 'crystal']) K[n].items = K[n].items.filter(t => world.slopeAt(t[0], t[2]) < 1.3);
      for (const n in K) if (n !== 'lily') K[n].items = K[n].items.filter(t => !keep.some(s => Math.hypot(t[0] - s.x, t[2] - s.z) < s.r + (TREEISH(n) ? 4 : 1.5)));
      // the lid of rock over the Hidden Library is a model with no grass of its own: ferns, bushes and small stones grow on it
      { const L = SPOTS.library, R = mulberry(77), y0 = L.plateauTop; for (let i = 0; i < 520; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 23.5, x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r;
        if ((x - L.falls.x) * L.dir.x + (z - L.falls.z) * L.dir.z > -2.5) continue; const n = i < 360 ? 'fern' : i < 500 ? 'bush' : 'rock'; if (!K[n]) continue;
        K[n].items.push([x, r > 19 ? Math.max(y0 + 0.25, world.h(x, z) + 0.2) : y0 + 0.5, z, R() * 6.283, n === 'fern' ? 0.9 + R() * 0.9 : n === 'bush' ? 0.5 + R() * 0.6 : 0.35 + R() * 0.3]); } }
    },
    // Altars (step 2): no grass or flowers through the landmarks' floors (Eleven Altars' NOGRASS, full size) or the cave's
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      let k = 1; for (const c of NOGRASS) { const d = Math.hypot(x - c.x, z - c.z); if (d < c.r + 1.2) k *= smooth(c.r - 0.3, c.r + 1.2, d); }
      if (k < 1) { BM[o] *= k; BM[o + 2] *= k; }
    },
    scatterLabel: 'the island',
    where(world, p) {
      if (world.h(p.x, p.z) < world.wlAt(p.x, p.z)) return world.pool && world.inPool(p.x, p.z, 1.2) ? 'The Veilfall’s pool' : 'The sea';
      return world.shoreAt(p.x, p.z) < 7 ? 'On the shore' : Math.hypot(p.x, p.z) < 265 ? 'The Moonwood' : 'Home Isle';
    },
  };
}
