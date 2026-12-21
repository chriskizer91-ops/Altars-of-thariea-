// A08 · The Wrecklight Shrine (The Stormwall), after Chris's painting. Mournful: a sea-green lantern against a violet
// storm. The stone, the mast stump, the ribs, the prow and all the green copper are baked (bake/wreck.js). Here: the
// great sea-glass lantern in its brass net on the mast's bracket; red and gold threads bound round the mast and
// strung to the prow with little bells; the anchor chain over the rocks; a great knotted rope; and on the slab a
// conch, scallops, sea glass, an open brass compass, two rings, a sea-glass knife, gull feathers, lilac candles
// melted onto the stone, a wreath of sea pinks against the hull; sea pinks and wet grass in every crack, and a
// wind-bent thorn in flower at the left.
import { KIT, P, V3, THREE, tube, lathe, ell, warp, TAU, DEG, GOLD, BRASS, metalFn, mix, n3, sst, pick } from '../dress/common.js';
const { sin, cos, PI, abs, hypot, sqrt, atan2, max, min, pow, floor } = Math;
const lerp = (a, b, u) => a + (b - a) * u;

const LILAC_WAX = ['#75608e', '#f0c4b4'], RED = ['#3a0812', '#961a34'], PINK = ['#b85a98', '#d078b4', '#a85498', '#e4a0cc'];
const VERD = '#5fae94', RUST = '#5a3424', SEAGLASS = ['#3aa88c', '#5ac8a8', '#8a6aa8', '#c8d8d8', '#2f8a86', '#6a4a86'];
const brass = v => [mix('#2e1c0c', '#9a6a36', 0.5 + 0.3 * sin(v.y * 70 + v.x * 23) + 0.25 * n3(v.x * 40, v.y * 40, v.z * 40)), -0.12];

export const LOOK = {
  name: 'The Wrecklight Shrine', land: 'The Stormwall', mood: 'Mournful', seed: 81,
  pals: [
    { dark: '#141014', light: '#87797c', metal: '#c08c48', moss: '#4a4c26', glow: '#ffca80' },   // dark wet stone, old gold
    { dark: '#1c1512', light: '#bfa694', metal: '#4a3a34', moss: '#46401f', glow: '#8affd4' },   // sea-worn timber, iron nails
    { dark: '#2c1a12', light: '#b07850', metal: '#8abaa8', moss: '#3a7a66', glow: '#8affd4' },   // copper gone green
  ],
  glowGain: 0.5, self: 0.11, wet: 0.7,
  candle: { color: '#ffa860', n: 3, dist: 4.2, k: 0.55, cell: 0.7 },
  lights: [
    { p: [0.42, 1.95, -0.55], c: '#b4ffe6', i: 1.0, d: 4.0, flick: 0.07 },   // the wrecklight
    { p: [0.42, 1.5, -0.4], c: '#58f0c0', i: 0.25, d: 2.6, flick: 0.07 },     // its pool on the slab
    { p: [2.9, 3.4, 2.2], c: '#b8a4ff', i: 1.9, d: 9 },                       // the moon through the cloud
    { p: [-3.2, 2.6, 2.6], c: '#8a6ae0', i: 1.3, d: 9 },                      // violet storm light from the left
  ],
  sky: { hemi: '#6c5c8c', hemiI: 0.72, ground: '#1c1826', moon: '#b8a8dc', moonI: 1.0, fog: '#2c2645', top: '#0d0a18', horizon: '#40375e', grass: '#24232c', grass2: '#33303e', dayGrass: '#5a5c48', dayGrass2: '#6a6458' },
  view: { target: [0.34, 1.08, 0], close: [2, 18, 4.55], far: [14, 20, 8.0], fov: 46 },
};

// ------------------------------------------------------------------ helpers (this altar's own)
// an anchor chain: heavy studless links, each turned to the last, rust over old copper
function chain(A, pts, r = 0.1) {
  const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), step = r * 1.62, n = Math.round(L / step), X = V3(1, 0, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = cv.getPointAt(u), tg = cv.getTangentAt(u), g = new THREE.TorusGeometry(r * 0.66, r * 0.235, 7, 14); g.scale(1.42, 1, 1);
    q.setFromUnitVectors(X, tg); q2.setFromAxisAngle(X, (i % 2) * PI / 2 + 0.35 + 0.2 * sin(i * 2.1)); q.multiply(q2); m.compose(p, q, V3(1, 1, 1)); g.applyMatrix4(m);
    A.add(g, v => { const a = n3(v.x * 14, v.y * 14, v.z * 14), b = n3(v.x * 37 + 3, v.y * 37, v.z * 37); return mix(mix('#1c1210', '#705040', 0.5 + 0.55 * a + 0.2 * b), '#527e72', 0.75 * sst(0.25, 0.6, n3(v.x * 8 + 9, v.y * 8, v.z * 8) + 0.5 * b)); }, 0);
  }
}
// a laid rope: three strands twisted round each other. seg: per metre
function rope(A, pts, r = 0.04, o = {}) {
  const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), n = Math.round(L * (o.seg || 34)), pitch = r * 6.4, fr = cv.computeFrenetFrames(n, false), c0 = o.col || ['#211912', '#83705c'];
  for (let s = 0; s < 3; s++) {
    const q = []; for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n), a = i / n * L / pitch * TAU + s * TAU / 3; q.push(p.clone().addScaledVector(fr.normals[i], cos(a) * r * 0.5).addScaledVector(fr.binormals[i], sin(a) * r * 0.5)); }
    A.add(tube(q, r * 0.56, n, 5), v => mix(c0[0], c0[1], 0.5 + 0.34 * n3(v.x * 60, v.y * 60, v.z * 60) + 0.3 * sin(v.x * 210 + v.y * 260 + v.z * 180) * 0.5), 0);
  }
  if (o.fray) for (const e of o.fray) { const p = cv.getPointAt(e), t = cv.getTangentAt(e).multiplyScalar(e ? 1 : -1); for (let k = 0; k < 16; k++) { const a = A.R() * TAU, d = V3(cos(a), 0.4 * A.R(), sin(a)).multiplyScalar(r * (0.8 + A.R())), q = p.clone().addScaledVector(t, r * (2 + 2.4 * A.R())).add(d); q.y = max(q.y, (o.floor ?? 0) + 0.005); A.add(KIT.wire([p.clone(), p.clone().addScaledVector(t, r * 1.4).addScaledVector(d, 0.5), q], 0.0035, mix(c0[0], c0[1], 0.4 + 0.5 * A.R()), 0, 3, 3), null); } }
  return cv;
}
// a thread: thin, in short straight-ish runs, red or gold
const thread = (A, pts, r, col, glow = 0, seg = 14) => A.add(KIT.wire(pts, r, col, glow, seg, 4), null);
function bell(A, x, y, z, s = 0.05) {   // hung from its loop at (x, y, z)
  A.add(new THREE.TorusGeometry(s * 0.17, s * 0.05, 4, 10), brass, 0, [x, y - s * 0.16, z]);
  A.add(lathe([[0.001, 1.0], [0.2, 0.98], [0.32, 0.86], [0.36, 0.6], [0.42, 0.3], [0.56, 0.08], [0.62, 0], [0.55, 0.02], [0.3, 0.5], [0.001, 0.7]].map(([a, b]) => [a * s, b * s]), 14), brass, 0, [x, y - s * 1.3, z]);
  A.add(ell(s * 0.13, s * 0.13, s * 0.13, 6, 5), brass, 0, [x, y - s * 1.36, z]);
}
// a hanging string between two points with sag; returns points along it
const swag = (a, b, sag, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return V3(lerp(a.x, b.x, u), lerp(a.y, b.y, u) - sag * 4 * u * (1 - u), lerp(a.z, b.z, u)); });

