// The Heartisle: Coven's look on Eleven Altars' models, copied unchanged from Mirrormere's mere_marks.js (which copied
// Home Isle's isle_marks.js): the colour grade for the kit material (covenMat), the baked pieces (gradeShader) and the
// great altar's stone (gradeStone), the cheaper copies far off (LOD, simpler, simplerPiece) and fixNormals.
// Only `export` was added where the Heartisle's other files need a name.
import * as THREE from 'three';
import { kitMaterials } from 'ea/altars.js';
const QS = new URLSearchParams(location.search);
// ---------------------------------------------------------------- Coven's look (copied from isle_marks.js, unchanged)
// Eleven Altars' altar material (altars.js altarMat, copied: it is not let out), with the colour grade added.
const GRADE = { sat: 0.35, glow: 0.6, leaf: 0.75 };
export function covenMat(lit, side = THREE.FrontSide) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side });
  m.onBeforeCompile = sh => {
    sh.uniforms.uLit = lit;
    sh.vertexShader = 'attribute float glow;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    sh.fragmentShader = 'uniform float uLit;\nvarying float vGlow;\n' + sh.fragmentShader
      // Altars: the grade. Greens (moss, leaves, grass) go toward the dusk green of the island's plants; every other
      // colour keeps its hue but loses a third of its colour and warms a little (Eleven Altars' lilac stone reads grey)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 c = diffuseColor.rgb; float L = dot(c, vec3(0.3, 0.5, 0.2));
          float green = smoothstep(0.0, 0.04, c.g - max(c.r, c.b));
          vec3 rest = mix(c, vec3(L), ${GRADE.sat.toFixed(2)}) * vec3(1.0, 0.97, 0.9);
          vec3 leaf = vec3(0.30, 0.42, 0.20) * (0.15 + 1.1 * min(L, 0.32));
          diffuseColor.rgb = mix(rest, leaf, green * ${GRADE.leaf.toFixed(2)}); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * (vGlow >= 0.0 ? vGlow : -vGlow * (0.1 + 0.9 * uLit)) * ${GRADE.glow.toFixed(2)};`)
      .replace('#include <opaque_fragment>', 'outgoingLight += vec3(0.5, 0.55, 1.0) * pow(1.0 - saturate(abs(dot(normalize(normal), normalize(vViewPosition)))), 2.6) * 0.22 + diffuseColor.rgb * 0.2;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'altarsCoven1';
  return m;
}
export function materials(lit) { const M = kitMaterials(lit); if (!QS.has('eacolours')) { M.solid = covenMat(lit); M.thin = covenMat(lit, THREE.DoubleSide); } return M; }
// Altars (Mirrormere): the same grade, in the same numbers, for the baked materials (their colour is `c`, read from the
// painted picture): the grade on c, the same cool rim and lift as covenMat, and glows at GRADE.glow
const GRADE_GLSL = `{ float gL = dot(c, vec3(0.3, 0.5, 0.2)); float gGreen = smoothstep(0.0, 0.04, c.g - max(c.r, c.b));
          vec3 gRest = mix(c, vec3(gL), ${GRADE.sat.toFixed(2)}) * vec3(1.0, 0.97, 0.9);
          vec3 gLeaf = vec3(0.30, 0.42, 0.20) * (0.15 + 1.1 * min(gL, 0.32));
          c = mix(gRest, gLeaf, gGreen * ${GRADE.leaf.toFixed(2)}); }`;
const RIM_GLSL = `{ vec3 gV = normalize(uCam - vW), gN = normalize(vN); col += vec3(0.5, 0.55, 1.0) * pow(1.0 - clamp(abs(dot(gN, gV)), 0.0, 1.0), 2.6) * 0.22 + c * 0.2; }`;
const GRADED = new WeakMap();
export function gradeShader(m) {
  if (!m || !m.isShaderMaterial || QS.has('eacolours')) return m;
  if (GRADED.has(m)) return GRADED.get(m);
  let fs = m.fragmentShader, n = 0;
  fs = fs.replace(/(vec3 c=pow\(texture2D\(uCol,vUv\)\.rgb,vec3\(2\.2\)\)[^;]*;)/, (a) => { n++; return a + '\n    ' + GRADE_GLSL; });
  fs = fs.replace('gl_FragColor=vec4(fogIt(col,vW),1.);', () => { n++; return RIM_GLSL + '\n    gl_FragColor=vec4(fogIt(col,vW),1.);'; });
  fs = fs.replace('*glow*uGlow.w;', `*glow*uGlow.w*${GRADE.glow.toFixed(2)};`);
  if (n !== 2) { console.warn('grade: not found in', m.userData && m.userData.baked); GRADED.set(m, m); return m; }
  const g = new THREE.ShaderMaterial({ uniforms: m.uniforms, defines: { ...(m.defines || {}) }, vertexShader: m.vertexShader, fragmentShader: fs,
    transparent: m.transparent, depthWrite: m.depthWrite, side: m.side, blending: m.blending });
  g.userData = { ...m.userData, graded: true }; GRADED.set(m, g); return g;
}
// the great altar's stone (altars2/stone.js stoneMaterial, its own MeshStandardMaterial): the grade on its colour only
// (it already has its own rim and self-light, as covenMat's)
export function gradeStone(m) {
  if (!m || QS.has('eacolours')) return;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { before(sh, r); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);', 'diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);\n        { vec3 c = diffuseColor.rgb; ' + GRADE_GLSL + ' diffuseColor.rgb = c; }'); };
  m.customProgramCacheKey = () => key + 'Coven';
}

// ---------------------------------------------------------------- the cheaper copies (copied from isle_marks.js, unchanged)
export const LOD = { err: [0.03, 0.1, 0.3], px: { phone: 520, laptop: 800, ultra: 1200 } };
export function simpler(g, err, prune = true) {
  const S = window.MeshoptSimplifier; if (!g || !S || !S.supported) return g;
  const P = g.attributes.position.array, remap = S.generatePositionRemap(P, 3), src = g.index.array, idx = new Uint32Array(src.length);
  for (let i = 0; i < src.length; i++) idx[i] = remap[src[i]];
  let out; try { out = S.simplify(idx, P, 3, 0, err, prune ? ['ErrorAbsolute', 'Prune'] : ['ErrorAbsolute'])[0]; } catch (e) { return g; }
  if (!out || out.length < 3) return null;
  const nv = P.length / 3, map = new Int32Array(nv).fill(-1); let n = 0;
  for (let i = 0; i < out.length; i++) { const v = out[i]; if (map[v] < 0) map[v] = n++; }
  const o = new THREE.BufferGeometry();
  for (const name in g.attributes) { const a = g.attributes[name], k = a.itemSize, A = a.array, B = new A.constructor(n * k);
    for (let v = 0; v < nv; v++) { const r = map[v]; if (r >= 0) for (let q = 0; q < k; q++) B[r * k + q] = A[v * k + q]; }
    o.setAttribute(name, new THREE.BufferAttribute(B, k, a.normalized)); }
  const I = new Uint32Array(out.length); for (let i = 0; i < out.length; i++) I[i] = map[out[i]];
  o.setIndex(new THREE.BufferAttribute(I, 1)); o.computeBoundingSphere(); return o;
}
export function fixNormals(g) {
  const a = g && g.attributes.normal; if (!a) return; const A = a.array; let n = 0;
  for (let i = 0; i < A.length; i += 3) { const l = A[i] * A[i] + A[i + 1] * A[i + 1] + A[i + 2] * A[i + 2]; if (!(l > 1e-12)) { A[i] = 0; A[i + 1] = a.normalized ? 127 : 1; A[i + 2] = 0; n++; } }
  if (n) a.needsUpdate = true;
}
export const triCount = (g) => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0);
export function simplerPiece(G, err, k) {
  const out = { solid: simpler(G.solid, err), thin: simpler(G.thin, err, false), galaxy: simpler(G.galaxy, err), flames: k === 0 ? G.flames : null, smoke: null,
    painted: k === 0 ? G.painted : null, skull: k === 0 ? G.skull : null, spins: G.spins.map(s => ({ ...s, geo: simpler(s.geo, err) })).filter(s => s.geo) };
  out.tris = ['solid', 'thin', 'galaxy', 'flames', 'painted'].reduce((t, q) => t + triCount(out[q]), 0) + out.spins.reduce((t, s) => t + triCount(s.geo), 0);
  return out;
}

