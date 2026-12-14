// Northwood as a "place" for Eleven Altars' RegionWorld (game/src/regions/region.js, unchanged): the hooks its regions use
// to say how a land looks and what grows on it (Altars of Thariea, Dec 14, 2026; Chapter V, "Midnight"). Made from
// Mirrormere's mere_place.js (Home Isle's look), with Eleven Altars' own Northwood (regions/places/northwood.js) for what
// is Northwood's own:
//   - the ground: Christopher's Coven textures, painted as on Mirrormere (its rock, its far forest floor). Left out: the
//     lake's damp dark line at the water (no lake here). Added: the charcoal clearings' black floor
//   - the wall, "Trees too thick, and ridges" (Eleven Altars' edges/places.js northwood): the ground rising into ridges
//     (its wall kit's ridge shape, at one third: 60 m high there, 20 m here), pines planted too thick to pass (its
//     `pinewall`, with Look A firs for its pines). Its dead-fall pieces (fallen trunks with their root plates up) are left
//     out: a call Christopher can overrule (about 0.45 MB more)
//   - the start: north_layout.js startSpot ("Noi lands on the ridge where the trees stop"), facing into the wood
//   - trees: Eleven Altars' own rule: "night at noon": pines everywhere, old and tall, crowded (treeK 1.3), one in twenty a
//     birch; none in the charcoal clearings. Coven's Look A firs and birches stand in for its pines and birches
//   - on the forest floor: Eleven Altars' fallen pines (its pinewood kit, baked) and more ferns, as there
//   - the places' ground kept clear (north_layout.js clearings), the ring of the oldest pines round the great altar, and the
//     sawmill's stacked logs (Eleven Altars' fallen pines)
// Altars: everything here is new for Northwood unless it says it is Mirrormere's, Home Isle's or Eleven Altars'.
import * as THREE from 'three';
import TEX from './meadow_tex.js';
import MTEX from './north_tex.js';     // Coven's cliff picture (Mirrormere's tools/mirrormere/make_tex.py, written to Northwood's own folder)
import { covenTreeKinds, OLD_TREES } from '../shared/trees.js';
import { noise, smooth, fbm } from 'ea/noise.js';
import { SHAPES } from 'ea/edges/wallkit.js';
import { PLACES } from 'ea/edges/places.js';
import { clearing } from 'ea/regions/places/northwood.js';
import { pineKinds } from 'ea/kits/pinewood/index.js';
import { ruinCollide } from 'ea/kits/ruins/index.js';
import { clearings, townPlan, START } from './north_layout.js';

// Mirrormere's look numbers, unchanged (rock painted darker than Home Isle's ground; the forest floor far off darkening
// toward the pines' colour)
export const LOOK = { rockK: 0.5, farPine: [0.022, 0.032, 0.036, 0.8] };
// the charcoal clearings for the ground's paint (x, z, r): filled in once the land is built (north_world.js layout)
export const CHAR = Array.from({ length: 7 }, () => new THREE.Vector3(0, 0, 0));
const NW = PLACES.northwood, RIDGE = NW.walls.filter(L => L.shape === 'ridge'), PW = NW.walls.find(L => L.piece === 'pinewall');
// the ring of the oldest pines: Eleven Altars' "so tall the arch is lost in their crowns". Look A's fir at 1.9 to 2.3 times
// (the wood's own pines are 1.15 to 1.6 times, Eleven Altars' treeScale)
export const RING = { s: [1.9, 0.4] };

