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
import TEX from './meadow_tex.js';
import EAPLACE from 'ea/regions/places/bogmire.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { WALL } from 'ea/regions/region.js';

// Altars (Bogmire): the look's numbers in one place. peat: the colour wet peat takes by the water (a: how much)
export const LOOK = { peat: [0.035, 0.028, 0.022, 0.55] };

export function bogPlace(data, Q) {
  const P = EAPLACE;
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const terrain = typeof document === 'undefined' ? undefined : {      // (no painted ground in the node checks: no pictures there)
    // Home Isle's: Coven's own painted ground (isle_place.js terrain). Altars (Bogmire): the peat near the water darker
    uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 },
      uPeat: { value: new THREE.Vector4(...LOOK.peat) } },
    decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain; uniform vec4 uPeat;',
    glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz;
        vec3 tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4)*vec3(0.9,1.0,0.72);
        vec3 tf=texture2D(uTForest,q/3.4).rgb, tr=texture2D(uTRock,q/5.).rgb, td=texture2D(uTDirt,q/4.).rgb;
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        cc=mix(cc,tr*vec3(0.8,0.8,0.68),max(b.a,smoothstep(0.6,0.4,n.y)));
        cc=mix(cc,mix(td,vec3(0.16,0.14,0.11),0.5),b2.a*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        cc*=uTGain*(0.85+0.3*n2);
        cc=mix(cc,uPeat.rgb*uTGain,uPeat.a*(1.-smoothstep(wl+0.3,wl+1.6,vW.y)));      /* Altars (Bogmire): wet black peat by the water */
        c=mix(cc,c,vv); }`,
  };
  return {
    ...P,
    terrain,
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
