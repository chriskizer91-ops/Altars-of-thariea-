// Mirrormere as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions use to
// say how a land looks and what grows on it. Made from Home Isle's isle_place.js. Here:
//   - the ground is painted with Christopher's own Coven textures (meadow grass, forest floor, rock), as on Home Isle;
//     beaches keep Eleven Altars' own sand and wet bank
//   - the start: Eleven Altars' own search for the start (region.js spawnSpot: the flattest dry ground near the cut's
//     start), at one third; the page then moves the witches to its chapter's landing (sites.js), as Eleven Altars does
//   - trees: Eleven Altars has no planting rule of its own for Mirrormere (no regions/places/mirrormere.js), so its region
//     kit's own rule is used, as in its own Mirrormere: by the map's kinds of ground (pine 47%, lake 41%), willows by the
//     water, pines on the high ground and near the ridge, giant glowcaps in glades, oaks and birches elsewhere; worked out
//     in Eleven Altars' own (full-size) metres, so the pattern lies on the land as it does there. Coven's Look A trees
//     stand in for its pines, oaks and birches; its own willows and glowcaps stay
//   - the crater wall on foot: the region kit's own wall of thick pines, rocks and brush along the border (it builds it
//     only for a region with no place; here it is planted the same way, with Look A firs for its pines)
// Altars: everything here is new for Mirrormere unless it says it is Home Isle's or Eleven Altars'.
import * as THREE from 'three';
import { mapTerrain, mapSpecies, mapTree } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, smooth } from 'ea/noise.js';
import { WALL } from 'ea/regions/region.js';
import { rockLODs } from 'ea/geo.js';      // Altars (Mirrormere, look pass): Eleven Altars' own rock, as rubble

// Altars (Mirrormere, look pass): the look's numbers, in one place. rockK: how bright rock is painted against Home Isle's
// ground (1 = as Home Isle). farPine: the colour the forest floor takes far off, and how much (a).
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };

