// bump pictures slimmed (tools/models/slim_pictures.py)
// Real stone for the landmarks that are built in code (Eleven Altars' landmarks.js and Frostcrown's copy of its observatory): Dec 22, 2026.
// Their boxes and cylinders carried only a colour a point; here each part also says what it is made of (hewn rock, level courses of masonry,
// paving, basalt columns, bark, boards, plaster) and the material lays the matching seamless picture on it: colour, relief and the shadow in
// the cracks (made by tools/models/places/landmarks_tiles.py from Christopher's photos). It is laid by position, from three sides or round
// the tower, so no shape, floor, door or collision changes. The painted colours still say where it is lighter, darker, mossy or snowy.
//   register(name, tile)      a pack adds its tiles (landstone_walls.js, landstone_isle.js); a land without a pack keeps everything as it was
//   dress(KIT)                called once by altars.js: the kit's stone shapes and stone colours name their stone
//   W(col, spec)              a colour or colour function with its stuff: { l: tile, m: mode, r: repeats round, big: 1, v: vein }
//     modes: 0 from three sides; 1 round the piece's own middle (r = how many times the tile goes round); 2 grain running outward; 3, 4 grain along x, z; 'auto' along its longest side
import * as THREE from 'three';
const LAYERS = [], IX = {};
export function register(name, d) { if (IX[name] == null) { IX[name] = LAYERS.length; LAYERS.push({ name, ...d }); } }
const REF = { rock: .22, masonry: .22, paving: .22, basalt: .11, bark: .075, wood: .06, plaster: .72 };
// how bright each stuff stands in the game's dusk, and a little cooler for the stones (the photos are warm)
const GAIN = { rock: [1.42, 1.46, 1.54], masonry: [1.36, 1.38, 1.44], paving: [1.4, 1.42, 1.48], basalt: [1.35, 1.35, 1.42], bark: [1.55, 1.5, 1.45], wood: [1.5, 1.48, 1.45], plaster: [1.2, 1.2, 1.22] };
export function W(col, spec) { const f = typeof col === 'function' ? (v, n, i) => col(v, n, i) : () => col; f.wear = spec; return f; }
let RN = 7; const rnd = () => (RN = (RN * 16807) % 2147483647) / 2147483647;
const _b = new THREE.Box3(), _s = new THREE.Vector3();
export function wearG(g, w) {
  if (!w || IX[w.l] == null) return g; let m = w.m || 0; const n = g.attributes.position.count, a = new Float32Array(n * 4);
  if (m === 'auto') { _b.setFromBufferAttribute(g.attributes.position).getSize(_s); m = _s.x > _s.y && _s.x > _s.z ? 3 : _s.z > _s.y ? 4 : 0; }
  const z = w.r != null ? w.r : rnd(), y = m + (w.big ? 10 : 0), l = IX[w.l] + 1, v = w.v || 0; for (let i = 0; i < n * 4; i += 4) { a[i] = l; a[i + 1] = y; a[i + 2] = z; a[i + 3] = v; }
  g.setAttribute('stn', new THREE.BufferAttribute(a, 4)); return g;
}
export function dress(KIT) {
  for (const k of ['hewn', 'polySlab', 'rock']) { const f = KIT[k]; KIT[k] = (...a) => {
    // the observatory's wall: thirty-six upright lengths; without their cut corners they stand as one round wall of level courses
    const wall = k === 'hewn' && a[0] === .9 && a[2] === 1.34; if (wall && LAYERS.length) a[3] = { ...a[3], chamfer: 0, rough: .008, seg: .11 };
    const g = f(...a); g.userData.wear = wall ? { l: 'masonry', m: 1, r: 10, wall: 1 } : { l: 'rock' };
    if (wall && LAYERS.length && a[1] < 3 && a[1] !== 1 && a[1] !== .9) { const p = g.attributes.position, h = a[1]; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + .5; if (t > .05) { const q = Math.floor((p.getZ(i) + .67) / .335), c = [.34, 0, .16, .42][(q + (a[3].seed || 0) * 3) & 3]; p.setY(i, p.getY(i) - Math.min(c, h * .5) * t); } } g.computeVertexNormals(); }
    return g; }; }
  const sc = KIT.stoneCol; KIT.stoneCol = (...a) => W(sc(...a), { l: 'rock' });
  const B = KIT.Build.prototype; for (const k of ['add', 'addThin']) { const f = B[k]; B[k] = function (g, col, ...r) { const u = g.userData.wear, o = f.call(this, g, col, ...r); if (this.wear && LAYERS.length) { let w = (u && u.wall && u) || (col && col.wear) || u;
    if (!w && this.wear === 'round') { const q = g.parameters || {}; if (g.type === 'CircleGeometry' && q.radius > 5) w = { l: 'paving' }; else if (g.type === 'TorusGeometry' && q.radius > 5) w = { l: 'rock' }; }
    if (w) wearG(g, w); } return o; }; }
}
// before a piece is merged: parts of no particular stuff say so
export function fill(list) { if (list.some(g => g.attributes.stn)) for (const g of list) if (!g.attributes.stn) g.setAttribute('stn', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); return list; }

