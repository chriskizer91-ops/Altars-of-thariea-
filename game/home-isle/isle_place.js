// Home Isle as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its own regions
// use to say how a land looks and what grows on it. Made from the test meadow's meadow_place.js. Here:
//   - the ground is painted with Chris's own Coven textures (meadow grass, forest floor, rock), as in the test meadow;
//     beaches and the sea's edge get Eleven Altars' own sand and wet bank
//   - the start: Eleven Altars' own start in the valley (its SPAWN, by the Moon Circle Altar), facing north into it
//   - trees: Coven's four trees in Look A (oak, fir, birch, thorny) where Eleven Altars' valley has its oaks, pines and
//     birches; its own willows by its lake and giant glowcaps in its glades, only where its valley has them
//   - the spots Eleven Altars' landmarks and altars stand on are kept clear (step 2 builds them)
// Altars: everything here is new for Home Isle unless it says it is the meadow's.
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise } from 'ea/noise.js';
import { LAKE } from 'ea/world.js';
import { KEEP, NOGRASS } from './isle_layout.js';
import { smooth } from 'ea/noise.js';

const TREEISH = (n) => /^c_/.test(n) || ['oak', 'birch', 'willow', 'pine', 'cap', 'rock'].includes(n);
export function islePlace(data, Q) {
  // the kept spots: Eleven Altars' landmarks (its KEEPOUT radii) and its eleven little altars, at one third. Nothing that
  // stands (trees, rocks, bushes, ferns, mushrooms) is put on them (place.tree and scatter below); grass still grows there.
  // Their ground is already level: the valley's own code levels it. (Not the region kit's "sites": those also bare the
  // grass and make dry land, which would drain the falls' pool.)
  // Altars (step 2): and the full-size landmarks' own keep-outs (isle_layout.js: Eleven Altars' KEEPOUT, full size)
  const keep = [...data.landmarks, ...data.altars, ...KEEP];
  data.sites = [];
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const V = data.valley, k = 1 / V.scale, flip = V.flipZ ? -1 : 1;
  const lakeD = (x, z) => Math.hypot(x * k - LAKE.x, z * k * flip - LAKE.z) / LAKE.r;      // Eleven Altars' own measure, in its metres
  return {
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain;',
      // the meadow's: Coven's own painted ground (Eleven Altars' ground, c, is kept where the blight's colours would be:
      // none in this step). Altars: beaches (the region kit's sand, b2.a) keep Eleven Altars' sand colour
      glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz;
        vec3 tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4)*vec3(0.9,1.0,0.72);
        vec3 tf=texture2D(uTForest,q/3.4).rgb, tr=texture2D(uTRock,q/5.).rgb, td=texture2D(uTDirt,q/4.).rgb;
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        cc=mix(cc,tr*vec3(0.8,0.8,0.68),max(b.a,smoothstep(0.6,0.4,n.y)));
        cc=mix(cc,mix(td,vec3(0.16,0.14,0.11),0.5),b2.a*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        cc*=uTGain*(0.85+0.3*n2);
        c=mix(cc,c,vv); }`,
      // Altars (step 2): the Hidden Library's cave is in shadow under its lid (Eleven Altars' own cave shading, world.js; its
      // uCave is set to this island's cave by isle_marks.js)
      lit: `{ float cv=(1.-smoothstep(uCave.z*0.8,uCave.z,distance(vW.xz,uCave.xy)))*step(vW.y,uCave.w);
        col=mix(col,c*vec3(0.25,0.32,0.5)*0.5+vec3(0.02,0.05,0.08)*vnoise(vW.xz*0.7+vW.y),cv*0.9); }`,
    },
    spawn(world) { return { x: data.spawn.x, z: data.spawn.z, yaw: Math.atan2(data.spawn.lookX - data.spawn.x, data.spawn.lookZ - data.spawn.z) }; },
    // no tree on a kept spot (the region kit's sites do the rest)
    tree(world, x, z) { for (const t of keep) if (Math.hypot(x - t.x, z - t.z) < t.r + 4) return false; return true; },
    // which tree: Eleven Altars' valley's own rule (world.js), in its own metres, with Coven's Look A trees for its kinds
    species(world, x, z, sp, w, sd, R) {
      const e = world.edgeAt(x, z), X = x * k, Z = z * k * flip, h = world.h(x, z), s = () => (R() < 0.5 ? '0' : '1');
      if (OLD_TREES) return sp;
      if (e < 1.0) {
        if (e > 0.8 || (h - V.lift) * k > 45) return 'c_fir' + s();                      // the rim and the high ground: pines
        if (lakeD(x, z) < 1.5 && R() < 0.65) return 'willow';                            // its lantern willows round the lake
        if (noise(X * 0.006 + 200, Z * 0.006 - 50) > 0.66 && R() < 0.6) return 'cap';     // its giant glowcaps in the glades
        return (noise(X * 0.01 - 70, Z * 0.01) > 0.58 ? 'c_birch' : 'c_oak') + s();
      }
      // outside the rim: the map's woods. Altars (Claude's call): the bare thorny trees stand where the island meets the
      // sea wind, near the cliffs and the shore; firs on the pine ground and the high slopes, oaks and birches elsewhere
      if (sd < 45 && R() < 0.45) return 'c_thorn' + s();
      if (w.pine > 0.5 || (h - V.lift) * k > 140) return (R() < 0.85 ? 'c_fir' : 'c_birch') + s();
      return (R() < 0.22 ? 'c_fir' : R() < 0.75 ? 'c_oak' : 'c_birch') + s();
    },
    kinds: (Q2) => covenTreeKinds(Q2),
    // no wall of trees: the sea is the edge. Altars: the region kit puts lilies and reeds along every shore; here they
    // stay where Eleven Altars' valley has them, at its lake and ponds, not on the sea
    scatter(world, K) {
      for (const n of ['lily', 'reed']) K[n].items = K[n].items.filter(t => world.edgeAt(t[0], t[2]) < 0.97);
      // Altars: no rock or bush stuck on a cliff face (on the map's steepest sea cliffs they stood out from the wall)
      for (const n of ['rock', 'bush', 'crystal']) K[n].items = K[n].items.filter(t => world.slopeAt(t[0], t[2]) < 1.3);
      for (const n in K) if (n !== 'lily') K[n].items = K[n].items.filter(t => !keep.some(s => Math.hypot(t[0] - s.x, t[2] - s.z) < s.r + (TREEISH(n) ? 4 : 1.5)));
    },
    // Altars (step 2): no grass or flowers through the landmarks' floors (Eleven Altars' NOGRASS, full size) or the cave's
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      let k = 1; for (const c of NOGRASS) { const d = Math.hypot(x - c.x, z - c.z); if (d < c.r + 1.2) k *= smooth(c.r - 0.3, c.r + 1.2, d); }
      if (k < 1) { BM[o] *= k; BM[o + 2] *= k; }
    },
    scatterLabel: 'the island',
    where(world, p) {
      const e = world.edgeAt(p.x, p.z);
      if (world.wallDist(p.x, p.z) < 40 && world.h(p.x, p.z) < world.wlAt(p.x, p.z)) return 'The sea';
      return e < 0.82 ? 'The Moonwood' : e < 1.02 ? 'The Moonwood’s rim' : 'Home Isle';
    },
  };
}
