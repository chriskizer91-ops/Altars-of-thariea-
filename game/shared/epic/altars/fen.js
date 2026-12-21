// A10 · The Drowned Lamp of the Fen (Bogmire Fen), after Chris's painting. Creepy and tender: a violet night, warm
// candlelight, green foxfire. The stone (bake/fen.js) is one great leaning ten-sided slab with a bronze border and
// star, and baked with it the ram's skull and horns, the bronze bowl and the long bone. Here: red and gold threads
// wound round the horns, old bells hanging from them, white flowers and gold wires on the brow; four candles afloat in
// the bowl, their wax over its rim; one red candle on a dish; the fen-witch's bundle of twigs, bound in red, with a jaw,
// claws and a bell; a neck bone; eye-bolts at the ten corners with red threads run between them; thick roots gripping
// the edges; green glowing mushrooms; moss; wicker rush-lights standing round it; a gnarled tree in flower leaning in
// from behind on the left; dark blades and white stars of flowers in the peat.
import { KIT, V3, THREE, TAU, DEG, tube, lathe, ell, warp, mix, n3, sst } from '../dress/common.js';
const { sin, cos, PI, hypot, abs, max, min, sqrt, atan2, pow, round, floor } = Math;

export const LOOK = {
  name: 'The Drowned Lamp of the Fen', land: 'Bogmire Fen', mood: 'Creepy and tender', seed: 101,
  pals: [
    { dark: '#140c10', light: '#74503f', metal: '#8c7040', moss: '#4a5a22', glow: '#ffb060' },    // peat-brown stone
    { dark: '#1c1518', light: '#b8a696', metal: '#a87838', moss: '#4a5226', glow: '#ffb060' },    // the skull
    { dark: '#180f12', light: '#b08c7a', metal: '#a87838', moss: '#4c5a24', glow: '#ffb060' },    // the horns
    { dark: '#3a2a22', light: '#e8d4b8', metal: '#a87838', moss: '#4a5226', glow: '#ffb060' },    // the long bone
    { dark: '#1c100a', light: '#6a4424', metal: '#6c5230', moss: '#4a5a3a', glow: '#ffb060' },    // the bowl
  ],
  glowGain: 0.7, self: 0.1, wet: 0.3,
  candle: { color: '#ffa860', n: 8, dist: 4.6, k: 0.42, cell: 1.0 },
  lights: [
    { p: [-1.45, 1.25, -1.35], c: '#7dff4a', i: 1.0, d: 2.4, flick: 0.12 },   // mushrooms at the back left
    { p: [-1.05, 0.32, 2.75], c: '#7dff4a', i: 0.6, d: 1.9, flick: 0.12 },    // mushrooms at the foot of the front
    { p: [1.62, 0.95, 0.75], c: '#ff3024', i: 0.7, d: 2.2, flick: 0.14 },     // the red candle
    { p: [-3.4, 4.2, 1.6], c: '#8a64e0', i: 1.5, d: 9 },                       // the violet night
  ],
  sky: { hemi: '#6a5498', ground: '#1c121c', hemiI: 0.85, moon: '#b8a4e8', moonI: 1.15, fog: '#1a1430', top: '#0a0716', horizon: '#34264f',
    grass: '#0e0a0d', grass2: '#1c1628', dayGrass: '#4c4030', dayGrass2: '#5a5238', groundY: 0 },
  view: { target: [0, 0.62, 0.05], close: [10, 21, 7.7], far: [22, 24, 11.5], fov: 40 },
};

// how it is used in the game (metres of this altar; degrees with 0 = front (+z), 90 = +x). The slab leans forward 6.2
// and to the right 1.8 degrees, so each row of pieces has its height at both ends (y0 at x0, y1 at x1; y is the middle).
const LEAN = (() => { const a = 6.2 * DEG, b = -1.8 * DEG, m1 = cos(a) * sin(b), m5 = cos(a) * cos(b), m9 = -sin(a), m0 = cos(b), m4 = -sin(b), m2 = sin(a) * sin(b), m6 = sin(a) * cos(b), m10 = cos(a);
  // height of the slab's top over a point (x, z) of the ground plan
  const n = [m4, m5, m6]; void m0; void m1; void m2; void m9; void m10; return (x, z) => 0.63 - (n[0] * x + n[2] * z) / n[1]; })();
export const topY = (x, z) => +LEAN(x, z).toFixed(3);
const row = (x0, z0, x1, z1) => ({ x0, z0, x1, z1, y: +((topY(x0, z0) + topY(x1, z1)) / 2 + 0.004).toFixed(3), y0: topY(x0, z0) + 0.004, y1: topY(x1, z1) + 0.004 });

