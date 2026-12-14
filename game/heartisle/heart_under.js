// The Heartisle, step 3 (Dec 14, 2026): the view under the water, with Reedbreath. Mirrormere's mere_under.js, used
// for the Heartisle's sea with three changes, each marked "Altars (Heartisle)": the class's name; the weed and stones are
// thicker round the drowned causeway and the island's shore (Mirrormere's: the drowned village and the island's foot);
// and they are laid only within BED_NEAR m of the keep's middle (the sea round the island; Mirrormere's lake is small,
// the Heartisle's sea fills the frame). Everything else below is Mirrormere's, read its notes.
//
// Mirrormere, step 3 stage B (Dec 13, 2026): the view under the water, with Reedbreath. The brief: a lake at dusk from
// below, not fog and not black: dim blue-green, the surface above as a pale moving ceiling, the lake bed, the drowned
// village and the great altar's dais readable from 20 to 30 m. No new lights.
//
// Started from Eleven Altars' own under-water look (chapter/mirrormere/index.js underwater() and edges.js fogMul): when
// the camera goes under, the haze thickens and turns a deep green-blue (its #0e3540) and a green-blue veil lies over the
// screen. That alone reads as fog: at 5 times the haze nothing past 10 m shows, and the surface seen from below is not
// drawn at all (the water sheet faces up). Here, by measuring what each picture showed:
//   - THE HAZE under the water is its own: a dim blue-green (UNDER.fog), as thick as UNDER.density, so the bed, a house or
//     the dais is plain at 20 m and still there at 30 m (the haze's own curve: about half at 25 m, four fifths at 40 m).
//   - THE CEILING: the water sheet is drawn from below too (its back face; the land's own water material, one branch
//     added at its top). From below it is not the Mirror (none of the mirror's work is done: the Mirror's reflection is
//     never drawn from below); it is a pale moving ceiling: straight above her, the dusk sky's own colour comes through
//     brighter, rippling (the "window" a swimmer sees over her head, about 49 degrees round); further off, it is the
//     water's own dim colour, and the haze takes it.
//   - THE VEIL: Eleven Altars' green-blue veil over the screen, lighter (the haze does most of the work now), brighter at
//     the top, as the light comes from above.
//   - THE LIGHT IN LONG GREEN ROPES (Eleven Altars' line for diving here: "The light comes down in long green ropes"): a
//     few pale shafts round her, slanting down from the ceiling and swaying, drawn only while the camera is under.
// What it costs: no new lights; the haze and veil are numbers; under the water the sheet does less work than above it (the
// ceiling branch skips the Mirror's 32 steps); the shafts are 14 thin quads (28 triangles) drawn with soft edges.
// Everything is found from the land's water (world.water, world.wlAt), never from a model; the one change to the water's
// drawing is made here, found exactly once, so a land dressed again only needs this file looked at.
//
// Look pass 4 (Dec 13, 2026): the lake bed. The coordinator's check found the drowned village good and every other view
// under the water bare dark mud. Three things are added, all only while the camera is under the water or a witch is
// (Reedbreath): nothing of them is drawn, and no sum of theirs runs, when no one is under.
//   - THE NET OF LIGHT ON THE BED (BED.caus): the moving ripples of light a surface throws on the bottom of shallow water,
//     worked out in the land's own ground drawing, the drowned village's houses, and the weed and stones (one more sum in
//     each, behind one switch, uCaus): a warped net of thin bright lines (four soft-noise reads), fading with depth (about
//     a third gone at 4 m, two thirds at 10 m) and with distance (from 14 m, gone by 42 m), strongest on what faces up.
//     A dusk light: pale green-blue and gentle. No new lights, nothing drawn twice.
//   - LAKE WEED AND STONES (BED.weed, BED.stone): Eleven Altars' own reeds (the kit this land's shore reeds are, region.js
//     reedLODs, without their cattail heads) as lake weed, dark under the water and swaying slowly in it; and this land's
//     own fallen stones (the 'scree' kind: Eleven Altars' rock). Placed once, from the land's own heights (never a model):
//     only under the water, their tops always under the surface; thicker round the drowned village, the island's foot and
//     in the weedy shallows along the shore (Eleven Altars' sites.js: "weedy shallows"), thin in the open; never inside a
//     house, on the chest or on a find. Each frame someone is under, those within reach of the camera and in its view are
//     handed to four instanced meshes (weed near and far, stones near and far): four draw calls.
//   - THE WATER SEEN FROM ABOVE while a witch is under it: the ripples' light and shade kept on it close by, so it is not
//     a flat lilac sheet (look-04).
import * as THREE from 'three';
import { U } from 'ea/world.js';
import { noise, smooth, rng } from 'ea/noise.js';