// the wrecklight: an egg of sea-green glass, lit low down, in a knotted brass net, under a turned brass cap
function wrecklight(A, x, y, z, s = 1) {   // (x, y, z): where its ring hangs
  const H = 0.5 * s, R = 0.215 * s, cy = y - 0.24 * s - H, prof = q => R * pow(sin(PI * pow(q, 0.86) * 0.93 + 0.12), 0.8) * (1 - 0.1 * q);
  const pr = []; for (let i = 0; i <= 16; i++) { const q = i / 16; pr.push([prof(q), q * H]); }
  A.add(lathe(pr, 28), v => { const q = (v.y) / H, a = atan2(v.x, v.z), k = pow(max(0, 1 - hypot((q - 0.34) * 2.3, a * 0.95)), 1.4), e = 0.5 + 0.5 * n3(v.x * 16, v.y * 12, v.z * 16); return [mix(mix('#0f5a4c', '#2fae8a', 0.25 + 0.6 * e), '#d8ffdc', 0.92 * k), 0.2 + 0.16 * e + 1.1 * k]; }, 0, [x, cy, z]);
  // the net: strands both ways, a knot at every crossing
  const N = 9, cr = (k, dir, q) => { const a = k / N * TAU + dir * q * 1.75, r = prof(q) + 0.006 * s; return V3(x + sin(a) * r, cy + q * H, z + cos(a) * r); };
  for (let k = 0; k < N; k++) for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 12; i++) p.push(cr(k, d, 0.03 + 0.94 * i / 12)); A.add(tube(p, 0.0062 * s, 16, 4), brass, 0); }
  for (let k = 0; k < N; k++) for (let j = 0; j < 5; j++) { const q = (j + (k * 0 + 0.5) * 1) * (TAU / N) / (2 * 1.75) * 1; if (q > 0.95) continue; for (const o of [0]) { const a = k / N * TAU + q * 1.75 + o, r = prof(q) + 0.008 * s; A.add(new THREE.OctahedronGeometry(0.013 * s, 0), brass, 0, [x + sin(a) * r, cy + q * H, z + cos(a) * r]); } }
  const S = l => l.map(([a, b]) => [a * s, b * s]), old = v => { const n = n3(v.x * 30, v.y * 30, v.z * 30); return [mix(mix('#3a2412', '#96703e', 0.5 + 0.35 * sin(v.y * 90 / s) + 0.3 * n), VERD, 0.55 * sst(0.1, 0.5, n)), -0.1]; };
  A.add(lathe(S([[0.15, 0], [0.158, 0.012], [0.15, 0.026], [0.13, 0.034], [0.118, 0.07], [0.085, 0.108], [0.05, 0.124], [0.04, 0.14], [0.052, 0.156], [0.04, 0.172], [0.001, 0.182]]), 24), old, 0, [x, cy + H - 0.022 * s, z]);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; A.add(ell(0.011 * s, 0.011 * s, 0.011 * s, 6, 5), brass, 0, [x + sin(a) * 0.154 * s, cy + H - 0.008 * s, z + cos(a) * 0.154 * s]); }
  A.add(new THREE.TorusGeometry(0.044 * s, 0.012 * s, 7, 18), old, 0, [x, y - 0.035 * s, z]);
  A.add(lathe(S([[0.001, -0.115], [0.013, -0.1], [0.018, -0.085], [0.01, -0.07], [0.03, -0.055], [0.034, -0.04], [0.02, -0.03], [0.06, -0.008], [0.085, 0.016], [0.08, 0.03], [0.001, 0.03]]), 18), old, 0, [x, cy, z]);
  for (let k = 0; k < 9; k++) { const a = A.R() * TAU, r = (0.05 + 0.1 * A.R()) * s, l = (0.05 + 0.16 * A.R()) * s; A.add(new THREE.CylinderGeometry(0.0016, 0.0024, l, 3), '#a8ffe0', 0.4, [x + cos(a) * r, cy + 0.02 * s - l / 2, z + sin(a) * r]); }
}
// a great candle melted down onto the stone: the kit's candle (so it kindles) in a skirt of heavy drips
function bigCandle(A, x, y, z, h, r, o = {}) {
  KIT.candle(A, x, y, z, h, r, LILAC_WAX, { drips: 9, smoke: 0 }); A.flames.pop(); A.flames.push(KIT.flameGeo(x, y + h + r * 0.1, z, 1.95));
  const wax = v => { const q = (v.y - y) / h; return [mix(mix('#6a5684', '#b096bc', 0.4 + 0.5 * n3(v.x * 30, v.y * 30, v.z * 30)), '#f4c8b0', sst(0.45, 1.0, q)), -0.22 * sst(0.4, 1, q)]; };
  const n = (o.n ?? 15) + 5;
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU + (A.R() - 0.5) * 0.4, top = h * (0.45 + 0.5 * A.R()), out = r * (1.25 + 0.75 * A.R()), rr = r * (0.1 + 0.11 * A.R()), P_ = (d, yy) => V3(x + sin(a) * d, y + yy, z + cos(a) * d);
    A.add(tube([P_(r * 0.95, top), P_(r * 1.04, top * 0.55), P_(r * 1.12, top * 0.18), P_(out, 0.012), P_(out + r * 0.5 * A.R(), 0.006)], u => rr * (0.75 + 0.5 * sin(u * 9 + k) * 0.4 + 0.5 * sst(0.5, 0.75, u)) * (1 - 0.6 * sst(0.9, 1, u)), 9, 6), wax, 0);
  }
  A.add(warp(ell(r * 1.9, r * 0.2, r * 1.8, 22, 5), v => { const a = atan2(v.x, v.z), k = 1 + 0.16 * sin(a * 3 + x * 9) + 0.12 * sin(a * 8 + 1); v.x *= k; v.z *= k; }), '#7d6896', 0, [x, y + 0.002, z]);
}
// a conch lying with its spire to the left (-x) and its wide ruffled mouth to the viewer (+z), warm deep inside; s its length
function conch(A, x, y, z, s, yaw, roll = 0, tip = 0) {
  const env = q => (q < 0.42 ? 0.012 + 0.2 * pow(q / 0.42, 1.35) : 0.212 * pow(max(0, cos((q - 0.42) / 0.58 * PI / 2)), 0.8) + 0.016), X = q => q - 0.45;
  const mc = [0.16, 0.015], out = f => { const c = cos(f), d = sin(f), tail = pow(max(0, c), 3), k = 1 + 0.045 * sin(f * 11) * (0.4 + 0.6 * sst(-0.3, 0.5, d)); return [mc[0] + (0.2 * c + 0.2 * tail) * k, mc[1] + (0.17 * d + (d > 0 ? 0.05 * d : 0) - 0.09 * tail) * k]; };
  const inside = (px, py) => { const f = atan2((py - mc[1] + 0.05 * max(0, px - mc[0])) / 0.19, (px - mc[0]) / 0.26), [ox, oy] = out(f); return hypot(px - mc[0], py - mc[1]) < 0.96 * hypot(ox - mc[0], oy - mc[1]); };
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 60, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.5 - p.getY(i), a = atan2(p.getX(i), p.getZ(i)), pit = 0.05 + 0.1 * q, ph = (((q / pit) - a / TAU) % 1 + 1) % 1, on = sst(0.62, 0.45, q);
    let r = env(q) * (1 + (0.24 * on + 0.03) * (ph < 0.78 ? ph / 0.78 - 0.6 : (1 - ph) / 0.22 - 0.6) * 1 + 0.018 * sin(q * 150)); r *= 1 + 0.1 * pow(max(0, sin(a * 5 + q * 3)), 3) * sst(0.7, 0.8, ph) * sst(0.1, 0.35, q) + 0.12 * pow(max(0, sin(a * 5)), 3) * sst(0.1, 0.0, abs(q - 0.42));
    let py = cos(a) * r, pz = sin(a) * r; const px = X(q); if (pz > 0 && inside(px, py)) pz = -0.03; p.setXYZ(i, px, py, pz);
  }
  g.computeVertexNormals(); const M4 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(roll, yaw, tip, 'YXZ')).multiply(new THREE.Matrix4().makeScale(s, s, s)).setPosition(x, y, z);
  const shell = v => mix(mix('#6a4452', '#dcb8a4', 0.45 + 0.28 * sin(v.x * 95 + v.y * 8) + 0.4 * n3(v.x * 13, v.y * 13, v.z * 13)), '#8f5f44', 0.55 * sst(0.0, 0.4, n3(v.x * 8 + 4, v.y * 8, v.z * 8)));
  A.addThin(g, shell, 0.02); g.applyMatrix4(M4);
  // the mouth: rings from the deep throat out to the lip, then round the back of the lip to the body
  const N = 34, rings = [[0.02, -0.02], [0.3, -0.012], [0.58, 0.03], [0.8, 0.09], [0.95, 0.135], [1.02, 0.15], [1.0, 0.135], [0.86, 0.02]], mg = new THREE.PlaneGeometry(1, 1, N, rings.length - 1), mp = mg.attributes.position;
  rings.forEach(([k, d], ri) => { for (let j = 0; j <= N; j++) { const f = j / N * TAU, [ox, oy] = out(f), sp = ri === 5 ? 1 + 0.05 * max(0, sin(f * 11)) : 1, c = max(0, cos(f)); mp.setXYZ(ri * (N + 1) + j, mc[0] + (ox - mc[0]) * k * sp, mc[1] + (oy - mc[1]) * k * sp, d * (1 - 0.45 * pow(c, 2)) + (ri > 1 ? 0.03 * sin(f) : 0)); } });
  mg.computeVertexNormals();
  A.addThin(mg, v => { const q = hypot((v.x - mc[0]) / 0.3, (v.y - mc[1]) / 0.19), e = v.z > 0.12 ? 1 : 0; return [e ? '#f0ccba' : mix('#ff8a3c', mix('#c4606a', '#e8a8a0', sst(0.5, 1, q)), sst(0.05, 0.5, q)), 0.06 + 0.75 * sst(0.5, 0.0, q)]; }); mg.applyMatrix4(M4);
}
// a scallop shell, ribbed, rose and violet; the hinge at the origin, the fan opening along +z before it is turned
function scallop(A, x, y, z, s, yaw, lean = 0.3, cup = 1) {
  const na = 36, nr = 7, pos = [], idx = []; const AMP = 1.12;
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const q = i / nr, a = (j / na - 0.5) * 2 * AMP, w = abs(cos(j / na * PI * 12)), r = q * (1 - 0.16 * pow(abs(a / AMP), 3) + 0.03 * w * (q > 0.9 ? 1 : 0)), h = 0.34 * sin(PI * min(1, q * 0.72 + 0.1)) * (1 - 0.55 * pow(a / AMP, 2)) - 0.1 + 0.035 * w * q; pos.push(sin(a) * r, cup * h, cos(a) * r); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + 1, d = a + na + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.scale(s, s, s);
  A.addThin(g, v => { const r = hypot(v.x, v.z) / s, a = atan2(v.x, v.z), w = abs(cos((a / AMP / 2 + 0.5) * PI * 12)); return [mix(mix('#4a2a4c', '#c48a9c', 0.1 + 0.85 * w), mix('#ecd4bc', '#6a3e6a', sst(0.1, 0.5, r) * (0.6 + 0.4 * sin(r * 30))), 0.38 + 0.4 * sst(0.35, 0.05, r)), 0.02]; }, 0, [x, y, z], [-lean, yaw, 0, 'YXZ']);
}
function seaGlass(A, x, y, z, s) { const c = pick(A, SEAGLASS), g = new THREE.IcosahedronGeometry(1, 1); warp(g, v => { const k = 1 + 0.35 * n3(v.x * 1.3 + x * 40, v.y * 1.3, v.z * 1.3 + z * 40); v.multiplyScalar(k); }); A.add(g, v => [mix(mix(c, '#10302c', 0.35), '#c8fff0', 0.12 + 0.3 * max(0, v.y)), 0.1], 0, [x, y + 0.32 * s, z], [0, A.R() * 6, (A.R() - 0.5) * 0.3], [s * (1 + 0.5 * A.R()), 0.45 * s, s]); }
// the brass compass, its lid thrown back
function compass(A, x, y, z, r, yaw) {
  const g = new THREE.Group(), add = (q, c, gl = 0) => { q.rotateY(yaw); A.add(q, c, gl, [x, y, z]); }; void g;
  const old = v => { const n = n3(v.x * 60, v.y * 40, v.z * 40); return [mix(mix('#38281a', '#9a7648', 0.5 + 0.35 * sin(v.y * 120) + 0.15 * n), VERD, 0.22 * sst(0.1, 0.6, n)), -0.1]; };
  add(lathe([[0.001, 0], [0.98, 0], [1.03, 0.06], [1, 0.12], [1, 0.3], [1.05, 0.34], [1.05, 0.4], [1, 0.44], [1, 0.58], [1.04, 0.62], [1.02, 0.68], [0.93, 0.68], [0.9, 0.56], [0.001, 0.55]].map(([a, b]) => [a * r, b * r]), 36), old);
  add(new THREE.CircleGeometry(0.9 * r, 36).rotateX(-PI / 2).translate(0, 0.565 * r, 0), '#8a8290', 0.05);
  add(new THREE.RingGeometry(0.68 * r, 0.72 * r, 36).rotateX(-PI / 2).translate(0, 0.572 * r, 0), '#3a3038'); add(new THREE.RingGeometry(0.84 * r, 0.86 * r, 36).rotateX(-PI / 2).translate(0, 0.572 * r, 0), '#3a3038');
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; add(new THREE.BoxGeometry(0.02 * r, 0.004 * r, (k % 6 ? 0.08 : 0.14) * r).translate(0, 0.575 * r, 0.78 * r).rotateY(a), '#2e2430'); }
  for (const [n, R, a0, h] of [[4, 0.42, PI / 4, 0.03], [4, 0.7, 0, 0.06]]) for (let k = 0; k < n; k++) { const q = new THREE.ConeGeometry(0.075 * r * (R > 0.5 ? 1.2 : 1), R * r, 4).scale(1, 1, 0.35).translate(0, R * r / 2, 0).rotateX(PI / 2).translate(0, (0.58 + h) * r, 0).rotateY(a0 + k * PI / 2); add(q, metalFn('#d8a858', '#6a4418', 50), -0.2); }
  add(ell(0.08 * r, 0.06 * r, 0.08 * r, 10, 6).translate(0, 0.68 * r, 0), metalFn('#e0b060', '#6a4418', 50), -0.2);
  // the lid, standing open behind
  const lp = [[0.001, 0.1]]; for (let i = 1; i <= 9; i++) lp.push([0.1 * i, 0.1 - 0.17 * pow(i / 9.4, 3)]); lp.push([0.95, -0.1], [1.04, -0.12], [1.04, 0.0], [0.95, 0.1], [0.6, 0.17], [0.001, 0.19]);
  const lid = lathe(lp.map(([a, b]) => [a * r, -b * r]).reverse(), 40).rotateX(PI / 2 - 0.22).translate(0, 0.68 * r + 1.0 * r, -1.2 * r);
  add(lid, v => { const d = hypot(v.x * cos(yaw) - v.z * sin(yaw), (v.y - 1.68 * r) / 0.98) / r, n = n3(v.x * 55, v.y * 55, v.z * 55), n2 = n3(v.x * 21 + 5, v.y * 21, v.z * 21); return d > 0.93 ? [mix('#5a3c1e', '#c89a5a', 0.6 + 0.4 * n), -0.12] : [mix(mix('#2c1e12', '#6a4c2c', 0.5 + 0.5 * n), '#3a6a5c', 0.45 * sst(-0.2, 0.5, n2 + 0.3 * n)), -0.06]; });
  add(new THREE.CylinderGeometry(0.05 * r, 0.05 * r, 0.5 * r, 8).rotateZ(PI / 2).translate(0, 0.68 * r, -1.04 * r), old);
  for (const a of [0, PI / 2, -PI / 2]) add(ell(0.07 * r, 0.07 * r, 0.05 * r, 8, 6).translate(sin(a) * 1.02 * r, 0.2 * r, cos(a) * 1.02 * r), old);
}
function band(A, x, y, z, r, yaw, gem) {   // a ring lying on the stone: a broad band; gem: a pearl on it
  const g = lathe([[0.86, 0], [1, 0], [1.05, 0.1], [1, 0.2], [1, 0.42], [1.05, 0.52], [1, 0.62], [0.88, 0.62], [0.86, 0.3], [0.86, 0]].map(([a, b]) => [a * r, b * r]), 30);
  A.add(g, v => { const n = n3(v.x * 60, v.y * 60, v.z * 60); return [mix(mix('#4a2c10', '#9a7444', 0.5 + 0.4 * sin(v.y / r * 14) + 0.3 * n), VERD, gem ? 0 : 0.4 * sst(0.0, 0.4, n)), -0.15]; }, 0, [x, y, z], [0.06, yaw, 0]);
  if (gem) { const px = x + sin(yaw) * r * 1.05, pz = z + cos(yaw) * r * 1.05; A.add(ell(r * 0.3, r * 0.3, r * 0.26, 10, 8), '#e8dce8', 0.18, [px, y + r * 0.32, pz]); A.add(new THREE.TorusGeometry(r * 0.3, r * 0.06, 5, 14), brass, 0, [px, y + r * 0.32, pz], [0, yaw, 0]); }
}
// the sea-glass knife, lying with its blade along +x before `yaw`; L its whole length
function glassKnife(A, x, y, z, L, yaw) {
  const put = (g, c, gl = 0) => A.add(g, c, gl, [x, y, z], [0, yaw, 0]), b = 0.56 * L, h = 0.036 * L * 1.5, t = 0.014 * L;
  // blade: a faceted leaf, thick in the middle, edged with light
  const n = 12, pos = [], idx = []; const W = u => h * (u < 0.62 ? 0.92 + 0.16 * sin(u * 5) : 1.0 * sqrt(max(0, 1 - pow((u - 0.62) / 0.38, 2)))), cz = u => -0.012 * L * u * u;
  for (let i = 0; i <= n; i++) { const u = i / n, w = W(u); pos.push(u * b, 0.02 * L, cz(u) + w * 0.12, u * b, 0.02 * L, cz(u) - w, u * b, 0.02 * L + t, cz(u) - w * 0.25, u * b, 0.02 * L - t * 0.8, cz(u) - w * 0.25, u * b, 0.02 * L, cz(u) + w); }
  for (let i = 0; i < n; i++) { const a = i * 5, d = a + 5; for (const [p, q] of [[4, 2], [2, 1], [1, 3], [3, 4]]) idx.push(a + p, d + p, a + q, a + q, d + p, d + q); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const gg = g.toNonIndexed(); gg.computeVertexNormals();
  put(gg, v => [mix(mix('#1f7a6c', '#6ae0b4', 0.5 + 0.5 * n3(v.x * 30, v.y * 60, v.z * 40)), '#e0ffe8', sst(0.55, 1, abs(v.z) / h) * 0.5), 0.2]);
  const old = v => { const q = n3(v.x * 50, v.y * 50, v.z * 50); return [mix(mix('#38220e', '#96703c', 0.5 + 0.4 * sin(v.x * 190) + 0.3 * q), VERD, 0.55 * sst(0.0, 0.4, q)), -0.1]; };
  const prof = [[0.001, 0], [0.03, 0], [0.034, 0.02], [0.024, 0.035], [0.028, 0.06], [0.031, 0.14], [0.03, 0.22], [0.026, 0.27], [0.036, 0.285], [0.036, 0.3], [0.026, 0.31], [0.001, 0.31]].map(([a, c]) => [a * L, c * L]);
  put(lathe(prof, 14).rotateZ(PI / 2).translate(0, 0.02 * L, 0), old);
  put(new THREE.TorusGeometry(0.05 * L, 0.02 * L, 7, 16).scale(0.6, 1.3, 1).translate(0.0, 0.03 * L, 0).rotateY(PI / 2).translate(0.004, 0, 0), old);
  put(new THREE.TorusGeometry(0.034 * L, 0.0095 * L, 6, 18).rotateX(PI / 2).translate(-0.345 * L, 0.018 * L, 0), brass);
  for (let k = 0; k < 7; k++) put(new THREE.TorusGeometry(0.031 * L, 0.0035 * L, 4, 14).rotateY(PI / 2).rotateY(k % 2 ? 0.4 : -0.4).translate((-0.09 - 0.022 * k) * L, 0.02 * L, 0), RED[1], 0.05);
}
// a gull feather: a curved shaft and notched vanes, from its quill at one end. Its length runs along +x before it is turned
function feather(A, x, y, z, L, yaw, o = {}) {
  const n = 26, half = 0.115 * L, curve = u => 0.05 * L * sin(u * PI), pos = [], col = [], C = new THREE.Color(), tip = o.dark ?? 0.5;
  const W = u => half * (u < 0.24 ? 0 : pow(sin(PI * pow((u - 0.24) / 0.76, 0.75) * 0.94 + 0.06), 0.6)), pt = (u, sd, w) => [(u - 0.5) * L, curve(u) + 0.02 * L - (sd ? 0.012 * L * (w / half) : 0), 0.05 * L * u * u * 1.2 + sd * w];
  const quad = (a, b, c, d, k0, k1) => { for (const [p, k] of [[a, k0], [b, k0], [c, k1], [a, k0], [c, k1], [d, k1]]) { pos.push(...p); C.set(k); col.push(C.r, C.g, C.b); } };
  for (const sd of [1, -0.72]) for (let i = 6; i < n; i++) { const u0 = i / n, u1 = (i + 0.94) / n, sl = 0.075, cut = ((i * 7 + (sd > 0 ? 0 : 3)) % 11 === 0) ? 0.55 : 1, w0 = W(min(1, u0)) * cut, w1 = W(min(1, u1)) * cut, s = sd > 0 ? 1 : -1, m = abs(sd);
    const inn = mix('#5a4a58', '#d0c4cc', 0.62 + 0.25 * sin(i * 1.7)), out = mix('#4a3e4e', '#f0e6ea', (1 - tip * u0) * (0.78 + 0.2 * sin(i * 2.9)));
    const a = pt(u0, 0, 0), b = pt(u1, 0, 0), c = pt(min(1.02, u1 + sl), s, w1 * m), d = pt(min(1.02, u0 + sl), s, w0 * m); quad(a, b, c, d, inn, out); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(0.07), 1));
  const q = []; for (let i = 0; i <= 8; i++) { const p = pt(i / 8, 0, 0); q.push(V3(p[0], p[1] + 0.002, p[2])); }
  const sh = tube(q, u => 0.0085 * L * (1 - 0.75 * u), 12, 4);
  for (const k of [g, sh]) { if (o.up) { k.rotateX(o.roll ?? 0); k.rotateZ(o.up); } k.rotateY(yaw); }
  A.addThin(g, null, 0, [x, y, z]); A.add(sh, '#f0e8e4', 0.05, [x, y, z]);
}
const o6 = A => 6 + (A.R() < 0.4 ? 1 : 0);
// one sea pink: petals round a yellow eye, facing `dir`
function bloom(A, p, dir, s, c) {
  const n = o6(A), up = dir.clone().normalize(), a0 = A.R() * TAU, X = V3(up.y, -up.x, 0.01).normalize(), Y = V3().crossVectors(up, X).normalize(), dk = mix(c, '#5a2a5a', 0.45), lt = mix(c, '#ffe0f4', 0.35);
  for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, d = X.clone().multiplyScalar(cos(a)).addScaledVector(Y, sin(a)), e = X.clone().multiplyScalar(-sin(a)).addScaledVector(Y, cos(a)), at = (r, w, h) => p.clone().addScaledVector(d, r * s).addScaledVector(e, w * s).addScaledVector(up, h * s), c1 = mix(dk, lt, 0.6 + 0.4 * A.R());
    const b0 = at(0.1, 0, 0.02), m0 = at(0.7, 0.25, 0.2), m1 = at(0.7, -0.25, 0.2), t0 = at(1, 0.12, 0.14), t1 = at(1, -0.12, 0.14); A.soup.tri(b0, m0, m1, dk, 0.05); A.soup.quad(m1, m0, t0, t1, c1, 0.07); }
  A.add(new THREE.OctahedronGeometry(0.17 * s, 0), '#e8b050', 0.15, [p.x + up.x * 0.1 * s, p.y + up.y * 0.1 * s, p.z + up.z * 0.1 * s]);
}
// a clump of sea pinks: blades of grass and flowers on thin stalks
function pinks(A, x, y, z, n = 7, s = 1, o = {}) {
  const sp = (o.spread ?? 0.13) * s;
  for (let k = 0; k < n * 4; k++) { const a = A.R() * TAU, d = sp * sqrt(A.R()), L = (0.07 + 0.1 * A.R()) * s, bx = x + cos(a) * d, bz = z + sin(a) * d, c = A.R() * TAU, w = 0.006 * s; A.soup.tri(V3(bx + cos(c) * w, y - 0.01, bz + sin(c) * w), V3(bx - cos(c) * w, y - 0.01, bz - sin(c) * w), V3(bx + cos(a) * L * 0.6, y + L, bz + sin(a) * L * 0.6), mix('#2c3318', '#7c7a3c', A.R())); }
  for (let k = 0; k < n; k++) { const a = A.R() * TAU, d = sp * sqrt(A.R()), h = (0.1 + 0.13 * A.R()) * s, bx = x + cos(a) * d * 0.5, bz = z + sin(a) * d * 0.5, t = V3(x + cos(a) * d * 1.25, y + h, z + sin(a) * d * 1.25);
    A.soup.tri(V3(bx + 0.003, y, bz), V3(bx - 0.003, y, bz), t, '#4c5a2c'); A.soup.tri(V3(bx, y, bz + 0.003), V3(bx, y, bz - 0.003), t, '#4c5a2c');
    bloom(A, t, V3(cos(a) * 0.5 + (o.lean?.[0] ?? 0), 0.9, sin(a) * 0.5 + 0.55 + (o.lean?.[1] ?? 0)), (0.032 + 0.016 * A.R()) * s, pick(A, PINK)); }
}
function grass(A, x, y, z, n, L, sp = 0.12) { for (let k = 0; k < n; k++) { const a = A.R() * TAU, d = sp * sqrt(A.R()), l = L * (0.5 + 0.7 * A.R()), bx = x + cos(a) * d, bz = z + sin(a) * d, c = A.R() * TAU, w = 0.006, ln = (0.25 + 0.5 * A.R()) * l, m = V3(bx + cos(a) * ln * 0.35, y + l * 0.6, bz + sin(a) * ln * 0.35), t = V3(bx + cos(a) * ln, y + l * 0.95, bz + sin(a) * ln), p0 = V3(bx + cos(c) * w, y - 0.02, bz + sin(c) * w), p1 = V3(bx - cos(c) * w, y - 0.02, bz - sin(c) * w), q = mix('#26280f', '#7a6e34', A.R()); A.soup.quad(p0, p1, V3(m.x - cos(c) * w * 0.7, m.y, m.z - sin(c) * w * 0.7), V3(m.x + cos(c) * w * 0.7, m.y, m.z + sin(c) * w * 0.7), q); A.soup.tri(V3(m.x + cos(c) * w * 0.7, m.y, m.z + sin(c) * w * 0.7), V3(m.x - cos(c) * w * 0.7, m.y, m.z - sin(c) * w * 0.7), t, mix(q, '#a89a5a', 0.35)); } }
// the wreath: twisted stems in a ring, sea pinks all round. c its middle; leaning back by `lean`, turned by `yaw`
function wreath(A, c, R, yaw, lean) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-lean, yaw, 0, 'YXZ')).setPosition(c), T = (a, r, d) => V3(cos(a) * r, sin(a) * r, d).applyMatrix4(m), F = V3(0, 0, 1).transformDirection(m);
  for (let s = 0; s < 7; s++) { const pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, w = a * 5 + s * TAU / 7; pts.push(T(a + s, R + 0.032 * cos(w), 0.026 * sin(w))); } A.add(tube(pts, 0.0095, 52, 4, false), v => mix('#2e2a14', '#7e6e3a', 0.5 + 0.5 * n3(v.x * 50, v.y * 50, v.z * 50)), 0); }
  for (let k = 0; k < 150; k++) { const a = A.R() * TAU, p = T(a, R + (A.R() - 0.5) * 0.08, 0.03 * A.R()), b = a + (A.R() - 0.5) * 1.6, L = 0.05 + 0.05 * A.R(), t = T(a, R, 0).add(V3(0, 0, 0)).lerp(T(b, R + (A.R() < 0.7 ? L : -L), 0.04 * A.R()), 1), w = F.clone().cross(t.clone().sub(p)).normalize().multiplyScalar(0.005); A.soup.tri(p.clone().add(w), p.clone().sub(w), t, mix('#3a3a18', '#8a8440', A.R())); }
  for (let k = 0; k < 44; k++) { const a = (k + 0.6 * A.R()) / 44 * TAU, r = R + (A.R() - 0.42) * 0.11, p = T(a, r, 0.045 + 0.02 * A.R()); bloom(A, p, F.clone().add(V3((A.R() - 0.5) * 0.7, (A.R() - 0.3) * 0.7, (A.R() - 0.5) * 0.4)), 0.032 + 0.013 * A.R(), pick(A, PINK)); }
}
// a skein of red threads hanging from a point, loose ends below
function skein(A, x, y, z, len, n, sp, z1 = 0) { for (let k = 0; k < n; k++) { const l = len * (0.55 + 0.45 * A.R()), dx = (A.R() - 0.5) * sp, w = (A.R() - 0.5) * 0.05; A.add(KIT.wire([V3(x + dx * 0.6, y, z), V3(x + dx, y - l * 0.35, z + z1 * 0.4 + 0.01), V3(x + dx + w * 0.4, y - l * 0.7, z + z1 * 0.8), V3(x + dx + w, y - l, z + z1)], 0.004 + 0.003 * A.R(), mix(RED[0], RED[1], 0.25 + 0.7 * A.R()), 0.03, 7, 3), null); } }

