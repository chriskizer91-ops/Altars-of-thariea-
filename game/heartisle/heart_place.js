// The Heartisle as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its
// regions use to say how a land looks and what grows on it. Made from Home Isle's isle_place.js (Home Isle's look:
// Coven's painted ground, Look A trees) with Eleven Altars' own rules for the Heartisle (regions/places/heartisle.js and
// edges/places.js), at one third where the land is a third. Here:
//   - the ground: Coven's own painted ground, as on Home Isle; the great hall's floor bare flagstones, the old road gravel
//     and bare stone (Eleven Altars' paint, unchanged)
//   - the sea round the island (the island's water is the sea: region.js data.island): shelving from the shingle, deeper
//     toward the race, and along the drowned causeway its bed the sunken spit a little over a metre down, so the stones
//     lie awash (Eleven Altars' bowl, its depths a third: the land's heights are a third)
//   - its wall on foot (Eleven Altars, regions.md and edges/places.js): the sea itself. The shore shape deepens the water
//     toward the frame's edge ('shore', 0.9 to 0.99), and currents too strong to swim walk a swimmer back to the island
//     (heart_play.js: the region's own push at its edge, worded as the current)
//   - open grass, a few wind-bent trees in the hollows: Eleven Altars' tree count (0.28) and kinds (oak and birch, no
//     caps or willows), with Coven's Look A oaks and birches for them, and Look A's bare thorny trees on the shingle's
//     edge where the sea wind is (Home Isle's call, kept)
//   - Hearthstone Keep, full size (heart_keep.js), and its solid stone and floors
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { keepKinds, keepScatter, keepCollide, keepWhere, roadAt, KEEP } from './heart_keep.js';
import { keepSite } from './heart_layout.js';
import { gradeShader, gradeStone, fixNormals } from './heart_look.js';

const TREEISH = (n) => /^c_/.test(n) || ['oak', 'birch', 'willow', 'pine', 'cap', 'rock'].includes(n);
export function heartPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k;
  return {
    // Eleven Altars' wall for the Heartisle (edges/places.js): the shore's shape. Its sea stacks are left out (their baked
    // model is another 1 MB; a call he can overrule) and its current is heart_play.js's push.
    walls: [{ shape: 'shore', from: 0.9, to: 0.99 }],
    // the Hearthsea: deep, dark blue-green, with a lot of the night sky in it (Eleven Altars' own)
    water: { deep: [0.006, 0.03, 0.05], sky: 0.3, murk: 0.15 },
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain;',
      // Home Isle's (isle_place.js), unchanged: Coven's painted ground; beaches keep Eleven Altars' sand; the bare stone of
      // the hall's floor and the road (b2.g) shows Coven's dirt and rock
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
    },
    spawn(world) { return { x: data.spawn.x, z: data.spawn.z, yaw: Math.atan2(data.spawn.lookX - data.spawn.x, data.spawn.lookZ - data.spawn.z) }; },
    // the sea round the island (Eleven Altars' bowl; depths a third, distances in this land's metres seen at full size)
    bowl(world, x, z, d) {
      const D = d / k, r = roadAt(world, x, z);
      const open = (Math.min(14, 0.4 + D * 0.07 + D * D * 0.0004) + fbm(x * 0.15, z * 0.15, 2) * 0.4 * smooth(2, 10, D)) * k + 0.35;
      if (r && r.drowned) { const kk = 1 - smooth(r.w * 0.5 + 4, r.w * 0.5 + 26, r.d); return open * (1 - kk) + (1.15 + 0.25 * fbm(x * 0.2, z * 0.2, 2)) * kk; }
      return open;
    },
    // the old road up from the shore to the gate, on the map's own slope (Eleven Altars' ground, unchanged)
    ground(world, x, z, h, L, sd, w) {
      const r = roadAt(world, x, z); if (!r || r.drowned) return h;
      const kk = 1 - smooth(r.w * 0.5, r.w * 0.5 + 5, r.d);
      return kk > 0 ? h * (1 - kk) + (world.mapH(x, z) * 0.5 + r.y * 0.5 + 0.12) * kk : h;
    },
    grassK: () => 0.94,
    // Eleven Altars' paint: the great hall's floor old flagstones, bare; the road's paving gravel and bare stone
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      const S = keepSite(world); if (S) { const d = Math.hypot(x - S.x, z - S.z); if (d < 21) { const kk = 1 - smooth(18.5, 21, d); BM[o] *= 1 - kk; BM[o + 2] *= 1 - kk; BM[o + 3] = Math.max(BM[o + 3], 255 * kk * 0.85); BM2[o + 1] = Math.max(BM2[o + 1], 255 * kk * 0.5 * (0.5 + 0.5 * noise(x * 0.4, z * 0.4))); } }
      const r = roadAt(world, x, z); if (!r || r.drowned) return;
      const kk = 1 - smooth(r.w * 0.5 - 0.5, r.w * 0.5 + 1.2, r.d);
      if (kk > 0) { BM[o] *= 1 - kk * 0.85; BM[o + 2] *= 1 - kk; BM2[o + 1] = Math.max(BM2[o + 1], 255 * kk * (0.6 + 0.4 * noise(x * 0.3, z * 0.3))); }
    },
    treeK: 0.28,
    // no tree on the road (12 m), in the keep (its ring and 12 m round it) or on the island's top
    tree(world, x, z, h) { const S = keepSite(world); if (S && Math.hypot(x - S.x, z - S.z) < 105 + 12 + 8) return false; return !roadAt(world, x, z, 12) && h < 150 * k + 3; },
    // which tree: Eleven Altars' rule (no caps or willows out here; oaks mostly), with Look A's trees for its kinds
    species(world, x, z, sp, w, sd, R) {
      if (OLD_TREES) return sp === 'cap' || sp === 'willow' ? (R() < 0.7 ? 'oak' : 'birch') : sp === 'pine' && R() < 0.6 ? 'oak' : sp;
      const s = () => (R() < 0.5 ? '0' : '1');
      if (sd < 15 && R() < 0.45) return 'c_thorn' + s();
      if (sp === 'pine' && R() >= 0.6) return 'c_fir' + s();
      return (sp === 'birch' || (sp !== 'oak' && R() >= 0.7) ? 'c_birch' : 'c_oak') + s();
    },
    treeScale(sp, R) { return 0.7 + R() * 0.35; },
    lilyK: 0, reedK: 0.25,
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