// ------------------------------------------------------------------ little makers
const MX = a => new THREE.Matrix4().fromArray(a);
const put = (A, g, col, glow, m, thin) => { (thin ? A.addThin(g, col, glow) : A.add(g, col, glow)).applyMatrix4(m); return g; };
const mover = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V3(...s) : V3(s, s, s));
const RED = ['#2a0006', '#780512'], GOLDT = ['#4a300c', '#a87a30'];
const bronze = v => { const k = n3(v.x * 30, v.y * 30, v.z * 30), q = n3(v.x * 90, v.y * 90, v.z * 90); return [mix(mix('#22120a', '#8e6234', 0.5 + 0.4 * k + 0.2 * q), '#5a6a4c', 0.35 * sst(0.25, 0.6, k)), -0.1]; };
const bone = v => [mix('#4a382c', '#dcc8aa', 0.6 + 0.35 * n3(v.x * 24, v.y * 24, v.z * 24) + 0.15 * n3(v.x * 90, v.y * 90, v.z * 90)), 0.03];
const ROOT = ['#0e0809', '#4a342c', '#94705a'], BARK = ['#140c12', '#4a343a', '#8a6a68'];
const WAXP = ['#5c4260', '#d8b4ac'], WAXR = ['#30020c', '#a01028'];
const redC = v => [mix(RED[0], RED[1], 0.6 + 0.5 * n3(v.x * 60, v.y * 60, v.z * 60)), 0.16], goldC = v => [mix(GOLDT[0], GOLDT[1], 0.55 + 0.45 * n3(v.x * 60, v.y * 60, v.z * 60)), -0.12];
// a thread along points
const thread = (A, pts, r = 0.0065, gold = false, seg = 0, rad = 3) => { let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]); A.add(tube(pts, r, seg || max(6, min(70, round(L / 0.075))), rad), gold ? goldC : redC); };
// an old bell, its mouth at p, with a petalled flower on two faces, a ring on top and a clapper
function bell(A, p, s, yaw = 0, tilt = 0, roll = 0) {
  const m = mover(p.x, p.y, p.z, tilt, yaw, roll), prof = [[0.12, 1.12], [0.3, 1.08], [0.375, 0.96], [0.39, 0.7], [0.43, 0.42], [0.5, 0.2], [0.6, 0.06], [0.63, 0.0], [0.58, 0.0], [0.42, 0.2], [0.33, 0.6], [0.02, 0.95]];
  put(A, lathe(prof.map(([r, y]) => [r * s, y * s]), 14), bronze, 0, m);
  for (const [r, y, w] of [[0.6, 0.07, 0.03], [0.4, 0.86, 0.02]]) put(A, new THREE.TorusGeometry(r * s, w * s, 3, 14).rotateX(PI / 2).translate(0, y * s, 0), '#9a6c36', -0.1, m);
  for (const a of [0, PI]) for (let k = 0; k < 6; k++) { const g = ell(0.035 * s, 0.09 * s, 0.02 * s, 5, 3).translate(0, 0.1 * s, 0).rotateZ(k / 6 * TAU).rotateX(-0.12).translate(0, 0.6 * s, 0.4 * s).rotateY(a); put(A, g, '#a87a40', -0.1, m); }
  put(A, new THREE.TorusGeometry(0.13 * s, 0.035 * s, 4, 10).translate(0, 1.24 * s, 0), bronze, 0, m); put(A, new THREE.SphereGeometry(0.11 * s, 6, 5).translate(0, -0.04 * s, 0), '#4a2c16', 0, m);
  return V3(0, 1.36 * s, 0).applyMatrix4(m);
}
// a thick candle, much dripped: a melted cup at the top, wax run down all round it
function pillar(A, x, y, z, h, r, wax, drips = 12) {
  const ph = A.R() * 6, g = lathe([[r * 1.22, 0], [r * 1.05, h * 0.1], [r, h * 0.4], [r * 0.97, h - r * 0.3], [r * 1.0, h - r * 0.06], [r * 0.9, h], [r * 0.7, h - r * 0.12], [r * 0.3, h - r * 0.22], [0.002, h - r * 0.22]], 18);
  warp(g, v => { const a = atan2(v.x, v.z), k = sst(h - r * 0.5, h, v.y); v.y += r * 0.13 * k * sin(a * 3 + ph) + r * 0.07 * k * sin(a * 7 + ph * 2); });
  const col = v => [mix(wax[0], wax[1], 0.25 + 0.6 * v.y / h + 0.25 * n3(v.x * 40, v.y * 40, v.z * 40)), -0.5 * sst(h * 0.35, h, v.y)]; A.add(g, col, 0, [x, y, z]);
  for (let k = 0; k < drips; k++) { const a = (k + 0.7 * A.R()) / drips * TAU, L = h * (0.25 + 0.72 * A.R()), w = r * (0.12 + 0.09 * A.R()), s = sin(a), c = cos(a), q = max(0.004, h - L); A.add(tube([V3(s * r * 0.88, h - r * 0.02, c * r * 0.88), V3(s * r * 1.0, h - r * 0.22, c * r * 1.0), V3(s * r * 1.04, (h + q) / 2, c * r * 1.04), V3(s * r * (q < h * 0.12 ? 1.28 : 1.05), q, c * r * (q < h * 0.12 ? 1.28 : 1.05))], u => w * (0.8 + 0.7 * sst(0.6, 0.92, u)) * (1 - 0.6 * sst(0.94, 1, u)), 7, 5), col, 0, [x, y, z]); }
  A.add(new THREE.CylinderGeometry(0.0035, 0.0045, r * 0.6, 4), '#140a0c', 0, [x, y + h, z]); A.flames.push(KIT.flameGeo(x, y + h + r * 0.12, z, 2.1));
}
// links of chain from a to b
function chain(A, a, b, sag = 0, link = 0.036, col = bronze) {
  const n = max(2, round(a.distanceTo(b) / (link * 1.35))), P = i => { const t = i / n; return a.clone().lerp(b, t).add(V3(0, -sag * 4 * t * (1 - t), 0)); };
  for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), X = q.clone().sub(p).normalize(), up = abs(X.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0); let Y = up.cross(X).normalize(); if (i % 2) Y = X.clone().cross(Y).normalize(); const Z = X.clone().cross(Y);
    put(A, new THREE.TorusGeometry(link * 0.42, link * 0.12, 3, 8).scale(1.75, 1, 1), col, 0, new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(p.lerp(q, 0.5))); }
}
// a five-petalled flower at p looking along n
function blossom(A, p, n, s, cols = ['#dccad4', '#8a6a90'], glow = 0.08, np = 5) {
  const N = n.clone().normalize(), U = (abs(N.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(N).normalize(), W = N.clone().cross(U); cols = [mix(cols[0], '#4a3458', 0.22), mix(cols[1], '#3a2448', 0.25)]; glow *= 0.6; const a0 = A.R() * TAU, P = (r, a, h) => p.clone().addScaledVector(U, cos(a) * r * s).addScaledVector(W, sin(a) * r * s).addScaledVector(N, h * s);
  for (let k = 0; k < np; k++) { const a = a0 + k / np * TAU, w = 0.42 * 5 / np, o = P(0.06, a, 0), m = P(0.5, a, 0.08), l = P(0.6, a - w, 0.2), r = P(0.6, a + w, 0.2), t = P(0.98, a - w * 0.36, 0.3), q = P(0.96, a + w * 0.36, 0.28);
    A.soup.tri(o, l, m, cols[1], glow); A.soup.tri(o, m, r, cols[1], glow); A.soup.tri(l, t, m, cols[0], glow); A.soup.tri(m, t, q, cols[0], glow); A.soup.tri(m, q, r, cols[0], glow); }
  put(A, new THREE.OctahedronGeometry(0.13 * s, 0), '#d8b050', 0.3, new THREE.Matrix4().setPosition(P(0, 0, 0.12)));
}
// moss: short blades standing out of a patch round p (n is up out of the surface)
const MOSSC = ['#1a2410', '#3c4a1a', '#66742a'];
function moss(A, p, n, r, cnt, len = 0.05, sq = 1) {
  const N = n.clone().normalize(), U = (abs(N.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(N).normalize(), W = N.clone().cross(U);
  for (let k = 0; k < cnt; k++) { const a = A.R() * TAU, d = r * sqrt(A.R()), q = p.clone().addScaledVector(U, cos(a) * d).addScaledVector(W, sin(a) * d * sq), b = A.R() * TAU, w = len * (0.22 + 0.2 * A.R()), h = len * (0.5 + 0.9 * A.R()) * (1.15 - 0.6 * d / r), sx = U.clone().multiplyScalar(cos(b) * w).addScaledVector(W, sin(b) * w);
    A.soup.tri(q.clone().add(sx), q.clone().sub(sx), q.clone().addScaledVector(N, h).addScaledVector(U, (A.R() - 0.5) * len).addScaledVector(W, (A.R() - 0.5) * len), mix(MOSSC[0], A.R() < 0.3 ? MOSSC[2] : MOSSC[1], 0.3 + 0.7 * A.R()), 0.03); }
}
// a strand of moss or weed hanging down from p
function strand(A, p, L, out, w = 0.012) { let a = p.clone(); const sx = V3(out.z, 0, -out.x).normalize(), n = 3, c = mix(MOSSC[0], MOSSC[2], 0.2 + 0.6 * A.R()); for (let i = 1; i <= n; i++) { const t = i / n, b = p.clone().addScaledVector(out, 0.012 * sin(t * 6 + p.x * 9)).add(V3(0, -L * t, 0)).addScaledVector(sx, 0.009 * sin(t * 4 + p.x * 30)), w0 = w * (1.1 - (i - 1) / n), w1 = w * (1.1 - t) * 0.9; A.soup.quad(a.clone().addScaledVector(sx, -w0), a.clone().addScaledVector(sx, w0), b.clone().addScaledVector(sx, w1), b.clone().addScaledVector(sx, -w1), c, 0.02); a = b; } }
// a foxfire mushroom: a dark violet cap, green light in its gills and down its stem
function foxcap(A, b, h, r, lean = [0, 0]) {
  const t = V3(b.x + lean[0], b.y + h, b.z + lean[1]), sr = max(0.007, r * 0.13);
  A.add(tube([V3(b.x, b.y - 0.02, b.z), V3(b.x + lean[0] * 0.25, b.y + h * 0.5, b.z + lean[1] * 0.25), V3(t.x, t.y - r * 0.05, t.z)], u => sr * (1.7 - 1.0 * u + 0.35 * sst(0.85, 1, u)), 7, 6), v => { const k = (v.y - b.y) / h; return [mix('#4a5a30', '#c8ff70', sst(0.15, 1, k)), 0.1 + 0.65 * sst(0.25, 1, k)]; });
  const prof = [[0.12, 0.02], [0.6, -0.04], [0.98, -0.1], [1.0, -0.07], [0.93, 0.08], [0.72, 0.27], [0.42, 0.44], [0.16, 0.56], [0.001, 0.6]], seg = r > 0.08 ? 20 : 12;
  const g = lathe(prof.map(([a, y]) => [a * r, y * r]), seg); warp(g, v => { const a = atan2(v.x, v.z), q = hypot(v.x, v.z) / r; v.y += r * 0.035 * sin(a * 5 + b.x * 9) * q * q; });
  A.add(g, v => { const q = hypot(v.x, v.z) / r, a = atan2(v.x, v.z), under = v.y < r * (0.06 - 0.12 * q); if (under) return [mix('#4ac028', '#c4f488', 0.4 + 0.35 * sin(a * seg / 2)), 0.8]; const st = 0.5 + 0.5 * sin(a * 17 + 2 * n3(v.x * 40, 1, v.z * 40)), e = sst(0.72, 1.0, q); return [mix(mix('#2c2030', '#8a7a78', 0.25 + 0.4 * st * q), '#8ee84a', 0.75 * e), 0.03 + 0.34 * e]; }, 0, [t.x, t.y, t.z], [lean[1] * 0.8, 0, -lean[0] * 0.8]);
}
// a wicker rush-light standing in the peat: a sheaf of canes bound in red, opened into a cage round its flame
function rushlight(A, x, z, h, lean = 0, yaw = 0) {
  const m = mover(x, -0.03, z, lean, yaw, 0), rad = q => { const T = [[0, 0.092], [0.15, 0.068], [0.34, 0.05], [0.44, 0.058], [0.56, 0.095], [0.68, 0.122], [0.8, 0.118], [0.92, 0.078], [1, 0.052]]; for (let i = 1; i < T.length; i++) if (q <= T[i][0]) { const u = (q - T[i - 1][0]) / (T[i][0] - T[i - 1][0]), s = u * u * (3 - 2 * u); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * s; } return 0.05; };
  const S = h / 0.95, fy = 0.6 * h, cane = v => { const k = 0.5 + 0.4 * n3(v.x * 50, v.y * 9, v.z * 50), d = abs(v.y - fy - 0.07) / h; return [mix('#140a07', '#604026', k), -1.1 * sst(0.3, 0.02, d)]; }, P = (q, a, k = 1) => V3(sin(a) * rad(q) * S * k, q * h, cos(a) * rad(q) * S * k);
  const n = 12; for (let k = 0; k < n; k++) { const a = k / n * TAU, top = 0.88 + 0.16 * A.R(), pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * top; pts.push(P(q, a + 0.5 * sst(0.45, 0, q) + 0.06 * sin(q * 9 + k))); } put(A, tube(pts, u => 0.0085 * S * (1.15 - 0.45 * u), 8, 3), cane, 0, m); }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, d = k % 2 ? 1 : -1, pts = []; for (let i = 0; i <= 5; i++) { const q = 0.46 + 0.36 * i / 5; pts.push(P(q, a + d * 1.25 * i / 5, 1.03)); } put(A, tube(pts, 0.0055 * S, 6, 3), cane, 0, m); }
  for (const q of [0.52, 0.8]) put(A, new THREE.TorusGeometry(rad(q) * S * 1.04, 0.0085 * S, 4, 16).rotateX(PI / 2).translate(0, q * h, 0), cane, 0, m);
  for (let k = 0; k < 4; k++) put(A, new THREE.TorusGeometry(rad(0.36) * S * 1.16, 0.0085 * S, 3, 12).rotateX(PI / 2 + 0.06 * (k % 2 ? 1 : -1)).translate(0, (0.33 + k * 0.022) * h, 0), redC, 0, m);
  const f = V3(0, fy, 0).applyMatrix4(m); put(A, new THREE.CylinderGeometry(0.03 * S, 0.034 * S, 0.1 * h, 8).translate(0, fy - 0.05 * h, 0), v => [mix('#8a5a30', '#f0c890', 0.5 + 3 * (v.y - fy + 0.05)), -0.6], 0, m);
  A.flames.push(KIT.flameGeo(f.x, f.y + 0.004, f.z, 2.0));
}
// a blade of dark fen grass, arching over
function blade(A, x, z, h, a, bend, w, c0, c1) { let p = V3(x, -0.03, z), pw = w; const dx = cos(a), dz = sin(a), n = 5; for (let i = 1; i <= n; i++) { const t = i / n, q = V3(x + dx * bend * t * t, h * (t * 1.25 - 0.45 * t * t * (0.4 + bend)), z + dz * bend * t * t), w1 = w * (1 - t) * (1 + 0.6 * t); A.soup.quad(V3(p.x - dz * pw, p.y, p.z + dx * pw), V3(p.x + dz * pw, p.y, p.z - dx * pw), V3(q.x + dz * w1, q.y, q.z - dx * w1), V3(q.x - dz * w1, q.y, q.z + dx * w1), mix(c0, c1, t * 0.9), 0.02); p = q; pw = w1; } }

export function dress(A, M) {
  const MS = MX(M.mSlab), up = V3(0, 1, 0).transformDirection(MS), T = (x, y, z) => V3(x, y, z).applyMatrix4(MS), R = A.R;
  const edge = deg => { const d = deg - 36 * round(deg / 36); return M.AP / cos(d * DEG); }, E = (deg, d, y) => T(sin(deg * DEG) * (edge(deg) + d), y, cos(deg * DEG) * (edge(deg) + d)), G = (deg, d, y) => V3(sin(deg * DEG) * (edge(deg) + d), y, cos(deg * DEG) * (edge(deg) + d));

  // ---------------------------------------------------------------- the skull's threads, bells, wires and flowers
  A.sec('skull');
  const horns = [M.hornL, M.hornR].map(H => { const c = new THREE.CatmullRomCurve3(H.map(p => V3(p[0], p[1], p[2]))), r = u => { const k = min(H.length - 1.001, max(0, u * (H.length - 1))), i = floor(k); return H[i][3] + (H[i + 1][3] - H[i][3]) * (k - i); }, at = u => { const k = min(1, max(0, u)); return c.getPoint(k); }, tan = u => c.getTangent(min(0.999, max(0.001, u))).normalize(); return { r, at, tan }; });
  const onHorn = (H, u, a, off = 0.006) => { const t = H.tan(u), n = V3(0, 0, 1).addScaledVector(t, -t.z).normalize(), b = t.clone().cross(n); return H.at(u).addScaledVector(n, cos(a) * (H.r(u) * 1.07 + off)).addScaledVector(b, sin(a) * (H.r(u) * 1.07 + off)); };
  const wrap = (H, u0, u1, turns, gold, ph = 0, r = 0.0075) => { const pts = [], n = turns * 9; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(onHorn(H, u0 + (u1 - u0) * (t + 0.03 * sin(t * 40 + ph)), ph + t * turns * TAU, 0.004 + r)); } A.add(tube(pts, r, turns * 13, 3), gold ? goldC : redC); };
  horns.forEach((H, i) => {
    wrap(H, 0.1, 0.125, 3, false, i, 0.011); wrap(H, 0.235, 0.265, 4, false, 1 + i, 0.011); wrap(H, 0.12, 0.32, 3, true, 2, 0.006); wrap(H, 0.335, 0.35, 1, false, 3, 0.01); wrap(H, 0.42, 0.56, 2, true, 1, 0.006); wrap(H, 0.605, 0.625, 2, false, 2, 0.01); wrap(H, 0.8, 0.83, 3, false, 0, 0.008); wrap(H, 0.74, 0.92, 3, true, 2, 0.005);
    const TOP = i ? -PI / 2 : PI / 2;   // which way round the horn is up
    // loops drooping from the top of the coil, in front of it: a hank close by the skull, longer ones swinging under
    for (const [ua, ub, sag, g, r] of [[0.085, 0.105, 0.42, 0, 0.011], [0.09, 0.118, 0.52, 0, 0.011], [0.082, 0.112, 0.3, 1, 0.006], [0.098, 0.125, 0.36, 0, 0.01], [0.095, 0.13, 0.47, 1, 0.006], [0.105, 0.135, 0.56, 0, 0.011], [0.235, 0.262, 0.14, 0, 0.01], [0.24, 0.27, 0.22, 1, 0.006], [0.11, 0.25, 0.2, 0, 0.011], [0.11, 0.61, 0.26, 0, 0.012], [0.12, 0.63, 0.16, 1, 0.006], [0.115, 0.62, 0.36, 0, 0.011], [0.25, 0.625, 0.1, 0, 0.01], [0.62, 0.82, 0.06, 0, 0.009], [0.61, 0.84, 0.09, 1, 0.005]]) {
      const a = onHorn(H, ua, TOP * 0.15), b = onHorn(H, ub, TOP * 0.15), pts = [onHorn(H, ua, TOP * 1.1), onHorn(H, ua, TOP * 0.6)]; for (let k = 0; k <= 9; k++) { const t = k / 9, q = pow(t, 0.8 + 0.5 * ((ua * 97) % 1)), p = a.clone().lerp(b, q); p.y -= sag * 4 * t * (1 - t); p.z += 0.07 * sin(t * PI); const lo = LEAN(p.x, p.z) + 0.02; if (p.y < lo) p.y = lo; pts.push(p); } if (ub < 0.5) pts.push(onHorn(H, ub, TOP * 0.6), onHorn(H, ub, TOP * 1.1)); thread(A, pts, r, !!g, 16); }
    // bells on chains: three to a horn
    for (const [u, a, drop, s, out] of [[0.2, 0.1, 0.62, 0.115, 0.03], [0.36, 0.5, 0.34, 0.095, 0.06], [0.9, 0.0, 0.1, 0.1, 0.05]]) {
      const p = onHorn(H, u, a, 0.01); p.z += out; const lo = LEAN(p.x, p.z) + 0.03; let y = p.y - drop - 1.36 * s; if (y < lo) y = lo; const q = bell(A, V3(p.x, y, p.z), s, R() * TAU, 0.05 * (R() - 0.5), 0.05); if (p.y - q.y > 0.03) chain(A, p, q, 0, 0.03); }
  });
  for (const l of M.web) A.add(tube(l.map(p => V3(...p)), 0.0055, 16, 3), goldC);
  { const n = V3(0.2, 0.75, 0.62); M.brow.forEach((p, i) => { const q = V3(...p); if (i < 3) blossom(A, q.addScaledVector(n, 0.012), n.clone().add(V3((i - 1) * 0.35, 0, 0.1)), [0.082, 0.075, 0.066][i], ['#fff8f4', '#e4cbe0'], 0.22); else blossom(A, q, n, 0.035, ['#e8d0ea', '#a884b8'], 0.12); }); }
  // threads from horn to horn over the poll, a nest of moss behind and under the skull
  { const [a, b] = horns, po = V3(...M.poll); for (let k = 0; k < 4; k++) thread(A, [onHorn(a, 0.1 + 0.025 * k, 1.2), onHorn(a, 0.05, 1.4), po.clone().add(V3((R() - 0.5) * 0.12, 0.05, 0.05 * (k % 3))), onHorn(b, 0.05, -1.4), onHorn(b, 0.1 + 0.025 * k, -1.2)], k % 3 === 2 ? 0.006 : 0.01, k % 3 === 2, 16);
    moss(A, po.clone().add(V3(0, 0.03, -0.02)), V3(0.1, 1, 0.1), 0.17, 170, 0.05); horns.forEach((H, i) => { for (const [u, c] of [[0.06, 90], [0.17, 40], [0.3, 60], [0.44, 40]]) moss(A, onHorn(H, u, (i ? -1 : 1) * (1.3 + 0.5 * R()), -0.01), up, 0.09, c, 0.035); }); }
  { const N = M.nose, bx = N[0] - 0.3, bz = N[1] - 0.72; for (const [dx, dz, r, s] of [[0, -0.12, 0.42, 0.6], [0.24, -0.2, 0.28, 0.35], [-0.24, -0.04, 0.3, 0.35], [0.1, 0.2, 0.22, 0.45]]) { const g = warp(ell(r, 0.16 * s, r * 0.8, 16, 9), v => { const k = 1 + 0.28 * n3(v.x * 9 + dx * 9, v.y * 9, v.z * 9); v.multiplyScalar(k); }); put(A, g, v => [mix('#12120a', '#3c421a', 0.45 + 0.5 * n3(v.x * 13, v.y * 13, v.z * 13) + v.y * 1.4), 0], 0, MS.clone().multiply(mover(bx + dx, 0.03, bz + dz))); moss(A, T(bx + dx, 0.05, bz + dz), up, r * 1.0, 190, 0.1); } }

  // ---------------------------------------------------------------- the bowl of candles, the red candle on its dish
  A.sec('table');
  { const B = M.bowl, c = T(B.x, B.water, B.z), rw = 0.385;
    A.add(new THREE.CircleGeometry(rw, 36).rotateX(-PI / 2), v => [mix('#0c0814', '#3a2434', 0.35 + 0.4 * n3(v.x * 9, 1, v.z * 9)), 0.12], 0, [c.x, c.y, c.z]);
    for (let k = 0; k < 26; k++) { const a = R() * TAU, d = rw * (0.35 + 0.6 * sqrt(R())), p = V3(c.x + cos(a) * d, c.y + 0.005, c.z + sin(a) * d); if (k % 3 === 0) blossom(A, p, V3(0, 1, 0), 0.03 + 0.012 * R(), ['#e8c8e8', '#a878b0'], 0.1); else { const g = new THREE.CircleGeometry(0.022 + 0.016 * R(), 7, 0.3, TAU - 0.6).rotateX(-PI / 2); A.addThin(g, mix('#5a6a2c', '#a8a050', R()), 0.05, [p.x, p.y, p.z], [0, R() * TAU, 0]); } }
    for (const [dx, dz, h, r] of [[-0.17, 0.05, 0.17, 0.07], [0.02, -0.08, 0.235, 0.076], [0.17, 0.03, 0.12, 0.066], [0.03, 0.17, 0.1, 0.07]]) {
      const x = c.x + dx, z = c.z + dz; A.add(warp(ell(r * 1.9, 0.014, r * 1.8, 18, 6), v => { const a = atan2(v.x, v.z), k = 1 + 0.16 * sin(a * 3 + dx * 40) + 0.1 * sin(a * 8); v.x *= k; v.z *= k; }), mix(WAXP[0], WAXP[1], 0.62), 0.03, [x, c.y + 0.006, z]); pillar(A, x, c.y + 0.004, z, h, r, WAXP, 12); }
    // wax run over the front of the rim and hanging in fingers
    const rimY = 0.281; for (const [a, L, w] of [[-41, 0.09, 0.013], [-36, 0.21, 0.016], [-31.5, 0.05, 0.012], [-28, 0.15, 0.013], [-7, 0.07, 0.012], [-1, 0.25, 0.017], [4, 0.12, 0.012], [7, 0.05, 0.012], [13, 0.27, 0.016], [17, 0.09, 0.013], [23, 0.19, 0.015], [27, 0.06, 0.011]]) { const s = sin(a * DEG), k = cos(a * DEG), Q = (r, y) => T(B.x + s * r, y, B.z + k * r), rr = y => (y > 0.25 ? 0.458 : y > 0.155 ? 0.385 + (y - 0.155) / 0.095 * 0.06 : 0.31 + (y - 0.095) / 0.06 * 0.075), y1 = rimY - L;
      A.add(tube([Q(0.41, rimY - 0.012), Q(0.442, rimY + 0.004), Q(0.459, rimY - 0.02), Q(rr(rimY - L * 0.55) + 0.006, rimY - L * 0.55), Q(rr(y1) + 0.006, y1)], u => w * 0.72 * (0.7 + 0.7 * sst(0.75, 0.95, u)) * (1 - 0.75 * sst(0.95, 1, u)), 14, 6), v => [mix('#4e3c58', '#b49cb8', 0.6 + 0.3 * n3(v.x * 40, v.y * 40, v.z * 40)), 0.04]); } }
  { const D = M.dish, md = MS.clone().multiply(at4(D.x, 0, D.z)); put(A, lathe([[0.001, 0], [0.11, 0], [0.125, 0.01], [0.17, 0.03], [0.192, 0.052], [0.186, 0.058], [0.16, 0.04], [0.11, 0.022], [0.001, 0.02]], 28), bronze, 0, md); put(A, new THREE.TorusGeometry(0.19, 0.0055, 4, 32).rotateX(PI / 2).translate(0, 0.056, 0), '#9a7038', -0.12, md);
    const p = T(D.x, 0.024, D.z); A.add(warp(ell(0.125, 0.016, 0.12, 18, 6), v => { const a = atan2(v.x, v.z), k = 1 + 0.18 * sin(a * 4) + 0.08 * sin(a * 9); v.x *= k; v.z *= k; }), '#5a0616', 0.06, [p.x, p.y, p.z]); pillar(A, p.x, p.y, p.z, 0.37, 0.078, WAXR, 17);
  }

  // ---------------------------------------------------------------- the fen-witch's bundle, its jaw, claws and bell; the neck bone
  A.sec('bundle');
  { const a = M.bundle.a, b = M.bundle.b, dl = hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / dl, dz = (b[1] - a[1]) / dl, bt = 0.56, cx = a[0] + dx * dl * bt, cz = a[1] + dz * dl * bt, Q = (l, s, y) => T(cx + dx * l - dz * s, y, cz + dz * l + dx * s), H = 0.1;
    const tips = []; for (let k = 0; k < 92; k++) { const an = R() * TAU, rr = 0.088 * sqrt(R()), s0 = cos(an) * rr * 1.15, y0 = H + sin(an) * rr * 0.95, f = (R() + R() - 1), L1 = 0.55 + 0.5 * R(), L2 = 0.38 + 0.42 * R(), yl = max(0.018, y0 + (R() - 0.35) * 0.3), yr = max(0.016, y0 * 0.6 + (R() - 0.5) * 0.12), g = R(), thick = 0.008 + 0.008 * R();
      const l = Q(-L1, s0 * 2 + f * 0.42, yl), r = Q(L2, -s0 * 1.6 - f * 0.26 + 0.02, yr), pts = [l, Q(-L1 * 0.55, s0 * 1.6 + f * 0.17 + 0.03 * (R() - 0.5), y0 + (yl - y0) * 0.4 + 0.02), Q(-0.08, s0, y0), Q(0.1, s0 * 0.98, y0), Q(L2 * 0.6, -s0 * 0.4 - f * 0.1, (y0 + yr) / 2 + 0.01), r], c0 = g < 0.18 ? '#4a1428' : g < 0.3 ? '#4a4a22' : '#24161a', c1 = g < 0.18 ? '#8a2c4a' : g < 0.3 ? '#80803a' : '#7a5648';
      A.add(tube(pts, u => thick * (0.45 + 0.75 * sin(min(1, u * 1.15 + 0.08) * PI)), 7, 3), v => [mix(c0, c1, 0.45 + 0.5 * n3(v.x * 30, v.y * 30, v.z * 30)), 0]); tips.push([l, pts[1], r, pts[4], g]); }
    // buds and little side twigs at the ends
    tips.forEach(([l, l2, r, r2, g], k) => { if (k % 2 === 0) { const d = l2.clone().sub(l), col = k % 6 === 0 ? ['#6a1c38', '#b04a70'] : ['#4a3470', '#a488c8']; for (let i = 0; i < 6; i++) { const p = l.clone().addScaledVector(d, i * 0.09).add(V3((R() - 0.5) * 0.02, (R() - 0.3) * 0.02, (R() - 0.5) * 0.02)); put(A, new THREE.OctahedronGeometry(0.0095 + 0.004 * R(), 0).scale(0.8, 1.5, 0.8), mix(col[0], col[1], R()), 0.08, mover(p.x, p.y, p.z, R() * 3, R() * 3, 0)); }
        if (k % 4 === 0) { const s = l.clone().addScaledVector(d, 0.45), e = s.clone().addScaledVector(d, -0.35).add(V3((R() - 0.5) * 0.14, 0.05 * R(), (R() - 0.5) * 0.14)); A.add(tube([s, s.clone().lerp(e, 0.5).add(V3(0, 0.01, 0)), e], u => 0.005 * (1.2 - u), 4, 3), '#4a3034'); } }
      else if (k % 3 === 0) { const d = r2.clone().sub(r); for (let i = 0; i < 6; i++) { const p = r.clone().addScaledVector(d, i * 0.1), b2 = R() * TAU, q = 0.022; A.soup.quad(p, V3(p.x + cos(b2) * q, p.y + 0.012, p.z + sin(b2) * q * 0.6), V3(p.x + cos(b2) * q * 1.9, p.y + 0.012, p.z + sin(b2) * q * 1.9), V3(p.x + cos(b2) * q * 0.6, p.y + 0.012, p.z + sin(b2) * q), g < 0.4 ? mix('#4a5a20', '#8a9a3c', R()) : mix('#5a3a80', '#a884c8', R()), 0.05); } } });
    // the binding, its loose ends
    const coil = (l0, l1, turns, gold, r) => { const pts = [], n = turns * 9; for (let i = 0; i <= n; i++) { const t = i / n, q = t * turns * TAU; pts.push(Q(l0 + (l1 - l0) * t + 0.012 * sin(t * 50), cos(q) * 0.118, H + sin(q) * 0.1 + 0.0)); } A.add(tube(pts, r, turns * 12, 3), gold ? goldC : redC); };
    coil(-0.1, 0.08, 15, false, 0.0085); coil(0.09, -0.12, 6, false, 0.008); coil(-0.13, 0.12, 5, true, 0.006);
    for (let k = 0; k < 9; k++) { const s = Q(-0.08 + 0.02 * k, 0.12, H * 0.9), l = -0.12 + 0.05 * k, e = Q(l + 0.12, 0.27 + 0.12 * R(), 0.012); thread(A, [s, s.clone().lerp(e, 0.4).add(V3(0, -0.02, 0)), Q(l + 0.04, 0.2, 0.014), e], 0.006, k % 4 === 3, 8); }
    // white flowers lying along the left end
    for (const [l, s, y, z] of [[-0.62, -0.1, 0.2, 0.085], [-0.5, 0.02, 0.215, 0.07], [-0.55, 0.2, 0.19, 0.08], [-0.7, 0.06, 0.2, 0.06], [-0.44, -0.12, 0.22, 0.05], [-0.36, 0.13, 0.2, 0.05]]) { const p = Q(l, s, y); blossom(A, p, V3(-0.1 + 0.3 * R(), 0.9, 0.45), z, ['#fff8ee', '#d8c4c4'], 0.18); thread(A, [p, Q(l + 0.18, s * 0.6, y - 0.08)], 0.004, false, 3); }
    // the crooked bough sticking out in front on the left
    KIT.bough(A, [Q(-0.1, 0.08, 0.07), Q(-0.42, 0.24, 0.075), Q(-0.66, 0.36, 0.05), Q(-0.9, 0.42, 0.035)], u => 0.036 * (1.1 - 0.75 * u), 5, 22, 7, { pal: BARK }); for (const [l, s] of [[-0.78, 0.54], [-1.0, 0.36]]) KIT.bough(A, [Q(-0.64, 0.35, 0.05), Q((l - 0.64) / 2, (s + 0.35) / 2, 0.05), Q(l, s, 0.02)], u => 0.016 * (1.1 - 0.8 * u), 6 + l, 8, 5, { pal: BARK });
    // the jaw: two curved arms meeting at the chin, with teeth
    for (const sd of [-1, 1]) { const J = (l, s, y) => Q(0.12 + l, 0.02 + s * sd, 0.205 + y), arm = [J(0.0, 0.085, 0.075), J(0.03, 0.082, 0.01), J(0.11, 0.07, -0.012), J(0.2, 0.045, 0.0), J(0.27, 0.014, 0.018)]; A.add(tube(arm, u => 0.021 * (1.15 - 0.45 * u + 0.35 * sst(0.2, 0, u)), 14, 6), bone);
      for (let k = 0; k < 8; k++) { const p = new THREE.CatmullRomCurve3(arm).getPointAt(0.36 + 0.075 * k); put(A, new THREE.ConeGeometry(0.0085, 0.032, 4), '#efe2c8', 0.04, mover(p.x, p.y + 0.026, p.z, 0.1, k, 0.1)); } }
    // three long claws, and bones bound in
    for (const [l, s, k] of [[0.3, 0.16, 0], [0.38, 0.13, 1], [0.46, 0.09, 2]]) A.add(tube([Q(l - 0.12, s - 0.1, 0.13), Q(l, s, 0.135), Q(l + 0.085, s + 0.09, 0.085), Q(l + 0.09, s + 0.16, 0.018)], u => 0.026 * pow(1.02 - u, 0.65) * (1 + 0.3 * sst(0.12, 0, u)), 14, 6), bone);
    A.add(tube([Q(0.12, -0.16, 0.1), Q(0.16, 0.0, 0.2), Q(0.2, 0.12, 0.15)], u => 0.014 * (1 + 0.7 * pow(abs(2 * u - 1), 5)), 12, 6), bone);
    const bp = Q(-0.02, 0.24, 0.008), top = bell(A, bp, 0.105, 0.5, 0.06, 0); chain(A, top, Q(-0.02, 0.12, 0.12), 0.005, 0.03);
    M.bundleC = [cx, cz]; }
  { // the neck bone, near the front left
    const m = MS.clone().multiply(mover(-1.22, 0.05, 1.56, 0.35, 0.5, 0.1)); put(A, warp(new THREE.CylinderGeometry(0.05, 0.056, 0.08, 14, 3).rotateX(PI / 2), v => { v.multiplyScalar(1 - 0.12 * sst(0.03, 0, abs(v.z))); }), bone, 0, m); put(A, new THREE.TorusGeometry(0.04, 0.017, 6, 14).translate(0, 0.07, 0), bone, 0, m);
    for (const [ax, ay, L, r] of [[-1, 0.12, 0.13, 0.021], [1, 0.12, 0.13, 0.021], [0, 1, 0.16, 0.02], [-0.72, -0.62, 0.115, 0.018], [0.72, -0.62, 0.115, 0.018], [-0.62, 0.8, 0.12, 0.016], [0.62, 0.8, 0.12, 0.016]]) { const l = hypot(ax, ay), x = ax / l, y = ay / l; put(A, tube([V3(x * 0.03, 0.03 + y * 0.03, 0), V3(x * L * 0.65, 0.03 + y * L * 0.65, 0.012), V3(x * L, 0.03 + y * L, 0.03)], u => r * (1.15 - 0.4 * u + 0.35 * sst(0.75, 1, u)), 7, 6), bone, 0, m); } }

  // ---------------------------------------------------------------- eye-bolts at the corners, threads run between them
  A.sec('threads');
  const bolt = k => T(sin((18 + 36 * k) * DEG) * (M.R - 0.075), 0, cos((18 + 36 * k) * DEG) * (M.R - 0.075));
  for (let k = 0; k < 10; k++) { const a = (18 + 36 * k) * DEG, m = MS.clone().multiply(at4(sin(a) * (M.R - 0.075), 0.012, cos(a) * (M.R - 0.075))).multiply(new THREE.Matrix4().makeRotationY(a + 0.5)); put(A, lathe([[0.001, 0], [0.048, 0], [0.05, 0.009], [0.024, 0.016], [0.017, 0.04], [0.001, 0.045]], 12), bronze, 0, m); put(A, new THREE.TorusGeometry(0.058, 0.0135, 6, 18).translate(0, 0.098, 0), bronze, 0, m); }
  const B = (k, y = 0.06) => bolt(k).addScaledVector(up, y), S = (x, z, y = 0.024) => T(x, y, z);
  const run = (pts, reds = 2, golds = 1) => { for (let i = 0; i < reds + golds; i++) { const g = i >= reds, o = pts.map((p, k) => (k === 0 || k === pts.length - 1 ? p.clone() : p.clone().add(V3(0.022 * sin(k * 2.1 + i * 2.4), 0.002 * i, 0.022 * cos(k * 1.7 + i * 2.1))))); thread(A, o, g ? 0.0055 : 0.0095, g, 0, 3); } };
  // corner 9 is front left (-18), 8 is -54, 7 is -90, 6 is -126; 0 is front right (18), 1 is 54, 2 is 90, 3 is 126
  const hb = horns[0].at(0.72), hr = horns[1].at(0.93);
  run([B(6), S(-1.7, -0.95), S(-1.25, -0.62), S(-0.85, -0.42), S(-0.5, -0.4), hb.clone().add(V3(0.05, 0.1, 0.1))], 3, 1);
  run([B(6), S(-1.72, -0.5), S(-1.35, -0.05), S(-1.05, 0.3, 0.12), S(-0.92, 0.55, 0.2)], 2, 1);
  run([B(7), S(-2.0, 0.22), S(-1.7, 0.42, 0.06), S(-1.3, 0.5, 0.14), S(-0.95, 0.56, 0.2)], 2, 0);
  run([B(2), S(1.85, -0.25, 0.05), S(1.55, -0.62, 0.05), hr.clone().add(V3(0, 0.03, 0.04))], 2, 1);
  run([S(-0.75, 0.78, 0.05), S(-0.62, 1.0), S(-0.68, 1.28), S(-0.82, 1.56), S(-1.0, 1.82), S(-0.98, 2.06), B(9)], 2, 1);
  run([B(9), S(-0.4, 2.205), S(0.05, 2.215), S(0.42, 2.21), B(0)], 2, 0); run([B(8), S(-1.55, 1.7), S(-1.3, 1.92), B(9)], 1, 1); run([B(1), S(2.08, 0.9), S(2.14, 0.45), B(2)], 1, 0);
  for (const k of [9, 0, 6, 2, 7]) { const c = B(k, 0.055), pts = []; for (let i = 0; i <= 45; i++) { const t = i / 45, a = t * 5 * TAU; pts.push(c.clone().add(V3(cos(a) * 0.026, (t - 0.5) * 0.05, sin(a) * 0.026))); } thread(A, pts, 0.0065, false, 50); for (let i = 0; i < 3; i++) { const an = (18 + 36 * k + (R() - 0.5) * 24) * DEG, L = 0.1 + 0.16 * R(), e = T(sin(an) * (M.R + 0.02), -0.03, cos(an) * (M.R + 0.02)); thread(A, [c, c.clone().lerp(e, 0.55).add(V3(0, 0.02, 0)), e, V3(e.x + sin(an) * 0.035, e.y - L * 0.4, e.z + cos(an) * 0.035), V3(e.x + sin(an) * 0.03, max(0.02, e.y - L), e.z + cos(an) * 0.03)], 0.006, i === 2, 12); } }
  chain(A, B(0, 0.03), T(1.3, 0.024, 1.8), 0, 0.042); chain(A, T(1.3, 0.024, 1.8), B(1, 0.03), 0, 0.042);

  // ---------------------------------------------------------------- roots gripping the edges
  A.sec('roots');
  // a root at `deg`: out of the peat, up the side, over the rim and in across the top; toes at its foot, fingers at its end
  const root = (deg, th, reach, o = {}) => {
    const sw = o.sw ?? 6, y1 = LEAN(sin(deg * DEG) * 2.3, cos(deg * DEG) * 2.3), out = o.out ?? 0.42, seed = deg * 1.7; let main;
    for (let j = 0; j < (o.two ?? 1); j++) {
      const w = j ? th * 0.72 : th, q = j ? (o.sw > 0 ? -3.2 : 3.2) : 0, D = deg + q, lift = j ? 0.6 : 1, wob = k => 1.1 * sin(k * 2.4 + j * 3 + seed), rc = reach * (j ? 0.72 : 1);
      const pts = [G(D + sw * 1.8 + q * 2, out * 1.35, -0.05), G(D + sw * 1.1 + q * 0.6 + wob(1), out * 0.7, 0.012), G(D + sw * 0.4 - q * 0.5 + wob(2), w * 1.1 + 0.045, y1 * 0.45), E(D - q * 0.6, w * 0.9 + 0.012, -0.05), E(D - sw * 0.15 - q * 0.4, -0.03, w * 0.7 * lift + 0.01), E(D - sw * 0.6 + q * 0.3 + wob(4), -rc * 0.4, w * 0.6), E(D - sw * 1.3 + q * 0.5 + wob(5), -rc * 0.75, w * 0.35), E(D - sw * 2.4 + q, -rc, 0.008)];
      KIT.bough(A, pts, u => w * (1.25 - 1.17 * u) * (1 + 0.16 * sin(u * 29 + seed)) * (1 - 0.25 * sst(0.93, 1, u)) * (0.3 + 0.7 * sst(0, 0.34, u)), seed + j * 5, 32, 9, { pal: ROOT, moss: 0.55, twist: 11 }); if (!j) main = new THREE.CatmullRomCurve3(pts); }
    const c = main;
    for (let k = 0; k < 2 * (o.two ?? 1); k++) { const pts = [], ph = R() * TAU, n = 9, u0 = 0.06 + 0.2 * R(), u1 = 0.7 + 0.25 * R(), dr = k % 2 ? 1 : -1; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, p = c.getPointAt(u), t = c.getTangentAt(u), a = V3(0, 1, 0).cross(t).normalize(), b = t.clone().cross(a), rr = th * (1.25 - 0.98 * u) * (0.3 + 0.7 * sst(0, 0.34, u)) * 1.02, an = ph + dr * u * 7; pts.push(p.addScaledVector(a, cos(an) * rr).addScaledVector(b, sin(an) * rr)); } KIT.bough(A, pts, u => th * 0.26 * (0.5 + 0.8 * sin(u * PI)), seed + 50 + k, 14, 4, { pal: ['#1a0f10', '#5c4238', '#a47e66'], moss: 0.5 }); }
    for (let k = 0; k < (o.f ?? 3); k++) { const u = 0.56 + 0.1 * k + 0.04 * R(), p = c.getPointAt(u), s = o.side ?? (k % 2 ? 1 : -1), d = deg - sw * (u - 0.4) * 3 + s * (6 + 9 * R()), l = reach * (0.35 + 0.35 * R()), r0 = -reach * (u - 0.45) * 1.6; KIT.bough(A, [p, E(deg - sw * (u - 0.4) * 2 + (d - deg) * 0.4, r0 - l * 0.45, th * 0.22), E(d, r0 - l, 0.0)], v => th * 0.36 * (1.1 - 0.85 * v), seed + k * 3, 12, 5, { pal: ROOT, moss: 0.3 }); }
    for (let k = 0; k < (o.t ?? 3); k++) { const p = c.getPointAt(0.2 + 0.07 * k), s = k % 2 ? 1 : -1, d = deg + s * (6 + 8 * R()), l = 0.18 + 0.28 * R(); KIT.bough(A, [p, G(deg + (d - deg) * 0.6, th * 1.2 + 0.08, max(0.05, p.y * 0.45)), G(d, min(0.62, l + 0.1), -0.05)], v => th * 0.55 * (1.15 - 0.8 * v), seed + 20 + k, 12, 6, { pal: ROOT, moss: 0.4 }); }
    return c; };
  root(-46, 0.072, 0.8, { sw: 6, f: 4, t: 4, out: 0.55, two: 2, side: -1 }); root(-60, 0.045, 0.5, { sw: -4, f: 2, t: 2 }); root(-34, 0.036, 0.3, { sw: 5, f: 1, t: 1, side: -1 });
  root(47, 0.075, 0.42, { sw: 5, f: 4, t: 4, out: 0.55, two: 2, side: 1 }); root(37.5, 0.045, 0.2, { sw: 3, f: 1, t: 2, side: 1 }); root(56, 0.045, 0.5, { sw: -5, f: 3, t: 1 });
  root(20, 0.046, 0.2, { sw: -5, f: 0, t: 2, out: 0.34 });
  root(-128, 0.066, 0.6, { sw: 6, f: 3, t: 2, two: 2 }); root(-148, 0.05, 0.5, { sw: -6, f: 2, t: 1 }); root(142, 0.06, 0.55, { sw: 6, f: 2, t: 2 }); root(178, 0.05, 0.45, { sw: -5, f: 2, t: 1 }); root(126, 0.036, 0.3, { sw: -5, f: 1, t: 1 });

  // ---------------------------------------------------------------- moss, mushrooms
  A.sec('moss');
  for (const [deg, d, r, n] of [[-30, -0.12, 0.2, 170], [-36, -0.02, 0.16, 120], [-22, -0.06, 0.13, 90], [-137, -0.35, 0.36, 260], [-126, -0.15, 0.22, 130], [-150, -0.12, 0.2, 110], [-84, -0.08, 0.14, 70], [-66, -0.06, 0.16, 90], [42, -0.1, 0.18, 120], [54, -0.07, 0.14, 80], [28, -0.05, 0.1, 50], [96, -0.07, 0.15, 70], [140, -0.12, 0.22, 100], [172, -0.1, 0.2, 80]]) moss(A, E(deg, d, 0.012), up, r, n, 0.048, 0.75);
  for (const [d0, d1, n, L] of [[-40, -20, 46, 0.24], [-20, 16, 22, 0.14], [-74, -46, 26, 0.24], [28, 58, 32, 0.2], [-140, -112, 26, 0.3], [70, 110, 20, 0.22], [130, 200, 30, 0.3]]) for (let k = 0; k < n; k++) { const deg = d0 + (d1 - d0) * R(), o = V3(sin(deg * DEG), 0, cos(deg * DEG)); strand(A, E(deg, 0.024, -0.03 + 0.02 * R()), L * (0.35 + 0.8 * R()), o, 0.009 + 0.008 * R()); }
  A.sec('foxfire');
  { const c = E(-137, -0.42, 0.0); for (const [x, z, h, r, lx, lz] of [[0.02, 0, 0.42, 0.15, 0.03, 0.03], [0.2, 0.1, 0.27, 0.105, 0.05, 0.03], [-0.17, 0.05, 0.25, 0.1, -0.05, 0.02], [-0.06, 0.19, 0.14, 0.06, -0.02, 0.03], [0.1, 0.2, 0.11, 0.045, 0.02, 0.02], [-0.28, 0.16, 0.1, 0.04, -0.02, 0.02], [0.3, -0.06, 0.13, 0.05, 0.03, 0]]) foxcap(A, V3(c.x + x, LEAN(c.x + x, c.z + z) - 0.01, c.z + z), h, r, [lx, lz]); }
  for (const [x, z, h, r, lx, lz] of [[-1.03, 2.47, 0.3, 0.1, -0.02, 0.05], [-0.88, 2.49, 0.2, 0.085, 0.04, 0.04], [-1.17, 2.5, 0.12, 0.05, -0.03, 0.03], [-1.1, 2.62, 0.1, 0.042, -0.02, 0.03], [-0.93, 2.64, 0.09, 0.038, 0.01, 0.03], [-0.78, 2.55, 0.13, 0.05, 0.03, 0.02]]) foxcap(A, V3(x, 0, z), h, r, [lx, lz]);
  for (const [x, z, h, r] of [[1.72, 2.12, 0.13, 0.05], [1.82, 2.05, 0.09, 0.036], [2.5, -0.5, 0.16, 0.06], [2.47, -0.64, 0.1, 0.04], [-2.62, 0.62, 0.13, 0.05], [-2.66, 0.75, 0.09, 0.036]]) foxcap(A, V3(x, 0, z), h, r, [0.02, 0.02]);

  // ---------------------------------------------------------------- the wicker rush-lights
  A.sec('rushlights');
  for (const [deg, r, h, l] of [[-27, 3.12, 0.86, 0.03], [-84, 3.45, 0.88, -0.03], [-131, 3.85, 1.0, 0.02], [-160, 3.75, 0.96, -0.02], [163, 3.8, 0.96, 0.03], [121, 3.8, 0.92, -0.03], [60.5, 2.88, 0.86, 0.02]]) rushlight(A, sin(deg * DEG) * r, cos(deg * DEG) * r, h, l, R() * TAU);

  // ---------------------------------------------------------------- the old tree in flower, leaning in from behind on the left
  A.sec('tree');
  { const LOW = 0.79, trunk = [V3(-3.62, -0.12, -1.2), V3(-3.6, 0.5, -1.25), V3(-3.78, 1.2, -1.2), V3(-3.62, 1.95, -1.15), V3(-3.12, 2.5, -1.12), V3(-2.5, 2.82, -1.1), V3(-1.9, 3.1, -1.05), V3(-1.25, 3.02, -1.0), V3(-0.65, 3.12, -1.0), V3(-0.15, 3.36, -1.05)].map(p => p.setY(p.y > 0 ? p.y * LOW : p.y));
    KIT.bough(A, trunk, u => 0.25 * (1.12 - 1.08 * u) * (1 + 0.45 * sst(0.1, 0, u)) * (1 + 0.1 * sin(u * 37)), 61, 60, 11, { pal: BARK, moss: 0.45 });
    for (let k = 0; k < 4; k++) { const c = new THREE.CatmullRomCurve3(trunk), pts = [], n = 13; for (let i = 0; i <= n; i++) { const u = 0.015 + 0.62 * i / n, p = c.getPointAt(u), t = c.getTangentAt(u), a = V3(0, 0, 1).cross(t).normalize(), b = t.clone().cross(a), rr = 0.235 * (1.12 - 1.03 * u) * (1 + 0.45 * sst(0.1, 0, u)), an = k * 1.7 + (k % 2 ? 1 : 0.6) * u * 8; pts.push(p.addScaledVector(a, cos(an) * rr).addScaledVector(b, sin(an) * rr)); } KIT.bough(A, pts, u => 0.075 * (1.15 - u), 80 + k, 26, 5, { pal: ['#1a1016', '#5a4048', '#9a7a74'], moss: 0.5 }); }
    const boughs = [[[-3.68, 1.7, -1.15], [-3.45, 2.5, -1.4], [-3.3, 3.1, -1.7], [-2.9, 3.5, -1.95]], [[-3.0, 2.55, -1.12], [-2.75, 3.15, -0.8], [-2.35, 3.5, -0.5], [-1.8, 3.62, -0.35]], [[-2.3, 2.9, -1.08], [-1.9, 2.72, -0.7], [-1.5, 2.62, -0.45], [-1.15, 2.42, -0.35]], [[-3.55, 2.05, -1.14], [-3.35, 2.2, -0.6], [-3.3, 2.15, -0.1], [-3.12, 1.95, 0.35]], [[-1.5, 3.05, -1.02], [-1.1, 3.42, -1.3], [-0.6, 3.6, -1.5]], [[-1.0, 3.05, -1.0], [-0.6, 2.85, -0.75], [-0.25, 2.72, -0.65]], [[-3.72, 1.35, -1.2], [-3.75, 1.75, -0.65], [-3.68, 1.9, -0.2]]].map(l => l.map(p => V3(p[0], p[1] * LOW, p[2])));
    const cs = [new THREE.CatmullRomCurve3(trunk)]; boughs.forEach((p, i) => { KIT.bough(A, p, u => [0.09, 0.07, 0.05, 0.065, 0.04, 0.032, 0.05][i] * (1.1 - 0.9 * u), 70 + i, 20, 6, { pal: BARK, moss: 0.3 }); cs.push(new THREE.CatmullRomCurve3(p)); });
    const tw = []; cs.forEach((c, i) => { const n = i ? 9 : 13; for (let k = 0; k < n; k++) { const u = (i ? 0.25 : 0.5) + (i ? 0.75 : 0.5) * (k + R() * 0.6) / n, p = c.getPointAt(min(1, u)), a = R() * TAU, L = 0.22 + 0.34 * R(), q = V3(p.x + cos(a) * L * 0.55, p.y + 0.02 + 0.1 * R(), p.z + sin(a) * L * 0.55), e = V3(p.x + cos(a + 0.5) * L, p.y - 0.12 + 0.26 * R(), p.z + sin(a + 0.5) * L); if (hypot(e.x, e.z) > 4.1) continue; KIT.bough(A, [p, q, e], v => 0.013 * (1.15 - 0.85 * v), 90 + i * 9 + k, 5, 4, { pal: BARK }); tw.push([p, q, e]); } });
    // big pale blossoms, small buds, strings of moss and red thread
    const F = [['#d8bcd4', '#96689a'], ['#c8a4c8', '#7c5088'], ['#e4d0dc', '#a880a4']];
    tw.forEach(([p, q, e], k) => { if (k % 5 !== 4) blossom(A, e, V3(0.35 + 0.6 * (R() - 0.5), 0.1 + 0.4 * (R() - 0.5), 1), 0.055 + 0.045 * R(), F[k % 3], 0.1); if (k % 2) blossom(A, q, V3(R() - 0.3, R() - 0.4, 1), 0.04 + 0.03 * R(), F[(k + 1) % 3], 0.08); for (let i = 0; i < 5; i++) { const c = p.clone().lerp(e, 0.2 + 0.8 * R()); put(A, new THREE.OctahedronGeometry(0.012 + 0.007 * R(), 0), mix('#7a3a78', '#e0a8d4', R()), 0.12, mover(c.x + (R() - 0.5) * 0.07, c.y + (R() - 0.5) * 0.06, c.z + (R() - 0.5) * 0.07)); } });
    cs.forEach((c, i) => { for (let k = 0; k < (i ? 6 : 16); k++) { const p = c.getPointAt(0.3 + 0.68 * R()); strand(A, p, 0.25 + 0.5 * R(), V3(0.3, 0, 1).normalize(), 0.008); } });
    for (const [u, L] of [[0.62, 0.7], [0.74, 0.45], [0.86, 0.6], [0.93, 0.35]]) { const p = cs[0].getPointAt(u); thread(A, [p, V3(p.x + 0.02, p.y - L * 0.5, p.z + 0.02), V3(p.x - 0.01, p.y - L, p.z)], 0.0065, false, 8); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(A, new THREE.TorusGeometry(0.03 + 0.05 * (1 - u), 0.006, 3, 10), redC, 0, mover(p.x + (i - 3) * 0.012, p.y - 0.01, p.z, 0, PI / 2, a * 0.02)); } }
    for (const [dx, dz, s] of [[0.95, 0.45, 0.12], [0.5, -0.85, 0.11], [0.05, 0.95, 0.11], [1.0, -0.2, 0.09], [-0.1, -0.7, 0.1]]) KIT.bough(A, [V3(-3.6, 0.42, -1.22), V3(-3.6 + dx * 0.4, 0.16, -1.22 + dz * 0.4), V3(-3.62 + dx, -0.05, -1.22 + dz)], v => s * (1.25 - 0.95 * v), 40 + dx * 9, 14, 7, { pal: BARK, moss: 0.5 }); }

  // ---------------------------------------------------------------- dark blades and white stars in the peat, fallen leaves on the stone
  A.sec('plants');
  for (const [deg, r, n, h] of [[-44, 3.75, 20, 0.75], [-54, 3.6, 18, 0.85], [-64, 3.8, 14, 0.7], [-100, 3.8, 12, 0.6], [-146, 3.6, 12, 0.6], [178, 3.7, 14, 0.6], [140, 3.7, 14, 0.65], [98, 3.8, 14, 0.6], [80, 3.75, 12, 0.6], [50, 3.85, 14, 0.55], [38, 3.8, 10, 0.5], [-28, 3.9, 8, 0.45]]) for (let k = 0; k < n; k++) { const a = deg * DEG + (R() - 0.5) * 0.2, rr = min(3.95, r + (R() - 0.5) * 0.45), x = sin(a) * rr, z = cos(a) * rr, b = R() * TAU, bd = 0.15 + 0.35 * R(), ex = x + cos(b) * bd, ez = z + sin(b) * bd, hh = hypot(ex, ez) > 4.15 ? 0.06 : bd; blade(A, x, z, h * (0.55 + 0.6 * R()), b, hh, 0.009 + 0.009 * R(), '#1c1018', R() < 0.6 ? '#6a3a5c' : '#4a4a2c'); }
  for (const [deg, r, n] of [[42, 3.6, 8], [52, 3.75, 7], [34, 3.85, 6], [68, 3.85, 4], [-74, 3.85, 5], [150, 3.85, 5]]) for (let k = 0; k < n; k++) { const a = deg * DEG + (R() - 0.5) * 0.16, rr = min(4.0, r + (R() - 0.5) * 0.4), x = sin(a) * rr, z = cos(a) * rr, h = 0.18 + 0.34 * R(), t = V3(x + (R() - 0.5) * 0.1, h, z + (R() - 0.5) * 0.1); A.add(tube([V3(x, -0.03, z), V3(x + 0.01, h * 0.5, z), t], 0.0045, 4, 3), '#4a5a34'); blossom(A, t, V3((R() - 0.5) * 0.7, 0.9, 0.7), 0.045 + 0.02 * R(), ['#f4eef6', '#b8b0d0'], 0.18, 6); }
  for (let k = 0; k < 34; k++) { const a = R() * TAU, r = 2.15 * sqrt(R()), x = sin(a) * r, z = cos(a) * r; if (hypot(x - M.bowl.x, z - M.bowl.z) < 0.5 || (z > 1.35 && abs(x) < 1.3)) continue; const p = T(x, 0.012, z), b = R() * TAU, L = 0.026 + 0.028 * R(), w = L * 0.5; A.soup.quad(V3(p.x - cos(b) * L, p.y + 0.003, p.z - sin(b) * L), V3(p.x - sin(b) * w, p.y + 0.012, p.z + cos(b) * w), V3(p.x + cos(b) * L, p.y + 0.004, p.z + sin(b) * L), V3(p.x + sin(b) * w, p.y + 0.01, p.z - cos(b) * w), k % 5 === 0 ? '#8a2438' : mix('#2a1c14', '#7a6a2c', R()), 0.02); }
}
const at4 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

