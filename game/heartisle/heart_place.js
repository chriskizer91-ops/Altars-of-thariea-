// The Heartisle as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its
// regions use to say how a land looks and what grows on it. Made from Home Isle's isle_place.js (Home Isle's look:
// Coven's painted ground, Look A trees) with Eleven Altars' own rules for the Heartisle (regions/places/heartisle.js and
// edges/places.js), at one third where the land is a third. Here:
//   - (Dec 21) the ground, its colours, the shore and the trees: Christopher's Tidemark map (shared/mapland.js); the great
//     hall's floor bare flagstones, the old road gravel and bare stone (Eleven Altars' paint, unchanged)
//   - the keep's ground made level on the headland's slope, and the old road climbing to its gate
//   - the edge on foot: the current at sea, the wind on land (heart_play.js); no wall is raised
//   - Hearthstone Keep, full size (heart_keep.js), and its solid stone and floors
import * as THREE from 'three';
import { mapTerrain, mapSpecies, mapTree } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { covenTreeKinds } from '../shared/trees.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { keepKinds, keepScatter, keepCollide, keepWhere, roadAt, KEEP } from './heart_keep.js';
import { keepSite, PAD } from './heart_layout.js';
import { gradeShader, gradeStone, fixNormals } from './heart_look.js';

const TREEISH = (n) => /^c_/.test(n) || ['oak', 'birch', 'willow', 'pine', 'cap', 'rock'].includes(n);
export function heartPlace(data, Q) {
  const k = data.scale.k;
  return {
    // (Dec 21) the Tidemark map's shore and sea as they are: nothing is raised or sunk at the border, where the current or
    // the wind turns them back (heart_play.js)
    walls: [],
    water: { deep: [0.006, 0.03, 0.05], sky: 0.3, murk: 0.15 },
    terrain: mapTerrain(mapPictures()),
    spawn(world) { return { x: data.spawn.x, z: data.spawn.z, yaw: Math.atan2(data.spawn.lookX - data.spawn.x, data.spawn.lookZ - data.spawn.z) }; },
    // the map's headland, with the keep's ground made level (the land kit's 25 m edge is widened to a slope) and the old
    // road climbing evenly from the shore to the gate
    ground(world, x, z, h, L, sd, w) {
      const S = keepSite(world), d = Math.hypot(x - S.x, z - S.z);
      if (d < PAD.out) { const m = world.mapH(x, z), t = smooth(PAD.r, PAD.out, d); h = d < PAD.r ? S.h : S.h * (1 - t) + m * t + fbm(x * 0.06, z * 0.06, 2) * 0.35 * smooth(PAD.r, PAD.r + 12, d); }
      const r = roadAt(world, x, z); if (!r) return h;
      if (r.drowned) { const kk = 1 - smooth(r.w * 0.5, r.w * 0.5 + 4, r.d); return h * (1 - kk) + (L + 0.35) * kk; }
      const rd = Math.hypot(r.x - S.x, r.z - S.z), t = Math.min(1, Math.max(0, (rd - PAD.r) / (PAD.foot - PAD.r))), low = Math.max(L + 0.6, world.mapH(S.x + 14, S.z - PAD.foot));
      const y = rd > PAD.foot ? Math.max(L + 0.5, r.y) : S.h * (1 - t) + low * t, kk = 1 - smooth(r.w * 0.5 + 0.5, r.w * 0.5 + 14, r.d);
      return kk > 0 && rd > PAD.r - 4 ? h * (1 - kk) + y * kk : h;
    },
    grassK: () => 0.94,
    // Eleven Altars' paint: the great hall's floor old flagstones, bare; the road's paving gravel and bare stone
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      const S = keepSite(world); if (S) { const d = Math.hypot(x - S.x, z - S.z); if (d < 21) { const kk = 1 - smooth(18.5, 21, d); BM[o] *= 1 - kk; BM[o + 2] *= 1 - kk; BM[o + 3] = Math.max(BM[o + 3], 255 * kk * 0.85); BM2[o + 1] = Math.max(BM2[o + 1], 255 * kk * 0.5 * (0.5 + 0.5 * noise(x * 0.4, z * 0.4))); } }
      const r = roadAt(world, x, z); if (!r || r.drowned) return;
      const kk = 1 - smooth(r.w * 0.5 - 0.5, r.w * 0.5 + 1.2, r.d);
      if (kk > 0) { BM[o] *= 1 - kk * 0.85; BM[o + 2] *= 1 - kk; BM2[o + 1] = Math.max(BM2[o + 1], 255 * kk * (0.6 + 0.4 * noise(x * 0.3, z * 0.3))); }
    },
    treeK: 1,
    // trees as the map has them: a few alone on the open grass, woods where it has woods; none on the road (12 m) or by the keep
    tree(world, x, z, h, sd, R) { const S = keepSite(world); if (S && Math.hypot(x - S.x, z - S.z) < 105 + 12 + 8) return false; return !roadAt(world, x, z, 12) && mapTree(world.weights(x, z), R); },
    species(world, x, z, sp, w, sd, R) { return sd < 12 && R() < 0.3 ? 'c_thorn' + (R() < 0.5 ? '0' : '1') : mapSpecies(w, R, world, x, z); },
    treeScale(sp, R) { return 0.7 + R() * 0.35; },
    lilyK: 0, reedK: 0.12,
    kinds: (Q2) => [...covenTreeKinds(Q2), ...keepKinds(Q2, m => gradeShader(m))],
    scatter(world, K, R) {
      // Home Isle's: no rock or bush stuck on a steep face
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => world.slopeAt(t[0], t[2]) < 1.3);
      // nothing standing on the old road or in the keep (the keep's own stones stand there)
      const S = keepSite(world);
      for (const n in K) { if (/^keep_/.test(n) || n === 'lily') continue;
        K[n].items = K[n].items.filter(t => { if (S && Math.hypot(t[0] - S.x, t[2] - S.z) < 105 + 10) return false; const r = roadAt(world, t[0], t[2]); return !(r && r.d < r.w * 0.5 + (TREEISH(n) ? 4 : 1.5)); }); }
      keepScatter(world, K, { grade: A => { gradeStone(A.dais.material); fixNormals(A.dais.geometry); } });
    },
    scatterLabel: 'Hearthstone Keep',
    collide: (world, p, r) => keepCollide(world, p, r),
    extraTris: () => KEEP.extraTris || 0,
    where(world, p) {
      const kw = keepWhere(world, p); if (kw) return kw;
      const sd = world.shoreAt(p.x, p.z);
      return sd < -2 ? 'In the Hearthsea' : sd < 6 ? 'On the shingle' : 'On the open grass';
    },
  };
}
