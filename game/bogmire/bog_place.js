// Bogmire Fen as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions use
// to say how a land looks and what grows on it. Made from Mirrormere's mere_place.js and Home Isle's isle_place.js. Here:
//   - Eleven Altars' own Bogmire place (game/src/regions/places/bogmire.js, read at build time, used as it is): the fen's
//     wall (deep black water, drowned thickets and stumps, the current), the black water's look, the channels' bowl,
//     the low peat banks and tussocks (its ground), less grass, few trees, its willows by the water and birches on the
//     hummocks, its reed beds, bulrushes, peat banks and lily pads (kits/fen), and its far land (edges/farland_bogmire.js)
//   - the ground is painted with Christopher's own Coven textures (meadow grass, forest floor, rock), as on Home Isle and
//     Mirrormere (Home Isle's simpler painting: the fen has no rock faces, so Mirrormere's cliff work is not needed),
//     with the wet peat darker (Eleven Altars' own words: "black peat")
//   - trees: Coven's Look A birch stands in for Eleven Altars' birch; its own willows stay
//   - the start is found by the page (bog_sites.js: Noi's landing, as Eleven Altars' chapter does); the region kit's
//     own start (the land's middle) is only a stand-in until then
// Altars: the ground and the plants are walk-sized things, so Eleven Altars' own numbers for them (metres) are kept at one
// third, as Mirrormere keeps "the ground she stands on" full size. Everything here is new unless it says it is someone's.
import * as THREE from 'three';
import { mapTerrain } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import { fbm, noise, smooth } from 'ea/noise.js';
import EAPLACE from 'ea/regions/places/bogmire.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { WALL } from 'ea/regions/region.js';

// Altars (Bogmire): the look's numbers in one place. peat: the colour wet peat takes by the water (a: how much)
export const LOOK = { peat: [0.035, 0.028, 0.022, 0.55] };

export function bogPlace(data, Q) {
  const P = EAPLACE;
  // (Dec 21) the ground in the Tidemark map's colours (shared/mapland.js): its fen is moss and sedge in patches, yellow-green on
  // the drier tussocks and dark green between them, black peat by the water
  const terrain = mapTerrain(mapPictures(), { shingle: false, beach: 0.12, uniforms: { uPeat: { value: new THREE.Vector4(...LOOK.peat) } }, decl: 'uniform vec4 uPeat; ',
    glsl: `{ float mo=smoothstep(0.42,0.6,vnoise(q*0.085)*0.6+vnoise(q*0.23+5.)*0.4); vec3 fg=mix(c*vec3(0.62,0.86,0.62),c*vec3(1.75,1.55,0.62),mo); c=mix(fg,c,clamp(max(mm.r,max(mm.g,mm.a)),0.,1.));
      c=mix(c,uPeat.rgb,uPeat.a*(1.-smoothstep(wl+0.05,wl+0.4,vW.y))); }` });
  return {
    ...P,
    terrain, walls: [],
    // (Dec 21) the map's fen water: slate blue-grey, darker where it is deep
    water: { ...P.water, map: { shallow: '#4f7078', deep: '#16282d' } },
    bowl(world, x, z, d) { return Math.min(3.4, 0.25 + d * 0.16 + d * d * 0.004) + fbm(x * 0.06, z * 0.06, 2) * 0.25 * smooth(2, 10, d); },
    // the map's own low ground, with Eleven Altars' tussocks on it (knee-high clumps of peat and sedge)
    ground(world, x, z, h, L, sd, w) { return h + Math.max(0, noise(x * 0.55, z * 0.55) - 0.55) * 0.9 * Math.min(1, w.fen) * smooth(0.5, 4, sd); },
    // Eleven Altars' own rule (willow by the water, else birch), with Coven's Look A birch for its birch
    species(W, x, z, sp, w, sd, R) {
      const s = P.species(W, x, z, sp, w, sd, R);
      if (OLD_TREES || s !== 'birch') return s;
      return 'c_birch' + (R() < 0.5 ? '0' : '1');
    },
    kinds: (Q2) => [...covenTreeKinds(Q2), ...P.kinds(Q2)],
    scatter(W, K, R, f) {
      P.scatter(W, K, R, f);
      // Home Isle's: no rock or bush stuck out of a steep bank
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3);
    },
    // the place's name for the panel's line: Eleven Altars' own (In the black water / At the water's edge / On the peat),
    // and the dark heart's
    where(W, p) {
      const H = W.heart; if (H && Math.hypot(p.x - H.x, p.z - H.z) < H.r + 6) return 'The dark heart';
      if (W.wallDist(p.x, p.z) < WALL.inner + 10) return 'The black water at the fen\'s edge';
      return P.where(W, p);
    },
  };
}