export function northPlace(data, Q) {
  const tex = (uri) => { const t = new THREE.TextureLoader().load(uri); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const k = data.scale.k;
  const full = { x: (x) => x / k, z: (z) => -z / k };      // back to Eleven Altars' own metres (its z is north), for its noise
  const fir = (R) => (OLD_TREES ? 'pine' : 'c_fir' + (R() < 0.5 ? '0' : '1'));
  return {
    // Mirrormere's painted ground (mere_place.js terrain, see there), less the lake's damp line, with the clearings' charcoal
    terrain: {
      uniforms: { uTGrass: { value: tex(TEX.grass) }, uTForest: { value: tex(TEX.forest) }, uTRock: { value: tex(TEX.rock) }, uTDirt: { value: tex(TEX.dirt) }, uTGain: { value: 4.2 },
        uTCliff: { value: tex(MTEX.cliff) }, uRockK: { value: LOOK.rockK }, uFarPine: { value: new THREE.Vector4(...LOOK.farPine) },
        uChar: { value: CHAR } },
      decl: 'uniform sampler2D uTGrass; uniform sampler2D uTForest; uniform sampler2D uTRock; uniform sampler2D uTDirt; uniform float uTGain; uniform sampler2D uTCliff; uniform float uRockK; uniform vec4 uFarPine; uniform vec3 uChar[7]; float mFace; float mFar; float mHol; vec3 mN;',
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
        // Altars (Northwood): the charcoal clearings' floor, black with old charcoal and ash at the middle, the forest floor
        // coming back toward the edge (Eleven Altars' own clearings: north_layout.js)
        for(int i=0;i<7;i++){ float cd=distance(vW.xz,uChar[i].xy), cr=uChar[i].z; if(cr>0.){ float ck=1.-smoothstep(cr*0.35,cr*0.95,cd+(vnoise(q*0.3+float(i))-0.5)*3.); cc=mix(cc,mix(vec3(0.026,0.024,0.023),cc*0.45,smoothstep(0.35,0.7,vnoise(q*0.9))),ck*0.85); } }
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
    },    // the ridges of the wall (Eleven Altars' place ground(): its wall kit's ridge shape on the map's own shape), at one
    // third: the height a third (60 m there, 20 m here), its noise read in Eleven Altars' own metres
    ground(W, x, z, h) { const d = W.edgeD(x, z); for (const L of RIDGE) h += SHAPES.ridge(d, full.x(x), full.z(z), L) * k; return h; },
    // the start: the ridge where the trees stop (north_layout.js), facing into the wood (toward its middle: from the ridge
    // the pines hide every view alike, so the way in is the way the witches face)
    spawn(W) { const p = W.startOf(); return { x: p.x, z: p.z, yaw: Math.atan2(W.middle.x - p.x, W.middle.z - p.z) }; },
    // night at noon (Eleven Altars' own numbers)
    treeK: 1.3,
    treeScale(sp, R) { return /fir|pine/.test(sp) ? 1.15 + R() * 0.45 : 1 + R() * 0.2; },
    species(W, x, z, sp, w, sd, R) {
      const s = () => (R() < 0.5 ? '0' : '1');
      if (OLD_TREES) return R() < 0.95 ? 'pine' : 'birch';
      return (R() < 0.95 ? 'c_fir' : 'c_birch') + s();
    },
    tree(W, x, z) { return !clearing(W, x, z) && Math.hypot(x - W.SPAWN.x, z - W.SPAWN.z) > START.open; },
    grassK: () => 0.55,
    kinds: (Q2) => [...covenTreeKinds(Q2), ...pineKinds(Q2)],
    scatter(W, K, R, { add, clear }) {
      const H0 = W.HALF, deep = W.deep, T0 = performance.now(), grow = { wall: 0, fallen: 0, fern: 0, ring: 0, logs: 0, cleared: 0, thinned: 0 };
      // the wall: Eleven Altars' pinewall (kits/pinewood pineScatter), unchanged but for Look A firs
      if (PW) { const w0 = (1 - PW.to) * deep - 22, w1 = (1 - PW.from) * deep, S = PW.every;
        for (let z = -H0; z < H0; z += S) for (let x = -H0; x < H0; x += S) {
          const px = x + R() * S, pz = z + R() * S, wd = W.wallDist(px, pz); if (wd > w1 || wd < w0) continue;
          const kk = smooth(w1, w1 - 25, wd); if (R() < 0.85 * kk) { add(fir(R), px, pz, 0.9 + R() * 0.6); grow.wall++; }
          else if (R() < 0.3) add('rock', px, pz, 0.8 + R() * 1.4);
        } }
      // fallen pines across the forest floor, more near the ridges, none in the clearings (pineScatter, unchanged)
      if (K.fallenpine) for (let z = -H0; z < H0; z += 22) for (let x = -H0; x < H0; x += 22) {
        const px = x + R() * 22, pz = z + R() * 22, wd = W.wallDist(px, pz); if (wd < 15 || clear(px, pz, 14) || clearing(W, px, pz)) continue;
        if (W.slopeAt(px, pz) > 0.5 || R() > 0.32 + 0.3 * smooth(300, 60, wd)) continue;
        K.fallenpine.items.push([px, W.h(px, pz), pz, R() * 6.283, 0.85 + R() * 0.35]); grow.fallen++;
      }
      // more ferns where the canopy breaks (pineScatter, unchanged)
      for (let z = -H0; z < H0; z += 4) for (let x = -H0; x < H0; x += 4) {
        const px = x + R() * 4, pz = z + R() * 4; if (W.wallDist(px, pz) < 20 || clear(px, pz, 10)) continue;
        if (R() < 0.08 * smooth(0.5, 0.7, noise(px * 0.02 + 3, pz * 0.02))) { add('fern', px, pz, 0.8 + R() * 0.7); grow.fern++; }
      }
      // Mirrormere's: no rock or bush stuck out of a steep face, nor hanging over a ledge
      const hangs = (t) => { const r = 1.3 * t[4], y = W.h(t[0], t[2]); for (let a = 0; a < 6.28; a += 0.785) if (y - W.h(t[0] + Math.cos(a) * r, t[2] + Math.sin(a) * r) > 0.9 * t[4]) return true; return false; };
      for (const n of ['rock', 'bush', 'crystal']) if (K[n]) K[n].items = K[n].items.filter(t => W.slopeAt(t[0], t[2]) < 1.3 && !hangs(t));
      // Mirrormere's: where the wind holds her (about 40 m inside the ridge line) the firs are let go from 34 to 50 m
      // inside it, so the camera behind her stands in the open
      for (const n of Object.keys(K)) { if (!/^c_fir|^pine$/.test(n)) continue;
        K[n].items = K[n].items.filter(t => { const wd = W.wallDist(t[0], t[2]); if (wd > 34 && wd < 50) { grow.thinned++; return false; } return true; }); }
      // the places (north_layout.js): their ground kept clear of everything that grows
      const P = W.layout(), C = clearings(P);
      for (const n of Object.keys(K)) { const before = K[n].items.length; K[n].items = K[n].items.filter(t => !C.some(c => Math.hypot(t[0] - c.x, t[2] - c.z) < c.r)); grow.cleared += before - K[n].items.length; }
      // the ring of the oldest pines round the great altar, with its one gap toward the way in (the Vigil shows through it)
      const G = P.ring;
      for (let i = 0; i < G.n; i++) {
        const a = G.gap + (i + 0.5) / G.n * 2 * Math.PI * 0.9 + 0.05 * 2 * Math.PI;          // a tenth of the circle left open at the gap
        const x = G.x + Math.sin(a) * G.r * (0.95 + 0.1 * R()), z = G.z + Math.cos(a) * G.r * (0.95 + 0.1 * R());
        add(OLD_TREES ? 'pine' : 'c_fir' + (i % 2), x, z, RING.s[0] + R() * RING.s[1]); grow.ring++;
      }
      // the sawmill's stacked logs (Eleven Altars' fallen pines, laid level)
      if (K.fallenpine) for (const L of townPlan(P).logs) { K.fallenpine.items.push([L.x, W.h(L.x, L.z) + 0.2, L.z, L.rot, L.s]); grow.logs++; }
      W.lookGrown = grow; grow.ms = Math.round(performance.now() - T0);
    },
    scatterLabel: 'the deep pines',
    // the ruins' walls are solid (Eleven Altars' ruinCollide, from its house plan); north_marks.js sets world.ruins
    collide(W, p, r) { ruinCollide(W, p, r); },
    // the place's name for the panel's line: Eleven Altars' own names for the wood, and its lore's names for the places
    where(W, p) {
      const P = W.P, near = (q, r) => q && Math.hypot(p.x - q.x, p.z - q.z) < r;
      if (P) {
        if (near(P.great, P.ring.r + 4)) return 'Eldergrove';
        if (near(P.sawmill, 12)) return 'The sawmill';
        if (near(P.town, 40)) return 'The logging town';
        if (near(P.lodge, 18)) return 'The hunting lodge';
        if (near(P.falls, 22)) return 'The frozen waterfall';
        if (near(P.start, 30)) return 'The ridge where the trees stop';
      }
      const wd = W.wallDist(p.x, p.z);
      return wd < 70 ? 'Where the pines grow too thick' : clearing(W, p.x, p.z) ? 'A charcoal clearing' : 'Under the pines';
    },
  };
}
void fbm;
