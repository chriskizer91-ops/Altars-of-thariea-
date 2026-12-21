// Foxfire Lure's fox: a small running fox made of flame. Its body is worked out here (rounded shapes melted together and
// skinned once, the first time one is needed: no model file), its run, its tail and the licks of flame are in the shader.
import * as THREE from 'three';

// [ax, ay, az, bx, by, bz, radius at a, radius at b]: her nose looks along +z, her feet are at y = 0, 1.5 m nose to tail
const SIDE = (limb) => [...limb, ...limb.map(p => [-p[0], p[1], p[2], -p[3], p[4], p[5], p[6], p[7]])];
// (what follows on from the shape before it, in the same limb, only touches it; what branches off melts into it)
const PARTS = [
  [0, .43, -.22, 0, .44, .06, .098, .098], [0, .44, .06, 0, .45, .24, .098, .118], [0, .5, .27, 0, .64, .42, .085, .074], [0, .64, .42, 0, .655, .49, .074, .078], [0, .635, .53, 0, .605, .67, .046, .017],
  ...SIDE([[.055, .71, .43, .082, .86, .405, .036, .005]]), ...SIDE([[.06, .4, .22, .062, .2, .215, .052, .027], [.062, .2, .215, .062, .035, .235, .027, .021]]),
  ...SIDE([[.065, .42, -.2, .072, .25, -.17, .08, .04], [.072, .25, -.17, .072, .15, -.27, .04, .023], [.072, .15, -.27, .072, .035, -.235, .023, .021]]),
  [0, .46, -.28, 0, .45, -.44, .034, .066], [0, .45, -.44, 0, .49, -.62, .066, .098], [0, .49, -.62, 0, .60, -.86, .098, .01],
];
function field(x, y, z) {
  const k = 0.05; let d = 1, g = 1, last = null;      // (g: this limb so far)
  const melt = (a, b) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
  for (const A of PARTS) { const [ax, ay, az, bx, by, bz, ra, rb] = A, ex = bx - ax, ey = by - ay, ez = bz - az, u = Math.min(1, Math.max(0, ((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / (ex * ex + ey * ey + ez * ez))), q = Math.hypot(x - ax - ex * u, y - ay - ey * u, z - az - ez * u) - (ra + (rb - ra) * u), on = last && last[3] === ax && last[4] === ay && last[5] === az; if (on) g = Math.min(g, q); else { d = melt(d, g); g = q; } last = A; }
  return melt(d, g);
}
let GEO = null;
function geo() {      // (surface nets: one point in every cell the skin passes through, joined across the cells' edges)
  if (GEO) return GEO; const s = 0.0165, x0 = -.17, y0 = -.01, z0 = -.92, nx = 21, ny = 55, nz = 99, F = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), at = (i, j, k) => (k * (ny + 1) + j) * (nx + 1) + i, id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) F[at(i, j, k)] = field(x0 + i * s, y0 + j * s, z0 + k * s);
  const C = [0, 1, 2, 3, 4, 5, 6, 7].map(q => [q & 1, (q >> 1) & 1, q >> 2]), E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = C.map(c => F[at(i + c[0], j + c[1], k + c[2])]); let n = 0, X = 0, Y = 0, Z = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const u = v[a] / (v[a] - v[b]); X += C[a][0] + (C[b][0] - C[a][0]) * u; Y += C[a][1] + (C[b][1] - C[a][1]) * u; Z += C[a][2] + (C[b][2] - C[a][2]) * u; n++; } if (n) { id[(k * ny + j) * nx + i] = P.length / 3; P.push(x0 + (i + X / n) * s, y0 + (j + Y / n) * s, z0 + (k + Z / n) * s); } }
  const cell = (i, j, k) => id[(k * ny + j) * nx + i], quad = (a, b, c, d, flip) => { if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const o = F[at(i, j, k)] < 0; if (i < nx && o !== F[at(i + 1, j, k)] < 0 && i < nx - 0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !o); if (o !== F[at(i, j + 1, k)] < 0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !o); if (o !== F[at(i, j, k + 1)] < 0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !o); }
  GEO = new THREE.BufferGeometry(); GEO.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); GEO.setIndex(I); GEO.computeVertexNormals(); GEO.userData.keep = true; return GEO;
}
const VERT = `uniform float uT, uRun, uK; varying vec3 vN, vV, vP; varying float vLick;
float n3(vec3 p){ return sin(p.x*1.7+p.z*2.3)*sin(p.y*2.1-p.x*1.3)*0.5+sin(p.z*3.1+p.y*2.7)*0.5; }
void main(){ vec3 p = position; vP = p; float ph = uT * 15.0 * uRun, hind = step(p.z, 0.02), side = sign(p.x);
  float leg = smoothstep(0.36, 0.05, p.y) * step(0.0, 0.30 - p.z) * step(-0.36, p.z), a = ph + hind * 2.6 + side * 0.45;
  p.z += sin(a) * leg * (0.20 + hind * 0.05); p.y += max(0.0, cos(a)) * leg * 0.13;
  float bend = sin(ph + 0.6); p.y += bend * 0.035 * cos(p.z * 2.4) + 0.05 * max(0.0, sin(ph)); p.z *= 1.0 + bend * 0.05;
  float tail = smoothstep(-0.28, -0.85, p.z); p.x += sin(uT * 7.0 + p.z * 6.0) * 0.09 * tail; p.y += sin(uT * 9.0 + p.z * 5.0) * 0.06 * tail;
  float back = smoothstep(0.30, 0.55, p.y) * smoothstep(0.45, 0.1, p.z) * 0.55 + tail; vLick = n3(vec3(p.x*9.0, p.y*9.0 - uT*7.0, p.z*9.0 + uT*6.0));
  p += normalize(normal + vec3(0.0, 0.7, -0.9)) * max(0.0, vLick) * 0.075 * back;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float uT, uK; varying vec3 vN, vV, vP; varying float vLick;
void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))), up = vN.y * 0.5 + 0.5; float tail = smoothstep(-0.55, -0.85, vP.z), sock = smoothstep(0.16, 0.05, vP.y), throat = smoothstep(0.02, -0.05, vP.y - 0.40 - max(0.0, vP.z - 0.2) * 0.50) * smoothstep(0.05, 0.2, vP.z) * step(0.24, vP.y);
  vec3 c = mix(vec3(0.16, 0.012, 0.004), vec3(0.62, 0.13, 0.012), up); c = mix(c, vec3(0.95, 0.42, 0.06), smoothstep(0.1, 0.9, vLick) * (0.18 + 0.5 * tail)); c = mix(c, vec3(0.06, 0.42, 0.55), tail * (0.55 + 0.45 * smoothstep(-0.4, 0.6, vLick))); c = mix(c, vec3(0.50, 0.42, 0.34), throat * 0.8); c = mix(c, vec3(0.012, 0.03, 0.05), sock * 0.85);
  c += vec3(0.02, 0.30, 0.42) * pow(f, 3.0) + vec3(0.5, 0.16, 0.02) * pow(f, 1.5) * 0.35; vec3 e = vec3(abs(vP.x) - 0.052, vP.y - 0.677, vP.z - 0.515); float eye = smoothstep(0.022, 0.014, length(e)); c = mix(c, vec3(0.4, 1.1, 1.3), eye);
  float a = uK * (1.0 - smoothstep(0.55, 1.0, f) * 0.35); gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;
// one fox: a mesh to place; move(p, going, k): where its feet are, which way it runs, how much of it there is (0 to 1)
export function makeFox() {
  const u = { uT: { value: Math.random() * 9 }, uRun: { value: 1 }, uK: { value: 0 } }, m = new THREE.Mesh(geo(), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: true }));
  m.frustumCulled = false; m.renderOrder = 5; m.userData.yaw = null;
  m.userData.move = (p, going, k, dt, run = 1) => { m.position.copy(p); u.uT.value += dt; u.uRun.value = run; u.uK.value = Math.min(1, k * 1.2); m.visible = k > 0.02; m.scale.setScalar(Math.max(0.001, 1.05 * k)); if (going.x * going.x + going.z * going.z > 1e-8) { const y = Math.atan2(going.x, going.z), was = m.userData.yaw ?? y, d = Math.atan2(Math.sin(y - was), Math.cos(y - was)); m.userData.yaw = was + d * Math.min(1, dt * 14); m.rotation.y = m.userData.yaw; } };
  return m;
}
