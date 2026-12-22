// The desert's own plants, as on Christopher's Tidemark map ("Outlying habitats": columnar cactus, prickly pear, blue agave, barrel cactus, dry bunchgrass),
// for the Glass Desert, the Red Mesas and the Stormwall's red dry ground (Dec 22, 2026). Shapes: tools/models/places/desert.py. Laid out through added.js.
// The map's rule: they grow on its desert and mesa ground only, thicker on sand than on red rock (0.62 to 0.41), never on steep rock, in thickets that
// come and go over tens of metres; of a hundred seeds 6 or 7 are columnar cacti, 22 prickly pears, 25 agaves, 24 barrels, 22 bunchgrass.
import * as THREE from 'three';
import { noise, smooth } from 'ea/noise.js';
import { bakedMaterial } from 'ea/edges/bake/baked.js';
import { plantKind } from 'altars-plants';
import CACTUS from 'better-kits/cactus.baked.js';
import PEAR from 'better-kits/pricklypear.baked.js';
import AGAVE from 'better-kits/agave.baked.js';
import BARREL from 'better-kits/barrel.baked.js';
import GRASS from 'better-plants/bunchgrass.plant.js';
export const KINDS = {};      // (nothing of the old is swapped here; better/index.js asks every kinds file for this)

const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const GEO = new WeakMap(), MAT = new WeakMap();
// one level of one plant: a baked piece's shape and `tone`, a tint (1 = 127) and its own shadow at every point
function shape(D, v, l) {
  const m = D.variants[v][l]; if (GEO.has(m)) return GEO.get(m); const n = m.verts, bb = D.meta.bbox, P = new Uint16Array(b64(m.pos).buffer), pos = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = bb[c] + (bb[c + 3] - bb[c]) * P[i * 3 + c] / 65535;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b64(m.nrm).buffer), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b64(m.uv).buffer), 2, true)); g.setAttribute('tone', new THREE.BufferAttribute(b64(m.tone), 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(m.idx).buffer), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.tris = m.tris; GEO.set(m, g); return g;
}
// the baked piece's own material (the same light, curse and fog) with three things more: the tone, a little difference from plant to plant, and the moon
// caught in the spines when she looks toward it
function look(D) {
  let m = MAT.get(D); if (m) return m; const b = bakedMaterial(D), put = (s, a, c) => { if (!s.includes(a)) throw new Error('desert plants: the baked material has changed: ' + a); return s.replace(a, c); };
  let vs = put(b.vertexShader, 'void main(){', 'attribute vec4 tone; varying vec4 vTone; varying float vR; void main(){'); vs = put(vs, 'vLN=normal;', 'vLN=normal; vTone=tone; vR=0.5;\n        #ifdef USE_INSTANCING\n        vR=hash12(m[3].xz*0.73);\n        #endif\n');
  let fs = put(b.fragmentShader, 'void main(){', 'varying vec4 vTone; varying float vR; void main(){'); fs = put(fs, 'vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2));', 'vec3 c=pow(texture2D(uCol,vUv).rgb,vec3(2.2))*vTone.rgb*2.0*(0.84+0.32*vR); c*=mix(vec3(1.),mix(vec3(1.12,1.02,0.86),vec3(0.90,1.0,1.06),fract(vR*7.3)),0.8*(1.-moss)); ao*=vTone.a;');
  fs = put(fs, 'gl_FragColor=vec4(fogIt(col,vW),1.);', 'vec3 Vd=normalize(uCam-vW); col+=c*MOON*moss*(1.-cu)*(0.35+1.6*pow(max(dot(-Vd,uMoonDir),0.),3.))*vTone.a; gl_FragColor=vec4(fogIt(col,vW),1.);');
  m = new THREE.ShaderMaterial({ uniforms: b.uniforms, defines: { ...b.defines }, side: b.side, vertexShader: vs, fragmentShader: fs }); m.userData = b.userData; MAT.set(D, m); return m;
}
const row = (name, D, v, more) => ({ name, lods: [0, 1, 2].map(l => ({ build: () => shape(D, v, l) })), material: () => look(D), sink: 0, ...more });
const id = w => String((w.D && w.D.id) || '');

