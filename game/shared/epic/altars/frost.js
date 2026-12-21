// A07 · The Frostcrown Oracle (Frostcrown Peaks), dressed after Chris's picture. The stone (bake/frost.js) is a broad
// ten-sided dais with a gold star in its wet floor, a low wide table and five square pillars. Here: the great ring of
// filigree ice floating over it all, red and gold threads with little bells swagged from pillar to pillar, ice-white
// candles with tall blue flames, the frost scythe over a dark red cloth, the bell on its thorny frozen branch, the star
// bangle, white lilies in purple heather, icicles on every rim, and snow lying on the caps and the steps.
// The kit's flames are lilac; animate() below turns this altar's own flames blue (one recoloured copy of the material).
import { KIT, V3, THREE, tube, lathe, ell, warp, TAU, DEG, metalFn, mix, n3, sst } from '../dress/common.js';
const { sin, cos, PI, hypot, abs, atan2, sqrt, min, max, floor, round } = Math;

export const LOOK = {
  name: 'The Frostcrown Oracle', land: 'Frostcrown Peaks', mood: 'Lonely and cold', seed: 71,
  pal: { dark: '#17131f', light: '#aba1b6', metal: '#dba247', moss: '#c3bfdc', glow: '#cfd6ff' },
  glowGain: 0.5, self: 0.12,
  candle: { color: '#86a2ff', n: 8, dist: 4.5, k: 0.22 },
  lights: [
    { p: [0, 3.6, 0], c: '#cfd8ff', i: 2.2, d: 7.5, flick: 0.03 },        // the ice crown's cold white light
    { p: [0, 1.75, 0.5], c: '#a9b4ff', i: 0.7, d: 3.2, flick: 0.05 },     // over the table
  ],
  sky: { hemi: '#92859f', hemiI: 0.52, ground: '#241a30', moon: '#cfc4ee', moonI: 1.1, fog: '#1c1632', top: '#07050f', horizon: '#33204e', grass: '#2c2646', grass2: '#221c3a', dayGrass: '#d6d4e8', dayGrass2: '#b4b2d0' },
  view: { target: [0, 1.3, 0], close: [0, 16, 7.5], far: [27, 17, 9.6], fov: 55 },
};

// where it stands in the game (metres of this model, before `scale`; degrees with 0 = front, 90 = +x)
export const GAME = {
  scale: 1.25,
  floor: { y: 0.45, r: 3.1 },
  top: { y: 1.19, r: 1.31 },
  pieces: [{ x0: -0.38, z0: 1.07, x1: 0.59, z1: 1.07, y: 1.2 }, { x0: -0.5, z0: 0.81, x1: 0.95, z1: 0.81, y: 1.2 }, { x0: -0.84, z0: 0.54, x1: 1.02, z1: 0.54, y: 1.2 }],
  holders: [{ r: 2.15, from: 64, to: 300, y: 0.45 }],
  candles: [[-0.62, 0.45, 2.75], [0.62, 0.45, 2.75], [2.55, 0.45, 0.32], [1.75, 0.45, -1.9], [0.72, 0.45, -2.6], [-0.72, 0.45, -2.6], [-1.75, 0.45, -1.9], [-2.55, 0.45, 0.32]],
  view: { pos: [0.5, 2.95, 3.75], target: [0.78, 1.0, 0.3], tallPos: [0, 4.5, 4.3], tallTarget: [0, 0.45, 1.0] },
  stand: [[-0.85, 2.05], [0.85, 2.05]],
  solids: [
    { cyl: [0, 0, 3.95, 0, 0.15] }, { cyl: [0, 0, 3.62, 0.15, 0.3] }, { cyl: [0, 0, 3.3, 0.3, 0.45] }, { cyl: [0, 0, 1.36, 0.45, 1.19] },
    ...[72, 116, 180, 244, 288].map(a => ({ box: [+(sin(a * DEG) * 3.2).toFixed(3), +(cos(a * DEG) * 3.2).toFixed(3), 0.66, 0.66, 0.3, 3.2, a] })),
  ],
};

// ------------------------------------------------------------------ the blue flames
const BLUE = new WeakMap();
export function animate(api) {
  if (api.blueFlames) return; api.blueFlames = true;
  api.props.grp.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.base || !o.material.isShaderMaterial) return;
    let m = BLUE.get(o.material);
    if (!m) { const s = o.material; m = new THREE.ShaderMaterial({ uniforms: s.uniforms, vertexShader: s.vertexShader, transparent: true, depthWrite: false, blending: s.blending,
      fragmentShader: s.fragmentShader.replace(/core=vec3\([^)]*\)/, 'core=vec3(0.7,0.85,1.0)').replace(/edge=vec3\([^)]*\)/, 'edge=vec3(0.01,0.08,0.6)').replace('c*2.6', 'c*1.6').replace(/smoothstep\(0\.15,0\.8,vH\)\+vR\*0\.4/, 'min(1.,smoothstep(0.0,0.42,vH)+vR*0.55)') }); BLUE.set(s, m); }
    o.material = m;
  });
}

// ------------------------------------------------------------------ colours
const N = (v, k = 20) => 0.5 + 0.5 * n3(v.x * k, v.y * k, v.z * k);
const ICE = v => mix('#5f6cc4', '#e6ebff', 0.1 + 0.9 * N(v, 26));
const SNOW = (v, n) => mix('#4a4470', '#d2cdea', 0.02 + 0.8 * Math.pow(max(0, n.y), 4) + 0.14 * N(v, 30) + 0.12 * N(v, 90));
const GOLDF = metalFn('#e6b458', '#6a4014', 70), GOLD_OLD = metalFn('#c99a4c', '#4a2c14', 90);
const WOOD = v => { const k = N(v, 34), fr = sst(0.55, 0.9, N(v, 60) * 0.6 + 0.5 * n3(v.x * 9, v.y * 9, v.z * 9)); return mix(mix('#352d40', '#8a80a0', k), '#dcdcf6', 0.75 * fr); };
const RED = '#8e1424', RED_D = '#2e050e';