// Look pass 4: the bed's numbers, in one place. caus: how bright the net of light is (k; fromAbove: while the camera is
// above the water and a witch under it), from how far to how far it fades (m). weed / stone: how many to a 4 m square at
// most (open, near the village or the island's foot, in the shallows), the Phone's share, sizes; reach: how far from the
// camera they are drawn (m), near: the fuller model within this (m). tint: their colour under the water (times the kit's).
// camKeep: none is drawn closer to the camera than a + b times its size (m): a stone right against the camera filled the view
export const BED_NEAR = 420;      // Altars (Heartisle): metres from the keep's middle (the island reaches about 290 m from it)
export const BED = {
  caus: { k: 1.1, near: 14, far: 42, fromAbove: 0.7 },
  weed: { open: 0.1, near: 0.55, shallows: 0.3, phone: 0.55, size: [0.6, 0.75], tint: [0.5, 0.72, 0.5] },
  stone: { open: 0.035, near: 0.2, phone: 0.6, size: [0.2, 0.55], tint: [0.5, 0.55, 0.56] },
  reach: { laptop: 46, phone: 32 }, near: { weed: 14, stone: 18 }, camKeep: { weed: [0.9, 0], stone: [1.3, 2.4] },
  village: [18, 45], foot: [4, 28], shallows: [0.9, 1.5, 2.6, 4.5],
};
// the net of light: one function each drawing that shows it calls (uCaus: strength, the water's level, fade from, fade to)
const CAUS_GLSL = `uniform vec4 uCaus;      /* Altars (Mirrormere, look pass 4): the net of light on the lake bed (mere_under.js) */
float mereCaus(vec3 w){ vec2 p=w.xz*1.25; float t=uTime; vec2 q=p*0.23;
  p+=(vec2(vnoise(q+vec2(t*0.07,0.)),vnoise(q+vec2(5.2,-t*0.07)))*2.-1.)*0.9;
  vec2 pa=mat2(0.878,0.479,-0.479,0.878)*p*0.55, pb=mat2(0.765,-0.644,0.644,0.765)*p*0.75;
  float a=1.-abs(vnoise(pa+vec2(t*0.21,t*0.13))*2.-1.), b=1.-abs(vnoise(pb+vec2(7.3-t*0.17,t*0.19))*2.-1.);
  a*=a; a*=a; a*=a; b*=b; b*=b; b*=b; return a*0.7+b*0.6; }
vec3 mereCausLight(vec3 w, vec3 nn){ float dep=uCaus.y-w.y; if(uCaus.x<=0.||dep<=0.) return vec3(0.);
  float f=uCaus.x*exp(-dep*0.11)*(1.-smoothstep(uCaus.z,uCaus.w,distance(w,uCam)))*smoothstep(-0.35,0.75,nn.y)*smoothstep(0.,0.5,dep);
  if(f<0.004) return vec3(0.); return vec3(0.55,0.95,0.85)*mereCaus(w)*f; }
`;
const CAUS_AT = 'gl_FragColor=vec4(fogIt(col,vW),1.);';
const CAUS_ADD = 'col+=c*mereCausLight(vW,n);      /* Altars (Mirrormere, look pass 4) */\n        ' + CAUS_AT;
// the water seen from above while a witch is under it: the ripples' light and shade (from the ripple sums the water already
// makes: a and its normal n), close by only, so the sheet is not flat
const RIPPLE_FROM_ABOVE = `col*=1.+uUnderSee*(1.-smoothstep(4.,26.,distance(vW,uCam)))*(clamp((a-0.75)*1.6,-0.6,0.6)+clamp((n.x+n.z)*5.,-0.5,0.5));      /* Altars (Mirrormere, look pass 4): the ripples kept, seen from above, while a witch is under */
        `;