let UNI = null;
function uniforms() {
  if (UNI) return UNI; const small = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, S = small ? 512 : 1024, n = LAYERS.length;
  const mk = (s, ch, fill) => { const a = new Uint8Array(s * s * n * ch); for (let i = 0; i < a.length; i++) a[i] = fill[i % ch]; const t = new THREE.DataArrayTexture(a, s, s, n); t.format = ch === 4 ? THREE.RGBAFormat : THREE.RGFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = small ? 2 : 6; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
  UNI = { uStC: { value: mk(2, 4, [125, 118, 108, 235]) }, uStN: { value: mk(2, 2, [128, 128]) }, uStS: { value: LAYERS.map(l => new THREE.Vector2(1 / l.size, REF[l.name] || .2)) }, uStG: { value: LAYERS.map(l => new THREE.Vector3(...(GAIN[l.name] || [1, 1, 1]))) } };
  const im = b => new Promise((a, r) => { const i = new Image(); i.onload = () => a(i); i.onerror = r; i.src = 'data:image/webp;base64,' + b; });
  UNI.ready = (async () => {
    const C = mk(S, 4, [0, 0, 0, 0]), N = mk(S, 2, [0, 0]), c = document.createElement('canvas'); c.width = S; c.height = S * 3; const g = c.getContext('2d', { willReadFrequently: true });
    for (let k = 0; k < n; k++) { const L = LAYERS[k], [ic, ia] = await Promise.all([im(L.col), im(L.nao)]); const o = S * S * k;
      g.drawImage(ic, 0, 0, S, S); const A = g.getImageData(0, 0, S, S).data; g.drawImage(ia, 0, 0, S, S * 3); const B = g.getImageData(0, 0, S, S * 3).data, q = S * S;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = y * S + x, d = o + (S - 1 - y) * S + x; C.image.data[d * 4] = A[s * 4]; C.image.data[d * 4 + 1] = A[s * 4 + 1]; C.image.data[d * 4 + 2] = A[s * 4 + 2]; C.image.data[d * 4 + 3] = B[(s + 2 * q) * 4]; N.image.data[d * 2] = B[s * 4]; N.image.data[d * 2 + 1] = B[(s + q) * 4]; }
      L.col = L.nao = null; }
    C.needsUpdate = N.needsUpdate = true; const a = UNI.uStC.value, b = UNI.uStN.value; UNI.uStC.value = C; UNI.uStN.value = N; a.dispose(); b.dispose();
  })().catch(e => console.warn('landmark stone failed to load', e));
  return UNI;
}
const HEAD = n => `#define STN_SNOW ${IX.basalt == null}
flat varying vec4 vSt; varying vec3 vOP; varying vec3 vON; uniform mat3 normalMatrix; uniform highp sampler2DArray uStC; uniform highp sampler2DArray uStN; uniform vec2 uStS[${n}]; uniform vec3 uStG[${n}]; float stVein = 0.;
vec4 stAcc; vec3 stG;
void stLay(float w, float l, vec2 p, vec2 dx, vec2 dy, vec3 U, vec3 V){ if (w < 0.03) return; vec4 c = textureGrad(uStC, vec3(p, l), dx, dy); vec2 s = (textureGrad(uStN, vec3(p, l), dx, dy).rg - 0.50196) * 3.; stAcc += w * vec4(pow(c.rgb, vec3(2.2)), c.a); stG += w * (s.x * U + s.y * V); }
float stN2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); vec4 h = fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
`;
const BODY = `
{ vec3 oX = dFdx(vOP), oY = dFdy(vOP);
if (vSt.x > 0.5) {
  float l = floor(vSt.x - 0.5), md = mod(vSt.y + 0.1, 10.), big = vSt.y > 9.5 ? 0.3 : 1.; int m = int(md); vec2 SR = uStS[int(l)]; float S = SR.x * big; vec3 P = vOP + vec3(1e-4, 0., 0.), N = normalize(vON + vec3(0., 1e-5, 0.));
  stAcc = vec4(0.); stG = vec3(0.); vec3 X = vec3(1.,0.,0.), Y = vec3(0.,1.,0.), Z = vec3(0.,0.,1.);
  if (m == 1 || m == 2) { float r = max(length(P.xz), 0.05); vec3 R = vec3(P.x, 0., P.z) / r, T = vec3(-R.z, 0., R.x); float a = atan(P.z, P.x), rep = m == 1 ? vSt.z : 8., k = rep / 6.2831853;
    vec3 w = pow(abs(vec3(dot(N, R), dot(N, T), N.y)), vec3(6.)); w /= w.x + w.y + w.z;
    vec2 ax = vec2(dot(oX, T) / r * k, 0.), ay = vec2(dot(oY, T) / r * k, 0.); vec2 rx = vec2(dot(oX, R), 0.) * S, ry = vec2(dot(oY, R), 0.) * S;
    if (m == 1) { stLay(w.x, l, vec2(a * k, P.y * S), ax + vec2(0., oX.y * S), ay + vec2(0., oY.y * S), T, Y); stLay(w.y, l, vec2(r, P.y) * S, rx + vec2(0., oX.y * S), ry + vec2(0., oY.y * S), R, Y); stLay(w.z, l, P.xz * S, oX.xz * S, oY.xz * S, X, Z); }
    else { stLay(w.x, l, vec2(a * k, P.y * S), ax + vec2(0., oX.y * S), ay + vec2(0., oY.y * S), T, Y); stLay(w.y, l, vec2(P.y, r) * S, vec2(oX.y * S, rx.x), vec2(oY.y * S, ry.x), Y, R); stLay(w.z, l, vec2(a * k, r * S), ax + rx.yx, ay + ry.yx, T, R); }
  } else { vec3 w = pow(abs(N), vec3(6.)); w /= w.x + w.y + w.z; vec2 o = vec2(vSt.z * 7.3, vSt.z * 17.9);
    if (m == 3) { stLay(w.x, l, P.zy * S + o, oX.zy * S, oY.zy * S, Z, Y); stLay(w.y, l, P.zx * S + o, oX.zx * S, oY.zx * S, Z, X); stLay(w.z, l, P.yx * S + o, oX.yx * S, oY.yx * S, Y, X); }
    else if (m == 4) { stLay(w.x, l, P.yz * S + o, oX.yz * S, oY.yz * S, Y, Z); stLay(w.y, l, P.xz * S + o, oX.xz * S, oY.xz * S, X, Z); stLay(w.z, l, P.xy * S + o, oX.xy * S, oY.xy * S, X, Y); }
    else { stLay(w.x, l, P.zy * S + o, oX.zy * S, oY.zy * S, Z, Y); stLay(w.y, l, P.xz * S + o, oX.xz * S, oY.xz * S, X, Z); stLay(w.z, l, P.xy * S + o, oX.xy * S, oY.xy * S, X, Y); } }
  // the painted colour's light and dark, its moss and its snow; then the stone's own colour
  vec3 pc = vColor.rgb; float L = dot(pc, vec3(0.3, 0.5, 0.2)), ref = SR.y; vec3 c = stAcc.rgb; float own = dot(c, vec3(0.3, 0.5, 0.2)) / ref;
  float rn = m == 1 ? 0.5 : vSt.z; c *= pow(clamp(L / ref, 0.3, 2.2), 0.55) * (0.88 + 0.24 * fract(rn * 5.7)); c *= mix(vec3(1.03, 1., 0.95), vec3(0.94, 1., 1.09), fract(rn * 3.1)) * uStG[int(l)];
  c *= mix(vec3(1.), clamp(pc / max(L, 0.01), 0.5, 1.7), (STN_SNOW ? 0.28 : 0.13) * (1. - smoothstep(0.02, 0.2, pc.g - max(pc.r, pc.b))));      // a little of the painted colour's own hue
  c *= 0.82 + 0.36 * stN2(P.xz * 0.23 + P.y * 0.31);                         // slow light and dark, so the tile does not show
  float gr = smoothstep(0.0, 0.05, pc.g - max(pc.r, pc.b)), nz = stN2(P.xz * 2.1 + P.y * 1.7) * 0.6 + stN2(P.zx * 7. + P.y * 5.) * 0.4;
  float mo = smoothstep(0.34, 0.74, gr * 0.72 + (nz - 0.5) * 1.15 - (own - 1.) * 0.16) * smoothstep(0.02, 0.3, gr); c = mix(c, mix(vec3(0.088, 0.104, 0.040), vec3(0.135, 0.135, 0.062), nz) * (0.6 + 0.8 * nz) * (0.6 + 0.4 * own), mo * 0.84); stG *= 1. - 0.45 * mo;
  if (STN_SNOW && l < 2.5) { float sn = smoothstep(0.42, 0.62, L + (nz - 0.5) * 0.3) * smoothstep(0.35, 0.75, N.y); c = mix(c, vec3(0.60, 0.65, 0.72), sn); stG *= 1. - 0.8 * sn; stAcc.a = mix(stAcc.a, 1., sn); }
  diffuseColor.rgb = c * mix(1., stAcc.a, 0.75); roughnessFactor = 0.94;
  vec3 n1 = normalize(N - (stG - dot(stG, N) * N)); normal = normalize(normalMatrix * n1) * faceDirection;
  if (vSt.w > 0.5) { float a = atan(P.z, P.x), v = 0., e = 0.;
    if (vSt.w < 1.5) { float q1 = abs(sin(a + P.y * 0.32 + 0.10 * sin(P.y * 1.9) + 0.05 * sin(P.y * 5.3))), q2 = abs(sin(a * 2. - P.y * 0.21 + 1.3 + 0.12 * sin(P.y * 1.3))); float rr = length(P.xz), d1 = acos(min(q1, 1.)) * rr, d2 = acos(min(q2, 1.)) * rr * 0.5; v = max(smoothstep(0.15, 0.07, d1), smoothstep(0.12, 0.05, d2)); e = 1.6 * max(exp(-d1 * 3.), exp(-d2 * 3.5)); }
    else { float q = abs(sin(a * 5. + P.y * 0.7 + (vSt.z * 100.) + 0.25 * sin(P.y * 2.1))), t = vSt.w - 2., d = acos(min(q, 1.)) * length(P.xz) * 0.2, wd = 0.10 + 6. * (0.988 - t); v = smoothstep(wd, wd * 0.45, d) * smoothstep(-0.8, -1.4, P.y); e = 1.5 * exp(-d * 3.) * smoothstep(-0.8, -1.4, P.y); }
    float br = smoothstep(0.34, 0.62, stN2(vec2(a * 2.3, P.y * 0.21) + 3.1)); stVein = v * br * (0.55 + 0.35 * nz) + e * br * 0.05; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.2, 0.42), v * br); }
} }
`;
const MADE = new WeakMap();
export function wearMat(m) {
  if (!m || !m.isMeshStandardMaterial) return m; let q = MADE.get(m); if (q) return q; const U = uniforms(); q = m.clone(); const old = m.onBeforeCompile, key = m.customProgramCacheKey();
  q.onBeforeCompile = (sh, r) => { old.call(m, sh, r); sh.uniforms.uStC = U.uStC; sh.uniforms.uStN = U.uStN; sh.uniforms.uStS = U.uStS; sh.uniforms.uStG = U.uStG;
    sh.vertexShader = 'attribute vec4 stn;\nflat varying vec4 vSt; varying vec3 vOP; varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = stn; vOP = position; vON = normal;');
    sh.fragmentShader = HEAD(LAYERS.length) + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + BODY).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.78, 0.55, 1.0) * stVein * 1.2;').replace('* 0.22 +', '* (vSt.x > 0.5 ? 0.05 : 0.22) +'); };
  q.customProgramCacheKey = () => key + 'Stn' + LAYERS.length; MADE.set(m, q); return q;
}
export const stoneReady = () => (UNI ? UNI.ready : Promise.resolve());
