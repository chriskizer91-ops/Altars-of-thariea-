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
import * as THREE from 'three';
import { U } from 'ea/world.js';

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
const ALPHA_TO = (a) => `gl_FragColor=vec4(fogIt(col,vW),${a}*(1.-uUnderSee*(1.-fr)*(1.-smoothstep(${UNDER.see[1].toFixed(1)},${UNDER.see[2].toFixed(1)},distance(vW,uCam)))));      /* Altars (Mirrormere, stage B): a witch under the water shows through close by (mere_under.js) */`;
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

export class MereUnder {
  constructor(page) {
    this.p = page; this.k = 0; this.under = false;
    this.fogC = new THREE.Color(UNDER.fog); this.skyC = new THREE.Color();      // (three turns the sRGB colour into the linear one it draws with)
    this.install(page.world);
    this.ropes = this.makeRopes(); page.scene.add(this.ropes);
  }
  install(W) {
    const w = W.water; if (!w) return;
    const m = w.material;
    if (m.fragmentShader.split(AFTER).length !== 2) throw new Error('Mirrormere under water: the water\'s ripple line was not found once');
    if ((m.fragmentShader.match(ALPHA) || []).length !== 1) throw new Error('Mirrormere under water: the water\'s last line was not found once');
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
    if (this.seeU) this.seeU.value = !under && sink > 0.2 ? UNDER.see[0] : 0;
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
