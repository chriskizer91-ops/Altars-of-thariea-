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
import TEX from './meadow_tex.js';
import EAH from 'ea/regions/places/harvest.js';
import { SHAPES } from 'ea/edges/wallkit.js';
import { fbm } from 'ea/noise.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { farmKinds } from 'ea/kits/farm/index.js';

// the look's numbers in one place. chalk: the colour the steep chalk takes (before Home Isle's brightness, uTGain);
// chalkK: how much; horse: the chalk figure's colour and how much it shows
export const LOOK = { chalk: [0.34, 0.33, 0.30], chalkK: 0.75, horse: [0.40, 0.39, 0.35], horseK: 0.9 };
// the wall, at one third: Eleven Altars' recipe (edges/places.js PLACES.harvest.walls), the downs a third as high
export function scaledWalls(k) { return EAH.walls.map(L => (L.shape === 'downs' ? { ...L, height: L.height * k } : { ...L })); }

export function harvestPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, walls = scaledWalls(k);
  const LAND = walls.filter(L => L.shape && typeof SHAPES[L.shape](0.95, 0, 0, L) === 'number');
  // the chalk horse's mask (harvest_world.js fills it once the spot is found; until then nothing is drawn)
  const horse = { tex: null, box: new THREE.Vector4(0, 0, 1, 0) };
  { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RedFormat); t.needsUpdate = true; horse.tex = t; }
  return {
    ...EAH,
    walls, horse,
    // Home Isle's terrain (isle_place.js), with the fields' bare earth and straw in Eleven Altars' own colour (uSandC, its
    // sandColor), pale chalk on the steep downs, and the chalk horse
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 },
        uChalk: { value: new THREE.Vector4(...LOOK.chalk, LOOK.chalkK) }, uHorse: { value: horse.tex }, uHorseBox: { value: horse.box }, uHorseC: { value: new THREE.Vector4(...LOOK.horse, LOOK.horseK) } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain; uniform vec4 uChalk; uniform sampler2D uHorse; uniform vec4 uHorseBox; uniform vec4 uHorseC;',
      glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz;
        vec3 tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4)*vec3(0.9,1.0,0.72);
        vec3 tf=texture2D(uTForest,q/3.4).rgb, tr=texture2D(uTRock,q/5.).rgb, td=texture2D(uTDirt,q/4.).rgb;
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        float rk=max(b.a,smoothstep(0.6,0.4,n.y));
        vec3 chalk=mix(tr*vec3(0.8,0.8,0.68),vec3(dot(tr,vec3(0.3,0.5,0.2)))+uChalk.rgb*(0.75+0.5*n2)*0.25,uChalk.a);
        cc=mix(cc,chalk,rk);
        cc=mix(cc,mix(td*vec3(1.05,0.95,0.7),uSandC*(0.8+0.4*n2)*0.6,0.5),b2.a*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        if(uHorseBox.w>0.){ vec2 hu=(q-uHorseBox.xy)/uHorseBox.z+0.5; if(hu.x>0.&&hu.y>0.&&hu.x<1.&&hu.y<1.){ float hm=texture2D(uHorse,hu).r;
          cc=mix(cc,uHorseC.rgb*(0.85+0.3*vnoise(q*0.7))*0.25,hm*uHorseC.a); } }
        cc*=uTGain*(0.85+0.3*n2);
        c=mix(cc,c,vv); }`,
    },
    // Eleven Altars' ground (its downs past the river and its lynchets), at one third: worked out in its own metres
    ground(world, x, z, h, L, sd, w) {
      const d = world.edgeD(x, z), X = x / k, Z = -z / k;
      for (const L2 of LAND) h += SHAPES[L2.shape](d, X, Z, L2);
      return h + fbm(X * 0.05, Z * 0.05, 2) * 0.25 * k * w.farm;
    },
    // which tree: Eleven Altars' own (willows near the water, oaks, birches), with Coven's Look A oaks and birches
    species(world, x, z, sp, w, sd, R) {
      const s = EAH.species(world, x, z, sp, w, sd, R), v = () => (R() < 0.5 ? '0' : '1');
      if (OLD_TREES) return s;
      return s === 'oak' ? 'c_oak' + v() : s === 'birch' ? 'c_birch' + v() : s;
    },
    kinds: (Q2) => [...covenTreeKinds(Q2), ...farmKinds(Q2)],
    scatter(world, K, R, f) {
      EAH.scatter(world, K, R, f);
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
