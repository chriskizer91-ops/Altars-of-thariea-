// The Stormwall as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions
// use to say how a land looks and what grows on it. Made from Mirrormere's mere_place.js (itself from Home Isle's
// isle_place.js) and Eleven Altars' own place for this land (game/src/regions/places/stormwall.js), at one third:
//   - the ground is painted with Christopher's own Coven textures (meadow grass, forest floor, rock, and Coven's cliff
//     picture on the faces), exactly as Mirrormere's look passes left it (copied, not changed)
//   - the land side's cliffs: Eleven Altars' own rule (places/stormwall.js ground): from where its wall kit's cliff starts
//     (edgeD 0.88) the ground climbs sheer to the headlands' height, with buttresses, bays, peaks, notches, ribs and
//     sheeting ledges. Its heights and lengths are a third here (its noise is read in its own full-size metres, so the
//     pattern lies on the land as it does there); which side of the border is land and which is sea is its own side()
//   - its paint: shingle in the coves, sea heath and bare rock on the high ground (heights a third)
//   - what grows: its own rule (a quarter of the region kit's trees, the odd pine and birch in the coves' shelter, none
//     above 260 m there, 87 m here), with Coven's Look A firs and birches standing in for its pines and birches
//   - its coast kit (kits/coast): the shingle banks in the coves and a few sea stacks out in the coves, and the wall
//     kit's sea stacks along the sea side of the border (edges/places.js stormwall: every 34 m). Left out for the page's
//     size: its baked sea-cliff pieces (1.9 MB) and the land side's rock-face pieces (0.8 MB); the faces are painted
//     with Coven's cliff picture instead (Mirrormere's look)
// Altars: everything here is new for the Stormwall unless it says it is Mirrormere's, Home Isle's or Eleven Altars'.
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import MTEX from './storm_tex.js';      // Coven's cliff picture (tools/mirrormere/make_tex.py, written to the Stormwall's work folder)
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, fbm, smooth } from 'ea/noise.js';
import { WALL } from 'ea/regions/region.js';
import { rockLODs } from 'ea/geo.js';
import { bakedKind } from 'ea/kits/fen/index.js';
import { PLACES } from 'ea/edges/places.js';
import SHINGLE from 'ea/kits/bake/shingle.baked.js';
import SEASTACK from 'ea/edges/bake/seastack.baked.js';

// Mirrormere's look numbers (its look passes), unchanged
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };
const CLIFF = PLACES.stormwall.walls.find(L => L.shape === 'cliff');      // { from: 0.88, to: 1.0, height: 260 } (full size)
const STACKS = PLACES.stormwall.walls.find(L => L.piece === 'seastack');   // { from: 0.99, to: 1.08, every: 34 }