export const DESERT = {
  name: 'desert', lands: /^(glass|mesas|stormwall)$/,
  kinds(Q, w) {
    const T = Q.treeD, S = Q.smallD, big = [T[0] * 0.55, T[0] * 1.7, T[2] * 0.95], pear = [S * 0.30, S * 0.9, T[1] * 1.1], low = [S * 0.24, S * 0.75, S * 2.0];
    return [
      row('cactus0', CACTUS, 0, { dist: big, solid: 0.26, h: 4.7, keep: 6, cap: [60, 260, 1200] }), row('cactus1', CACTUS, 1, { dist: big, solid: 0.24, h: 3.5, keep: 6, cap: [60, 260, 1200] }),
      row('pear0', PEAR, 0, { dist: pear, solid: 0.42, h: 1.4, keep: 3, cap: [120, 500, 1600] }), row('pear1', PEAR, 1, { dist: pear, solid: 0.42, h: 1.0, keep: 3, cap: [120, 500, 1600] }),
      row('agave', AGAVE, 0, { dist: low, h: 0.8, keep: 2, cap: [160, 700, 2500] }), row('barrel', BARREL, 0, { dist: low, solid: 0.26, h: 0.8, keep: 2.5, cap: [160, 700, 2500] }),
      { name: 'bunchgrass', h: 0.9, sink: 0, keep: 1, cap: [260, 1100, 3500], ...plantKind(GRASS, { lods: [0, 1, 2], dist: low }, Q, { trans: 0.55, wind: 1.1, levels: 3 }) },
    ];
  },
  sow(w, K, R, { free, put, clear }) {
    const H = w.HALF, C = 2.6, glass = id(w) === 'glass', b2 = w.b2 ? (x, z, c) => w.b2(x, z, c) : () => 0;
    // [name, share, clear ground round it, smallest and largest size, steepest ground]
    const KIND = [['cactus', 0.085, 2.4, 0.78, 1.28, 0.34], ['pear', 0.300, 1.15, 0.72, 1.25, 0.42], ['agave', 0.545, 0.75, 0.70, 1.30, 0.5], ['barrel', 0.755, 0.55, 0.65, 1.35, 0.42], ['bunchgrass', 1.01, 0.5, 0.75, 1.35, 0.5]];
    for (let z = -H; z < H; z += C) for (let x = -H; x < H; x += C) {
      const px = x + R() * C, pz = z + R() * C, die = R(), pick = R(), size = R(), turn = R() * 6.283, twin = R(); if (die > 0.62) continue;
      // the map's own thickets (its sines, in metres), gathered into loose groups with open ground between them
      const th = 0.51 + 0.22 * Math.cos(px * 0.097 + pz * 0.19) + 0.19 * Math.sin(pz * 0.084 - px * 0.21) + 0.12 * Math.sin(px * 0.95 + pz * 0.2), gr = smooth(0.40, 0.66, noise(px * 0.024 + 31, pz * 0.024 - 7)); if (die > 0.62 * (th + 0.19) * (0.05 + 0.75 * gr)) continue;
      if (w.wallDist(px, pz) < 14 || clear(px, pz, 12) || w.shoreAt(px, pz) < 9 || w.h(px, pz) < w.wlAt(px, pz) + 0.8) continue;
      const g = w.weights(px, pz, ['desert', 'mesa']), dry = g.desert + g.mesa * 0.66; if (die > 0.62 * dry * (th + 0.19) * (0.05 + 0.75 * gr) || (glass && b2(px, pz, 1) > 0.12)) continue;
      const k = KIND.find(q => pick < q[1]), s = w.slopeAt(px, pz); if (s > k[5] || !free(px, pz, k[2])) continue;
      const name = k[0] === 'cactus' || k[0] === 'pear' ? k[0] + (twin < 0.55 ? 0 : 1) : k[0], sz = k[3] + (k[4] - k[3]) * size; put(name, px, pz, sz, turn, k[2] * 0.6 * sz);
      if (k[0] !== 'cactus' && twin > 0.45) for (let q = 0; q < 2; q++) { const a = turn + q * 2.3 + 1, d = k[2] * (1.5 + size) , ax = px + Math.cos(a) * d, az = pz + Math.sin(a) * d; if (w.slopeAt(ax, az) < k[5] && free(ax, az, k[2] * 0.45)) put(k[0] === 'pear' ? 'pear1' : k[0], ax, az, sz * (0.62 + 0.2 * q), a * 3, k[2] * 0.4 * sz); }      // its own young beside it
    }
  },
};