// the slab as solids: three strips front to back, eight steps each, so what she stands on follows the lean
const slabSolids = () => { const out = [], AP = 2.33, HS = 0.757, half = z => HS + (AP - abs(z)) / 0.7265 > 2.45 ? 2.33 + 0.12 * (1 - min(1, abs(z) / 0.76)) : HS + (AP - abs(z)) / 0.7265, n = 8, d = 2 * AP / n;
  for (let k = 0; k < n; k++) { const z = -AP + (k + 0.5) * d, w = min(2.4, half(abs(z) + d * 0.2)) * 2 / 3; for (const j of [-1, 0, 1]) out.push({ box: [+(j * w).toFixed(3), +z.toFixed(3), +w.toFixed(3), +d.toFixed(3), -0.1, topY(j * w, z), 0] }); } return out; };
const RUSH = [[-27, 3.12], [-84, 3.45], [-131, 3.85], [-160, 3.75], [163, 3.8], [121, 3.8], [60.5, 2.88]];
const ringC = [[0, 2.13], [45, 1.84], [90, 2.0], [131, 2.16], [180, 1.96], [225, 1.52], [270, 1.96], [315, 1.96]];
export const GAME = {
  scale: 1.3,
  floor: { y: 0, r: 4.0 },                     // the peat round the slab: the candle stands stand here
  top: { y: 0.63, r: 2.2 },                    // the slab's middle; topY(x, z) gives the height anywhere on it
  pieces: [row(-0.8, 1.95, 0.85, 1.95), row(-0.62, 1.6, 0.92, 1.6), row(-0.45, 1.27, 0.32, 1.27)],
  holders: [{ r: 2.85, from: 72, to: 118, y: 0 }, { r: 2.85, from: -114, to: -80, y: 0 }],
  candles: ringC.map(([a, r]) => { const x = sin(a * DEG) * r, z = cos(a * DEG) * r; return [+x.toFixed(3), topY(x, z), +z.toFixed(3)]; }),
  view: { pos: [2.0, 3.3, 6.3], target: [1.75, 0.35, 0.75], tallPos: [0.15, 4.4, 7.6], tallTarget: [0.05, -0.75, 1.6] },
  stand: [[-0.75, 3.2], [0.75, 3.2]],
  solids: [...slabSolids(),
    { cyl: [0.45, -0.5, 0.42, 0.55, 1.95] }, { box: [0.3, -0.89, 2.75, 0.85, 0.55, 1.95, 20] },                       // the ram's skull, its horns
    { cyl: [0.74, 0.84, 0.45, 0.45, 0.85] }, { cyl: [1.62, 0.52, 0.2, 0.45, 0.95] }, { box: [-0.98, 0.58, 1.75, 0.5, 0.45, 0.9, -14] },   // the bowl, the red candle, the bundle
    { cyl: [-3.62, -1.22, 0.42, 0, 3] }, ...RUSH.map(([a, r]) => ({ cyl: [+(sin(a * DEG) * r).toFixed(3), +(cos(a * DEG) * r).toFixed(3), 0.13, 0, 1] }))],   // the tree, the rush-lights
};