// ------------------------------------------------------------------ makers
// a sheet: P(u, v) for u, v in 0..1; col(u, v) -> colour or [colour, glow]. Double-sided unless solid
function sheet(A, nu, nv, P, col, o = {}) {
  const pos = [], idx = [], W = nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (o.flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const f = (v, n, i) => col((i % W) / nu, floor(i / W) / nv, v, n);
  return o.solid ? A.add(g, f, 0) : A.addThin(g, f, 0);
}
function icicle(A, x, y, z, Ln, r, glow = 0.12) {
  const g = new THREE.CylinderGeometry(r, r * 0.12, Ln, 5, 2, true), k = A.R() * 9; warp(g, v => { const q = 1 + 0.3 * sin(v.y * 45 + k); v.x *= q; v.z *= q; });
  A.add(g, v => [mix('#dcdcf4', '#7f88cc', 0.5 - v.y / Ln), glow], 0, [x, y - Ln / 2, z]);
}
// a flame: the kit's own (so it kindles and flickers), drawn tall and thin
function flame(A, x, y, z, k) {
  const ph = (x * 7.3 + z * 3.1 + y) % 10;
  for (const [q, hq, seg] of [[1, 1, 8], [0.62, 0.42, 6]]) { // the blue body, and a small white heart inside it
    const g = lathe([[0.0001, 0], [0.009, 0.006], [0.0142, 0.022], [0.0145, 0.04], [0.0112, 0.068], [0.0066, 0.1], [0.0028, 0.135], [0.0001, 0.172]].map(([a, b]) => [a * k * q, b * k * hq]), seg);
    g.translate(x, y, z); const n = g.attributes.position.count, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.set([x, y, z, ph], i * 4);
    g.setAttribute('base', new THREE.BufferAttribute(b, 4)); A.flames.push(g);
  }
}
// an ice-white candle: a fluted, dripping body on a spread foot of frozen wax
function iceCandle(A, x, y, z, h, r, o = {}) {
  const ph = A.R() * 9, seg = o.seg || 18, foot = o.foot ?? 1, rows = [[0, 2.5], [0.012, 2.1], [0.04, 1.5], [0.1, 1.18], [0.35, 1.04], [0.7, 1.0], [0.9, 1.05], [1, 0.98]];
  const rib = a => 0.5 + 0.5 * sin(a * 5 + ph + 1.3 * sin(a * 2 + ph)), wob = 0.012;
  sheet(A, seg, rows.length + 1, (u, v) => {
    const a = u * TAU, i = min(rows.length + 1, round(v * (rows.length + 1)));
    if (i >= rows.length) { const q = i === rows.length ? 0.72 : 0.02; return V3(x + sin(a) * r * q, y + h - r * (0.12 + 0.3 * (1 - q)), z + cos(a) * r * q); }
    let [t, k] = rows[i]; const ay = i < 3 ? t * 0.9 : t * h, b = rib(a);
    const spread = i < 3 ? 1 + (k - 1) * foot * (0.45 + 0.9 * b) : k + 0.16 * (b - 0.35) * (t < 0.9 ? 1.2 : 0.7);
    return V3(x + sin(a) * r * spread + wob * sin(t * 5 + ph) * t, y + (i === 7 ? h - r * 0.32 * (1 - rib(a + 1)) : ay), z + cos(a) * r * spread);
  }, (u, v, p) => { const t = (p.y - y) / h, b = rib(u * TAU); return [mix('#4f4874', '#ddd6ec', 0.12 + 0.55 * b * b + 0.3 * t), t > 0.6 ? -0.3 * sst(0.6, 1.05, t) : 0]; }, { solid: true });
  A.add(new THREE.CylinderGeometry(0.003, 0.004, r * 0.8, 4), '#0c0a14', 0, [x, y + h, z]);
  if (o.lit !== false) flame(A, x, y + h + r * 0.1, z, 1.25 + h * 1.5 + r * 7);
}
// candles from a list of [dx, dz, h, r]
const candles = (A, x, y, z, list, o) => { for (const [dx, dz, h, r] of list) iceCandle(A, x + dx, y, z + dz, h, r, o); };
// a small gold bell hanging with its loop at (x, y, z)
function bell(A, x, y, z, s = 0.05, col = GOLDF) {
  A.add(lathe([[0.001, 0], [0.16, -0.03], [0.26, -0.12], [0.3, -0.5], [0.4, -0.78], [0.56, -0.92], [0.5, -0.94], [0.001, -0.8]].reverse().map(([a, b]) => [a * s, b * s]), 9), col, -0.12, [x, y, z]);
  A.add(new THREE.OctahedronGeometry(s * 0.13, 0), col, -0.1, [x, y - s * 0.98, z]);
}
// an eight- or ten-pointed solid star with a raised middle, in the x-y plane
function starGem(R, r, d, n = 8, long = null) {
  const pos = [], idx = []; for (let i = 0; i < n * 2; i++) { const a = i * PI / n, q = i % 2 ? r : (long && i % 4 ? R * long : R); pos.push(sin(a) * q, cos(a) * q, 0); } pos.push(0, 0, d, 0, 0, -d);
  const m = n * 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; idx.push(j, i, m, i, j, m + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
}
// a frosted lily: six long curling petals, gold veins and stamens. dir: where it looks
function lily(A, x, y, z, s, yaw, tilt = 0.9) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')).setPosition(x, y, z), ph = A.R() * TAU;
  for (let k = 0; k < 6; k++) { const a = ph + k * TAU / 6, wd = (k % 2 ? 0.3 : 0.24) * s, lf = k % 2 ? 0.02 : 0;
    sheet(A, 2, 6, (u, v) => { const w = (u - 0.5) * 2, W_ = wd * Math.pow(sin(PI * min(1, 0.08 + v * 0.93)), 0.8), r = s * (0.06 + 0.86 * v), h = s * (0.42 * sin(v * 2.1) - 0.16 * v * v + lf + 0.09 * w * w * (1 - v)); return V3(cos(a) * r - sin(a) * w * W_, h, sin(a) * r + cos(a) * w * W_).applyMatrix4(m); },
      (u, v) => [u === 0.5 ? mix('#e8c878', '#f8f4ff', sst(0.0, 0.75, v)) : mix('#cfc6ea', '#ffffff', 0.4 + 0.6 * v), 0.13]); }
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.3, p0 = V3(0, 0.05 * s, 0).applyMatrix4(m), p1 = V3(cos(a) * 0.2 * s, 0.62 * s, sin(a) * 0.2 * s).applyMatrix4(m), w = 0.012 * s; A.soup.tri(V3(p0.x - w, p0.y, p0.z), V3(p0.x + w, p0.y, p0.z), p1, '#d8c890', 0.05); A.add(new THREE.OctahedronGeometry(0.035 * s, 0), '#e09a30', 0.15, [p1.x, p1.y, p1.z]); }
}
// a sprig of frosted purple heather from (x, y, z) leaning along (lx, lz)
function heather(A, x, y, z, h, lx, lz, s = 1) {
  const p0 = V3(x, y, z), p1 = V3(x + lx * 0.4, y + h * 0.6, z + lz * 0.4), p2 = V3(x + lx, y + h, z + lz), cv = new THREE.CatmullRomCurve3([p0, p1, p2]), n = max(7, round(h / 0.022));
  A.add(tube([p0, p1, p2], 0.0045 * s, 4, 3), '#3a2438', 0);
  for (let k = 0; k < n; k++) { const u = 0.28 + 0.72 * k / (n - 1), p = cv.getPoint(u), a = k * 2.4, d = 0.016 * s * (1.25 - 0.8 * u); A.add(new THREE.OctahedronGeometry(0.0125 * s * (1.25 - 0.65 * u), 0), mix(mix('#5c2458', '#b46ab4', A.R()), '#efe6ff', 0.75 * sst(0.55, 1, u * 0.8 + 0.35 * A.R())), 0.06, [p.x + cos(a) * d, p.y, p.z + sin(a) * d], [a, a, 0]); }
}
function leaf(A, x, y, z, Ln, yaw, rise = 0.3, cols = ['#33283e', '#8a5a8e']) {
  const c = cos(yaw), s = sin(yaw);
  sheet(A, 2, 4, (u, v) => { const w = (u - 0.5) * 2, W_ = Ln * 0.23 * sin(PI * (0.06 + 0.94 * v)) * (1 + 0.22 * (round(v * 4) % 2)); return V3(x + c * v * Ln - s * w * W_, y + Ln * (rise * sin(v * 2.4) + 0.12 * w * w), z + s * v * Ln + c * w * W_); },
    (u, v) => mix(mix(cols[0], cols[1], u === 0.5 ? 0.9 : 0.35), '#e4defa', u === 0.5 ? 0.1 : 0.45 * v));
}
// a bouquet as in his picture: lilies in the middle, leaves fanned under them, heather all round. yaw: which way it faces
function bouquet(A, x, y, z, yaw, s = 1, nl = 3) {
  const f = V3(sin(yaw), 0, cos(yaw)), e = V3(cos(yaw), 0, -sin(yaw)), at = (a, b, c) => [x + e.x * a + f.x * c, y + b, z + e.z * a + f.z * c];
  const L3 = [[0, 0.17, 0.08, 0.15], [-0.2, 0.11, 0.05, 0.105], [0.2, 0.12, 0.05, 0.11], [0.06, 0.29, -0.02, 0.09]];
  for (let k = 0; k < nl; k++) { const [a, b, c, q] = L3[k], p = at(a * s, b * s, c * s); lily(A, ...p, q * s, yaw + a * 1.6, 0.95); }
  for (let k = 0; k < 10; k++) { const t = (k / 9 - 0.5) * 2, p = at(t * 0.12 * s, 0.03 * s, 0.02 * s); leaf(A, ...p, (0.2 + 0.05 * A.R()) * s, PI / 2 - yaw - t * 1.5, 0.28 + 0.2 * A.R()); }
  for (let k = 0; k < 11; k++) { const t = (k / 10 - 0.5) * 2, p = at(t * 0.16 * s, 0.02, -0.05 * s), h = (0.3 + 0.16 * A.R() - 0.14 * abs(t)) * s, o = V3().addScaledVector(e, t * 0.3 * s).addScaledVector(f, (A.R() - 0.35) * 0.12 * s); heather(A, ...p, h, o.x, o.z, 1.15 * s); }
}
// distance out from the middle measured square to the nearest side of the ten-sided stone (its "side radius")
const sideR = (x, z) => { const a = atan2(x, z), k = round(a / (36 * DEG)) * 36 * DEG; return hypot(x, z) * cos(a - k); };
const onSide = (a, q) => { const k = round(a / (36 * DEG)) * 36 * DEG; return q / cos(a - k); }; // radius at angle a for side radius q
const C18 = cos(18 * DEG);

