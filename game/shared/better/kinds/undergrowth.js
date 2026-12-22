// The remade undergrowth (tools/models/places/undergrowth.py): fern, bush, mushrooms, crops, hedgerow, scrub, willow. Placement, size and walking round them are the lands' own.
import * as THREE from 'three';
import { plantKind } from 'altars-plants';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import FERN from 'better-plants/fern.plant.js';
import BUSH from 'better-plants/bush.plant.js';
import WHEAT from 'better-plants/wheat.plant.js';
import CORN from 'better-plants/corn.plant.js';
import HEDGE from 'better-plants/hedgerow.plant.js';
import SCRUB from 'better-plants/scrub.plant.js';
import WILLOW from 'better-plants/willow.plant.js';
import SHROOM from 'better-kits/shroom.baked.js';
import CAP from 'better-kits/cap.baked.js';
const land = w => String((w && (w.id || (w.place && w.place.id))) || '');
const open = w => /harvest|glass|storm|mesa/i.test(land(w));
// a mushroom: the baked piece's own material and one more line, its soft light (the mask plane says where: gills, warts, the cap's rim). As the old ones: gentle
// at dusk, brighter near the blight, where the caps take its teal and lilac, and the curse's magenta inside it
const GLOW = new WeakMap();
function glowMaterial(D) {
  let m = GLOW.get(D); if (m) return m; const b = bakedMaterial(D), a = 'float cu=curseAt(vW.xz);', z = 'gl_FragColor=vec4(fogIt(col,vW),1.);';
  if (!b.fragmentShader.includes(a) || !b.fragmentShader.includes(z)) return b;
  m = new THREE.ShaderMaterial({ uniforms: b.uniforms, defines: b.defines, vertexShader: b.vertexShader, fragmentShader: b.fragmentShader
    .replace(a, 'float vv=vivAt(vW.xz), Lg=dot(c,vec3(0.3,0.5,0.2)); { float k=fract(vW.x*0.05+vW.z*0.031)>0.6?1.:0.; c=mix(c,Lg*mix(vec3(0.5,1.35,1.15),vec3(1.25,0.8,1.75),k)*1.25,vv*0.75); }\n        ' + a)
    .replace(z, 'vec3 em=(c*1.1+vec3(0.030,0.085,0.062)*(1.-vv*0.4))*moss*mix(0.42,1.9,vv); em=mix(em,vec3(1.,0.15,0.85)*moss*0.9,cu); col+=em*(0.85+0.15*sin(uTime*2.+vW.x));\n        ' + z) });
  m.userData = b.userData; GLOW.set(D, m); return m;
}
const mushroom = (D, d, levels, w, more) => ({ lods: levels.map(l => ({ build: () => bakedGeometry(D, l) })), material: l => l === 3 ? w.propMaterial() : glowMaterial(D), ...more });
export const KINDS = {
  fern: (d, Q, w) => plantKind(FERN, d, Q, { trans: .7, tint: [.78, .84, .82], natural: .62, variant: open(w) ? 1 : 0, levels: 3, dist: [Q.smallD * .28, Q.smallD * .62, Q.smallD * 1.15] }),
  bush: (d, Q) => plantKind(BUSH, d, Q, { trans: .55, tint: [.92, .95, .92], natural: .45 }),
  willow: (d, Q) => plantKind(WILLOW, d, Q, { trans: .6, tint: [.84, .89, .86], natural: .6, wind: 1.15 }),
  wheat: (d, Q) => ({ ...plantKind(WHEAT, d, Q, { trans: .5, levels: 3, tint: [.92, .90, .86], dist: [Q.smallD * .4, Q.smallD, Q.treeD[2] * .8] }), cap: [400, 1600, 6000] }),
  corn: (d, Q) => ({ ...plantKind(CORN, d, Q, { trans: .45, levels: 3, tint: [.84, .82, .76], dist: [Q.smallD * .45, Q.smallD * 1.1, Q.treeD[2] * .8] }), cap: [350, 1500, 5000] }),
  hedgerow: (d, Q) => ({ ...plantKind(HEDGE, d, Q, { trans: .4, tint: [.92, .95, .92], natural: .3, levels: 3, dist: [Q.treeD[0] * .7, Q.treeD[0] * 1.7, Q.treeD[2] * .9] }), cap: [250, 700, 2600] }),
  scrub: (d, Q, w) => ({ ...plantKind(SCRUB, d, Q, { trans: .4, levels: 3, dist: [Q.smallD * .5, Q.smallD * 1.3, Q.treeD[1] * 1.1] }), cap: [400, 1600, 5000] }),
  shroom: (d, Q, w) => mushroom(SHROOM, d, [0, 1], w, { dist: [Q.smallD * .4, Q.smallD] }),
  cap: (d, Q, w) => mushroom(CAP, d, [0, 1, 1], w),      // its fourth, farthest level is the region builder's own few triangles
};
