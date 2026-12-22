// The Glass Desert, step 1: the land's own ground and what stands on it, at one third (Altars of Thariea, Dec 14, 2026).
//
// Eleven Altars' own Glass Desert place (game/src/regions/places/glass.js, read only) is used as it is for its look: the
// sand and glass shader on its sand photo, the dry tufts, its glass kit (glass dunes, the glass fields' shards, desert
// scrub, the wall of sandstorm seen at the edge: kits/glass/), its storm in the haze at the wall. What it does in metres is
// done here at one third, the way Mirrormere's land is (mere_place.js), so every slope keeps its steepness:
//   - its dunes (duneAt: ridges across the wind, 150 m apart, 4 to 10 m high) are read at the full-size spot and are a
//     third as high, so they lie 50 m apart and 1.3 to 3.3 m high; its glass (glassAt: long fused stretches) is read at the
//     full-size spot too, so the glass lies where Eleven Altars has it
//   - its fine ripples of sand (fbm at 0.05 a metre, a quarter metre) at a third
//   - its Old Burn (a crater of black glass 115 m across the middle, 15 m deep, a raised rim) is a PLACE, so it is kept
//     bigger than a third: half size (57.5 m out to the rim, 7.5 m deep, the rim 2.75 m), where Eleven Altars has it
//     (BURN at a third). A call he can overrule (OLD_BURN below)
// Coordinates here: x east, z SOUTH (Eleven Altars' file has z north): Eleven Altars' spot for (x, z) is (x * 3, -z * 3).
// The changes are marked "Altars (Glass Desert):".
import * as THREE from 'three';
import EAG from 'ea/regions/places/glass.js';
import { fbm, noise, smooth } from 'ea/noise.js';
import { glassScatter } from 'ea/kits/glass/index.js';
import { drySpawn } from 'ea/kits/dry/index.js';
import { mapTerrain } from '../shared/mapland.js';
import { mapPictures } from '../shared/map_tex.js';

const K = 1 / 3;
const WA = 0.35, WC = Math.cos(WA), WS = Math.sin(WA);            // Eleven Altars' wind the dunes lie across (its own z north)
// Altars (Glass Desert): the Old Burn here: Eleven Altars' spot at a third, half its size (a place, kept bigger than the land)
export const OLD_BURN = { k: 0.5, depth: 7.5, rim: 2.75 };
export const BURN = { x: 0, z: 0, r: 115 * OLD_BURN.k };          // x, z from the cut (glass_data.js burn), set by glassPlace()

// Eleven Altars' glassAt, read at its own full-size spot, with the Old Burn's black glass at this land's size
const glassAt0 = (X, Z) => smooth(0.58, 0.66, noise(X * 0.0032 + 41, Z * 0.0032 - 13) * 0.75 + fbm(X * 0.01, Z * 0.01, 2) * 0.35);
export function glassAt(x, z) { return Math.max(glassAt0(x / K, -z / K), 1 - smooth(BURN.r * 0.95, BURN.r * 1.35, Math.hypot(x - BURN.x, z - BURN.z))); }
// Eleven Altars' duneAt at its own spot, a third as high
function duneAt0(X, Z) {
  const u = X * WC + Z * WS, v = -X * WS + Z * WC;
  const ph = u / 150 + 0.9 * noise(v * 0.0035, u * 0.0016) + 0.25 * noise(v * 0.012, 7), f = ph - Math.floor(ph);
  const prof = f < 0.82 ? f / 0.82 : 1 - (f - 0.82) / 0.18;
  const amp = 4 + 6 * smooth(0.3, 0.7, noise(v * 0.004 + 3, u * 0.002));
  return (prof * prof * (3 - 2 * prof) - 0.5) * amp;
}
export const duneAt = (x, z) => duneAt0(x / K, -z / K) * K;
// the wind the dunes lie across, in this land's own turn (z south)
export const WIND_DIR = [WC, -WS];
// the Old Burn's bowl and rim, metres to add at (x, z)
export function burnAt(x, z) {
  const r = Math.hypot(x - BURN.x, z - BURN.z) / BURN.r;
  return r < 1.8 ? -OLD_BURN.depth * Math.max(0, 1 - r * r) + OLD_BURN.rim * Math.exp(-Math.pow((r - 1.02) / 0.16, 2)) * (0.8 + 0.4 * noise(x * 0.15, z * 0.15)) : 0;
}

