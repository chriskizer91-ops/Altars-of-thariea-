// The boulders, the fallen stones and the glowing crystals (tools/models/places/stones.py), by land. Every one that stands differs
// a little: stretched and leaned by where it stands, its colour warmer or cooler, lighter or darker (stoneMaterial).
import * as THREE from 'three';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import GRANITE from 'better-kits/boulder_granite.baked.js';
import WET from 'better-kits/boulder_wet.baked.js';
import RED from 'better-kits/boulder_red.baked.js';
import FROST from 'better-kits/boulder_frost.baked.js';
import TAN from 'better-kits/boulder_tan.baked.js';
import CRYSTAL from 'better-kits/crystal.baked.js';
const LOOK = { bogmire: WET, stormwall: RED, mesas: RED, frostcrown: FROST, glass: TAN };
const TONE = new Map([[GRANITE, { tint: [.84, .84, .82] }], [TAN, { tint: [1, .84, .64] }], [RED, { tint: [.86, .82, .80] }]]);      // his map's Glass Desert is orange sand, its cliffs a deep ochre red
const landOf = (w) => String((w && w.D && w.D.id) || (w && w.place && w.place.id) || '').toLowerCase();
const put = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('stones: the baked material changed, not found once: ' + a.slice(0, 50)); return s.replace(a, () => b); };
const copy = (D) => { const b = bakedMaterial(D), m = b.clone(); m.uniforms = b.uniforms; m.defines = { ...b.defines }; m.userData = b.userData; return m; };      // its own shader, the same pictures
// o: tint; st = how far each is stretched, across and up; lean; tone = light to dark; warm = cool to warm
const MAT = new WeakMap();
export function stoneMaterial(D, o = {}) {
  let m = MAT.get(D); if (m) return m; m = copy(D); const f = x => x.toFixed(3), { st = [.30, .42], lean = .22, tone = .42, warm = .075, tint = [1, 1, 1] } = o;
  m.vertexShader = put(put(m.vertexShader, 'vec4 w=m*vec4(position,1.); vN=normalize(mat3(m)*normal);', `vec3 rt=m[3].xyz, rr=vec3(hash12(rt.xz*0.71),hash12(rt.zx*1.37+3.1),hash12(rt.xz*2.13+7.7)); vSt=rr;
        vec3 st=vec3(1.)+(rr-0.5)*vec3(${f(st[0])},${f(st[1])},${f(st[0])}); vec2 ln=(rr.zx-0.5)*${f(lean)};
        vec3 q0=position*st; q0.y+=dot(q0.xz,ln); vec3 n0=normal/st; n0.xz-=ln*n0.y;
        vec4 w=m*vec4(q0,1.); vN=normalize(mat3(m)*n0);`), 'varying vec3 vN;', 'varying vec3 vN; varying vec3 vSt;');
  m.fragmentShader = put(put(m.fragmentShader, 'float cu=curseAt(vW.xz);', `c*=vec3(${tint.map(f)})*(1.+(vSt.y-0.5)*${f(tone)})*mix(vec3(${f(1 - warm)},1.,${f(1 + warm)}),vec3(${f(1 + warm)},1.,${f(1 - warm * 1.4)}),vSt.x);
        float cu=curseAt(vW.xz);`), 'varying vec3 vN;', 'varying vec3 vN; varying vec3 vSt;');
  MAT.set(D, m); return m;
}
// the crystals: the light inside them (the bake's mask says how strongly each spot glows; the old ones' measure: a third at dusk, full in the blight, magenta
// where the curse is), veils in the depth that move as you walk round, bright rims and moonlight on the facets
let CM = null;
function crystalMaterial() {
  if (CM) return CM; const m = CM = copy(CRYSTAL);
  m.fragmentShader = put(m.fragmentShader, 'gl_FragColor=vec4(fogIt(col,vW),1.);', `{ float k=smoothstep(0.10,0.24,moss), vv=vivAt(vW.xz); vec3 V=normalize(uCam-vW), g=pow(texture2D(uCol,vUv).rgb,vec3(2.2));
          vec3 p=vW-(V+n*0.5)*0.30; float v1=vnoise(vec2(p.x*3.1+p.y*2.3,p.z*3.1-p.y*1.7)), v2=vnoise(vec2(p.x*9.+p.y*4.,p.z*9.+p.y*7.));
          float fr=pow(1.-clamp(dot(n,V),0.,1.),3.), sp=pow(max(dot(reflect(-V,n),uMoonDir),0.),26.);
          vec3 em=g*moss*(0.35+1.1*v1*v1+0.55*v2*v1+0.9*fr)*mix(0.50,1.7,vv); em=mix(em,vec3(1.,0.15,0.85)*dot(g,vec3(0.4))*moss*(0.9+1.2*v1),cu);
          col+=em*(0.88+0.12*sin(uTime*1.6+vW.x))*k; col+=(hemi(n)*0.9*fr+MOON*sp*0.9)*k; }
        gl_FragColor=vec4(fogIt(col,vW),1.);`);
  return m;
}
// the lands' lakebeds lay the same stones with the plants' own material, which reads its colours at the points: mossy above, grey below
const GEO = new WeakMap();
function stoneGeometry(D, l) {
  let G = GEO.get(D); if (!G) GEO.set(D, G = []); if (G[l]) return G[l]; const b = bakedGeometry(D, l), g = b.clone(), P = b.attributes.position, N = b.attributes.normal, n = P.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (N.getY(i) - .35) * 2)), v = .8 + .4 * Math.abs(Math.sin(P.getX(i) * 7.1 + P.getZ(i) * 5.3)); [[.15, .075], [.145, .10], [.13, .045]].forEach(([a, z], j) => { c[i * 3 + j] = (a + (z - a) * k) * v; }); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); for (const a of ['glow', 'sway']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n), 1)); g.userData = { ...b.userData }; return (G[l] = g);
}
const boulder = (d, Q, world) => { const D = LOOK[landOf(world)] || GRANITE; return { lods: d.lods.map((_, l) => ({ build: () => stoneGeometry(D, l ? 1 : 0) })), material: () => stoneMaterial(D, TONE.get(D)) }; };
export const KINDS = { rock: boulder, scree: boulder, crystal: (d) => ({ lods: d.lods.map((_, l) => ({ build: () => bakedGeometry(CRYSTAL, l) })), material: () => crystalMaterial() }) };