// ------------------------------------------------------------------ the altar's things
export function dress(A, M) {
  const top = M.topY, fl = M.floorY, S = M.steps, PL = M.pil, d2 = a => a * DEG;

  // ---------------------------------------------------------------- the crown: a ring of filigree ice
  A.sec('crown');
  { const cy = GAME_CROWN.y, R = GAME_CROWN.r, s0 = A.solid.length, n0 = A.soup.p.length, pol = (a, r, y) => V3(sin(a) * r, cy + y, cos(a) * r), gl = 0.24;
    const ice = (v) => [ICE(v), gl]; 
    const hoop = (r, y, w, seg = 80) => A.add(new THREE.TorusGeometry(r, w, 5, seg), ice, 0, [0, cy + y, 0], [PI / 2, 0, 0]);
    hoop(R + 0.075, 0, 0.015); hoop(R - 0.075, 0.005, 0.013); hoop(R, -0.05, 0.01); hoop(R + 0.03, 0.07, 0.008);
    // the band's web: a zigzag between the hoops
    const NZ = 80; for (let k = 0; k < NZ; k++) { const a = k / NZ * TAU, b = (k + 1) / NZ * TAU, o = k % 2; A.add(tube([pol(a, R + (o ? 0.075 : -0.075), 0), pol((a + b) / 2, R, 0.02), pol(b, R + (o ? -0.075 : 0.075), 0)], 0.006, 2, 3), ice, 0); }
    // a spike: a long four-sided thorn of ice through the ring, leaning out
    const spike = (a, h, dn, w, lean) => { const o = V3(sin(a), 0, cos(a)), e = V3(cos(a), 0, -sin(a)), ax = V3(0, cos(lean), 0).addScaledVector(o, sin(lean)), c = pol(a, R + 0.02, 0.02), nrm = V3().crossVectors(e, ax);
      const ring = (t, q) => { const m = c.clone().addScaledVector(ax, t); return [m.clone().addScaledVector(e, q), m.clone().addScaledVector(nrm, q * 0.8), m.clone().addScaledVector(e, -q), m.clone().addScaledVector(nrm, -q * 0.8)]; };
      const rows = [[-dn, 0.001], [-dn * 0.35, w * 0.4], [0, w], [h * 0.12, w * 0.95], [h * 0.3, w * 0.5], [h * 0.62, w * 0.24], [h, 0.001]].map(([t, q]) => ring(t, q)), col = ['#5a6ed0', '#c4d0ff', '#8c9cf0', '#eef2ff'];
      for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; A.soup.quad(rows[i][k], rows[i][j], rows[i + 1][j], rows[i + 1][k], col[(k + i) % 4], 0.26 + 0.1 * i); }
      return { c, ax, o, e }; };
    for (let k = 0; k < 10; k++) {
      const a = k * 36 * DEG, big = k === 5 ? 1.0 : k === 0 ? 0.26 : [0, 0.28, 0.46, 0.5, 0.62][min(k, 10 - k)], lean = k === 5 ? 0.02 : k === 0 ? 0.2 : [0, 0.3, 0.42, 0.42, 0.3][min(k, 10 - k)];
      const s = spike(a, big, [0.36, 0.42, 0.4, 0.32, 0.34, 0.3][min(k, 10 - k)], 0.056, lean), P_ = (da, r, y) => pol(a + da, R + r, y);
      // gothic arms: two pairs of arcs climbing to the spike, thorns where they meet, curls inside
      for (const sd of [-1, 1]) {
        const tp = s.c.clone().addScaledVector(s.ax, big * 0.4), md = s.c.clone().addScaledVector(s.ax, big * 0.2);
        A.add(tube([P_(sd * 0.25, 0.03, 0.03), P_(sd * 0.12, 0.05, 0.07), P_(sd * 0.045, 0.08, big * 0.2).lerp(tp, 0.3), tp], u => 0.015 * (1 - 0.5 * u), 8, 4), ice, 0);
        A.add(tube([P_(sd * 0.15, -0.05, 0.02), P_(sd * 0.085, 0.0, 0.075), P_(sd * 0.03, 0.04, 0.1).lerp(md, 0.4), md], u => 0.011 * (1 - 0.4 * u), 6, 4), ice, 0);
        A.add(tube([P_(sd * 0.2, 0.05, 0.05), P_(sd * 0.215, 0.07, 0.1), P_(sd * 0.185, 0.07, 0.125), P_(sd * 0.165, 0.06, 0.09)], 0.008, 6, 3), ice, 0);
        A.add(tube([P_(sd * 0.2, 0.0, -0.05), P_(sd * 0.1, 0.0, -0.12), P_(0, 0.0, -0.2)], 0.006, 5, 3), ice, 0);
        for (const [t, ln] of [[0.12, 0.13], [0.24, 0.085]]) { const p = s.c.clone().addScaledVector(s.ax, big * t), q = p.clone().addScaledVector(s.e, sd * ln).addScaledVector(s.ax, ln * 0.6); A.add(tube([p, q], u => 0.013 * (1 - u) + 0.0005, 1, 4), ice, 0); }
      }
      spike(a + 18 * DEG, 0.27 + 0.06 * (k % 3), 0.17, 0.034, 0.45);
      for (const sd of [-1, 1]) A.add(tube([pol(a + 18 * DEG + sd * 0.13, R + 0.05, 0.02), pol(a + 18 * DEG + sd * 0.05, R + 0.06, 0.05), pol(a + 18 * DEG, R + 0.12, 0.15)], 0.009, 5, 3), ice, 0);
    }
    // icicles all round, longest under the spikes
    for (let k = 0; k < 100; k++) { const a = (k + 0.5 * A.R()) / 100 * TAU, q = abs(((a / (36 * DEG)) % 1) - 0.5) * 2, r = R + (A.R() - 0.5) * 0.15; icicle(A, sin(a) * r, cy - 0.01, cos(a) * r, 0.06 + 0.13 * A.R() + 0.2 * q * q * A.R(), 0.01 + 0.006 * A.R(), 0.3); }
    // the ring hangs tipped forward, so it is seen as a ring from the way in
    const T = new THREE.Matrix4().makeTranslation(0, cy, 0).multiply(new THREE.Matrix4().makeRotationX(GAME_CROWN.tilt * DEG)).multiply(new THREE.Matrix4().makeTranslation(0, -cy, 0)), w = V3(), P3 = A.soup.p;
    for (const g of A.solid.slice(s0)) g.applyMatrix4(T); for (let i = n0; i < P3.length; i += 3) { w.set(P3[i], P3[i + 1], P3[i + 2]).applyMatrix4(T); P3[i] = w.x; P3[i + 1] = w.y; P3[i + 2] = w.z; }
  }

  // ---------------------------------------------------------------- the cloth: from the left of the table, over the front-right side, onto the floor
  A.sec('table');
  { const b0 = V3(-0.9, 0, -0.27), b1 = V3(0.05, 0, 0.0), b2 = V3(sin(d2(36)) * M.topA, 0, cos(d2(36)) * M.topA), LT = 2.1, HD = top - fl, LF = 0.66, LL = LT + HD + LF, o36 = V3(sin(d2(36)), 0, cos(d2(36)));
    const NV = 66, VT = 36 / NV, lOf = v => v <= VT ? v / VT * (LT + 0.004) : LT + 0.004 + (v - VT) / (1 - VT) * (HD + LF - 0.004);
    const P_ = (u, v) => { const l = lOf(v), w = (u - 0.5) * 2, hw = 0.36 + 0.05 * sst(0, LT, l) + 0.05 * sst(LT, LT + HD, l) - 0.16 * sst(LT + HD, LL, l);
      if (l <= LT) { const t = l / LT, i = 1 - t, c = V3(b0.x * i * i + 2 * b1.x * i * t + b2.x * t * t, 0, b0.z * i * i + 2 * b1.z * i * t + b2.z * t * t), tx = i * (b1.x - b0.x) + t * (b2.x - b1.x), tz = i * (b1.z - b0.z) + t * (b2.z - b1.z), tl = hypot(tx, tz);
        const wr = 0.0035 * (1 + sin(w * 7 + l * 5)) + 0.0035 * (1 + n3(w * 3, l * 4, 2)); return V3(c.x + tz / tl * w * hw + 0.012 * n3(l * 6, w > 0 ? 3 : 7, 1), top + 0.003 + wr + 0.006 * sst(LT - 0.12, LT, l), c.z - tx / tl * w * hw); }
      const d = l - LT, k = sst(0, HD, d), fold = sin(w * 13 + 1 + 0.8 * sin(d * 2.4)) * 0.62 + sin(w * 23 + 2 + d) * 0.3, e = V3(o36.z, 0, -o36.x);
      let out, y; if (d < HD - 0.06) { out = 0.022 + 0.03 * sst(0, 0.06, d) + 0.05 * k + (0.016 + 0.05 * k) * (1 + fold); y = top + 0.012 - 0.018 * sst(0, 0.05, d) - max(0, d - 0.004) * 0.97; }
      else { const q = (d - HD + 0.06) / (LF + 0.06); out = 0.09 + 0.067 * (1 + fold) + q * (LF - 0.05) * (0.86 + 0.14 * sin(w * 4 + 1)); y = fl + 0.012 + 0.05 * (1 - q) * (1 + fold) * (1 - 0.5 * q) + 0.012 * (1 + sin(w * 13 + q * 6)) * (1 - q); }
      const drift = 0.34 * sst(HD * 0.6, HD + LF, d); return b2.clone().addScaledVector(o36, out).addScaledVector(e, w * hw + drift).setY(y); };
    sheet(A, 28, NV, P_, (u, v, p, n) => { const e = min(u, 1 - u), l = lOf(v), bd = abs(e - 0.077) < 0.012 || (l > LL - 0.11 && l < LL - 0.07), dam = abs(sin(u * 14 + 2.2 * sin(l * 9)) * cos(l * 17 + 1.5 * sin(u * 11))) > 0.86;
      const c = mix('#1c040b', '#7c1528', 0.12 + 0.3 * abs(n.y) + 0.35 * N(p, 6) + 0.25 * max(0, n.x) - 0.12 * sst(0.8, 1, abs(n.y))); return bd ? '#94652f' : dam ? mix(c, '#a05a34', 0.26) : c; });
    // the hem: a gold cord and tassels on the floor, and one bell on a cord at the side
    const hem = []; for (let i = 0; i <= 26; i++) { const p = P_(i / 26, 1); hem.push(V3(p.x, p.y + 0.004, p.z)); } A.add(tube(hem, 0.006, 40, 4), GOLDF, -0.1);
    for (const u of [0.02, 0.98]) { const p = P_(u, 1); A.add(new THREE.ConeGeometry(0.02, 0.07, 7), GOLD_OLD, -0.1, [p.x + o36.x * 0.03, p.y + 0.012, p.z + o36.z * 0.03], [PI / 2 - 0.2, 36 * DEG + PI, 0]); }
    const q = P_(0.12, VT), bx = q.x + 0.07, bz = q.z + 0.07; A.add(KIT.wire([q, V3(bx, q.y - 0.05, bz), V3(bx, q.y - 0.24, bz)], 0.003, RED, 0.05, 6, 3), null); bell(A, bx, q.y - 0.24, bz, 0.085);
  }
  // ---------------------------------------------------------------- the frost scythe laid over the cloth, its blade over the left edge
  { const y0 = top + 0.05, H = V3(-0.5, y0 + 0.16, -0.2), E = V3(1.12, y0 - 0.005, 0.3), pts = [H, V3(-0.2, y0 + 0.09, -0.16), V3(0.25, y0 + 0.0, 0.03), V3(0.68, y0 + 0.008, 0.14), E], cv = new THREE.CatmullRomCurve3(pts);
    A.add(warp(tube(pts, u => 0.032 * (1 + 0.1 * sin(u * 60)) * (1.12 - 0.25 * u), 60, 8), v => { const k = 0.004 * n3(v.x * 40, v.y * 40, v.z * 40); v.y += k; v.z += k; }), WOOD, 0.03);
    // rings, red thread wound round, a fine gold chain with bells
    for (const u of [0.07, 0.29, 0.52, 0.74, 0.95]) { const p = cv.getPointAt(u), t = cv.getTangentAt(u), g = new THREE.CylinderGeometry(0.041, 0.041, 0.028, 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), t)); A.add(g, GOLDF, -0.15, [p.x, p.y, p.z]); }
    { const w = []; for (let i = 0; i <= 90; i++) { const u = 0.3 + 0.6 * i / 90, p = cv.getPointAt(u), a = u * 95; w.push(V3(p.x, p.y + 0.034 * cos(a), p.z + 0.034 * sin(a))); } A.add(tube(w, 0.0055, 90, 3), RED, 0.05); }
    for (const u of [0.24, 0.62]) { const p = cv.getPointAt(u); bell(A, p.x, p.y - 0.002, p.z + 0.045, 0.045); }
    // hoarfrost needles along the wood
    for (let k = 0; k < 34; k++) { const u = A.R(), p = cv.getPointAt(u), a = A.R() * PI; A.add(new THREE.ConeGeometry(0.006, 0.035 + 0.03 * A.R(), 3), '#e6e8ff', 0.2, [p.x, p.y + 0.028 * sin(a) + 0.01, p.z + 0.028 * cos(a)], [cos(a) * 0.9, 0, (A.R() - 0.5) * 1.2]); }
    // the star at the end
    { const t = cv.getTangentAt(1), g = starGem(0.06, 0.02, 0.018, 8, 0.6); A.add(g, '#cfd8ff', 0.35, [E.x + t.x * 0.03, E.y + 0.012, E.z + t.z * 0.03], [-0.4, 0.2, 0]); }
    // the head: a two-horned guard, a star with a blue heart
    { const t = cv.getTangentAt(0), yaw = atan2(-t.z, t.x), hornC = v => mix('#4c4668', '#e2e2fa', N(v, 30));
      for (const sd of [-1, 1]) A.add(tube([V3(H.x, H.y + 0.012, H.z), V3(H.x + sd * 0.08, H.y + 0.05, H.z - 0.06), V3(H.x + sd * 0.24, H.y + 0.085, H.z - 0.1)], u => 0.04 * (1 - u) + 0.002, 8, 6), hornC, 0.08);
      A.add(ell(0.07, 0.035, 0.062, 12, 8), hornC, 0.08, [H.x, H.y, H.z], [0, yaw, 0]);
      A.add(starGem(0.058, 0.024, 0.016, 8, 0.75), GOLDF, -0.25, [H.x, H.y + 0.034, H.z + 0.012], [-PI / 2 + 0.35, 0, 0]); A.add(new THREE.OctahedronGeometry(0.02, 0), '#4aa8ff', 0.9, [H.x, H.y + 0.05, H.z + 0.018]); }
    // the blade: a long crescent of blue ice, curving out over the left side of the table and down past its edge
    { const c = new THREE.CatmullRomCurve3([V3(H.x + 0.05, H.y + 0.03, H.z - 0.01), V3(-0.8, y0 + 0.17, -0.1), V3(-1.02, y0 + 0.13, 0.2), V3(-1.14, y0 + 0.05, 0.58), V3(-1.17, y0 - 0.2, 1.02)]), NB = 30;
      const fr = v => { const p = c.getPointAt(min(1, v)), t = c.getTangentAt(min(1, v)), w = V3(-t.z, 0, t.x).normalize().multiplyScalar(-1); if (w.dot(V3(0.8, 0, 0.6)) < 0) w.multiplyScalar(-1); w.normalize(); w.y = -0.62 * (1 - 0.6 * v); return { p, w: w.normalize(), k: 0.22 * Math.pow(1 - v, 0.62) * (0.82 + 0.5 * v) + 0.002 }; };
      const lay = (f0, f1, nu, lift, col) => sheet(A, nu, NB, (u, v) => { const { p, w, k } = fr(v), q = f0 + (f1 - f0) * u; return p.clone().addScaledVector(w, q * k).add(V3(0, lift * (1 - abs(q * 2 - 0.9)) * 1, 0)); }, col);
      lay(0, 1, 6, 0.016, (u, v, p) => { const e = u; return [mix(mix('#9aa2e0', '#1c479e', sst(0.0, 0.3, e)), '#8cc4ff', sst(0.5, 1, e)), 0.1 + 0.3 * sst(0.5, 1, e)]; });
      // runes cut along it, shining
      for (let k = 0; k < 11; k++) { const v0 = 0.1 + 0.066 * k, st = [[0, 0.3, 0, 0.62], [0, 0.46, 0.022, 0.6], [0, 0.44, k % 2 ? 0.022 : -0.018, 0.3], [-0.012, 0.62, 0.014, 0.56]].slice(0, 2 + (k * 7) % 3);
        for (const [a, b, c1, d] of st) { const pt = (dv, q) => { const f = fr(v0 + dv); return f.p.clone().addScaledVector(f.w, q * f.k).add(V3(0, 0.016 * (1 - abs(q * 2 - 0.9)) + 0.005, 0)); }, p0 = pt(a, b), p1 = pt(c1, d), t = p1.clone().sub(p0).normalize().cross(V3(0, 0.8, 0.6)).normalize().multiplyScalar(0.0035); A.soup.quad(p0.clone().add(t), p0.clone().sub(t), p1.clone().sub(t), p1.clone().add(t), '#e4f2ff', 0.7); } }
      lay(0, 1, 2, -0.012, () => ['#3a62b8', 0.15]);
      A.add(tube(Array.from({ length: 14 }, (_, i) => c.getPointAt(i / 13)), u => 0.014 * (1 - 0.85 * u), 26, 5), v => mix('#6a6690', '#eeeeff', N(v, 40)), 0.12);
      for (let k = 0; k < 16; k++) { const v = 0.1 + 0.8 * A.R(), q = fr(v); if (sideR(q.p.x, q.p.z) > M.topA + 0.02) icicle(A, q.p.x, q.p.y, q.p.z, 0.05 + 0.08 * A.R(), 0.006, 0.35); else A.add(new THREE.ConeGeometry(0.005, 0.03 + 0.03 * A.R(), 3), '#eef0ff', 0.25, [q.p.x, q.p.y + 0.02, q.p.z], [-0.8, 0, (A.R() - 0.5)]); } }
  }
  // ---------------------------------------------------------------- the hoarfrost bell on its thorny frozen branch
  { const bx = -0.24, bz = -0.55, s0 = A.solid.length, th = v => mix('#4a4262', '#d8d6f2', sst(0.25, 0.8, N(v, 30)));
    A.add(warp(lathe([[0.001, 0.0], [0.145, 0], [0.14, 0.03], [0.1, 0.045], [0.07, 0.075], [0.045, 0.12], [0.001, 0.13]], 14), v => { const k = 1 + 0.12 * n3(v.x * 20, v.y * 20, v.z * 20); v.x *= k; v.z *= k; }), th, 0.05, [bx, top, bz]);
    const pts = [[0, 0.06], [-0.015, 0.24], [0.0, 0.46], [0.08, 0.63], [0.2, 0.7], [0.31, 0.665], [0.335, 0.62]].map(([a, b]) => V3(bx + a, top + b, bz)), cv = new THREE.CatmullRomCurve3(pts);
    A.add(tube(pts, u => 0.026 * (1 - 0.62 * u), 30, 7), th, 0.05);
    for (let k = 0; k < 46; k++) { const u = 0.05 + 0.93 * k / 45, p = cv.getPointAt(u), t = cv.getTangentAt(u), a = k * 2.3, o = V3(-t.y, t.x, 0).multiplyScalar(cos(a)).add(V3(0, 0, sin(a))), ln = 0.045 + 0.04 * A.R(), g = new THREE.ConeGeometry(0.007, ln, 3); g.translate(0, ln / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), o.normalize())); A.add(g, '#eceaff', 0.22, [p.x, p.y, p.z]); }
    for (let k = 0; k < 8; k++) { const p = cv.getPointAt(0.45 + 0.5 * A.R()); icicle(A, p.x, p.y, p.z, 0.04 + 0.05 * A.R(), 0.005, 0.25); }
    const hx = bx + 0.335, hy = top + 0.585; A.add(new THREE.TorusGeometry(0.024, 0.006, 5, 14), GOLDF, -0.2, [hx, hy + 0.02, bz]);
    const s = 0.2, prof = [[0.001, 0], [0.12, -0.01], [0.2, -0.05], [0.24, -0.14], [0.36, -0.2], [0.43, -0.34], [0.46, -0.7], [0.55, -0.95], [0.74, -1.13], [0.76, -1.2], [0.68, -1.2], [0.4, -0.9], [0.001, -0.5]].map(([a, b]) => [a * s, b * s]).reverse();
    A.add(lathe(prof, 26), v => { const a = atan2(v.x, v.z), q = -v.y / s; if (abs(q - 0.24) < 0.03 || abs(q - 0.9) < 0.03 || q > 1.15) return ['#d9c79a', -0.12]; const pan = q > 0.3 && q < 0.85 && abs(sin(a * 2.5)) < 0.42; return [pan ? mix('#2c58c8', '#7aa8f4', q) : mix('#2e2848', '#b4aed4', 0.15 + 0.5 * N(v, 50) + 0.5 * sst(0.35, 0, q) + 0.4 * sst(0.95, 1.15, q)), pan ? 0.2 : 0.03]; }, 0, [hx, hy, bz]);
    A.add(starGem(0.048, 0.02, 0.012, 8, 0.7), GOLDF, -0.3, [hx, hy - 0.112, bz + 0.095], [-0.12, 0, 0]);
    for (let k = 0; k < 18; k++) { const a = (k + 0.4 * A.R()) / 18 * TAU; icicle(A, hx + sin(a) * 0.15, hy - 0.235, bz + cos(a) * 0.15, 0.03 + 0.075 * A.R(), 0.0065, 0.35); }
    A.add(new THREE.IcosahedronGeometry(0.018, 1), '#cfe2ff', 0.6, [hx, hy - 0.28, bz]); A.add(new THREE.OctahedronGeometry(0.02, 0), '#a8ccff', 0.7, [hx, hy - 0.345, bz], [0, 0, 0], [0.8, 2.3, 0.8]);
    const big = new THREE.Matrix4().makeTranslation(bx, top, bz).multiply(new THREE.Matrix4().makeScale(1.12, 1.12, 1.12)).multiply(new THREE.Matrix4().makeTranslation(-bx, -top, -bz)); for (const g of A.solid.slice(s0)) g.applyMatrix4(big);
  }
  // ---------------------------------------------------------------- the star bangle, standing on its rim
  { const R = 0.165, m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.28, -0.12, 0, 'YXZ')).setPosition(0.5, top + R * 0.98 + 0.012, -0.2), put = g => g.applyMatrix4(m), W = 0.055;
    // the band: deep violet full of stars outside, gold within, two gold rims
    sheet(A, 44, 1, (u, v) => V3(sin(u * TAU) * R, cos(u * TAU) * R, (v - 0.5) * W).applyMatrix4(m), (u, v) => (round(u * 44) % 4 === 0 ? ['#d8a850', -0.2] : [mix('#2c1a52', '#5a3a96', v), 0.12]));
    sheet(A, 44, 1, (u, v) => V3(sin(u * TAU) * R * 0.955, cos(u * TAU) * R * 0.955, (v - 0.5) * W).applyMatrix4(m), () => ['#b07a30', -0.12]);
    for (const e of [-1, 1]) A.add(put(new THREE.TorusGeometry(R * 0.985, 0.0095, 6, 44).translate(0, 0, e * W / 2)), GOLDF, -0.2);
    // the crossing arcs, the star at the heart with its blue stone, four stars on the rim
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; const w = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * 2 - 1; w.push(V3(cos(a) * t * R * 0.95 - sin(a) * (1 - t * t) * 0.05, sin(a) * t * R * 0.95 + cos(a) * (1 - t * t) * 0.05, 0.008 * (k % 2 ? 1 : -1)).applyMatrix4(m)); } A.add(tube(w, 0.0052, 10, 4), GOLDF, -0.2); }
    A.add(put(starGem(0.088, 0.024, 0.02, 8, 0.72)), GOLDF, -0.3); A.add(put(new THREE.OctahedronGeometry(0.021, 0).translate(0, 0, 0.016)), '#3f9cff', 0.9);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; A.add(put(starGem(0.036, 0.012, 0.01, 4).translate(sin(a) * R, cos(a) * R, W / 2 + 0.006)), GOLDF, -0.25); }
  }
  // candles on the table: a group at each back corner, two small ones melted down the front-left edge
  candles(A, -0.86, top, -0.55, [[0, 0, 0.38, 0.06], [-0.13, 0.06, 0.2, 0.046], [0.12, -0.05, 0.13, 0.036]]);
  candles(A, 0.78, top, -0.58, [[0, 0, 0.4, 0.062], [0.14, 0.05, 0.22, 0.046], [0.05, 0.13, 0.12, 0.034], [0.24, 0.12, 0.09, 0.028]]);
  { const a = -34 * DEG, q = onSide(a, M.topA) - 0.13, cx = sin(a) * q, cz = cos(a) * q; candles(A, cx, top, cz, [[-0.02, 0, 0.085, 0.034], [0.13, 0.09, 0.07, 0.03]]);
    // the frozen run of wax and ice down the side
    for (let k = 0; k < 13; k++) { const t = (k / 12 - 0.5) * 2 + 0.1 * (A.R() - 0.5), b = a + t * 0.21, r = onSide(b, M.topA) + 0.008, ln = (k === 5 ? 0.7 : k === 8 ? 0.5 : 0.06 + 0.42 * A.R() * A.R() * (1.2 - t * t)); icicle(A, sin(b) * r, top + 0.012, cos(b) * r, ln, 0.013 + 0.011 * A.R(), 0.0); }
    sheet(A, 12, 6, (u, v) => { const b = a + (u - 0.5) * 0.44, q2 = M.topA - 0.16 + 0.18 * v, r = onSide(b, q2) , e = min(u, 1 - u) * 2, ed = min(1, e * 3) * min(1, v * 3); return V3(sin(b) * r, top - 0.004 + 0.014 * ed + 0.004 * n3(u * 9, v * 5, 3) - (v === 1 ? 0.02 : 0), cos(b) * r); }, (u, v, p) => mix('#8f88b4', '#d6d0ea', N(p, 12)), { solid: true, flip: true });
    lily(A, cx - 0.12, top + 0.03, cz - 0.05, 0.05, -0.6, 0.5); }
  // icicles all round the table's rim
  for (let k = 0; k < 74; k++) { const b = (k + 0.6 * A.R()) / 74 * TAU, dg = b / DEG; if (dg > 17 && dg < 56) continue; const r = onSide(b, M.topA) - 0.006; icicle(A, sin(b) * r, top - 0.1, cos(b) * r, 0.05 + 0.16 * A.R() * A.R(), 0.009 + 0.006 * A.R(), 0.12); }

  // ---------------------------------------------------------------- the threads and bells, pillar to pillar
  A.sec('threads');
  { const Pp = M.pillars, yN = PL.y3 - 0.02, inn = PL.r - PL.sh / 2 - 0.03;
    const rope = (pts, r, seg, lo = RED_D, hi = RED) => { const cv = new THREE.CatmullRomCurve3(pts), Ln = cv.getLength(); A.add(tube(pts, r, seg, 5), (v, n, i) => mix(lo, hi, 0.55 + 0.45 * sin((floor(i / 6) / seg) * Ln * 75 + (i % 6) * 1.25)), 0.09); return cv; };
    for (let j = 0; j < 4; j++) {
      const [x0, z0, a0] = Pp[j], [x1, z1, a1] = Pp[j + 1]; void x0; void z0; void x1; void z1;
      const e = (ang, sd) => { const o = V3(sin(d2(ang)), 0, cos(d2(ang))), t = V3(o.z, 0, -o.x); return o.multiplyScalar(PL.r - 0.12).addScaledVector(t, sd * (PL.sh / 2 + 0.03)); };
      const p = e(a0, 1), q = e(a1, -1), Ln = p.distanceTo(q), sag = 0.19 * Ln + 0.16, st = [];
      const curve = (dy, sg, dz, r_ = 0) => { const L_ = []; for (let i = 0; i <= 14; i++) { const t = i / 14, w = p.clone().lerp(q, t); w.y = yN + dy - sg * 4 * t * (1 - t) + (r_ ? r_ * sin(t * PI * 5 + sg * 40) * sst(0, 0.12, t) * sst(1, 0.88, t) : 0); const c = 1 - dz * 4 * t * (1 - t); w.x *= c; w.z *= c; L_.push(w); } return L_; };
      for (const [dy, sg, r, dz] of [[0, sag, 0.024, 0], [-0.02, sag * 1.07, 0.019, 0.012], [0.015, sag * 0.9, 0.014, -0.01], [-0.02, sag * 1.2, 0.009, 0.0]]) st.push(rope(curve(dy, sg, dz, 0.022), r, 28));
      // the gold thread below them with the bells
      const gp = curve(-0.08, sag * 1.28, 0.006), gc = new THREE.CatmullRomCurve3(gp); A.add(tube(gp, 0.0055, 26, 3), GOLD_OLD, -0.15);
      const nb = Ln > 2.6 ? 7 : 4; for (let k = 0; k < nb; k++) { const w = gc.getPointAt((k + 0.7) / (nb + 0.4)), ln = 0.05 + 0.07 * (k % 2) ; A.add(tube([w, V3(w.x, w.y - ln, w.z)], 0.003, 1, 3), GOLD_OLD, -0.1); bell(A, w.x, w.y - ln, w.z, k % 2 ? 0.095 : 0.075); }
      for (let k = 0; k < 5; k++) { const w = st[0].getPointAt((k + 0.5) / 5); icicle(A, w.x, w.y - 0.012, w.z, 0.04 + 0.05 * A.R(), 0.005, 0.2); }
    }
    // loops round each neck, a rag of red on the shaft, thread tails with a bell
    Pp.forEach(([x, z, a], j) => {
      const m = new THREE.Matrix4().makeRotationY(d2(a)).setPosition(x, 0, z), w = PL.sh / 2 + 0.018, put = (X, Y, Z) => V3(X, Y, Z).applyMatrix4(m);
      for (const [dy, r] of [[-0.03, 0.017], [-0.065, 0.014], [-0.005, 0.012]]) { const c = [[w, w], [-w, w], [-w, -w], [w, -w], [w, w]], P2 = []; for (let i = 0; i < 4; i++) for (const t of [0.12, 0.5, 0.88]) P2.push(put(c[i][0] + (c[i + 1][0] - c[i][0]) * t, yN + dy + 0.012 * sin(i * 2 + j), c[i][1] + (c[i + 1][1] - c[i][1]) * t)); P2.push(P2[0].clone()); rope(P2, r, 24); }
      const front = j === 0 || j === 4, vs = j === 0 ? -1 : 1, sides = front ? [] : [[1, 0.55], [-1, 0.62]];
      if (front) { // the tangle his front pillars wear: cords looped over the face that looks at you, then down the outer corner
        for (const [d0, sg, end, r] of [[0, 0.34, 1.62, 0.02], [-0.03, 0.42, 1.2, 0.016], [0.01, 0.24, 0.85, 0.018], [-0.02, 0.5, 1.4, 0.01], [0, 0.15, 1.05, 0.013]]) { const q = A.R() * 0.05;
          rope([put(vs * (w + 0.015), yN + d0, -w + 0.02 + q), put(vs * (w + 0.035), yN - sg * 0.8, -w * 0.3), put(vs * (w + 0.035), yN - sg * 0.75, w * 0.45), put(vs * (w + 0.02), yN - 0.1 - q, w), put(vs * (w * 0.8), yN - 0.12 - end * 0.3, w + 0.03 + q), put(vs * (w * 0.95), yN - end * 0.7, w + 0.05), put(vs * (w * (0.6 + 6 * q)), yN - end, w + 0.04)], r, 34); }
        for (const [zz, L_, wd] of [[w * 0.72, 0.95, 0.05], [w * 1.05, 0.6, 0.04]]) sheet(A, 3, 12, (u, v) => put(vs * (w + 0.018 + 0.03 * sin(v * 2.6) + 0.01 * sin(u * 6 + v * 9)), yN - 0.03 - v * L_, zz + (u - 0.5) * 2 * wd * (1 - 0.7 * v) + 0.04 * sin(v * 4 + j)), (u, v, p) => mix(RED_D, RED, 0.05 + 0.3 * u + 0.5 * N(p, 9)));
      }
      for (const [sd, ln] of sides) for (let k = 0; k < 2; k++) { // rags hanging at the pillar's sides
        const zz = -0.12 + 0.17 * k, L_ = ln * (k ? 0.62 : 1), wd = 0.042 - 0.01 * k;
        sheet(A, 3, 12, (u, v) => { const bul = 0.02 + 0.05 * sin(v * 2.6) + 0.012 * sin(u * 6 + v * 9 + k * 2 + j); return put(sd * (w + bul), yN - 0.03 - v * L_, zz + (u - 0.5) * 2 * wd * (1 - 0.72 * v) + 0.05 * sin(v * 3 + j)); }, (u, v, p) => mix(RED_D, RED, 0.05 + 0.3 * u + 0.5 * N(p, 9)));
      }
      const tl = front ? 1.55 : 0.8, sd = j < 2 ? 1 : -1, t0 = put(-sd * (w + 0.02), yN - 0.04, 0.1), t1 = put(-sd * (w + 0.09), yN - tl * 0.5, 0.16), t2 = put(-sd * (w + 0.05), yN - tl, 0.14); rope([t0, t1, t2], 0.008, 14); bell(A, t2.x, t2.y, t2.z, 0.105); A.add(new THREE.ConeGeometry(0.018, 0.08, 6), RED, 0.05, [t2.x, t2.y - 0.14, t2.z]);
    });
  }

  // ---------------------------------------------------------------- the pillars: snowy caps, icicles, ice at their feet
  A.sec('pillars');
  M.pillars.forEach(([x, z, a], j) => {
    const m = new THREE.Matrix4().makeRotationY(d2(a)).setPosition(x, 0, z), W = PL.crn / 2 + 0.012, sd = j * 3.7;
    // snow over the cap: a sheet laid over the stepped top
    const cap = q => q < 0.05 ? PL.y8 : q < 0.185 ? PL.y8 - (q - 0.05) / 0.135 * (PL.y8 - PL.y7) : q < 0.21 ? PL.y7 : PL.y6;
    sheet(A, 22, 22, (u, v) => { const X = (u - 0.5) * 2, Z = (v - 0.5) * 2, x_ = X * W, z_ = Z * W, q = max(abs(x_), abs(z_)), e = max(abs(X), abs(Z)), nn = n3(x_ * 9 + sd, z_ * 9, sd), bare = max(0, n3(x_ * 5 + sd, 3, z_ * 5)), t = 0.02 + 0.02 * nn - 0.06 * bare * (q > 0.08 ? 1 : 0); return V3(x_, (q < 0.19 ? cap(q) + t : q < 0.222 ? PL.y6 - 0.03 : PL.y6 + t) - (e === 1 ? 0.045 + 0.025 * nn : 0), z_).applyMatrix4(m); }, (u, v, p, n) => [SNOW(p, n), 0.06], { solid: true, flip: true });
    // icicles from the cornice and the frieze
    for (let k = 0; k < 26; k++) { const s = floor(k / 6.5), t = ((k / 6.5) % 1) * 2 - 1 + 0.1 * A.R(), c = PL.crn / 2 - 0.012, X = [t * c, c, -t * c, -c][s], Z = [c, -t * c, -c, t * c][s], p = V3(X, PL.y5 + 0.028, Z).applyMatrix4(m), lo = k % 3 === 0; icicle(A, p.x, p.y, p.z, 0.04 + 0.1 * A.R(), 0.009, 0.14); if (lo) { const q = V3(X * 0.9, PL.y4 + 0.005, Z * 0.9).applyMatrix4(m); icicle(A, q.x, q.y, q.z, 0.07 + 0.2 * A.R(), 0.011, 0.14); } }
    // ice grown up the foot of the shaft, crusted on the shoulder
    for (let k = 0; k < 44; k++) { const s = k % 4, t = (A.R() - 0.5) * 2, c = PL.sh / 2 + 0.05, X = [t * c, c, t * c, -c][s], Z = [c, t * c, -c, t * c][s], p = V3(X, PL.y2 - 0.05, Z).applyMatrix4(m), h = 0.05 + 0.13 * A.R() * A.R(); A.add(new THREE.ConeGeometry(0.009 + 0.012 * A.R(), h, 4), v => mix('#6a6492', '#d4cfea', 0.5 + v.y / h), 0.03, [p.x, p.y + h / 2, p.z], [(A.R() - 0.5) * 0.9, 0, (A.R() - 0.5) * 0.9]); }
    // a skirt of snow round the pedestal
    sheet(A, 28, 4, (u, v) => { const an = u * TAU, k = 0.31 + 0.19 * v + 0.05 * n3(sin(an) * 2 + sd, cos(an) * 2, v), sq = 1 / max(abs(sin(an)), abs(cos(an))), rr = k * (v < 0.9 ? 0.55 * sq + 0.45 : 1.05), p = V3(sin(an) * rr, 0, cos(an) * rr).applyMatrix4(m), g = groundAt(p.x, p.z, S); return p.setY(g + (0.1 + 0.05 * n3(an * 1.5, sd, 2)) * Math.pow(1 - v, 1.6) - 0.012 * (v > 0.95 ? 1 : 0)); }, (u, v, p, n) => [SNOW(p, n), 0.04], { solid: true, flip: true });
  });

  // ---------------------------------------------------------------- the floor and steps
  A.sec('dais');
  // the bunches of candles where his picture has them
  const grp = (deg, q, list) => { const r = q; candles(A, sin(d2(deg)) * r, groundAt(sin(d2(deg)) * r, cos(d2(deg)) * r, S), cos(d2(deg)) * r, list); };
  grp(-50, 2.78, [[0, 0, 0.4, 0.068], [-0.2, 0.0, 0.36, 0.058], [0.17, 0.12, 0.26, 0.055], [-0.09, 0.19, 0.18, 0.045], [0.3, 0.2, 0.08, 0.034]]);
  grp(50, 2.78, [[0, 0, 0.42, 0.068], [-0.1, 0.17, 0.27, 0.056], [0.14, 0.12, 0.24, 0.052], [0.05, 0.27, 0.13, 0.044], [-0.25, 0.2, 0.09, 0.036]]);
  grp(-95, 2.72, [[0, 0, 0.3, 0.054], [-0.14, 0.06, 0.18, 0.044], [0.1, 0.12, 0.2, 0.044]]);
  grp(95, 2.72, [[0, 0, 0.3, 0.054], [-0.12, 0.1, 0.17, 0.044], [0.13, 0.06, 0.2, 0.046]]);
  grp(13, 1.62, [[0.02, 0, 0.3, 0.056], [0.17, 0.0, 0.2, 0.046], [-0.13, 0.05, 0.08, 0.034]]);
  { const a = -26 * DEG, r = onSide(a, (S[2].R + S[1].R) / 2 * C18), x = sin(a) * r, z = cos(a) * r, y = S[1].y; candles(A, x, y, z, [[0, 0, 0.3, 0.056], [-0.17, 0.0, 0.2, 0.05], [0.15, 0.03, 0.1, 0.034]]);
    for (const dx of [-0.16, -0.02, 0.03]) { const b = a + dx * 0.26, q = onSide(b, S[1].R * C18) + 0.006; icicle(A, sin(b) * q, y + 0.004, cos(b) * q, 0.1 + 0.08 * A.R(), 0.016, 0.08); } }
  // the lilies at the table's foot, left and right of the front
  bouquet(A, sin(d2(-46)) * 1.5, fl, cos(d2(-46)) * 1.5, d2(-34), 1.25, 4);
  bouquet(A, sin(d2(70)) * 1.5, fl, cos(d2(70)) * 1.5, d2(54), 1.05, 3);
  // heather by the pillars' feet and on the steps
  for (const [deg, q, n] of [[-104, 3.0, 6], [104, 3.0, 6], [-128, 3.05, 5], [128, 3.05, 5], [-60, 3.42, 4], [60, 3.42, 4], [-84, 3.4, 4], [84, 3.4, 4]]) for (let k = 0; k < n; k++) { const x = sin(d2(deg)) * q + (A.R() - 0.5) * 0.24, z = cos(d2(deg)) * q + (A.R() - 0.5) * 0.24; heather(A, x, groundAt(x, z, S) - 0.01, z, 0.18 + 0.24 * A.R(), (A.R() - 0.5) * 0.14, (A.R() - 0.5) * 0.14, 1.1); }
  // snow over the steps: a heavy fall on the right front, thinner ones elsewhere, none in front of the way in
  const SD = S.map(t => t.R * C18);
  // a bank of snow lying on tread i against the riser behind it, its front edge wandering, here and there over the step's lip
  const bank = (i, a0, a1, H, seed, reach = 1) => { const qi = i === 2 ? SD[2] - 0.42 : SD[i + 1], W = SD[i] - qi, y0 = S[i].y, nu = max(12, round((a1 - a0) * 1.25));
    sheet(A, nu, 7, (u, v) => { const a = d2(a0 + (a1 - a0) * u), e = Math.pow(sin(PI * min(1, max(0, u))), 0.7), n = 0.5 + 0.5 * n3(sin(a) * 5 + seed, cos(a) * 5, seed * 1.7), n2 = n3(sin(a) * 13, cos(a) * 13 + seed, v * 3);
      let pl = max(0.12, reach * e * (0.5 + 0.7 * n + 0.2 * n3(sin(a) * 11 + seed, cos(a) * 11, 3) + 0.12 * n3(sin(a) * 27, cos(a) * 27, seed))), t = H * e * (0.4 + 0.8 * n + 0.2 * n2) * (0.75 * Math.pow(max(0, 1 - v), 1.1) + 0.25 * sqrt(max(0, 1 - v * v))) + 0.012 * n2 * (1 - v) * e;
      if (i === 2) t *= sst(0, 0.35, v) ; let q = qi + W * pl * v, y = y0 + t - (v === 1 || (i === 2 && v === 0) ? 0.012 : 0);
      if (q > SD[i] - 0.01) { const o = q - SD[i] + 0.01; q = SD[i] + min(0.05, o * 0.6); y -= o * (1.0 + 0.5 * n); }
      const r = onSide(a, q + 0.002); return V3(sin(a) * r, y, cos(a) * r); }, (u, v, p, n) => [SNOW(p, n), 0.05], { solid: true, flip: true }); };
  bank(2, 30, 62, 0.085, 3, 1.15); bank(1, 14, 66, 0.15, 5, 1.12); bank(0, 11, 70, 0.17, 8, 1.1); bank(1, 40, 62, 0.17, 12, 1.25);
  bank(0, -66, -34, 0.1, 21, 0.95); bank(1, -64, -36, 0.09, 24, 0.9); bank(2, -64, -56, 0.05, 27);
  for (const [a0, a1, s] of [[78, 112, 31], [120, 174, 33], [186, 240, 35], [248, 282, 37]]) { bank(0, a0, a1, 0.12, s, 1); bank(1, a0 + 3, a1 - 4, 0.11, s + 1, 0.95); }
  // icicles along the steps' edges
  for (let i = 0; i < 3; i++) for (let k = 0; k < 44; k++) { const b = A.R() * TAU, dg = ((b / DEG + 180) % 360) - 180; if (abs(dg) < 11 && A.R() < 0.7) continue; const r = onSide(b, SD[i]) + 0.004; icicle(A, sin(b) * r, S[i].y - 0.008, cos(b) * r, 0.03 + 0.08 * A.R(), 0.009, 0.08); }
}
// the stone's height under a point of the dais (side radius q, or x, z)
function groundQ(q, SD, S) { return q < SD[2] ? S[2].y : q < SD[1] ? S[1].y : q < SD[0] ? S[0].y : 0; }
function groundAt(x, z, S) { return groundQ(sideR(x, z), S.map(t => t.R * C18), S); }
const GAME_CROWN = { y: 3.71, r: 1.4, tilt: 20 };
