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
import TEX from './meadow_tex.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, smooth } from 'ea/noise.js';
import { WALL } from 'ea/regions/region.js';

export function merePlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  return {
    // Home Isle's: Coven's own painted ground (isle_place.js terrain, without its cave's shade)
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain;',
      glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz;
        vec3 tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4)*vec3(0.9,1.0,0.72);
        vec3 tf=texture2D(uTForest,q/3.4).rgb, tr=texture2D(uTRock,q/5.).rgb, td=texture2D(uTDirt,q/4.).rgb;
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        { vec3 an=abs(n); an/=an.x+an.y+an.z;                   // Altars (Mirrormere): the rock picture wrapped onto steep faces from the side, as well as from above
          tr=tr*an.y+texture2D(uTRock,vW.zy/5.).rgb*an.x+texture2D(uTRock,vW.xy/5.).rgb*an.z; }
        cc=mix(cc,tr*vec3(0.8,0.8,0.68),max(b.a,smoothstep(0.6,0.4,n.y)));
        cc=mix(cc,mix(td,vec3(0.16,0.14,0.11),0.5),b2.a*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        cc*=uTGain*(0.85+0.3*n2);
        c=mix(cc,c,vv); }`,
    },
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
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return sp;
      const X = full.x(x), Z = full.z(z), h = full.h(W.h(x, z)), wd = full.len(W.wallDist(x, z)), s = () => (R() < 0.5 ? '0' : '1');
      // Altars (Mirrormere): "by the water" is measured in real metres (22 m from the water, as there): the shore and the
      // trees are full size. Worked out at one third (7 m), only one willow stood on the whole lake's shore. And only on
      // the bank, under 4 m above the water: at one third 22 m from the water reaches over the low cliffs to their tops.
      if (sd < 22 && W.h(x, z) < W.wlAt(x, z) + 4 && R() < 0.55) return 'willow';
      if (w.pine > w.leafy || h > 140 || wd < 140) return (R() < 0.92 ? 'c_fir' : 'c_birch') + s();
      if (noise(X * 0.006 + 200, Z * 0.006 - 50) > 0.7 && R() < 0.35) return 'cap';
      return (noise(X * 0.01 - 70, Z * 0.01) > 0.55 ? 'c_birch' : 'c_oak') + s();
    },
    kinds: (Q2) => covenTreeKinds(Q2),
    scatter(W, K, R, { add }) {
      // the region kit's own wall on foot (region.js makeKinds, "the wall on foot"), unchanged but for Look A firs
      const WS = 3.4, H0 = W.HALF, fir = OLD_TREES ? 'pine' : null;
      for (let z = -H0; z < H0; z += WS) for (let x = -H0; x < H0; x += WS) {
        const px = x + R() * WS, pz = z + R() * WS, wd = W.wallDist(px, pz);
        if (wd > WALL.inner || wd < WALL.outer) continue;
        if (W.h(px, pz) < W.wlAt(px, pz) + 0.6 || W.shoreAt(px, pz) < 3) continue;
        const r = R(), kk = smooth(WALL.inner, WALL.stop + 6, wd);
        if (r < 0.62 * kk) add(fir || ('c_fir' + (R() < 0.5 ? '0' : '1')), px, pz, 0.8 + R() * 0.55);
        else if (r < 0.8 * kk) add('rock', px, pz, 0.9 + R() * 1.6);
        else if (r < 0.92 * kk) add('bush', px, pz, 0.8 + R() * 0.6);
      }
      // Home Isle's: no rock or bush stuck out of a cliff face. Altars (Mirrormere): nor hanging over a ledge's edge (the
      // ground under its footprint dropping away by more than its own size: on the lake's steep banks they floated)
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const n of ['rock', 'bush', 'crystal']) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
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