export const UNDER = {
  fog: '#2b6468', density: 0.034, sceneDensity: 0.03,            // the haze under the water (sRGB colour; density per metre)
  tint: 'rgb(132,198,192)',                                        // the water's colour over everything she sees (a multiply: reds go first, as in real water)
  veil: 'radial-gradient(120% 95% at 50% 0%,rgba(140,215,200,.12),rgba(30,90,96,.0) 55%,rgba(4,26,32,.22))',
  sky: 1.7, window: [0.6, 0.76], ripple: 0.5,                        // the ceiling: the dusk's colour times this inside the window
  ropes: 14, ropeR: [5, 22], ropeLen: 9, ropeW: 0.9, ropeK: 0.16,    // the shafts: how many, how far round her, how long, how wide, how bright
  below: 0.15,                                                       // the camera counts as under once it is this far under the surface
  see: [0.5, 6, 20],                                                 // while a witch is under and the camera above: the water this see-through close by (from 6 m, gone by 20 m)
};
// the one line of the land's water drawing the ceiling's branch goes after (region.js levelWater: the ripples' normal),
// and its last line (how see-through the water is), which gets a little clearer close by while a witch is under
const AFTER = 'vec3 n=normalize(vec3((a-bx)*0.8,1.,(a-bz)*0.8));';
// (the plain sheet's 0.92 or the many-level sheet's 0.95, whichever this land's water is)
const ALPHA = /gl_FragColor=vec4\(fogIt\(col,vW\),(mix\(0\.35,0\.9[0-9],shore\))\);/g;
const ALPHA_TO = (a) => RIPPLE_FROM_ABOVE + `gl_FragColor=vec4(fogIt(col,vW),${a}*(1.-uUnderSee*(1.-fr)*(1.-smoothstep(${UNDER.see[1].toFixed(1)},${UNDER.see[2].toFixed(1)},distance(vW,uCam)))));      /* Altars (Mirrormere, stage B): a witch under the water shows through close by (mere_under.js) */`;
const BRANCH = `
        if(!gl_FrontFacing){      /* Altars (Mirrormere, stage B): the water seen from below (mere_under.js): a pale moving ceiling, never the Mirror */
          vec3 uv3=normalize(vW-uCam); float up=clamp(uv3.y,0.,1.);
          float win=smoothstep(${UNDER.window[0].toFixed(2)},${UNDER.window[1].toFixed(2)},up);
          float rip=vnoise(p*0.7+n.xz*7.+vec2(uTime*0.22,-uTime*0.17))*0.65+vnoise(p*2.3-n.xz*5.-uTime*0.3)*0.35;
          vec3 cc=mix(uUnderFog*1.25,uUnderSky*${UNDER.sky.toFixed(2)}+vec3(0.010,0.030,0.030),win)*(1.-${UNDER.ripple.toFixed(2)}*0.5+${UNDER.ripple.toFixed(2)}*rip);
          cc+=win*pow(rip,4.)*vec3(0.10,0.16,0.16);
          gl_FragColor=vec4(fogIt(cc,vW),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
          return; }`;

