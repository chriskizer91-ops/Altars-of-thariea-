// Better plants (Dec 22, 2026): foliage baked by tools/models/bakekit.py (real modelled leaves and stems, baked onto cards and
// light stems), lit like the game's own trees (shared/trees.js: hemi and moon light, wind, gust, the curse, the fog).
//   plantGeometry(data, variant, level)   the shape
//   plantMaterial(data, o)                o: { tint: [r,g,b], gain, trans (light through leaves), wind, natural (0..1 toward the meadow's dusk green),
//                                              shine (a soft sheen, 0..1), vivid (0..1 how much the blight's vivid colours take it) }
//   plantKind(data, d, Q, o)              a row for better/index.js: the d row with this plant's shapes and material
// data (assets/3d/plants/<name>.plant.js): { meta: { name, bbox, alpha }, atlas: webp with alpha, nrm?: webp, variants: [ [level...] ] }, a level is
// { verts, tris, pos (uint16 in bbox), nrm (int8), uv (uint16), sway (uint8 x2: bend, flutter), part (uint8: 0 solid, 255 leaf), ao (uint8), idx (uint16) }
import * as THREE from 'three';
import { U, GLSL } from 'ea/world.js';
const b64 = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const GEO = new WeakMap(), TEX = new WeakMap();
export function plantGeometry(D, v = 0, l = 0) {
  let M = GEO.get(D); if (!M) GEO.set(D, M = {}); const key = v + ':' + l; if (M[key]) return M[key];
  const m = D.variants[v][l], n = m.verts, bb = D.meta.bbox, P = new Uint16Array(b64(m.pos).buffer), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pos[i * 3 + c] = bb[c] + (bb[c + 3] - bb[c]) * P[i * 3 + c] / 65535;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b64(m.nrm).buffer), 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b64(m.uv).buffer), 2, true));
  const S = b64(m.sway), A = b64(m.ao), R = b64(m.part), w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { w[i * 4] = S[i * 2]; w[i * 4 + 1] = S[i * 2 + 1]; w[i * 4 + 2] = R[i]; w[i * 4 + 3] = A[i]; }
  g.setAttribute('leafy', new THREE.BufferAttribute(w, 4, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(m.idx).buffer), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.tris = m.tris;
  return (M[key] = g);
}
// the atlas: colour with alpha. Mip levels keep the leaves' cover (each level's alpha is lifted till as much passes the test as in the full
// picture), or far leaves thin out to nothing
function atlas(D) {
  let t = TEX.get(D); if (t) return t;
  const c = document.createElement('canvas'); c.width = c.height = 4; t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = false; TEX.set(D, t);
  const small = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, im = new Image();
  t.userData.ready = new Promise(done => { im.onload = () => {
    let W = im.width, H = im.height; if (small && W > 512) { W >>= 1; H >>= 1; }
    const draw = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
    const L0 = draw(W, H), cover = (d, s) => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] * s > 115) n++; return n / (d.length / 4); }, want = cover(L0.data, 1), mips = [];
    for (let w = W, h = H; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) {
      const L = w === W ? L0 : draw(w, h);
      if (w !== W) { let lo = 1, hi = 4; for (let k = 0; k < 7; k++) { const s = (lo + hi) / 2; if (cover(L.data, s) < want) lo = s; else hi = s; } const s = (lo + hi) / 2; for (let i = 3; i < L.data.length; i += 4) L.data[i] = Math.min(255, L.data[i] * s); }
      mips.push({ data: new Uint8Array(L.data.buffer.slice(0)), width: w, height: h }); if (w === 1 && h === 1) break;
    }
    // rows are given bottom first (flipY does not reach raw data)
    for (const m of mips) { const row = m.width * 4, d = m.data, o = new Uint8Array(d.length); for (let y = 0; y < m.height; y++) o.set(d.subarray((m.height - 1 - y) * row, (m.height - y) * row), y * row); m.data = o; }
    const D2 = new THREE.DataTexture(mips[0].data, W, H, THREE.RGBAFormat); D2.mipmaps = mips; D2.generateMipmaps = false; D2.minFilter = THREE.LinearMipmapLinearFilter; D2.magFilter = THREE.LinearFilter; D2.colorSpace = THREE.SRGBColorSpace; D2.anisotropy = 4; D2.needsUpdate = true;
    t.userData.swap && t.userData.swap.forEach(u => { u.value = D2; }); t.userData.full = D2; done(D2);
  }; im.onerror = () => done(null); });
  t.userData.swap = []; im.src = D.atlas; return t;
}
const v3 = a => new THREE.Vector3(...a);
export function plantMaterial(D, o = {}) {
  const T = atlas(D), uA = { value: T.userData.full || T }; T.userData.swap.push(uA);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: { ...U, uAtlas: uA, uTint: { value: v3(o.tint || [1, 1, 1]) }, uGain: { value: o.gain ?? 1 }, uTrans: { value: o.trans ?? 0.5 }, uWindK: { value: o.wind ?? 1 }, uNatural: { value: o.natural ?? 0 }, uShine: { value: o.shine ?? 0 }, uVivid: { value: o.vivid ?? 0.7 } },
    vertexShader: GLSL + /* glsl */`attribute vec4 leafy; uniform float uWindK; varying vec3 vN, vW; varying vec2 vUv; varying vec3 vP; varying float vR;
      void main(){ mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
        m=m*instanceMatrix;
        #endif
        vec3 root=m[3].xyz; float sc=length(m[0].xyz); vec4 w=m*vec4(position,1.); vec2 dir=normalize(uWind.xy+1e-5);
        float g=sin(uTime*1.5+root.x*0.11+root.z*0.08)*0.5+sin(uTime*3.3+root.x*0.6)*0.12, band=gustAt(root.xz);   // the grass's own wave, at the foot
        float bend=leafy.x*(0.3+0.55*g+1.6*band)*uWind.z*0.55*sc*edgeK(root.xz)*uWindK; w.xz+=dir*bend; w.y-=abs(bend)*0.12*leafy.x;
        float ph=dot(w.xyz,vec3(1.7,2.3,1.3)), fl=leafy.y*(sin(uTime*4.3+ph)*0.5+sin(uTime*7.1+ph*1.7)*0.25)*0.045*(0.6+0.8*uWind.z*edgeK(root.xz)+2.*band)*sc*uWindK;
        w.xyz+=vec3(fl,fl*0.5,-fl*0.7);
        vN=normalize(mat3(m)*normal); vW=w.xyz; vUv=uv; vP=vec3(leafy.z,leafy.w,0.); vR=hash12(root.xz*0.73); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: GLSL + /* glsl */`uniform sampler2D uAtlas; uniform vec3 uTint; uniform float uGain, uTrans, uNatural, uShine, uVivid; varying vec3 vN, vW; varying vec2 vUv; varying vec3 vP; varying float vR;
      void main(){ vec4 a=texture2D(uAtlas,vUv); if(vP.x>0.5&&a.a<0.45) discard; vec3 n=normalize(vN); bool leaf=vP.x>0.5;
        if(!leaf&&!gl_FrontFacing) n=-n;                                   // a leaf keeps its given normal on both sides (soft, rounded light)
        vec3 alb=a.rgb*uGain*uTint*(0.88+0.24*vR); float L=dot(alb,vec3(0.3,0.5,0.2));
        alb=mix(alb,vec3(0.30,0.42,0.20)/0.34*L,uNatural);
        float k=fract(vW.x*0.05+vW.z*0.031)>0.6?1.:0.; alb=mix(alb,L*mix(vec3(0.55,1.35,1.05),vec3(1.15,0.85,1.7),k)*1.4,vivAt(vW.xz)*uVivid);
        float cu=curseAt(vW.xz); alb=mix(alb,vec3(dot(alb,vec3(0.3,0.4,0.3)))*vec3(0.5,0.25,0.65)*0.5,cu*0.8);
        float ao=vP.y, ndl=dot(n,uMoonDir), lit=max(ndl,0.)+(leaf?max(-ndl,0.)*uTrans:0.); vec3 V=normalize(uCam-vW);
        vec3 col=alb*(hemi(n)*2.2*(0.25+0.75*ao)+MOON*lit*1.5*(0.4+0.6*ao));
        if(leaf) col+=alb*MOON*pow(max(dot(-V,uMoonDir),0.),4.)*uTrans*1.2*ao;   // the moon seen through the leaves
        col+=MOON*pow(max(dot(reflect(-uMoonDir,n),V),0.),24.)*uShine*0.25*ao;
        gl_FragColor=vec4(fogIt(col,vW),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.userData.ready = T.userData.ready; return m;
}
const KEEP = new WeakMap();
export function plantKind(D, d, Q, o = {}) {
  let mat = KEEP.get(D); if (!mat) KEEP.set(D, mat = plantMaterial(D, o)); const v = o.variant ?? 0, L = D.variants[v];
  const n = Math.max(o.levels || d.lods.length, 1);
  return { lods: Array.from({ length: n }, (_, i) => ({ build: () => plantGeometry(D, v, Math.min(i, L.length - 1)) })), dist: o.dist || d.dist, material: () => mat };
}