export function merePlace(data, Q) {
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  return {
    // (Dec 21) the ground in the Tidemark map's colours: its lake cliffs in cool grey and brown rock, its green slopes, its pale
    // beaches (shared/mapland.js)
    terrain: mapTerrain(mapPictures(), { glsl: 'c*=mix(vec3(1.),vec3(0.58,0.64,0.57),rk);' }),      // (the map's lake cliffs are dark and mossy)
    water: { keep: true },      // (the Mirror has its own water look, mere_world.js lookWater, in the map's blues)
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
    tree(W, x, z, h, sd, R) { return mapTree(W.weights(x, z), R); },
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return sp;
      const X = full.x(x), Z = full.z(z);
      // Altars (Mirrormere): "by the water" is measured in real metres (22 m from the water, as there): the shore and the
      // trees are full size. Worked out at one third (7 m), only one willow stood on the whole lake's shore. And only on
      // the bank, under 4 m above the water: at one third 22 m from the water reaches over the low cliffs to their tops.
      if (sd < 22 && W.h(x, z) < W.wlAt(x, z) + 4 && R() < 0.55) return 'willow';
      if (w.leafy > 0.5 && noise(X * 0.006 + 200, Z * 0.006 - 50) > 0.7 && R() < 0.35) return 'cap';
      return mapSpecies(w, R, W, x, z);      // (Dec 21: as the Tidemark map's kinds of ground say)
    },
    // Altars (Mirrormere, look pass): one more kind, 'scree': Eleven Altars' own rock model as small fallen stones at the
    // feet of the rock faces. It is not solid (the witches walk and swim through it, as through ferns), so no way round
    // the lake is blocked by it; it is drawn only near (the ferns' distances, a little further).
    kinds: (Q2) => [...covenTreeKinds(Q2), { name: 'scree', lods: rockLODs(77), dist: [Q2.smallD * 0.6, Q2.smallD * 1.3], h: 2, sink: 0.25 }],
    scatter(W, K, R, { add }) {
      // (Dec 21: the wall of pines, rocks and brush round the border is gone: the map has none, its forest runs on)
      const H0 = W.HALF;
      // Home Isle's: no rock or bush stuck out of a cliff face. Altars (Mirrormere): nor hanging over a ledge's edge (the
      // ground under its footprint dropping away by more than its own size: on the lake's steep banks they floated)
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const n of ['rock', 'bush', 'crystal']) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      // Altars (Mirrormere, look pass, Dec 12): the lake's own plants where the ground allows. At one third most of the shore
      // is a low cliff and the region kit's rule (made for full-size gentle banks) left the few gentle shores nearly bare.
      // Only what this land already grows (Eleven Altars' reeds, lilies, violet willows, ferns, glowcap clusters) and its
      // own rock, placed by the ground itself:
      //   - reed beds thicker along gentle shores (under 1 in 2.5), from the shallows onto the bank
      //   - lilies in the still shallows off those shores (2 to 14 m out)
      //   - violet willows on low gentle banks (2 to 12 m from the water, under 3.5 m above it), a few to each bank
      //   - ferns on the cliffs' ledges and along their tops and feet, and small glowcap clusters along the gentle shores
      //   - fallen stones ('scree') at the feet of the faces, on the bank and just under the water's edge
      const T0 = performance.now();
      const steepNear = (x, z) => { let m = 0; for (let a = 0; a < 6.28; a += 1.047) m = Math.max(m, W.slopeAt(x + Math.cos(a) * 4, z + Math.sin(a) * 4)); return m; };
      const grow = { reed: 0, lily: 0, willow: 0, fern: 0, shroom: 0, scree: 0 };
      for (let z = -H0; z < H0; z += 2.2) for (let x = -H0; x < H0; x += 2.2) {
        const px = x + R() * 2.2, pz = z + R() * 2.2, sd = W.shoreAt(px, pz);
        if (sd < -15 || sd > 40 || W.wallDist(px, pz) < 50) continue;
        const L = W.wlAt(px, pz), h = W.h(px, pz), sl = W.slopeAt(px, pz), r = R();
        const patch = smooth(0.35, 0.6, noise(px * 0.05 + 31, pz * 0.05 - 7));
        if (sd < 0) {
          if (sd > -3 && sl < 0.4 && r < 0.45 * patch) { K.reed.items.push([px, Math.max(h, L - 0.6), pz, R() * 6.28, 0.7 + R() * 0.6]); grow.reed++; }
          else if (sd < -2 && sd > -14 && steepNear(px, pz) < 0.6 && r < 0.05 * patch + 0.008) { K.lily.items.push([px, L, pz, R() * 6.28, 0.8 + R() * 0.5]); grow.lily++; }
          else if (sd > -2.5 && r < 0.10 && steepNear(px, pz) > 1.3) { add('scree', px, pz, 0.35 + R() * 0.5); grow.scree++; }
          continue;
        }
        if (h < L + 0.3) continue;
        if (sd < 2.5 && sl < 0.4) { if (r < 0.5 * patch) { K.reed.items.push([px, h, pz, R() * 6.28, 0.7 + R() * 0.6]); grow.reed++; } continue; }
        if (sl < 0.6 && sd < 25 && r < 0.03) { add('shroom', px, pz, 0.8 + R() * 0.9); grow.shroom++; continue; }
        if (sl > 0.45 && sl < 1.25 && r < 0.22 * (0.4 + patch)) { add('fern', px, pz, 0.6 + R() * 0.7); grow.fern++; continue; }
        if (sl < 0.7 && r < 0.12 && steepNear(px, pz) > 1.4) { add('scree', px, pz, 0.4 + R() * 0.8); grow.scree++; }
      }
      for (let z = -H0; z < H0; z += 9) for (let x = -H0; x < H0; x += 9) {
        const px = x + R() * 9, pz = z + R() * 9, sd = W.shoreAt(px, pz), h = W.h(px, pz), L = W.wlAt(px, pz);
        if (sd < 2 || sd > 14 || h > L + 4 || h < L + 0.4 || W.slopeAt(px, pz) > 0.5 || steepNear(px, pz) > 1.1) continue;
        if (R() < 0.4) { add('willow', px, pz, 0.75 + R() * 0.5); grow.willow++; }
      }
      W.lookGrown = grow; grow.ms = Math.round(performance.now() - T0);
      // Altars (Mirrormere, look pass): where the wind holds her at the crater's edge (about 40 m inside the ridge line, on
      // foot or gliding), its firs are let go from 34 to 50 m inside it, so she stands at the foot of the wall of pines and
      // the camera behind her is in the open (it stood inside a fir there, branches filling the screen). The wall itself
      // (38 m inside the line and out) keeps all its pines, rocks and brush between 34 m and the ridge.
      let thin = 0;
      for (const n of Object.keys(K)) { if (!/^c_fir|^pine$/.test(n)) continue;
        K[n].items = K[n].items.filter(t => { const wd = W.wallDist(t[0], t[2]); if (wd > 34 && wd < 50) { thin++; return false; } return true; }); }
      W.lookThinned = thin;
    },
    scatterLabel: 'the crater',
    // the place's name for the panel's line (Eleven Altars' own names: Mirrormere; the lake "so still it was called the
    // Mirror"; the drowned island)
    where(W, p) {
      const I = W.island; if (I && Math.hypot(p.x - I.x, p.z - I.z) < I.r + 6) return 'The drowned island';
      if (W.h(p.x, p.z) < W.wlAt(p.x, p.z) && W.shoreAt(p.x, p.z) < 0) return 'The Mirror';
      return W.wallDist(p.x, p.z) < WALL.inner + 30 ? 'The crater rim' : 'Mirrormere';
    },
  };
}