export class HeartUnder {
  constructor(page, keep = []) {
    this.p = page; this.k = 0; this.under = false;
    this.fogC = new THREE.Color(UNDER.fog); this.skyC = new THREE.Color();      // (three turns the sRGB colour into the linear one it draws with)
    this.install(page.world);
    this.ropes = this.makeRopes(); page.scene.add(this.ropes);
    this.bed = this.makeBed(page, keep);      // look pass 4: the light on the bed, the weed and the stones
  }
  // ---------------------------------------------------------------- look pass 4: the lake bed
  // keep: spots no weed or stone may cover ({x, z, r}: the finds under the water)
  makeBed(page, keep) {
    const T0 = performance.now(), W = page.world, M = page.marks, phone = page.preset === 'phone', info = { ms: 0 };
    const cU = this.causU = { value: new THREE.Vector4(0, 0, BED.caus.near, BED.caus.far) };
    // the net of light in the land's own ground drawing, and in the drowned village's houses (their baked materials)
    const addCaus = (m, what) => {
      if (!m || !m.fragmentShader || m.userData.mereCaus) return 0;
      if (m.fragmentShader.split(CAUS_AT).length !== 2 || m.fragmentShader.split('void main(){').length !== 2) { console.warn('Mirrormere bed: no light on', what); return 0; }
      m.fragmentShader = m.fragmentShader.replace('void main(){', () => CAUS_GLSL + 'void main(){').replace(CAUS_AT, () => CAUS_ADD);
      m.uniforms.uCaus = cU; m.userData.mereCaus = true; m.needsUpdate = true; return 1;
    };
    info.lit = addCaus(W.tmat, 'the ground');
    const houses = [], vil = M && M.list.find(i => i.kind === 'village');
    if (vil) { vil.grp.updateMatrixWorld(true); vil.grp.traverse(o => { if (!o.isMesh) return; info.lit += addCaus(o.material, o.name);
      const b = new THREE.Box3().setFromObject(o); b.expandByScalar(0.6); houses.push(b); }); }
    // the weed: Eleven Altars' reeds (this land's own shore reeds), less their cattail heads (the only brown in them)
    const K = W.kinds || {}, reed = K.reed, scree = K.scree || K.rock; if (!reed || !scree) return null;
    const weedGeo = reed.geos.map(g => { const c = g.attributes.color, ix = g.index.array, keepI = [];
      for (let t = 0; t < ix.length; t += 3) { let brown = false; for (let k = 0; k < 3; k++) { const v = ix[t + k]; if (c.getX(v) > c.getY(v)) brown = true; } if (!brown) keepI.push(ix[t], ix[t + 1], ix[t + 2]); }
      const h = g.clone(); h.setIndex(keepI); h.userData = { tris: keepI.length / 3 }; return h; });
    const stoneGeo = [scree.geos[0], scree.geos[1]];
    // their material: the plants' own (region.js propMaterial), swaying slowly in the water instead of the wind, tinted
    // for the water, with the net of light
    const pm = W.propMaterial(), SW = /float wv=sway\*\([^\n]*\n\s*w\.x\+=wv\*0\.35; w\.z\+=wv\*0\.2;/g;      // (the wind's sway line, with the gust Home Isle's step 4 added)
    const LT = 'vec3 col=c*(hemi(n)*2.2+MOON*lit*1.5);';
    let vs = pm.vertexShader, fs = pm.fragmentShader;
    if ((vs.match(SW) || []).length !== 1 || fs.split(LT).length !== 2) { console.warn('Mirrormere bed: the plants\' lines were not found once'); return null; }
    vs = vs.replace(SW, () => 'float wv=sway*(sin(uTime*0.55+ph)*0.8+sin(uTime*1.25+ph*3.+position.y*1.7)*0.3);\n        w.x+=wv*0.4+sway*0.18; w.z+=wv*0.28+sway*0.1;      /* Altars (Mirrormere, look pass 4): in the water: slow, leaning with it */');
    fs = fs.replace('void main(){', () => CAUS_GLSL + 'uniform vec3 uTint;\n      void main(){').replace(LT, () => 'c*=uTint; ' + LT + ' col+=c*mereCausLight(vW,n);      /* Altars (Mirrormere, look pass 4) */');
    const mat = (tint) => new THREE.ShaderMaterial({ uniforms: { ...pm.uniforms, uTint: { value: new THREE.Vector3(...tint) }, uCaus: cU }, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide, vertexColors: true });
    const wm = mat(BED.weed.tint), sm2 = mat(BED.stone.tint);
    // where they stand: once, from the land's own heights
    const R = rng(9137), S0 = M.P.site, I = { x: M.P.coast.x, z: M.P.coast.z, r: 0 }, V = M.P.causeway, wl0 = W.wlAt(V.x, V.z);      // Altars (Heartisle): the shore by the causeway, the drowned causeway
    const lake = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };      // Altars (Heartisle): only the sea within BED_NEAR of the keep
    for (let z = -W.HALF; z < W.HALF; z += 8) for (let x = -W.HALF; x < W.HALF; x += 8) if (Math.hypot(x - S0.x, z - S0.z) < BED_NEAR && W.h(x, z) < W.wlAt(x, z) - 0.5 && W.shoreAt(x, z) < 0) { lake.x0 = Math.min(lake.x0, x); lake.x1 = Math.max(lake.x1, x); lake.z0 = Math.min(lake.z0, z); lake.z1 = Math.max(lake.z1, z); }
    const CELL = 16, nx = Math.ceil((lake.x1 - lake.x0 + 16) / CELL), nz = Math.ceil((lake.z1 - lake.z0 + 16) / CELL), ox = lake.x0 - 8, oz = lake.z0 - 8;
    const cells = Array.from({ length: nx * nz }, () => ({ weed: [], stone: [], lo: 1e9, hi: -1e9 }));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
    const put = (list, x, y, z, s, sink) => { q.setFromEuler(e.set(0, R() * 6.283, 0)); m4.compose(pv.set(x, y - sink * s, z), q, sv.set(s, s, s)); const a = new Float32Array(16); m4.toArray(a); list.push({ x, y, z, s, m: a }); };
    const blocked = (x, y, z, r) => houses.some(b => x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r && y < b.max.y + 0.5) || keep.some(k => Math.hypot(x - k.x, z - k.z) < k.r + r);
    const dens = phone ? [BED.weed.phone, BED.stone.phone] : [1, 1], STEP = 2;
    let nW = 0, nS = 0;
    for (let z = lake.z0 - 4; z < lake.z1 + 4; z += STEP) for (let x = lake.x0 - 4; x < lake.x1 + 4; x += STEP) {
      const px = x + (R() - 0.5) * STEP, pz = z + (R() - 0.5) * STEP, wl = W.wlAt(px, pz), h = W.h(px, pz), d = wl - h, r1 = R(), r2 = R(), r3 = R(), r4 = R();
      if (d < 0.9 || W.shoreAt(px, pz) >= 0 || Math.abs(wl - wl0) > 0.5) continue;      // only the lake itself, under the water
      const kV = 1 - smooth(BED.village[0], BED.village[1], Math.hypot(px - V.x, pz - V.z)), kI = 1 - smooth(BED.foot[0], BED.foot[1], Math.hypot(px - I.x, pz - I.z) - I.r);
      const sh = BED.shallows, kS = smooth(sh[0], sh[1], d) * (1 - smooth(sh[2], sh[3], d)), patch = smooth(0.32, 0.66, noise(px * 0.045 + 17, pz * 0.045 - 3));
      const ci = Math.floor((px - ox) / CELL), cj = Math.floor((pz - oz) / CELL); if (ci < 0 || cj < 0 || ci >= nx || cj >= nz) continue;
      const C = cells[cj * nx + ci], area = STEP * STEP / 4;
      const pw = (BED.weed.open + BED.weed.near * Math.max(kV, kI) + BED.weed.shallows * kS) * (0.3 + 0.95 * patch) * area * dens[0];
      if (r1 < pw) { const s = Math.min(BED.weed.size[0] + r2 * BED.weed.size[1], (d - 0.35) / 2.35);      // the tallest blade 2.3 m at size 1: its tip under the surface
        if (s > 0.32 && !blocked(px, h, pz, 0.5)) { put(C.weed, px, h, pz, s, 0); nW++; C.lo = Math.min(C.lo, h); C.hi = Math.max(C.hi, h + 2.4 * s); } }
      const ps = (BED.stone.open + BED.stone.near * Math.max(kV, kI)) * (0.5 + 0.7 * (1 - patch)) * area * dens[1];
      if (r3 < ps && W.slopeAt(px, pz) < 0.9) { const s = Math.min(BED.stone.size[0] + r4 * r4 * BED.stone.size[1], (d - 0.3) / 1.2);      // a stone stands about 1.2 m tall at size 1 (less its sinking)
        if (s > 0.18 && !blocked(px, h, pz, 0.9 * s)) { put(C.stone, px, h, pz, s, 0.25); nS++; C.lo = Math.min(C.lo, h); C.hi = Math.max(C.hi, h + 1.2 * s); } }
    }
    const reach = phone ? BED.reach.phone : BED.reach.laptop;
    const mk = (g, m, n) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, n)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.count = 0; o.frustumCulled = false; o.visible = false; page.scene.add(o); return o; };
    const cap = (n) => Math.min(n, 4000);
    const meshes = { w0: mk(weedGeo[0], wm, cap(nW)), w1: mk(weedGeo[1], wm, cap(nW)), s0: mk(stoneGeo[0], sm2, cap(nS)), s1: mk(stoneGeo[1], sm2, cap(nS)) };
    info.weed = nW; info.stones = nS; info.weedTris = weedGeo.map(g => g.userData.tris); info.stoneTris = [scree.tris[0], scree.tris[1]]; info.reach = reach; info.ms = Math.round(performance.now() - T0);
    return { cells, nx, nz, ox, oz, CELL, reach, meshes, info, box: new THREE.Box3(), fr: new THREE.Frustum(), pm: new THREE.Matrix4(), on: false, drawn: { weed: 0, stones: 0, tris: 0 } };
  }
  // each frame someone is under: the weed and stones within reach and in the camera's view, nearest in the fuller model
  fillBed(cam, on) {
    const B = this.bed; if (!B) return;
    const Ms = B.meshes;
    if (!on) { if (B.on) { for (const k in Ms) { Ms[k].visible = false; Ms[k].count = 0; } B.on = false; B.drawn = { weed: 0, stones: 0, tris: 0 }; } return; }
    B.on = true; B.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); B.fr.setFromProjectionMatrix(B.pm);
    const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, R2 = B.reach * B.reach, nW2 = BED.near.weed ** 2, nS2 = BED.near.stone ** 2;
    const n = { w0: 0, w1: 0, s0: 0, s1: 0 }, A = { w0: Ms.w0.instanceMatrix.array, w1: Ms.w1.instanceMatrix.array, s0: Ms.s0.instanceMatrix.array, s1: Ms.s1.instanceMatrix.array }, capN = { w0: Ms.w0.instanceMatrix.count, w1: Ms.w1.instanceMatrix.count, s0: Ms.s0.instanceMatrix.count, s1: Ms.s1.instanceMatrix.count };
    const i0 = Math.max(0, Math.floor((cx - B.reach - B.ox) / B.CELL)), i1 = Math.min(B.nx - 1, Math.floor((cx + B.reach - B.ox) / B.CELL));
    const j0 = Math.max(0, Math.floor((cz - B.reach - B.oz) / B.CELL)), j1 = Math.min(B.nz - 1, Math.floor((cz + B.reach - B.oz) / B.CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const C = B.cells[j * B.nx + i]; if (!C.weed.length && !C.stone.length) continue;
      const x0 = B.ox + i * B.CELL, z0 = B.oz + j * B.CELL;
      B.box.min.set(x0 - 1.5, C.lo - 0.5, z0 - 1.5); B.box.max.set(x0 + B.CELL + 1.5, C.hi + 0.5, z0 + B.CELL + 1.5); if (!B.fr.intersectsBox(B.box)) continue;
      for (const [list, near, far, nd2, keep] of [[C.weed, 'w0', 'w1', nW2, BED.camKeep.weed], [C.stone, 's0', 's1', nS2, BED.camKeep.stone]]) for (const it of list) {
        const dx = it.x - cx, dz = it.z - cz, d2 = dx * dx + dz * dz; if (d2 > R2) continue;
        const dy = it.y - cy, k0 = keep[0] + keep[1] * it.s; if (d2 + dy * dy < k0 * k0) continue;      // (as the land's trees: one the camera would stand inside, or right against, is not drawn)
        const k = d2 < nd2 ? near : far; if (n[k] >= capN[k]) continue; A[k].set(it.m, n[k] * 16); n[k]++;
      }
    }
    let tris = 0;
    for (const k in Ms) { const o = Ms[k]; o.count = n[k]; o.visible = n[k] > 0; if (n[k]) o.instanceMatrix.needsUpdate = true; tris += n[k] * (o.geometry.userData.tris ?? o.geometry.index.count / 3); }
    B.drawn = { weed: n.w0 + n.w1, stones: n.s0 + n.s1, tris };
  }
  install(W) {
    const w = W.water; if (!w) return;
    const m = w.material;
    if (m.fragmentShader.split(AFTER).length !== 2) throw new Error('Heartisle under water: the water\'s ripple line was not found once');
    if ((m.fragmentShader.match(ALPHA) || []).length !== 1) throw new Error('Heartisle under water: the water\'s last line was not found once');
    m.fragmentShader = m.fragmentShader.replace(AFTER, () => AFTER + BRANCH).replace(ALPHA, (_, a) => ALPHA_TO(a)).replace('varying vec3 vW;', 'varying vec3 vW; uniform vec3 uUnderSky; uniform vec3 uUnderFog; uniform float uUnderSee;');
    m.uniforms.uUnderSky = { value: this.skyC }; m.uniforms.uUnderFog = { value: this.fogC }; this.seeU = m.uniforms.uUnderSee = { value: 0 };
    m.side = THREE.DoubleSide; m.needsUpdate = true;
    this.mat = m;
  }
  // the light in long green ropes: thin quads, each a slanted shaft from the ceiling down, its own sway; drawn round the
  // camera while it is under (their positions are moved with the camera, a few metres at a time)
  makeRopes() {
    const n = UNDER.ropes, pos = [], uvs = [], idx = [], seed = [];
    for (let i = 0; i < n; i++) {
      const b = pos.length / 3;
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push(u - 0.5, -v, 0); uvs.push(u, v); seed.push(i); }
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1)); g.setIndex(idx);
    const offs = []; for (let i = 0; i < n; i++) { const a = i * 2.39996 + 0.7, r = UNDER.ropeR[0] + (UNDER.ropeR[1] - UNDER.ropeR[0]) * ((i * 0.618034) % 1); offs.push(new THREE.Vector4(Math.cos(a) * r, Math.sin(a) * r, 0.6 + ((i * 0.37) % 0.6), (i * 1.7) % 6.28)); }
    this.ropeU = { uTime: U.uTime, uCam: U.uCam, uTop: { value: 3 }, uK: { value: 0 }, uLen: { value: UNDER.ropeLen }, uW: { value: UNDER.ropeW }, uOff: { value: offs }, uC: { value: new THREE.Color('#9fe6d2') } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.ropeU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime, uTop, uLen, uW; uniform vec3 uCam; uniform vec4 uOff[${n}]; attribute float seed; varying vec2 vUv; varying float vD;
        void main(){ vec4 o=uOff[int(seed)]; vec3 base=vec3(floor(uCam.x/4.)*4.+o.x, uTop, floor(uCam.z/4.)*4.+o.y);
          float sw=sin(uTime*0.35+o.w)*0.35; vec3 dir=normalize(vec3(0.28+sw*0.2,-1.,0.12+sw*0.15));
          vec3 side=normalize(cross(dir, normalize(uCam-base)));
          vec3 p=base+dir*(-position.y)*uLen*o.z+side*position.x*uW*(0.6+0.8*uv.y);
          vUv=uv; vD=distance(p,uCam); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uTime, uK; uniform vec3 uC; varying vec2 vUv; varying float vD;
        void main(){ float e=sin(vUv.x*3.14159); e*=e; float a=e*(1.-vUv.y)*smoothstep(0.,0.15,vUv.y+0.02)*smoothstep(1.5,4.,vD)*(1.-smoothstep(16.,30.,vD));
          a*=0.75+0.25*sin(uTime*1.3+vUv.y*6.+vD); gl_FragColor=vec4(uC*a*uK,1.); }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; return mesh;
  }
  // each frame, after the dusk's haze is set: is the camera under the water, and the view if it is
  update(cam, S, sink = 0) {
    const P = this.p, W = P.world, wl = W.wlAt(cam.position.x, cam.position.z), under = cam.position.y < wl - UNDER.below && W.h(cam.position.x, cam.position.z) < wl;
    this.under = under;
    this.k = under ? 1 : 0;                 // (at once: the camera crosses the surface in one frame)
    this.skyC.copy(U.uFogColor.value);      // the dusk's own haze colour this frame (look.js Mood): the ceiling's window
    const k = this.k;
    if (k > 0) {
      U.uFogColor.value.copy(this.fogC); U.uFogDensity.value = UNDER.density;
      const f = P.scene.fog; if (f) { f.color.copy(this.fogC); f.density = UNDER.sceneDensity; }
    }
    this.ropes.visible = k > 0; this.ropeU.uK.value = k * UNDER.ropeK; this.ropeU.uTop.value = wl - 0.05;
    this.veil(k > 0);
    const witchUnder = sink > 0.2;
    if (this.seeU) this.seeU.value = !under && witchUnder ? UNDER.see[0] : 0;
    // look pass 4: the net of light and the weed and stones, only while the camera or a witch is under the water
    const bedOn = under || witchUnder;
    if (this.causU) this.causU.value.set(under ? BED.caus.k : witchUnder ? BED.caus.k * BED.caus.fromAbove : 0, wl, BED.caus.near, BED.caus.far);
    this.fillBed(cam, bedOn);
    void S;
    return under;
  }
  veil(on) {
    // two layers straight on the page (a layer inside another would blend only with its own parent): the water's colour
    // multiplied over everything, and the light from above
    if (!this.els) { if (!on) return; this.els = [['underwater', `background:${UNDER.tint};mix-blend-mode:multiply`], ['underwater2', `background:${UNDER.veil}`]].map(([id, css]) => {
      const e = document.createElement('div'); e.id = id; e.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:3;display:none;${css}`; document.body.appendChild(e); return e; }); }
    const d = on ? 'block' : 'none'; for (const e of this.els) if (e.style.display !== d) e.style.display = d;
  }
}
