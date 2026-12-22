// The Stormwall as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions
// use to say how a land looks and what grows on it. Made from Mirrormere's mere_place.js (itself from Home Isle's
// isle_place.js) and Eleven Altars' own place for this land (game/src/regions/places/stormwall.js), at one third:
//   - the ground is painted with Christopher's own Coven textures (meadow grass, forest floor, rock, and Coven's cliff
//     picture on the faces), exactly as Mirrormere's look passes left it (copied, not changed)
//   - the land side's cliffs: Eleven Altars' own rule (places/stormwall.js ground): from where its wall kit's cliff starts
//     (edgeD 0.88) the ground climbs sheer to the headlands' height, with buttresses, bays, peaks, notches, ribs and
//     sheeting ledges. Its heights and lengths are a third here (its noise is read in its own full-size metres, so the
//     pattern lies on the land as it does there); which side of the border is land and which is sea is its own side()
//   - its paint: shingle in the coves, sea heath and bare rock on the high ground (heights a third)
//   - what grows: its own rule (a quarter of the region kit's trees, the odd pine and birch in the coves' shelter, none
//     above 260 m there, 87 m here), with Coven's Look A firs and birches standing in for its pines and birches
//   - its coast kit (kits/coast): the shingle banks in the coves and a few sea stacks out in the coves, and the wall
//     kit's sea stacks along the sea side of the border (edges/places.js stormwall: every 34 m). Left out for the page's
//     size: its baked sea-cliff pieces (1.9 MB) and the land side's rock-face pieces (0.8 MB); the faces are painted
//     with Coven's cliff picture instead (Mirrormere's look)
// Altars: everything here is new for the Stormwall unless it says it is Mirrormere's, Home Isle's or Eleven Altars'.
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import MTEX from './storm_tex.js';      // Coven's cliff picture (tools/mirrormere/make_tex.py, written to the Stormwall's work folder)
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { WALL } from 'ea/regions/region.js';
import { mapTwin, mapTerrain } from '../shared/mapland.js';
import { rockLODs } from 'ea/geo.js';
import { PLACES } from 'ea/edges/places.js';

// Mirrormere's look numbers (its look passes), unchanged
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };
const CLIFF = PLACES.stormwall.walls.find(L => L.shape === 'cliff');      // { from: 0.88, to: 1.0, height: 260 } (full size)
const STACKS = PLACES.stormwall.walls.find(L => L.piece === 'seastack');   // { from: 0.99, to: 1.08, every: 34 }