// how the game stands it, plays at it and walks round it (this altar's own metres; degrees from the front toward +x)
export const GAME = {
  scale: 1.3,
  floor: { y: 0.16, r: 2.55 },
  top: { y: 0.8, r: 1.28 },
  pieces: [{ x0: -0.78, z0: 0.54, x1: 0.78, z1: 0.54, y: 0.8 }, { x0: -0.78, z0: 0.2, x1: 0.78, z1: 0.2, y: 0.8 }, { x0: -0.78, z0: -0.14, x1: 0.78, z1: -0.14, y: 0.8 }],
  holders: [{ r: 2.42, from: 22, to: 82.5, y: 0.16 }, { r: 2.42, from: -82.5, to: -22, y: 0.16 }],
  candles: [[-0.42, 0.8, 1.06], [0.27, 0.8, 1.0], [0.92, 0.8, 0.38], [1.0, 0.8, -0.12], [0.62, 0.8, -0.72], [0.28, 0.8, -0.82], [-0.14, 0.8, -0.84], [-0.96, 0.8, 0.02]],
  view: { pos: [1.15, 2.95, 4.0], target: [1.15, 0.85, 0.1], tallPos: [0, 4.7, 4.9], tallTarget: [0, -0.1, 0.95] },
  stand: [[-0.62, 2.36], [0.62, 2.36]],
  solids: [
    { cyl: [0, 0, 2.66, -0.3, 0.16] }, { cyl: [0, 0, 1.5, 0.16, 0.8] },                                  // the ledge, the slab
    { box: [0.12, 1.55, 1.42, 0.78, 0.16, 0.28, 3] }, { box: [-1.0, 1.2, 0.95, 0.8, 0.16, 0.27, -38] },   // the front steps
    { box: [1.18, 1.2, 1.0, 0.95, 0.16, 0.42, 42] }, { box: [1.7, 0.1, 0.62, 1.3, 0.16, 0.36, 0] },       // the rope's step, the right step
    { cyl: [1.32, 1.24, 0.3, 0.42, 0.8] },                                                                // the rope and its candle
    { cyl: [-0.62, -1.34, 0.36, 0, 2.7] }, { box: [0.78, -1.44, 2.5, 0.6, 0, 1.7, -5.7] },                // the mast, the prow
    { cyl: [-1.95, -0.72, 0.62, 0, 1.35] }, { cyl: [-2.34, -0.3, 0.32, 0, 0.55] }, { box: [-1.4, -1.6, 2.0, 0.9, 0, 1.4, 18] },   // boulders, columns and ribs at the left
    { box: [0.2, -2.0, 1.8, 0.9, 0, 0.8, 0] }, { box: [1.7, -1.25, 1.1, 1.1, 0, 0.6, 35] }, { cyl: [2.36, -0.55, 0.32, 0, 0.42] },
    { cyl: [-2.42, 2.12, 0.36, 0, 0.36] }, { cyl: [-2.95, 1.55, 0.26, 0, 0.24] }, { cyl: [2.75, 1.75, 0.28, 0, 0.24] }, { cyl: [3.02, 0.6, 0.34, 0, 0.26] },   // loose rocks
    { cyl: [-3.43, -1.28, 0.16, 0, 2.2] },                                                                // the thorn
  ],
};