export function glassPlace(data) {
  BURN.x = data.burn.x; BURN.z = data.burn.z;
  return {
    ...EAG,
    // Altars (Glass Desert): the far land is this land's own (glass_world.js, at a third); the region kit is not handed it
    farland: null,
    walls: [],
    // (Dec 21) the ground is the Tidemark map's, its own dunes and red mesas; only the Old Burn's crater is added
    ground(world, x, z, h) { return h + burnAt(x, z); },
    grassKind(w, x, z, h, slope) {
      const X = x / K, Z = -z / K;
      const clump = smooth(0.52, 0.68, noise(x * 0.42, z * 0.42) * 0.75 + noise(x * 1.3 + 7, z * 1.3) * 0.25), stand = smooth(0.3, 0.6, noise(X * 0.012 + 8, Z * 0.012));
      return (w.desert + w.mesa * 0.5) * 0.85 * (0.25 + 0.75 * stand) * clump * (1 - glassAt(x, z)) * (1 - smooth(0.3, 0.5, slope));
    },
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      const steep = smooth(0.5, 1.0, slope), g = glassAt(x, z) * w.desert * (1 - steep);
      BM[o + 1] = 0; BM[o + 2] = 0; BM[o + 3] = Math.max(steep, w.mesa * 0.8) * 255;
      BM2[o + 3] = Math.min(1, w.desert + w.sand) * 255; BM2[o + 1] = g * 255; BM2[o] = 0;
    },
    // (the browser check, Dec 14: Eleven Altars' glass terrain names its ripples' direction uWind, a vec2, and this game's
    // shared ground shader already has a uWind, the meadow's wind, a vec4 (ea_patches.mjs): two of one name stop the ground
    // compiling, so the desert's own is called uRipple here; the picture is the same)
    // (Dec 21: the sand and rock are the map's colours, shared/mapland.js; over them this land's own glass, its lines as
    // Eleven Altars drew them, and the ripples' glint)
    terrain: mapTerrain(mapPictures(), { shingle: false,
      uniforms: { uGround: EAG.terrain.uniforms.uGround, uBurn: { value: new THREE.Vector3(BURN.x, BURN.z, BURN.r) }, uRipple: { value: new THREE.Vector2(WIND_DIR[0], WIND_DIR[1]) } },
      decl: 'uniform sampler2D uGround; uniform vec3 uBurn; uniform vec2 uRipple; ',
      glsl: `{ float gl=b2.g; float u=dot(vW.xz,uRipple), vv=dot(vW.xz,vec2(-uRipple.y,uRipple.x));
        n=normalize(n+vec3(uRipple.x,0.,uRipple.y)*sin(u*2.9+vnoise(vec2(vv,u)*0.35)*5.)*(1.-fd)*(1.-gl)*b2.a*0.22);
        if(gl>0.003){ float hue=vnoise(vW.xz*0.0135+7.), burn=1.-smoothstep(uBurn.z*0.9,uBurn.z*1.3,distance(vW.xz,uBurn.xy));
          vec3 glc=mix(mix(vec3(0.012,0.04,0.028),vec3(0.06,0.035,0.01),smoothstep(0.35,0.65,hue)),vec3(0.02,0.02,0.026),smoothstep(0.7,0.9,hue));
          glc=mix(glc,vec3(0.006,0.005,0.008),burn); glc*=0.75+0.6*texture2D(uGround,vW.xz/6.7).b*(1.-fd*0.75); c=mix(c,glc,gl); } }`,
      lit: EAG.terrain.lit }),
    scatter: (world, Kd, R, f) => glassScatter(world, Kd, R, f, { glassAt, duneAt, wind: WIND_DIR, burn: (x, z) => 1.5 * (1 - smooth(BURN.r * 0.9, BURN.r * 1.5, Math.hypot(x - BURN.x, z - BURN.z))) }),
    // the start is set by the places (glass_marks.js: where Noi's ship lands, at the caravan town's ruin); this is only
    // the region kit's own pick until then (its dry start, a third as far round)
    spawn: world => drySpawn(world, { reach: 80, wall: 60, score: (x, z) => 2 * glassAt(x, z) }),
    where(world, p) {
      if (world.edgeD(p.x, p.z) > 0.9) return 'In the sandstorm';
      for (const t of world.placeNames || []) if (Math.hypot(p.x - t.x, p.z - t.z) < t.r) return t.name;
      if (Math.hypot(p.x - BURN.x, p.z - BURN.z) < BURN.r * 1.2) return 'The Old Burn';
      return glassAt(p.x, p.z) > 0.5 ? 'On the glass' : 'On the sand';
    },
  };
}