// Eleven Altars' side() (regions/places/stormwall.js), copied: which side of the border a spot is nearest, 1 the land
// side, 0 the sea side, from the cut's ground kinds along the border (smoothed along it), on a 16 m grid over the frame.
// Altars: its 30 m look round each border point is a third here (10 m), as the cut's grid is
export function side(world, x, z, want) {
  if (!world._side) {
    const k = world.D.scale.k, B = world.D.border, n = B.length, C = world.D.coarse, o = 30 * k, raw = B.map(([bx, bz]) => {
      let s = 0, c = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = Math.round((bx + a * o - C.x0) / C.step), j = Math.round((C.z0 - (bz + b * o)) / C.step); if (i < 0 || j < 0 || i >= C.n || j >= C.n) continue; s += C.k[j * C.n + i] === '2' ? 0 : 1; c++; }
      return c ? s / c : 1; });
    const sm = raw.map((_, i) => { let s = 0; for (let q = -2; q <= 2; q++) s += raw[(i + q + n) % n]; return s / 5; });
    const G = 16, N = Math.ceil(world.SIZE / G) + 1, F = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = -world.HALF + i * G, pz = -world.HALF + j * G; let bd = 1e18, bs = 1;
      for (let q = 0; q < n; q++) { const [ax, az] = B[q], [cx, cz] = B[(q + 1) % n], vx = cx - ax, vz = cz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1))), dx = px - ax - vx * t, dz = pz - az - vz * t, d2 = dx * dx + dz * dz;
        if (d2 < bd) { bd = d2; bs = sm[q] * (1 - t) + sm[(q + 1) % n] * t; } }
      F[j * N + i] = bs; }
    world._side = { G, N, F };
  }
  const { G, N, F } = world._side, gx = Math.min(N - 1.001, Math.max(0, (x + world.HALF) / G)), gz = Math.min(N - 1.001, Math.max(0, (z + world.HALF) / G)), i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j;
  const v = (F[j * N + i] * (1 - fx) + F[j * N + i + 1] * fx) * (1 - fz) + (F[(j + 1) * N + i] * (1 - fx) + F[(j + 1) * N + i + 1] * fx) * fz;
  return want === 'sea' ? 1 - v : v;
}
// which way is the water from (x, z) (kits/coast/index.js toWater, copied: it is not let out)
function toWater(world, x, z) { const e = 3, gx = world.shoreAt(x + e, z) - world.shoreAt(x - e, z), gz = world.shoreAt(x, z + e) - world.shoreAt(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; }

export function stormPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  const third = (m) => m * k;
  return {
    // Mirrormere's terrain look (mere_place.js, after its three look passes), copied unchanged: Coven's own painted ground,
    // its cliff picture laid from the side on the faces, the layered stone, the damp rock at the water line, moss on ledges
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 },
        uTCliff: { value: tex(MTEX.cliff) }, uRockK: { value: LOOK.rockK }, uFarPine: { value: new THREE.Vector4(...LOOK.farPine) } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain; uniform sampler2D uTCliff; uniform float uRockK; uniform vec4 uFarPine; float mFace; float mFar; float mHol; vec3 mN;',
      glsl: `{ float vv=vivAt(vW.xz); vec2 q=vW.xz; float dc=distance(vW,uCam);
        vec2 an=abs(n.xz); an=an*an; an=an*an; an/=an.x+an.y+1e-5;      // which way the ground faces, sharply (for pictures laid from the side)
        // (pass 2) steep banks of grass and forest floor: their pictures are laid from the side too, not from above (from above
        // they stretched into a smear down every bank). Only near: far off a bank is too small on the screen to smear
        float st=smoothstep(0.9,0.74,n.y)*(1.-smoothstep(70.,110.,dc));
        vec3 tg=vec3(0.), tf=vec3(0.);
        if(st<0.999){ tg=mix(texture2D(uTGrass,q/4.).rgb,texture2D(uTGrass,q/17.+0.37).rgb,0.4); tf=texture2D(uTForest,q/3.4).rgb; }
        if(st>0.001){ vec2 ux=vec2(vW.z,vW.y), uz=vec2(vW.x,vW.y);
          tg=mix(tg,texture2D(uTGrass,ux/4.).rgb*an.x+texture2D(uTGrass,uz/4.).rgb*an.y,st);
          tf=mix(tf,texture2D(uTForest,ux/3.4).rgb*an.x+texture2D(uTForest,uz/3.4).rgb*an.y,st); }
        tg*=vec3(0.9,1.0,0.72);
        vec3 td=b2.a>0.003?texture2D(uTDirt,q/4.).rgb:vec3(0.);
        vec3 cc=mix(tg,tf,smoothstep(0.25,0.85,b.g));
        // the slope over 12 m (the land's own heights): far off the rock follows it, not each small step of the ground
        // (pass 2: from 18 m to 60 m, not 25 to 90: between them the ledges still showed as stripes)
        mN=n; mHol=0.; mFar=smoothstep(18.,60.,dc);
        if(n.y<0.92){ vec2 e=vec2(6.,0.); vec4 hq=vec4(texture2D(uH,hmUV(q+e.xy)).r,texture2D(uH,hmUV(q-e.xy)).r,texture2D(uH,hmUV(q+e.yx)).r,texture2D(uH,hmUV(q-e.yx)).r);
          mN=normalize(vec3(hq.y-hq.x,12.,hq.w-hq.z)); mHol=dot(hq,vec4(0.25))-vW.y; }
        float face=mix(smoothstep(0.84,0.58,n.y),smoothstep(0.78,0.5,mN.y),mFar); mFace=face;     // 0 on ledges and slopes, 1 on a face (pass 2: near, steep banks of earth turn to rock sooner: their grass smeared)
        float rk=max(b.a,face);
        if(rk>0.003){
          vec3 tr=texture2D(uTRock,q/5.).rgb*vec3(0.78,0.8,0.74);           // mossy rock seen from above (pass 2: less warm: lit by the moon it read tan)
          float sy=vW.y+(vnoise(q*0.021)-0.5)*7.;                          // the layers' height, bent a little
          // along the face: (pass 2) each pattern below is worked out along x and along z and blended by which way the face
          // turns. Pass 1 used one blended number (x and z weighted), which jumped wherever the face turned a little: thin
          // dark lines along the land's triangles
          float hs=vW.x+vW.z;
          float side=max(smoothstep(0.,0.5,face),st);
          if(side>0.003){
            float wp=(vnoise(q*0.045+vW.y*0.02)-0.5)*4.;                   // bends the picture so a 60 m face does not repeat
            vec3 cf=texture2D(uTCliff,vec2(vW.z+wp,vW.y)/7.).rgb*an.x+texture2D(uTCliff,vec2(vW.x+wp,vW.y)/7.).rgb*an.y;
            // (pass 2) the same picture at a second, larger size, shifted, mixed in: the two sizes do not repeat together, so a
            // 50 m face no longer shows the same rows over and over; and a much larger, soft pattern (made of
            // soft noise, no picture read) gives the face its big shapes, lighter and darker over 10 to 40 m
            vec2 o2=vec2(0.37,0.61)+wp*0.01;
            cf=mix(cf,texture2D(uTCliff,vec2(vW.z,vW.y)/19.+o2).rgb*an.x+texture2D(uTCliff,vec2(vW.x,vW.y)/19.+o2).rgb*an.y,0.32);
            cf*=min(0.62+1.3*(vnoise(vec2(vW.z*0.045,vW.y*0.06)+3.7)*an.x+vnoise(vec2(vW.x*0.045,vW.y*0.06)+3.7)*an.y)*(vnoise(vec2(vW.z*0.017,vW.y*0.025)+8.1)*an.x+vnoise(vec2(vW.x*0.017,vW.y*0.025)+8.1)*an.y),1.5);
            // (pass 2) its brightest dabs (small white dashes on the ledges) taken down to a pale grey
            float lc=dot(cf,vec3(0.3,0.5,0.2)); if(lc>0.075){ float l2=0.075+(lc-0.075)*0.4; cf=mix(cf*l2/lc,vec3(l2),smoothstep(0.075,0.15,lc)*0.5); }
            tr=mix(tr,cf,side); }   // from the side as soon as the ground turns steep (from above it smeared)
          tr=mix(vec3(dot(tr,vec3(0.3,0.5,0.2))),tr,0.3);                       // Coven's rock pictures are painted violet-blue: greyer here, as stone
          // (pass 2) the layers, the colour across a face and the stains stronger, and big bands across a wide face
          float layer=vnoise(vec2(sy*0.45,1.7))*0.65+vnoise(vec2(sy*1.9,5.3))*0.35, band=vnoise(vec2(sy*0.09+hs*0.003,7.1));
          float warm=smoothstep(0.2,0.8,vnoise(vec2(sy*0.06+hs*0.008,hs*0.003)+9.));
          tr*=mix(vec3(0.85,0.89,1.0),vec3(1.12,0.99,0.84),warm)*(0.52+0.95*layer)*(0.7+0.6*band);     // layers, and a slow change of colour across a face
          tr*=1.-0.55*smoothstep(0.55,0.85,vnoise(vec2(vW.z*0.08,sy*0.012))*an.x+vnoise(vec2(vW.x*0.08,sy*0.012)+4.4)*an.y)*face;      // dark stains running down the faces
          float damp=1.-smoothstep(wl+0.3,wl+2.+1.6*(vnoise(vec2(vW.z*0.21,3.))*an.x+vnoise(vec2(vW.x*0.21,3.))*an.y),vW.y);
          tr=mix(tr,tr*vec3(0.36,0.42,0.36),damp);                                  // damp rock at the water line
          float ledge=smoothstep(0.42,0.82,n.y)*smoothstep(0.3,0.62,vnoise(q*0.35+vW.y*0.25))*(1.-damp)*(1.-mFar);
          vec3 moss=mix(tf,tg,0.45);
          tr=mix(tr,moss*vec3(0.95,1.08,0.82)/uRockK,ledge*0.9);      // moss and grass on the ledges (pass 2: their pictures are already from the side when steep)
          cc=mix(cc,tr*uRockK,rk); }
        // sand and gravel: darker than Home Isle's (it shone pink at dusk). (pass 2) and only where the ground is near flat: the
        // region kit's sand reached up the banks of the south shore, which read pinkish lilac across the lake
        float sa=b2.a*smoothstep(0.72,0.9,mN.y);
        cc=mix(cc,mix(vec3(dot(td,vec3(0.3,0.5,0.2)))*0.5,vec3(0.075,0.072,0.07),0.5),sa*0.85);
        cc=mix(cc,cc*0.4,b2.r*0.55);
        cc=mix(cc,vec3(0.02,0.018,0.016),1.-smoothstep(wl-0.3,wl+0.9,vW.y));
        cc*=uTGain*(0.85+0.3*n2);
        cc=mix(cc,uFarPine.rgb,smoothstep(60.,240.,dc)*uFarPine.a*max(smoothstep(0.2,0.7,b.g),0.85)*(1.-0.6*smoothstep(0.6,0.42,mN.y))*(1.-0.5*sa));
        cc*=1.-0.35*smoothstep(110.,400.,dc)*rk;      // far rock darker (across the lake it read as pale walls)   // far: the forest en masse
        c=mix(cc,c,vv); }`,
      lit: `{ float flt=smoothstep(0.82,0.95,n.y);
        col-=pow(max(dot(reflect(-uMoonDir,n),v),0.),24.)*vec3(0.5,0.5,0.7)*wet*0.6*(1.-0.5*flt);     // the wet sheen: none on slopes and faces, half on near-flat wet ground (see above)
        if(mFar>0.001){ vec3 nl=normalize(mix(n,mN,mFar*0.85)); col=mix(col,c*(hemi(nl)*2.2+MOON*max(dot(nl,uMoonDir),0.)*1.6),mFar); }   // far: lit by the slope over 12 m
        // (pass 2) far faces turned to the moon: the low moon lit them straight on and they stood pale against the dark slopes
        // above them; at a distance they are taken down (their light and shade kept, so their shape still shows)
        col*=1.-0.55*mFace*smoothstep(40.,220.,distance(vW,uCam))*smoothstep(0.05,0.55,dot(normalize(mix(n,mN,0.7)),uMoonDir));
        // (pass 2) sharp ridges near by (where the ground 6 m round is more than about a metre lower: the crease beside the
        // lodge, where its cut bank meets the bluff): the light follows the slope over 12 m a little, so the ridge reads as a
        // rounded bank instead of a hard seam. Only the light: the ground itself is not moved
        float rdg=smoothstep(0.6,2.5,-mHol)*(1.-mFar);
        if(rdg>0.001){ vec3 nl=normalize(mix(n,mN,0.75)); col=mix(col,c*(hemi(nl)*2.2+MOON*max(dot(nl,uMoonDir),0.)*1.6),rdg); }
        col*=mix(1.,clamp(1.-mHol*0.08,0.5,1.12),mFace); }`,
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

    // the water: Eleven Altars' own for this land (green-grey and cold, the sky in it at a glancing look)
    water: { deep: [0.012, 0.045, 0.055], sky: 0.3 },
    // Eleven Altars' cliffs on the land side (places/stormwall.js ground), at one third (see the header)
    ground(world, x, z, h) {
      const s = side(world, x, z, 'land'); if (s < 0.02) return h;
      const X = full.x(x), Z = full.z(z);
      const d = world.edgeD(x, z), wob = 0.035 * (fbm(X * 0.007, Z * 0.007, 3) - 0.1) + 0.012 * (noise(X * 0.03, Z * 0.03) - 0.5);
      const kk = smooth(CLIFF.from, CLIFF.from + (CLIFF.to - CLIFF.from) * 0.45, d + wob);
      if (kk <= 0) return h;
      const top = world.yTop || (world.yTop = world.D.yOffset + third(CLIFF.height + 140));
      const peak = Math.pow(1 - Math.abs(noise(X * 0.006 + 3, Z * 0.006) * 2 - 1), 3), notch = smooth(0.62, 0.8, noise(X * 0.011 - 5, Z * 0.011));
      const T = top + third(160 * peak - 90 * notch + 50 * fbm(X * 0.004, Z * 0.004, 3));
      const rib = (1 - Math.abs(noise(X * 0.045, Z * 0.045) * 2 - 1)) * third(14), ledge = (Math.floor(h / third(23)) - h / third(23)) * third(6);
      return Math.max(h, h + (T - h) * kk * s + (rib + ledge) * kk * (1 - kk) * 4 * s);
    },
    // Eleven Altars' paint for this land (places/stormwall.js paint): shingle in the coves, wind-bared rock on the high
    // ground (its 420 to 620 m a third here)
    paint(world, x, z, h, slope, sd, w, BM, BM2, o) {
      if (sd >= 0 && sd < 22 && slope < 0.35) { const g = (1 - smooth(10, 22, sd)) * (1 - smooth(0.2, 0.35, slope)); BM2[o + 1] = Math.max(BM2[o + 1], 255 * g); BM[o] *= 1 - g; BM[o + 2] *= 1 - g; }
      const X = full.x(x), Z = full.z(z), y0 = world.D.yOffset;
      const hi = smooth(y0 + third(420), y0 + third(620), h), bare = hi * 0.6 * smooth(0.45, 0.7, noise(X * 0.02, Z * 0.02));
      BM[o + 3] = Math.max(BM[o + 3], 255 * bare); BM[o] *= 1 - bare;
    },
    treeK: 0.25,
    tree(world, x, z, h) { return h < world.D.yOffset + third(260); },
    // its pines and birches (70 to 30), as Coven's Look A firs and birches
    species(W, x, z, sp, w, sd, R) {
      if (OLD_TREES) return R() < 0.7 ? 'pine' : 'birch';
      const s = R() < 0.5 ? '0' : '1';
      return (R() < 0.7 ? 'c_fir' : 'c_birch') + s;
    },
    kinds: (Q2) => [...covenTreeKinds(Q2),
      { name: 'scree', lods: rockLODs(77), dist: [Q2.smallD * 0.6, Q2.smallD * 1.3], h: 2, sink: 0.25 },
      bakedKind('shingle', SHINGLE, [Q2.smallD * 1.4, Q2.treeD[1] * 1.3], { h: 1.2, cap: [300, 1600] }),
      bakedKind('stack', SEASTACK, [Q2.treeD[0] * 4, Q2.treeD[2] * 2.4], { h: 42, cap: [12, 60] })],
    // its coast kit (kits/coast coastScatter: the shingle and the stacks in the coves, copied without its sea-cliff
    // pieces) and the wall kit's sea stacks along the sea side of the border; fallen stones at the feet of the faces
    scatter(W, K, R, { add, clear }) {
      const H0 = W.HALF, put = (kind, x, y, z, rot, s) => K[kind].items.push([x, y, z, rot, s]), taken = [], grow = { shingle: 0, stack: 0, wallStack: 0, scree: 0, fern: 0 };
      const free = (x, z, r) => !taken.some(t => Math.hypot(t[0] - x, t[1] - z) < r + t[2]);
      const cl = clear || (() => false);
      for (let z = -H0; z < H0; z += 5.5) for (let x = -H0; x < H0; x += 5.5) {
        const px = x + R() * 5.5, pz = z + R() * 5.5, sd = W.shoreAt(px, pz); if (sd < 2 || sd > 9 || W.wallDist(px, pz) < 18) continue;
        if (W.slopeAt(px, pz) > 0.3 || cl(px, pz, 6) || !free(px, pz, 2)) continue;
        if (R() > 0.65 * smooth(0.3, 0.55, noise(px * 0.01 + 4, pz * 0.01))) continue;
        const [wx, wz] = toWater(W, px, pz); put('shingle', px, W.h(px, pz) - 0.45, pz, Math.atan2(-wx, -wz) + (R() - 0.5) * 0.25, 0.8 + R() * 0.45); taken.push([px, pz, 3]); grow.shingle++;
      }
      // Altars: the coves' stacks a third as far out (its 28 to 90 m off the shore and 70 m from the border: 9 to 30 m and
      // 40 m here, never inside the wind's reach of the border), at its own sizes, five
      let n = 0;
      for (let q = 0; q < 4000 && n < 5; q++) {
        const px = (R() - 0.5) * 2 * H0, pz = (R() - 0.5) * 2 * H0, sd = W.shoreAt(px, pz);
        if (sd > -12 || sd < -40 || W.wallDist(px, pz) < 60 || !free(px, pz, 30)) continue;
        put('stack', px, W.h(px, pz) - 0.5, pz, R() * 6.283, 0.35 + 0.3 * R()); taken.push([px, pz, 25]); n++; grow.stack++;
      }
      // the wall kit's sea side: a stack every 34 m along the border where it runs through the sea, standing just outside it
      const B = W.D.border; let carry = 0;
      for (let i = 0; i < B.length; i++) {
        const [ax, az] = B[i], [bx, bz] = B[(i + 1) % B.length], L = Math.hypot(bx - ax, bz - az);
        for (let s = carry; s < L; s += STACKS.every) {
          const t = s / L, x0 = ax + (bx - ax) * t, z0 = az + (bz - az) * t; if (side(W, x0, z0, 'sea') < 0.6) continue;
          const nx = (bz - az) / L, nz = -(bx - ax) / L, out = (W.wallDist(x0 + nx, z0 + nz) < W.wallDist(x0, z0) ? 1 : -1) * (6 + R() * 14);
          const px = x0 + nx * out, pz = z0 + nz * out; if (W.h(px, pz) > W.WL - 2) continue;
          put('stack', px, W.h(px, pz) - 0.5, pz, R() * 6.283, 0.3 + 0.35 * R()); grow.wallStack++;
        }
        carry = (carry - L % STACKS.every + STACKS.every) % STACKS.every;
      }
      // Mirrormere's: fallen stones at the feet of the faces, ferns on the ledges (its look pass), on this coast
      const steepNear = (x, z) => { let m = 0; for (let a = 0; a < 6.28; a += 1.047) m = Math.max(m, W.slopeAt(x + Math.cos(a) * 4, z + Math.sin(a) * 4)); return m; };
      for (let z = -H0; z < H0; z += 3) for (let x = -H0; x < H0; x += 3) {
        const px = x + R() * 3, pz = z + R() * 3, sd = W.shoreAt(px, pz);
        if (sd < -3 || sd > 60 || W.wallDist(px, pz) < 40) continue;
        const h = W.h(px, pz), L = W.wlAt(px, pz), sl = W.slopeAt(px, pz), r = R();
        if (h < L + 0.2 && sd > -2.5 && r < 0.08 && steepNear(px, pz) > 1.3) { add('scree', px, pz, 0.35 + R() * 0.5); grow.scree++; continue; }
        if (h < L + 0.3) continue;
        if (sl > 0.45 && sl < 1.25 && r < 0.05) { add('fern', px, pz, 0.6 + R() * 0.7); grow.fern++; continue; }
        if (sl < 0.7 && r < 0.06 && steepNear(px, pz) > 1.4) { add('scree', px, pz, 0.4 + R() * 0.8); grow.scree++; }
      }
      // Home Isle's: no rock or bush stuck out of a face, nor hanging over a ledge
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const nm of ['rock', 'bush', 'crystal']) if (K[nm]) K[nm].items = K[nm].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      W.lookGrown = grow;
    },
    scatterLabel: 'the cliffs and coves',
    // Eleven Altars' names for where she is (places/stormwall.js where), heights a third
    where(world, p) {
      const sd = world.shoreAt(p.x, p.z), h = world.h(p.x, p.z);
      return sd < -2 ? 'In the sea' : sd < 22 ? 'On the shingle' : h > world.D.yOffset + third(300) ? 'High on the Stormwall' : 'On the cliffs';
    },
  };
}
