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
import MTEX from './mere_tex.js';      // Altars (Mirrormere, look pass): Coven's cliff picture (tools/mirrormere/make_tex.py)
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, smooth } from 'ea/noise.js';
import { WALL } from 'ea/regions/region.js';
import { rockLODs } from 'ea/geo.js';      // Altars (Mirrormere, look pass): Eleven Altars' own rock, as rubble

// Altars (Mirrormere, look pass): the look's numbers, in one place. rockK: how bright rock is painted against Home Isle's
// ground (1 = as Home Isle). farPine: the colour the forest floor takes far off, and how much (a).
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };

export function merePlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k, WL0 = data.scale.eaWL;
  const full = { len: (m) => m / k, h: (h) => (h - WL0) / k + WL0, x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north)
  return {
    // Home Isle's: Coven's own painted ground (isle_place.js terrain, without its cave's shade).
    // Altars (Mirrormere, look pass, Dec 12): this crater is mostly steep rock, which Home Isle's ground was not made for.
    // What changed here, and why (each piece is costed in docs/mirrormere/look-1/REPORT.md):
    //   - rock faces wear Coven's own cliff picture ("Grey rock cliff face", the one Coven lays on its cliffs), laid from
    //     the side only and blended sharply by which way the face turns, so it is never smeared down a slope; the mossy
    //     rock picture stays for rock seen from above (outcrops, ledge tops). Flat ground reads one rock picture, not three
    //   - the stone is layered: bands that follow the height (bent a little, so they are not ruled lines), a slow change
    //     of colour across a face, dark stains running down, damp dark rock at the water line, moss and grass on every
    //     ledge where the face turns flatter
    //   - rock is painted darker than Home Isle's ground (uRockK): Home Isle's brightness (uTGain) was set for grass on
    //     flat ground; on a face turned toward the low moon the same brightness went past white (the pale streaks)
    //   - far off, the forest floor under the pines darkens toward the pines' own colour (seen from across the lake the
    //     slope reads as forest, not as pale ground with trees hanging on it)
    //   - the slope over 12 m is read from the land's own heights (four reads, only where the ground is not near flat);
    //     from 25 m out to 90 m, the rock and the light follow it instead of each small step, so a ledged slope seen
    //     across the lake no longer reads as stripes of rock and moss; close up each ledge still shows
    //   - sand and gravel at the beaches darker (painted at Home Isle's brightness they shone pink at dusk)
    //   - lit (after the light): the region kit's wet sheen (a shine of the moon off wet banks and stream beds) is kept to
    //     near-flat ground, at half its strength (on the wet beach it shone white). On the faces the stream beds run down the gullies, and the sheen threw the moon down at anyone
    //     below: long pale streaks down every face turned toward the moon, brightest seen from the water. That was their
    //     cause. And hollows between the rock's ribs are darker, ribs a little lighter (from the same four height reads)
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
    // Altars (Mirrormere, look pass): one more kind, 'scree': Eleven Altars' own rock model as small fallen stones at the
    // feet of the rock faces. It is not solid (the witches walk and swim through it, as through ferns), so no way round
    // the lake is blocked by it; it is drawn only near (the ferns' distances, a little further).
    kinds: (Q2) => [...covenTreeKinds(Q2), { name: 'scree', lods: rockLODs(77), dist: [Q2.smallD * 0.6, Q2.smallD * 1.3], h: 2, sink: 0.25 }],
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
      // Altars (Mirrormere, look pass, Dec 12): the lake's own plants where the ground allows. At one third most of the shore
      // is a low cliff and the region kit's rule (made for full-size gentle banks) left the few gentle shores nearly bare.
      // Only what this land already grows (Eleven Altars' reeds, lilies, violet willows, ferns, glowcap clusters) and its
      // own rock, placed by the ground itself:
      //   - reed beds thicker along gentle shores (under 1 in 2.5), from the shallows onto the bank
      //   - lilies in the still shallows off those shores (2 to 14 m out)
      //   - violet willows on low gentle banks (2 to 12 m from the water, under 3.5 m above it), a few to each bank
      //   - ferns on the cliffs' ledges and along their tops and feet, and small glowcap clusters along the gentle shores
      //   - fallen stones ('scree') at the feet of the faces, on the bank and just under the water's edge
      const T0 = performance.now();
      const steepNear = (x, z) => { let m = 0; for (let a = 0; a < 6.28; a += 1.047) m = Math.max(m, W.slopeAt(x + Math.cos(a) * 4, z + Math.sin(a) * 4)); return m; };
      const grow = { reed: 0, lily: 0, willow: 0, fern: 0, shroom: 0, scree: 0 };
      for (let z = -H0; z < H0; z += 2.2) for (let x = -H0; x < H0; x += 2.2) {
        const px = x + R() * 2.2, pz = z + R() * 2.2, sd = W.shoreAt(px, pz);
        if (sd < -15 || sd > 40 || W.wallDist(px, pz) < 50) continue;
        const L = W.wlAt(px, pz), h = W.h(px, pz), sl = W.slopeAt(px, pz), r = R();
        const patch = smooth(0.35, 0.6, noise(px * 0.05 + 31, pz * 0.05 - 7));
        if (sd < 0) {
          if (sd > -3 && sl < 0.4 && r < 0.45 * patch) { K.reed.items.push([px, Math.max(h, L - 0.6), pz, R() * 6.28, 0.7 + R() * 0.6]); grow.reed++; }
          else if (sd < -2 && sd > -14 && steepNear(px, pz) < 0.6 && r < 0.05 * patch + 0.008) { K.lily.items.push([px, L, pz, R() * 6.28, 0.8 + R() * 0.5]); grow.lily++; }
          else if (sd > -2.5 && r < 0.10 && steepNear(px, pz) > 1.3) { add('scree', px, pz, 0.35 + R() * 0.5); grow.scree++; }
          continue;
        }
        if (h < L + 0.3) continue;
        if (sd < 2.5 && sl < 0.4) { if (r < 0.5 * patch) { K.reed.items.push([px, h, pz, R() * 6.28, 0.7 + R() * 0.6]); grow.reed++; } continue; }
        if (sl < 0.6 && sd < 25 && r < 0.03) { add('shroom', px, pz, 0.8 + R() * 0.9); grow.shroom++; continue; }
        if (sl > 0.45 && sl < 1.25 && r < 0.22 * (0.4 + patch)) { add('fern', px, pz, 0.6 + R() * 0.7); grow.fern++; continue; }
        if (sl < 0.7 && r < 0.12 && steepNear(px, pz) > 1.4) { add('scree', px, pz, 0.4 + R() * 0.8); grow.scree++; }
      }
      for (let z = -H0; z < H0; z += 9) for (let x = -H0; x < H0; x += 9) {
        const px = x + R() * 9, pz = z + R() * 9, sd = W.shoreAt(px, pz), h = W.h(px, pz), L = W.wlAt(px, pz);
        if (sd < 2 || sd > 14 || h > L + 4 || h < L + 0.4 || W.slopeAt(px, pz) > 0.5 || steepNear(px, pz) > 1.1) continue;
        if (R() < 0.4) { add('willow', px, pz, 0.75 + R() * 0.5); grow.willow++; }
      }
      W.lookGrown = grow; grow.ms = Math.round(performance.now() - T0);
      // Altars (Mirrormere, look pass): where the wind holds her at the crater's edge (about 40 m inside the ridge line, on
      // foot or gliding), its firs are let go from 34 to 50 m inside it, so she stands at the foot of the wall of pines and
      // the camera behind her is in the open (it stood inside a fir there, branches filling the screen). The wall itself
      // (38 m inside the line and out) keeps all its pines, rocks and brush between 34 m and the ridge.
      let thin = 0;
      for (const n of Object.keys(K)) { if (!/^c_fir|^pine$/.test(n)) continue;
        K[n].items = K[n].items.filter(t => { const wd = W.wallDist(t[0], t[2]); if (wd > 34 && wd < 50) { thin++; return false; } return true; }); }
      W.lookThinned = thin;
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