export function dress(A, M) {
  const T = M.topY, fl = M.floorY, mx = M.mast.x, mz = M.mast.z, mr = 0.285, R = A.R;
  // ---------------------------------------------------------------- the wrecklight
  A.sec('mast');
  const [hx, hy, hz] = M.hang;
  A.add(new THREE.TorusGeometry(0.05, 0.013, 7, 16), v => mix('#2a1a10', '#9a6a3c', 0.5 + 0.5 * n3(v.x * 30, v.y * 30, v.z * 30)), 0, [hx, hy + 0.09, hz], [0, 0.5, 0]);
  wrecklight(A, hx, hy + 0.06, hz, 1.0);
  // rope bound round the mast under the break, red and gold threads below it
  { const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, a = u * 5 * TAU; pts.push(V3(mx + sin(a) * (mr + 0.012), 2.16 + 0.2 * u + 0.012 * sin(a * 2.3), mz + cos(a) * (mr + 0.012))); } rope(A, pts, 0.02, { seg: 22 }); }
  for (let k = 0; k < 11; k++) { const y = 1.66 + 0.034 * k + 0.01 * sin(k * 3), pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = mr + 0.01 + 0.01 * sin(k * 2); pts.push(V3(mx + sin(a) * q, y + 0.05 * sin(a + k * 1.3), mz + cos(a) * q)); } thread(A, pts, 0.0065, k % 4 === 2 ? '#b8862e' : mix(RED[0], RED[1], 0.35 + 0.6 * R()), k % 4 === 2 ? -0.2 : 0.03, 24); }
  // the fan of threads from the mast down to the rocks and the chain at the left
  for (let k = 0; k < 13; k++) { const a = -0.9 + 0.14 * k, s = V3(mx + sin(a) * mr, 1.72 + 0.03 * k, mz + cos(a) * mr), e = V3(-1.42 + 0.055 * k, 1.04 + 0.05 * sin(k * 2.2), -0.78 - 0.01 * k); thread(A, swag(s, e, 0.07 + 0.04 * R(), 5), 0.0055, k % 5 === 3 ? '#b8862e' : mix(RED[0], RED[1], 0.3 + 0.6 * R()), 0.03, 10); }
  skein(A, mx - 0.18, 1.76, mz + 0.26, 0.9, 12, 0.16, 0.05); skein(A, -1.28, 1.2, -0.76, 0.34, 7, 0.16, 0.08);
  // threads strung across to the prow, with bells
  const rl = M.rail.map(p => V3(...p)), ms = (a, y) => V3(mx + sin(a) * (mr + 0.01), y, mz + cos(a) * (mr + 0.01));
  const strings = [[ms(0.9, 2.0), rl[4].clone().add(V3(-0.1, 0.06, 0.07)), 0.4, RED[1], 0.007], [ms(0.7, 1.9), rl[1].clone().add(V3(0.1, 0.04, 0.09)), 0.26, '#c08a34', 0.0065], [ms(0.5, 1.74), rl[0].clone().add(V3(0.05, -0.02, 0.1)), 0.12, RED[1], 0.006], [ms(0.4, 1.96), V3(0.62, 1.3, -1.06), 0.28, '#c08a34', 0.0055], [ms(-0.5, 1.7), V3(mx + 0.35, 0.86, -1.0), 0.02, RED[1], 0.006]];
  strings.forEach(([a, b, sg, c, r], i) => { const p = swag(a, b, sg, 10); thread(A, p, r, c, c === RED[1] ? 0.04 : -0.25, 26); if (i < 4) for (const u of [[0.36, 0.55, 0.78], [0.5, 0.82], [0.7], [0.55, 0.8]][i]) { const q = p[Math.round(u * 10)], d = 0.05 + 0.05 * R(); thread(A, [q, V3(q.x, q.y - d, q.z)], 0.003, '#b8862e', -0.1, 2); bell(A, q.x, q.y - d, q.z, 0.062); } });
  bell(A, mx + 0.12, 1.72, mz + mr + 0.05, 0.075); bell(A, mx - 0.36, 1.5, mz + 0.24, 0.055);

  // ---------------------------------------------------------------- the prow: red threads over the rail, the wreath
  A.sec('prow');
  { const p = rl[3].clone().lerp(rl[4], 0.35); for (let k = 0; k < 9; k++) { const x = p.x - 0.07 + 0.018 * k, y = p.y + 0.012 * k; thread(A, [V3(x, y - 0.25, p.z - 0.16), V3(x, y + 0.02, p.z - 0.07), V3(x, y + 0.035, p.z + 0.03), V3(x + 0.004, y - 0.12, p.z + 0.1), V3(x + 0.01, y - 0.3, p.z + 0.12)], 0.011, mix(RED[0], RED[1], 0.35 + 0.6 * R()), 0.03, 10); } skein(A, p.x, p.y - 0.1, p.z + 0.115, 1.0, 20, 0.15, 0.02);
    thread(A, [V3(p.x + 0.06, p.y - 0.1, p.z + 0.1), V3(p.x + 0.17, p.y - 0.5, p.z + 0.16), V3(p.x + 0.2, p.y - 0.72, p.z + 0.16)], 0.005, RED[1], 0.03, 8); bell(A, p.x + 0.2, p.y - 0.72, p.z + 0.16, 0.075); }
  wreath(A, V3(0.78, T + 0.335, -1.0), 0.25, -0.12, 0.22);
  // drops falling from the wet copper
  for (let k = 0; k < 12; k++) { const u = R(), x = lerp(1.9, 2.95, u), l = 0.05 + 0.18 * R(); A.add(new THREE.CylinderGeometry(0.0014, 0.0022, l, 3), '#b0a8d0', 0.12, [x, lerp(1.75, 2.36, u) - l / 2 - 0.05, -1.24 + 0.05 * u]); }

  // ---------------------------------------------------------------- on the slab, round the edge of the star
  A.sec('table');
  bigCandle(A, -1.2, T, 0.36, 0.33, 0.115, { n: 17 }); bigCandle(A, -1.08, T, -0.34, 0.36, 0.1, { n: 15 });
  conch(A, -0.62, T + 0.1, -0.8, 0.56, 0.12, -0.5, -0.06);
  for (const [x, y, z, q, yaw, lean] of [[-1.42, 0, 0.1, 0.2, -0.25, 1.15], [-1.3, 0, -0.02, 0.17, 0.2, 0.95], [-1.06, 0, 0.78, 0.13, 0.3, 0.45], [-1.17, 0, 0.88, 0.08, -0.5, 0.35], [0.06, 0, -0.96, 0.15, 0.15, 1.0], [-0.3, 0, -1.04, 0.1, -0.2, 0.7], [1.34, 0, 0.06, 0.12, 0.4, 0.95], [M.sqTop[0], M.sqTop[1] - T, M.sqTop[2] + 0.06, 0.18, -0.1, 0.85]]) scallop(A, x, T + y + 0.012, z, q, yaw + PI, lean);
  compass(A, 1.12, T, 0.24, 0.128, -0.25);
  band(A, 0.93, T, 0.6, 0.056, 0.5, false); band(A, 1.1, T, 0.56, 0.05, -0.4, true);
  glassKnife(A, 0.72, T + 0.008, 0.98, 0.66, 0.32);
  feather(A, -0.74, T, 1.0, 0.56, -0.5, { dark: 0.12 }); feather(A, 1.32, T, 0.42, 0.36, 0.1, { dark: 0.3 }); feather(A, 1.24, T + 0.2, -0.3, 0.42, 0.3, { up: 1.42, roll: 1.2, dark: 0.3 });
  for (const [x, z, s] of [[-0.86, -0.42, 0.03], [-1.02, 0.1, 0.026], [-1.12, 0.6, 0.02], [0.14, -0.98, 0.045], [0.24, -1.05, 0.03], [0.32, -0.94, 0.03], [-0.16, -0.98, 0.028], [-0.34, -0.96, 0.03], [0.44, -1.0, 0.022], [0.52, -0.92, 0.03], [1.05, 0.78, 0.024], [1.16, 0.74, 0.03], [1.24, 0.66, 0.02], [-1.28, 0.72, 0.024], [1.0, -0.62, 0.03], [1.12, -0.5, 0.022]]) seaGlass(A, x, T, z, s * 1.15);
  // red threads from the knife over the front edge, bells at their ends
  const fz = 1.375, edge = (x, dz = 0) => V3(x, T + 0.012, fz + dz - 0.03);
  for (const [x0, x1, c, L] of [[0.46, 0.0, RED[1], 0.2], [0.5, 0.2, RED[1], 0.32], [0.5, 0.06, '#b8862e', 0], [0.54, 0.24, RED[0], 0.2]]) { const st = V3(x0, T + 0.02, 1.08), e = edge(x1); thread(A, [st, V3((x0 + x1) / 2, T + 0.008, 1.2), e, V3(x1, T - 0.05, fz + 0.03), V3(x1, T - 0.05 - L * 0.5, fz + 0.035), V3(x1, T - 0.05 - L, fz + 0.03)], 0.005, c, 0.03, 18); if (L > 0.1 && c === RED[1]) bell(A, x1, T - 0.05 - L, fz + 0.035, 0.088); }
  thread(A, swag(V3(0.02, T - 0.12, fz + 0.03), V3(0.58, T - 0.02, 1.32), 0.16, 8), 0.005, RED[1], 0.03, 14); thread(A, swag(V3(0.2, T - 0.16, fz + 0.035), V3(0.62, T - 0.03, 1.31), 0.1, 8), 0.0045, RED[1], 0.03, 14);
  thread(A, [V3(-0.34, T + 0.008, 1.12), V3(-0.2, T + 0.008, 1.22), V3(-0.02, T + 0.012, fz - 0.03), V3(0.02, T - 0.06, fz + 0.03)], 0.005, RED[1], 0.03, 10);
  for (let k = 0; k < 40; k++) { const a = R() * TAU, d = 1.02 + 0.4 * R(), x = sin(a) * d * 1.02, z = cos(a) * d * 0.92; if (z > 1.2) continue; A.add(new THREE.OctahedronGeometry(0.008 + 0.01 * R(), 0), mix('#3a343e', '#9a909c', R()), 0, [x, T + 0.004, z], [R() * 3, R() * 3, 0], [1, 0.6, 1]); }

  // ---------------------------------------------------------------- chain and rope
  A.sec('chains');
  chain(A, [V3(-0.86, 1.28, -1.14), V3(-1.12, 1.19, -0.98), V3(-1.42, 1.02, -0.72), V3(-1.66, 0.84, -0.36), V3(-1.78, 0.62, 0.06), V3(-1.8, 0.42, 0.46), V3(-1.72, 0.32, 0.84), V3(-1.5, 0.35, 1.16), V3(-1.2, 0.34, 1.44), V3(-0.96, 0.31, 1.62), V3(-0.8, 0.28, 1.86)], 0.12);
  const st = M.stepTop, rr = 0.043;
  // the great knot: over the slab's edge, round and round on the step, the ends hanging down to the ledge
  rope(A, [V3(0.6, T + 0.03, 1.1), V3(0.62, T + 0.035, 1.3), V3(0.64, T - 0.08, 1.43), V3(0.7, 0.56, 1.5), V3(0.86, 0.52, 1.6), V3(1.1, 0.5, 1.68), V3(1.36, 0.52, 1.56), V3(1.52, 0.55, 1.28), V3(1.44, 0.6, 1.02), V3(1.2, 0.64, 1.16), V3(1.02, 0.62, 1.42), V3(1.12, 0.62, 1.62), V3(1.36, 0.66, 1.48), V3(1.44, 0.72, 1.22), V3(1.3, 0.78, 1.06), V3(1.1, 0.74, 1.22), V3(1.08, 0.7, 1.46), V3(1.24, 0.72, 1.56), V3(1.44, 0.62, 1.5), V3(1.58, 0.44, 1.46), V3(1.6, 0.26, 1.45), V3(1.55, fl + 0.05, 1.53)], rr, { fray: [1], floor: fl });
  rope(A, [V3(1.16, 0.6, 1.34), V3(1.3, 0.72, 1.4), V3(1.48, 0.66, 1.3), V3(1.62, 0.48, 1.28), V3(1.7, 0.3, 1.18), V3(1.74, fl + 0.05, 1.2), V3(1.83, fl + 0.045, 1.2)], rr, { fray: [1], floor: fl });
  bigCandle(A, 1.36, st + 0.12, 1.17, 0.3, 0.082, { n: 13 }); A.add(ell(0.13, 0.17, 0.13, 14, 8), '#6f5b88', 0, [1.36, st + 0.02, 1.17]);

  // ---------------------------------------------------------------- sea pinks and grass in the cracks
  A.sec('ledge');
  for (const [x, y, z, n, s] of [[-0.88, fl, 1.9, 8, 1.2], [-0.62, 0.27, 1.86, 7, 1.15], [-0.3, 0.3, 1.62, 5, 1], [0.05, fl, 2.08, 9, 1.2], [0.36, 0.3, 1.72, 6, 1], [0.58, fl, 1.95, 6, 1.0], [-1.02, 0.27, 1.5, 6, 1.05], [0.32, fl, 2.03, 6, 1.0], [-0.3, fl, 2.04, 5, 1.0], [-1.5, fl, 1.42, 6, 1.1], [1.98, 0.36, 0.7, 6, 1.1], [2.06, fl, -0.2, 6, 1.1], [-2.0, 0.5, 0.0, 7, 1.15], [-2.35, 0.55, -0.4, 6, 1.1], [0.62, 1.2, -1.75, 5, 0.9], [1.98, 0.36, 0.42, 9, 1.15], [1.86, 0.36, 0.05, 6, 1], [1.92, fl, 0.86, 6, 1], [-1.94, 0.35, 0.22, 7, 1.1], [-1.93, fl, 0.7, 8, 1.0], [-1.6, 1.0, -0.86, 5, 0.9], [-1.95, 1.33, -0.7, 8, 1.15], [-1.35, 1.3, -1.35, 7, 1.1], [-1.0, 1.25, -1.72, 5, 1], [0.32, 1.12, -1.62, 7, 1], [0.0, 1.0, -1.8, 5, 1], [1.62, 0.6, -0.8, 6, 1], [2.1, 0.55, -0.7, 6, 1.1]]) pinks(A, x, y, z, n, s);
  for (const [x, y, z, n, L] of [[-0.75, 0.27, 1.78, 14, 0.16], [0.2, 0.3, 1.78, 10, 0.12], [-1.86, fl, 0.6, 18, 0.24], [2.0, fl, 0.6, 14, 0.18], [-1.78, 0.9, -0.55, 12, 0.18], [1.9, 0.4, -0.2, 12, 0.16], [-0.9, 1.1, -1.3, 10, 0.18]]) grass(A, x, y, z, n, L);

  // ---------------------------------------------------------------- round it, on the grass of the stack
  A.sec('ground');
  for (const [x, z, n, s] of [[-2.55, 1.72, 9, 1.35], [-2.15, 2.5, 7, 1.2], [-2.95, 0.95, 9, 1.3], [-3.1, 0.1, 8, 1.3], [2.85, 1.25, 9, 1.25], [2.62, 2.2, 6, 1.15], [3.15, 0.2, 7, 1.2], [-1.6, 2.95, 5, 1.1], [1.75, 2.85, 5, 1.1]]) pinks(A, x, 0, z, n, s, { spread: 0.18 });
  for (let k = 0; k < 34; k++) { const a = (35 + 290 * R()) * DEG * 1.0, d = 2.8 + 0.9 * R(), x = -sin(a) * d, z = cos(a) * d; grass(A, x, 0, z, 10, 0.2 + 0.14 * R(), 0.15); }
  for (const [x, z] of [[-2.0, 2.62], [-2.7, 2.05], [-3.0, 1.2], [-1.7, 2.85], [2.9, 1.5], [2.3, 2.6]]) grass(A, x, 0, z, 30, 0.36, 0.2);
  // the thorn: bent by the wind, all its branches streaming to the right, in flower
  const bark = { pal: ['#120c12', '#33262e', '#5a4650'], moss: 0.25 }, root = V3(-3.35, 0.03, -1.25);
  const tr = [root, V3(-3.5, 0.7, -1.3), V3(-3.4, 1.5, -1.35), V3(-3.12, 2.2, -1.3), V3(-2.7, 2.72, -1.2)];
  KIT.bough(A, tr, u => 0.125 * (1 - u * 0.55), 5, 22, 8, bark);
  const tips = []; const br = (p, d, L, r, dep) => { const pts = [p.clone()], q = p.clone(), v = d.clone(); for (let i = 0; i < 3; i++) { v.x += 0.22 + 0.2 * (R() - 0.5); v.y += 0.5 * (R() - 0.45); v.z += 0.5 * (R() - 0.5); v.normalize(); q.addScaledVector(v, L / 3); if (q.x > -1.75) q.x = -1.75 - 0.1 * R(); pts.push(q.clone()); } KIT.bough(A, pts, u => r * (1 - u * 0.7), (R() * 90) | 0, 6, 4, bark); tips.push(...pts.slice(1)); if (dep) for (let k = 0; k < 3; k++) br(pts[1 + (k % 3)], v.clone().add(V3((R() - 0.4) * 1.2, (R() - 0.35) * 1.6, (R() - 0.5) * 1.6)).normalize(), L * 0.62, r * 0.5, dep - 1); };
  for (const [i, dx, dy, dz, L] of [[2, -0.5, 0.8, 0.5, 0.85], [2, 0.3, 0.9, 0.7, 0.9], [3, 0.3, 1, 0.2, 0.95], [3, -0.4, 1, -0.3, 0.8], [4, 0.9, 0.5, 0.2, 0.85], [4, 0.5, 1, -0.3, 0.8]]) br(tr[i], V3(dx, dy, dz).normalize(), L, 0.055, 2);
  for (const p of tips) { const n = R() < 0.55 ? 1 : 2; for (let k = 0; k < n; k++) bloom(A, V3(p.x + (R() - 0.5) * 0.2, p.y + (R() - 0.4) * 0.16, p.z + (R() - 0.5) * 0.2), V3((R() - 0.5), R() * 0.8, 0.4 + R()), 0.05 + 0.02 * R(), pick(A, PINK)); }
}
