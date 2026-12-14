// The Heartwood as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions
// use to say how a land looks and what grows on it. Made from Home Isle's isle_place.js and Mirrormere's mere_place.js, with
// Eleven Altars' own Heartwood place (game/src/regions/places/heartwood.js, read from its clone, used as it is) under it:
//   - Eleven Altars' Heartwood: its wall recipe on foot (ancient trunks shoulder to shoulder, briar between them, the old
//     town walls half swallowed: the edges' baked pieces, built by hw_world.js), its far land, its green lakes' colour,
//     its ruins (the walled town, the chapel, the fallen belfry, the lakeside houses: kits/ruins, solid to walk into), its
//     words for where you are, its many lilies, and its rule that the trees grew enormous here (oaks most of all)
//   - the ground is painted with Christopher's own Coven textures (meadow grass, forest floor, rock), as on Home Isle
//   - the start: Eleven Altars' own start search (region.js spawnSpot) at one third, as Mirrormere's; the page then moves
//     the witches to the landing (hw_layout.js), as Eleven Altars' chapter does
//   - trees: Coven's Look A trees stand in for Eleven Altars' oaks, pines and birches (its own willows and glowcaps stay),
//     planted by Eleven Altars' own rule (the region kit's, then the Heartwood's: in the leafy wood half the pines are oaks
//     and birches), worked out in its own full-size metres so the pattern lies on the land as it does there
// Altars: everything here is new for the Heartwood unless it says it is Home Isle's, Mirrormere's or Eleven Altars'.
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import PLACE from 'ea/regions/places/heartwood.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { ruinKinds } from 'ea/kits/ruins/index.js';
import { noise } from 'ea/noise.js';

// Altars (the Heartwood): the look's numbers, in one place. moss: how far the forest floor greens toward moss under the old
// trees (0 = Home Isle's floor); gain: Home Isle's ground brightness
export const LOOK = { moss: 0.35, gain: 4.0 };

export function heartPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  return {
    ...PLACE,
    // Home Isle's: Coven's own painted ground (isle_place.js terrain, without its cave's shade). Altars (the Heartwood): the
    // forest floor a little mossier under the old trees (LOOK.moss)
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: LOOK.gain } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain;',
      glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz;
        vec3 tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4)*vec3(0.9,1.0,0.72);
        vec3 tf=texture2D(uTForest,q/3.4).rgb, tr=texture2D(uTRock,q/5.).rgb, td=texture2D(uTDirt,q/4.).rgb;
        tf=mix(tf,tf*vec3(0.78,1.05,0.7),${LOOK.moss.toFixed(2)}*smoothstep(0.3,0.9,b.g));      /* Altars (the Heartwood): moss under the old trees */
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        cc=mix(cc,tr*vec3(0.8,0.8,0.68),max(b.a,smoothstep(0.6,0.4,n.y)));
        cc=mix(cc,mix(td,vec3(0.16,0.14,0.11),0.5),b2.a*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        cc*=uTGain*(0.85+0.3*n2);
        c=mix(cc,c,vv); }`,
    },
    // Eleven Altars' own start search (region.js spawnSpot), at one third (Mirrormere's mere_place.js spawn, unchanged): its
    // search reaches 260 m round the cut's start there, 260 / 3 here; "6 to 30 m from the water and 60 m in from the wall"
    // stay as they are (the ground she stands on is full size)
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
    // which tree: the region kit's own rule (region.js makeKinds) and then the Heartwood's own (places/heartwood.js species:
    // where the wood is leafy, half the pines are oaks and birches), in Eleven Altars' own metres, with Look A trees
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return PLACE.species(W, x, z, sp, w, sd, R);
      const X = full.x(x), Z = full.z(z), h = full.h(W.h(x, z)), wd = full.len(W.wallDist(x, z)), s = () => (R() < 0.5 ? '0' : '1');
      // (Mirrormere's): "by the water" in real metres, and only on the bank (under 4 m above the water)
      if (sd < 22 && W.h(x, z) < W.wlAt(x, z) + 4 && R() < 0.55) return 'willow';
      let t;
      if (w.pine > w.leafy || h > 140 || wd < 140) t = R() < 0.92 ? 'pine' : 'birch';
      else if (noise(X * 0.006 + 200, Z * 0.006 - 50) > 0.7 && R() < 0.35) return 'cap';
      else t = noise(X * 0.01 - 70, Z * 0.01) > 0.55 ? 'birch' : 'oak';
      if (t === 'pine' && w.leafy > 0.35 && R() < 0.5) t = R() < 0.6 ? 'oak' : 'birch';      // Eleven Altars' Heartwood rule
      return ({ pine: 'c_fir', oak: 'c_oak', birch: 'c_birch' })[t] + s();
    },
    // Eleven Altars' Heartwood: the trees grew enormous (oaks most of all), by its own numbers, for Coven's trees too
    treeScale(sp, R) { return /oak/.test(sp) ? 1.35 + R() * 0.5 : /fir|pine/.test(sp) ? 1.15 + R() * 0.3 : 1.1 + R() * 0.25; },
    kinds: (Q2) => [...covenTreeKinds(Q2), ...ruinKinds(Q2)],
    scatter(W, K, R, f) {
      PLACE.scatter(W, K, R, f);      // Eleven Altars' ruins at the four sites
      // Home Isle's: no rock or bush stuck out of a cliff face. Mirrormere's: nor hanging over a ledge's edge
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      // Altars (the Heartwood): nothing grows inside a ruined house's walls (at one third the sites' own clearing, made for a
      // full-size land, reaches a little less far round them)
      const H = (W.ruins && W.ruins.houses) || [];
      for (const n in K) if (!/^ruin|^townwall$/.test(n) && n !== 'lily' && n !== 'reed') K[n].items = K[n].items.filter(t => H.every(h => Math.hypot(t[0] - h.x, t[2] - h.z) > 8.5 * h.s));
    },
    scatterLabel: 'the old towns',
  };
}