// Eleven Altars' side() (regions/places/stormwall.js), copied: which side of the border a spot is nearest, 1 the land
// side, 0 the sea side, from the cut's ground kinds along the border (smoothed along it), on a 16 m grid over the frame.
// Altars: its 30 m look round each border point is a third here (10 m), as the cut's grid is
export function side(world, x, z, want) {
  if (!world._side) {
    const k = world.D.scale.k, B = world.D.border, n = B.length, C = world.D.coarse, o = 30 * k, raw = B.map(([bx, bz]) => {
      let s = 0, c = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = Math.round((bx + a * o - C.x0) / C.step), j = Math.round((C.z0 - (bz + b * o)) / C.step); if (i < 0 || j < 0 || i >= C.n || j >= C.n) continue; s += C.k[j * C.n + i] === '2' ? 0 : 1; c++; }
      return c ? s / c : 1; });
    const sm = raw.map((_, i) => { let s = 0; for (let q = -2; q <= 2; q++) s += raw[(i + q + n) % n]; return s / 5; });
    const G = 16, N = Math.ceil(world.SIZE / G) + 1, F = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = -world.HALF + i * G, pz = -world.HALF + j * G; let bd = 1e18, bs = 1;
      for (let q = 0; q < n; q++) { const [ax, az] = B[q], [cx, cz] = B[(q + 1) % n], vx = cx - ax, vz = cz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1))), dx = px - ax - vx * t, dz = pz - az - vz * t, d2 = dx * dx + dz * dz;
        if (d2 < bd) { bd = d2; bs = sm[q] * (1 - t) + sm[(q + 1) % n] * t; } }
      F[j * N + i] = bs; }
    world._side = { G, N, F };
  }
  const { G, N, F } = world._side, gx = Math.min(N - 1.001, Math.max(0, (x + world.HALF) / G)), gz = Math.min(N - 1.001, Math.max(0, (z + world.HALF) / G)), i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j;
  const v = (F[j * N + i] * (1 - fx) + F[j * N + i + 1] * fx) * (1 - fz) + (F[(j + 1) * N + i] * (1 - fx) + F[(j + 1) * N + i + 1] * fx) * fz;
  return want === 'sea' ? 1 - v : v;
}
// which way is the water from (x, z) (kits/coast/index.js toWater, copied: it is not let out)
function toWater(world, x, z) { const e = 3, gx = world.shoreAt(x + e, z) - world.shoreAt(x - e, z), gz = world.shoreAt(x, z + e) - world.shoreAt(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; }

export function stormPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  const third = (m) => m * k;
  return {
    // the ground in the Tidemark map's colours: red sandstone in level beds, orange sand, pale beaches, green islands
    // (shared/mapland.js), with Coven's own pictures for the brushwork
    terrain: mapTerrain({ grass: tex(TEX.grass), forest: tex(TEX.forest), rock: tex(TEX.rock), dirt: tex(TEX.dirt), cliff: tex(MTEX.cliff) }),
    // Eleven Altars' own start search (region.js spawnSpot), at one third: its search reaches 260 m round the cut's start
    // and weighs distance against that; here 260 / 3. The ground she stands on is full size, so "6 to 30 m from the
    // water and 60 m in from the wall" stay as they are.
    spawn(W) {
      const S = data.spawn, R = 260 * k; let best = null;
      for (let dz = -R; dz <= R; dz += 2) for (let dx = -R; dx <= R; dx += 2) {
        const x = S.x + dx, z = S.z + dz, sd = W.shoreAt(x, z);
        if (sd < 6 || sd > 30 || W.wallDist(x, z) < 60) continue;
        const score = W.slopeAt(x, z) * 6 + Math.abs(sd - 12) / 12 + Math.hypot(dx, dz) / R + W.weights(x, z, ['river']).river * 4;
        if (!best || score < best.score) best = { x, z, score };
      }
      const x = best ? best.x : S.x, z = best ? best.z : S.z;
      return { x, z, yaw: Math.atan2(S.lookX - x, S.lookZ - z) };
    },
    // which tree: the region kit's own rule (region.js makeKinds), in Eleven Altars' own metres, with Look A trees

    // the water: Eleven Altars' own for this land (green-grey and cold, the sky in it at a glancing look)
    water: { deep: [0.012, 0.045, 0.055], sky: 0.3 },
    // (Dec 21: Eleven Altars' own cliffs along the land side, its wind-bared heights and its shingle are gone: the map's
    // cliffs, sand and beaches stand there now)
    // trees only where the map has forest or meadow (the islands and the coves' green), none on sand or red rock
    redRock: true,
    treeK: 1, tree(world, x, z) { const w = world.weights(x, z); return w.pine + w.leafy + 0.12 * w.grass > 0.45 || (w.grass > 0.6 && noise(x * 0.05, z * 0.05) > 0.72); },
    valleyK: { shroom: 0.1, cap: 0, crystal: 0.15, reed: 0.12 }, lilyK: 0,
    grassK: (w) => 1 - 0.85 * Math.min(1, w.mesa + w.desert),
    // its pines and birches (70 to 30), as Coven's Look A firs and birches
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return R() < 0.7 ? 'pine' : 'birch';
      const v = R(), s = v < 0.5 ? '0' : '1';
      return mapTwin((R() < 0.7 ? 'c_fir' : 'c_birch') + s, w, (v * 2) % 1, W, x, z);      // (Dec 22: the map's blossom trees and teal pines among them)
    },
    kinds: (Q2) => [...covenTreeKinds(Q2),
      { name: 'scree', lods: rockLODs(77), dist: [Q2.smallD * 0.6, Q2.smallD * 1.3], h: 2, sink: 0.25 },
    ],
    // its coast kit (kits/coast coastScatter: the shingle and the stacks in the coves, copied without its sea-cliff
    // pieces) and the wall kit's sea stacks along the sea side of the border; fallen stones at the feet of the faces
    scatter(W, K, R, { add, clear }) {
      const H0 = W.HALF, put = (kind, x, y, z, rot, s) => K[kind].items.push([x, y, z, rot, s]), taken = [], grow = { shingle: 0, stack: 0, wallStack: 0, scree: 0, fern: 0 };
      const free = (x, z, r) => !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < r + t[2]);
      const cl = clear || (() => false);
      // (Dec 21: its grey shingle banks are gone too: the map's beaches are pale sand)
      // (Dec 21: the coast kit's sea stacks are gone: the map has none here but the great altar's)
      // Mirrormere's: fallen stones at the feet of the faces, ferns on the ledges (its look pass), on this coast
      const steepNear = (x, z) => { let m = 0; for (let a = 0; a < 6.28; a += 1.047) m = Math.max(m, W.slopeAt(x + Math.cos(a) * 4, z + Math.sin(a) * 4)); return m; };
      for (let z = -H0; z < H0; z += 3) for (let x = -H0; x < H0; x += 3) {
        const px = x + R() * 3, pz = z + R() * 3, sd = W.shoreAt(px, pz);
        if (sd < -3 || sd > 60 || W.wallDist(px, pz) < 40) continue;
        const h = W.h(px, pz), L = W.wlAt(px, pz), sl = W.slopeAt(px, pz), r = R();
        if (h < L + 0.2 && sd > -2.5 && r < 0.08 && steepNear(px, pz) > 1.3) { add('scree', px, pz, 0.35 + R() * 0.5); grow.scree++; continue; }
        if (h < L + 0.3) continue;
        if (sl > 0.45 && sl < 1.25 && r < 0.05) { add('fern', px, pz, 0.6 + R() * 0.7); grow.fern++; continue; }
        if (sl < 0.7 && r < 0.06 && steepNear(px, pz) > 1.4) { add('scree', px, pz, 0.4 + R() * 0.8); grow.scree++; }
      }
      // Home Isle's: no rock or bush stuck out of a face, nor hanging over a ledge
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const nm of ['rock', 'bush', 'crystal']) if (K[nm]) K[nm].items = K[nm].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      W.lookGrown = grow;
    },
    scatterLabel: 'the cliffs and coves',
    // Eleven Altars' names for where she is (places/stormwall.js where), heights a third
    where(world, p) {
      const sd = world.shoreAt(p.x, p.z), h = world.h(p.x, p.z);
      return sd < -2 ? 'In the sea' : sd < 22 ? 'On the shingle' : h > world.D.yOffset + third(300) ? 'High on the Stormwall' : 'On the cliffs';
    },
  };
}
