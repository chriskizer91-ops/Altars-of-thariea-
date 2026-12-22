// Harvest Downs as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged). Eleven Altars has its
// own place file for this land (regions/places/harvest.js, read from its clone at build time and used for everything it
// does): the patchwork of fields (kits/farm/fields.js: wild wheat, old corn, fallow meadow and stubble, each field its own
// colour on the ground), the hedgerows round them, the ruined farms, the great barn and the windmill (kits/farm), the
// river's bed (its bowl), the high chalk downs rising past the river (its ground, from the edges' wall kit), trees only in
// the hedgerows and along the river, and its names for where you are. Here, on top of it (made from Home Isle's
// isle_place.js and Mirrormere's mere_place.js):
//   - Home Isle's look: the ground painted with Coven's own textures (meadow grass, forest floor, rock), as on Home Isle;
//     the fields' bare earth and straw keep Eleven Altars' own warm gold-brown (its sandColor), and where the ground turns
//     steep on the downs the rock is pale chalk (the lore's "rolling chalk downs")
//   - the chalk horse cut in the turf of the highest down (the lore: 3-places.md). Its shape is laid on the ground as a
//     mask (harvest_layout.js horseMask: a stylised horse of a few long strokes, as old chalk figures are drawn); its
//     spot is found when the land loads (harvest_world.js)
//   - Coven's Look A trees (oak, birch) for Eleven Altars' oaks and birches; its willows by the river stay
//   - at one third: the downs past the river a third as high (Eleven Altars' 110 m, here 36.7 m), its lynchets and the
//     downs' bumps worked out in Eleven Altars' own (full-size) metres, so their pattern lies on the land as there. The
//     fields stay full size (rows 70 to 115 m, fields 70 to 170 m wide: what a witch walks through is full size, as every
//     landmark is), so there are fewer of them (a call he can overrule)
// Altars: everything here is new for Harvest Downs unless it says it is Eleven Altars', Home Isle's or Mirrormere's.
import * as THREE from 'three';
import { mapTwin, mapTerrain } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';
import EAH from 'ea/regions/places/harvest.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { farmKinds } from 'ea/kits/farm/index.js';

// the look's numbers in one place. chalk: the colour the steep chalk takes (before Home Isle's brightness, uTGain);
// chalkK: how much; horse: the chalk figure's colour and how much it shows
export const LOOK = { chalk: [0.34, 0.33, 0.30], chalkK: 0.75, horse: [0.40, 0.39, 0.35], horseK: 0.9 };
export function harvestPlace(data, Q) {
  // the chalk horse's mask (harvest_world.js fills it once the spot is found; until then nothing is drawn)
  const horse = { tex: null, box: new THREE.Vector4(0, 0, 1, 0) };
  { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RedFormat); t.needsUpdate = true; horse.tex = t; }
  return {
    ...EAH,
    walls: [], horse,
    // (Dec 21) the ground in the Tidemark map's colours, its plots of honey and green (shared/mapland.js), with the chalk horse
    // cut in the turf
    terrain: mapTerrain(mapPictures(), { shingle: false,
      uniforms: { uHorse: { value: horse.tex }, uHorseBox: { value: horse.box }, uHorseC: { value: new THREE.Vector4(...LOOK.horse, LOOK.horseK) } },
      decl: 'uniform sampler2D uHorse; uniform vec4 uHorseBox; uniform vec4 uHorseC; ',
      glsl: `if(uHorseBox.w>0.){ vec2 hu=(q-uHorseBox.xy)/uHorseBox.z+0.5; if(hu.x>0.&&hu.y>0.&&hu.x<1.&&hu.y<1.){ float hm=texture2D(uHorse,hu).r;
          c=mix(c,uHorseC.rgb*(0.85+0.3*vnoise(q*0.7)),hm*uHorseC.a); } }` }),
    // (Dec 21: the chalk downs Eleven Altars raised round the vale are gone: the map's own hills stand there)
    ground(world, x, z, h) { return h; },
    // which tree: Eleven Altars' own (willows near the water, oaks, birches), with Coven's Look A oaks and birches
    species(world, x, z, sp, w, sd, R) {
      const s = EAH.species(world, x, z, sp, w, sd, R), v = (n) => { const q = R(); return mapTwin(n + (q < 0.5 ? '0' : '1'), w, (q * 2) % 1, world, x, z); };      // (Dec 22: the map's blossom trees among them)
      if (OLD_TREES) return s;
      return s === 'oak' ? v('c_oak') : s === 'birch' ? v('c_birch') : s;
    },
    kinds: (Q2) => [...covenTreeKinds(Q2), ...farmKinds(Q2)],
    scatter(world, K, R, f) {
      EAH.scatter(world, K, R, f);
      // (Dec 21) the Tidemark map has trees standing along the plots' sides and only here and there a hedge: about half of the
      // hedge stretches are an oak or a birch instead, or nothing
      if (K.hedgerow) { const keepH = []; for (const t of K.hedgerow.items) { if (R() < 0.45) { keepH.push(t); continue; } const n0 = R() < 0.6 ? 'c_oak' : 'c_birch', v = R(), n = mapTwin(n0 + (v < 0.5 ? '0' : '1'), { leafy: 0, grass: 0, farm: 1, fen: 0, pine: 0, rock: 0, mesa: 0, sand: 0 }, (v * 2) % 1);
        if (K[n] && R() < 0.6) { const x = t[0] + (R() - 0.5) * 4, z = t[2] + (R() - 0.5) * 4; if (world.slopeAt(x, z) < 0.6) K[n].items.push([x, world.h(x, z), z, R() * 6.283, 0.8 + R() * 0.5]); } } K.hedgerow.items = keepH; }
      // Home Isle's and Mirrormere's: no rock or bush stuck out of a steep face
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => world.slopeAt(t[0], t[2]) < 1.3);
      // nothing that stands on the places (harvest_world.js keep: the great altar and the horse's eye, the barrows, the
      // ford, the start), the farm kit's own clearing does the farm sites
      const off = world.keepOff || (() => false);
      for (const n in K) if (n !== 'lily') K[n].items = K[n].items.filter(t => !off(t[0], t[2]));
    },
    where(world, p) {
      const P = world.places;
      if (P) {
        if (P.great && Math.hypot(p.x - P.great.x, p.z - P.great.z) < 14) return "The chalk horse's eye";
        if (P.horse && P.horse.near(p.x, p.z)) return 'The chalk horse';
        if (P.ford && Math.hypot(p.x - P.ford.x, p.z - P.ford.z) < 12) return 'The river ford';
        for (const b of P.barrows || []) if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + 4) return 'A barrow';
        if (P.uncut && P.uncut.inField(p.x, p.z)) return 'The uncut field';
      }
      return EAH.where(world, p);
    },
  };
}
