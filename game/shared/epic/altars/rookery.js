// A09 · The Midnight Rookery (Northwood), after Chris's painting. Creepy: a wet, moonlit violet night, amber candles in
// iron birdcages. The stone (bake/rookery.js): a wide ten-sided black slate table on one broad step, a massive standing
// slab behind it with a ten-pointed star cut right through, copper lines, claw marks. Here: curved iron arms on the
// slab's shoulders, each side holding two round birdcages with candles (one high, one low), red and gold threads with
// brass bells, dripping black and lilac candles whose wax runs over the table's edge, a bow of nine little bird skulls,
// a twig nest with one black egg, two raven feathers, a brass bowl and vase, purple flowers and moss climbing the slab,
// the moon's rays falling through the star, a leaning blossom tree, tall purple flower spikes.
import { KIT, V3, THREE, tube, lathe, ell, warp, TAU, DEG, mix, n3, sst } from '../dress/common.js';
const { sin, cos, PI, abs, hypot, sqrt, atan2, max, min, pow, floor } = Math;

const LILAC = ['#38242f', '#8f6a78'], PLUM = ['#160c14', '#4a2a3c'], BLACK = ['#0c080c', '#2e1c28'], AMBER = ['#a8501c', '#ffb868'], RED = '#780a1c', REDS = ['#6c0414', '#8a081c', '#4e030e'], THREAD = '#8a5e1c';
const PURPLE = ['#432564', '#5f3884', '#7a4e9c', '#9468b0'], LEAFC = ['#2c3018', '#4a4a1e', '#5e5a24'], MOSSC = ['#4a4212', '#7a681c', '#9a8428'];
const iron = v => mix('#171219', '#574a55', 0.42 + 0.34 * n3(v.x * 26, v.y * 26, v.z * 26) + 0.12 * sin(v.y * 60));
const rust = v => mix(iron(v), '#7a4a2a', 0.55 * sst(0.0, 0.7, n3(v.x * 13 + 3, v.y * 13, v.z * 13)));
const brass = v => mix('#1a120a', '#94703a', 0.42 + 0.5 * n3(v.x * 44, v.y * 44, v.z * 44) + 0.2 * sin(v.y * 90 + v.x * 9));

export const LOOK = {
  name: 'The Midnight Rookery', land: 'Northwood', mood: 'Creepy', seed: 91,
  pal: { dark: '#07070b', light: '#6a6976', metal: '#c47c3c', moss: '#4c4418', glow: '#d08a48' },
  glowGain: 0.45, self: 0.13, wet: 0.55,
  candle: { color: '#ff9c48', n: 10, dist: 4.6, k: 0.21, cell: 0.8 },
  lights: [
    { p: [0.15, 2.95, -1.35], c: '#8aa0ff', i: 2.0, d: 3.2, flick: 0.02 },   // the moon behind the star: its cut walls
    { p: [-0.25, 1.75, 0.55], c: '#9fb0f0', i: 0.7, d: 2.6, flick: 0.02 },   // where the rays fall
    { p: [0, 1.15, 0.1], c: '#ff9a4c', i: 0.85, d: 2.6 },                      // candle warmth along the slab's foot
    { p: [0, 0.75, 2.5], c: '#ff9a58', i: 0.55, d: 2.6 },                     // warm gleam on the wet step
  ],
  sky: { hemi: '#564a84', hemiI: 0.72, ground: '#1c1420', moon: '#9a94e0', moonI: 0.85, fog: '#16142a', top: '#04040c', horizon: '#262a4c', grass: '#0c0a10', grass2: '#14101a', dayGrass: '#4e5240', dayGrass2: '#5e5a50' },
  view: { target: [0, 1.62, 0], close: [0, 1.5, 7.9], far: [24, 14, 12.0], fov: 33 },
};

// how the game stands it, lights it and looks at it (this altar's own metres; 0 degrees = front, 90 = +x)
export const GAME = {
  scale: 1.3,
  floor: { y: 0.18, r: 2.5 },
  top: { y: 0.82, r: 1.1 },
  pieces: [{ x0: -0.77, z0: 0.97, x1: 0.86, z1: 0.97, y: 0.82 }, { x0: -1.12, z0: 0.73, x1: 1.12, z1: 0.73, y: 0.82 }],
  holders: [{ r: 2.33, from: 28, to: 128, y: 0.18 }, { r: 2.33, from: 232, to: 332, y: 0.18 }],
  candles: { r: 2.07, y: 0.18 },
  view: { pos: [0.95, 2.5, 4.2], target: [0.95, 1.05, 0.25], tallPos: [0, 3.1, 6.2], tallTarget: [0, 0.3, 0.3] },
  stand: [[-1.55, 2.75], [1.55, 2.75]],
  solids: [
    { cyl: [0, 0, 2.6, 0, 0.18] },                                   // the step
    { box: [0, 0.17, 2.2, 1.86, 0.18, 0.82, 0] }, { box: [0, 0.17, 3.14, 1.04, 0.18, 0.82, 0] }, { box: [0, 0.17, 3.5, 0.3, 0.18, 0.82, 0] },   // the table
    { box: [0, -0.5, 2.1, 0.5, 0.82, 3.9, 0] },                      // the standing slab
    { cyl: [-1.63, -0.18, 0.2, 1.28, 2.0] }, { cyl: [1.63, -0.18, 0.2, 1.28, 2.0] },   // the low cages
    { cyl: [-3.55, -0.95, 0.38, 0, 2.4] },                           // the leaning tree
  ],
};

// ------------------------------------------------------------------ small makers
const cv = pts => new THREE.CatmullRomCurve3(pts);
const strand = (A, pts, r, col, seg = 16, glow = 0.2) => A.add(tube(pts, r, seg, 3), col, glow);
function chain(A, a, b, r = 0.02) {
  const L = a.distanceTo(b), n = max(2, Math.round(L / (r * 2.3))), d = b.clone().sub(a).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d), q = new THREE.Quaternion(), m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { q.setFromAxisAngle(V3(0, 1, 0), (i % 2) * PI / 2 + 0.3).premultiply(q0); m.compose(a.clone().lerp(b, (i + 0.5) / n), q, V3(1, 1.5, 1)); A.add(new THREE.TorusGeometry(r, r * 0.27, 4, 9).applyMatrix4(m), rust); }
}
function bell(A, x, y, z, s = 0.05) {   // hung by its crown at (x, y, z)
  A.add(lathe([[0.001, 0], [0.22, -0.02], [0.36, -0.12], [0.42, -0.4], [0.5, -0.72], [0.72, -1.0], [0.66, -1.03], [0.4, -0.75], [0.001, -0.6]].map(([r, yy]) => [r * s, yy * s]).reverse(), 14), brass, -0.12, [x, y - s * 0.25, z]);
  A.add(new THREE.TorusGeometry(s * 0.16, s * 0.05, 4, 8), brass, 0, [x, y - s * 0.12, z]); A.add(ell(s * 0.13, s * 0.13, s * 0.13, 6, 4), brass, 0, [x, y - s * 1.32, z]);
}
// a five-petalled blossom facing along n
const _u = V3(), _w = V3();
function blossom(A, p, n, s, col, glow = 0.1) {
  const S = A.soup, a0 = A.R() * TAU; n = n.clone().normalize(); _u.set(0.3, 1, 0.2).cross(n); if (_u.lengthSq() < 0.01) _u.set(1, 0, 0); _u.normalize(); _w.crossVectors(n, _u); const u = _u.clone(), w = _w.clone();
  const at = (r, a, h) => p.clone().addScaledVector(u, cos(a) * r).addScaledVector(w, sin(a) * r).addScaledVector(n, h);
  for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * TAU, c = mix(col, '#e8c8f0', 0.25 * A.R()), b = at(s * 0.12, a, 0), l = at(s * 0.72, a - 0.46, s * 0.16), r = at(s * 0.72, a + 0.46, s * 0.16), t = at(s, a, s * 0.26); S.tri(b, l, t, c, glow); S.tri(b, t, r, mix(c, '#4a2468', 0.18), glow); }
  S.tri(at(s * 0.16, 0, s * 0.1), at(s * 0.16, 2.1, s * 0.1), at(s * 0.16, 4.2, s * 0.1), '#f0c878', 0.35);
}
function leaf(A, p, d, L, col) { const s = V3(d.z, 0.2, -d.x).normalize().multiplyScalar(L * 0.24), m = p.clone().addScaledVector(d, L * 0.5); m.y += L * 0.08; A.soup.quad(p, m.clone().add(s), p.clone().addScaledVector(d, L), m.clone().sub(s), col); }
// a strand of moss hanging from p, `len` long
function moss(A, p, len, w = 0.02) {
  const n = max(3, Math.round(len / 0.028)), ph = A.R() * 6; let q = p.clone();
  for (let i = 1; i <= n; i++) { const u = i / n, r = V3(p.x + 0.012 * sin(u * 7 + ph), p.y - len * u, p.z + 0.01 * cos(u * 6 + ph)), k = w * (1.1 - 0.75 * u), a = A.R() * TAU, c = mix(MOSSC[0], MOSSC[2], A.R());
    A.soup.tri(q, V3(r.x + cos(a) * k, r.y - k * 0.4, r.z + sin(a) * k), r, c); A.soup.tri(q, r, V3(r.x - sin(a) * k, r.y - k * 0.2, r.z + cos(a) * k), mix(c, '#2c2a10', 0.4)); q = r; }
}
// flowers, leaves and moss crowding a line of points (on the slab's broken edges, round the table's foot)
function growth(A, pts, n, o = {}) {
  const c = cv(pts), wd = o.w ?? 0.07, out = o.out || V3(0, 0, 1);
  for (let k = 0; k < n; k++) {
    const u = o.bias ? pow(A.R(), o.bias) : A.R(), p = c.getPoint(u); p.x += (A.R() - 0.5) * wd * 2; p.y += (A.R() - 0.5) * wd * (o.flat ? 0.2 : 1.6) + (o.flat ? A.R() * wd * 1.1 : 0); p.z += (A.R() - (o.flat ? 0.5 : 0.35)) * wd * (o.flat ? 2 : 1.3);
    const d = V3((A.R() - 0.5) * 1.4, (A.R() - 0.3) * 0.9, (A.R() - 0.3)).add(out).normalize(), t = A.R();
    if (t < (o.fl ?? 0.5)) blossom(A, p, d, (o.s ?? 0.034) * (0.75 + 0.6 * A.R()), PURPLE[(A.R() * 4) | 0]);
    else if (t < 0.85) leaf(A, p, d, 0.05 + 0.04 * A.R(), LEAFC[(A.R() * 3) | 0]);
    else if (!o.flat) moss(A, p, (o.hang ?? 0.16) * (0.5 + A.R()), 0.016);
    else leaf(A, p, V3(d.x * 0.4, 1, d.z * 0.4).normalize(), 0.09, MOSSC[(A.R() * 3) | 0]);
  }
}

// ------------------------------------------------------------------ wax
// a candle of heavy dripping wax. o: { drips, flame (size, 0 = none), pool (radius), smoke }
function wax(A, x, y, z, h, r, col, o = {}) {
  const ph = A.R() * 9, c = v => mix(col[0], col[1], 0.2 + 0.75 * sst(-0.1, 1, (v.y - 0) / h) + 0.2 * n3(v.x * 40 + ph, v.y * 22, v.z * 40)), seg = o.seg ?? 14;
  const g = lathe([[r * 1.35, 0], [r * 1.08, h * 0.08], [r, h * 0.3], [r * 0.98, h * 0.75], [r * 1.05, h - r * 0.45], [r * 0.95, h], [r * 0.62, h - r * 0.12], [0.003, h - r * 0.35]], seg);
  warp(g, v => { const a = atan2(v.x, v.z), k = 1 + 0.07 * sin(a * 4 + ph) + 0.05 * sin(a * 9 + ph * 2 + v.y * 14); v.x *= k; v.z *= k; if (v.y > h * 0.8) v.y += r * (0.22 * sin(a * 2 + ph) + 0.12 * sin(a * 5)); });
  A.add(g, v => [c(v), v.y > h - r * 1.5 ? -0.42 * sst(h - r * 1.5, h, v.y) : 0], 0, [x, y, z]);
  const nd = o.drips ?? 7; for (let k = 0; k < nd; k++) { const a = (k + A.R() * 0.7) / nd * TAU, L = h * (0.25 + 0.72 * A.R()), rr = r * (0.13 + 0.12 * A.R()), dx = sin(a), dz = cos(a);
    A.add(tube([V3(dx * r * 0.9, h - r * 0.05, dz * r * 0.9), V3(dx * r * 1.06, h - L * 0.4, dz * r * 1.06), V3(dx * r * 1.1, h - L, dz * r * 1.1)], u => rr * (0.75 + 0.65 * sst(0.6, 0.95, u) * (1 - sst(0.95, 1, u))), 5, 5), mix(col[0], col[1], 0.75 + 0.3 * A.R()), 0, [x, y, z]); }
  const pl = o.pool ?? r * 2; if (pl) A.add(warp(ell(pl, r * 0.2, pl * 0.9, 16, 4), v => { const a = atan2(v.x, v.z), k = 1 + 0.2 * sin(a * 3 + ph) + 0.16 * sin(a * 7 + ph); v.x *= k; v.z *= k; }), mix(col[0], col[1], 0.6), 0, [x, y + 0.004, z]);
  if (o.flame !== 0) { const f = (o.flame ?? 2.1) * 0.76; A.add(new THREE.CylinderGeometry(0.003, 0.004, 0.04, 4), '#120a0e', 0, [x, y + h, z]); { const g = KIT.flameGeo(0, 0, 0, f).scale(0.62, 1.08, 0.62).translate(x, y + h + 0.004, z), b = g.attributes.base; for (let i = 0; i < b.count; i++) b.setXYZW(i, x, y + h + 0.004, z, (x * 7.3 + z * 3.1 + y + 20) % 10); A.flames.push(g); } if (o.smoke) A.smokes.push(KIT.smokeGeo(x, y + h + 0.1 * f, z, A.R, o.smoke, 0.03)); }
}
// wax that has run over the table's edge at (x, z), facing out along (nx, nz), hanging `len`
function run(A, x, z, nx, nz, ty, len, r, col) {
  const j = 0.02 * (A.R() - 0.5), c = mix(col[0], col[1], 0.5 + 0.5 * A.R());
  A.add(tube([V3(x - nx * 0.16, ty + 0.004, z - nz * 0.16), V3(x - nx * 0.03, ty + 0.012, z - nz * 0.03), V3(x + nx * 0.016, ty - 0.03, z + nz * 0.016), V3(x + nx * 0.018 + j, ty - len * 0.6, z + nz * 0.018), V3(x + nx * 0.02 + j, ty - len, z + nz * 0.02)], u => r * (u < 0.3 ? 1.5 - u * 1.4 : 0.95 - 0.5 * (u - 0.3) + 0.55 * sst(0.86, 0.97, u)) * (1 - 0.6 * sst(0.97, 1, u)), 13, 6), c);
}

// ------------------------------------------------------------------ iron
function cage(A, x, yTop, z, R, o = {}) {      // yTop: where its ring hangs from. Returns the floor's height
  const rr = R * 0.24, yR = yTop - rr, yC = yR - rr - R * 0.1, y1 = yC - R * 0.8, y0 = y1 - R * 1.55, nb = 14, w = R * 0.028, G = [x, 0, z], turn = o.turn || 0;
  A.add(new THREE.TorusGeometry(rr, R * 0.05, 5, 14), rust, 0, [x, yR, z], [0, turn, 0]);
  A.add(lathe([[0.001, 0.1], [0.08, 0.09], [0.1, 0.03], [0.2, 0.0], [0.22, -0.05], [0.12, -0.08]].map(([a, b]) => [a * R, b * R]).reverse(), 12), rust, 0, [x, yC, z]);
  // the dome's ribs run on down as the bars
  for (let k = 0; k < nb; k++) { const a = turn + k / nb * TAU, ca = cos(a), sa = sin(a), pts = []; for (let i = 0; i <= 5; i++) { const q = i / 5 * PI / 2; pts.push(V3(x + ca * R * (0.1 + 0.9 * sin(q)), y1 + (yC - y1) * cos(q), z + sa * R * (0.1 + 0.9 * sin(q)))); }
    pts.push(V3(x + ca * R, y0, z + sa * R)); const g = tube(pts, w, 11, 4); A.add(g, rust); }
  for (const [yy, k] of [[y1, 1.5], [y0 + (y1 - y0) * 0.42, 0.8]]) A.add(new THREE.TorusGeometry(R * 1.01, w * k, 4, 24), rust, 0, [x, yy, z], [PI / 2, 0, 0]);
  for (let k = 0; k < 7; k++) { const a = turn + k / 7 * TAU; A.add(new THREE.OctahedronGeometry(R * 0.06, 1), rust, 0, [x + cos(a) * R * 1.03, y1, z + sin(a) * R * 1.03]); }
  // the floor: a studded hoop, a plate, a fluted cone and drop beneath
  A.add(lathe([[0.001, -0.66], [0.035, -0.6], [0.05, -0.53], [0.02, -0.48], [0.09, -0.43], [0.1, -0.38], [0.05, -0.34], [0.2, -0.24], [0.62, -0.13], [1.02, -0.12], [1.07, -0.1], [1.07, 0.03], [1.0, 0.035], [0.98, 0.0], [0.001, 0.0]].map(([a, b]) => [a * R, b * R]), 20), rust, 0, [x, y0, z]);
  // three stub candles, their wax run through the bars
  const H = [[0, 0, 0.62, 0.19], [-0.45, 0.25, 0.36, 0.15], [0.45, 0.2, 0.3, 0.16]];
  for (const [cx, cz, h, r] of H) wax(A, x + cx * R, y0 + 0.004, z + cz * R, h * R, r * R, AMBER, { drips: 4, seg: 10, flame: R * (cx ? 3.6 : 5.6), pool: r * R * 1.9 });
  for (let k = 0; k < 4; k++) { const a = PI / 2 + (k - 1.5) * 0.55 + 0.2 * A.R(), ex = cos(a), ez = sin(a), L = R * (0.35 + 0.6 * A.R()); A.add(tube([V3(x + ex * R * 0.6, y0 + 0.008, z + ez * R * 0.6), V3(x + ex * R * 1.08, y0 + 0.012, z + ez * R * 1.08), V3(x + ex * R * 1.12, y0 - L * 0.4, z + ez * R * 1.12), V3(x + ex * R * 1.12, y0 - L, z + ez * R * 1.12)], u => R * 0.05 * (1.2 - 0.6 * u + 0.5 * sst(0.85, 0.97, u)), 9, 5), mix('#5e3a40', '#a87868', 0.4 + 0.5 * A.R())); }
  // a wisp of moss and purple flowers on one side
  if (o.grow) { const s = o.grow; growth(A, [V3(x + s * R * 0.55, y1 + R * 0.6, z + R * 0.45), V3(x + s * R * 1.0, y1 + R * 0.1, z + R * 0.2), V3(x + s * R * 1.05, y0 + R * 0.6, z + R * 0.15)], 20, { w: R * 0.12, s: R * 0.13, hang: R * 0.4, out: V3(s * 0.6, 0.2, 0.8) }); }
  return y0;
}
function arms(A, M, sd) {
  const z = M.slab.z, X = (l) => l.map(([x, y, dz]) => V3(sd * x, y, z + (dz || 0)));
  // the high arm: out of the shoulder, over in a crook, curled at the tip; a strut springs up from below to meet it
  A.add(tube(X([[0.74, 2.94, 0.04], [0.88, 3.05, 0.06], [1.04, 3.15, 0.08], [1.2, 3.17, 0.1], [1.34, 3.09, 0.12], [1.39, 2.97, 0.12], [1.34, 2.88, 0.12], [1.27, 2.9, 0.12], [1.26, 2.96, 0.12], [1.3, 2.98, 0.12]]), u => 0.036 * (1 - 0.45 * u), 46, 7), rust);
  A.add(tube(X([[0.86, 2.12, 0.05], [0.96, 2.24, 0.07], [0.99, 2.52, 0.07], [1.0, 2.8, 0.07], [1.06, 3.02, 0.08], [1.17, 3.15, 0.1]]), 0.029, 26, 7), rust);
  // the low arm: a long bow swept down and out
  A.add(tube(X([[0.97, 2.3, 0.07], [0.985, 2.08, 0.1], [1.08, 1.87, 0.16], [1.28, 1.79, 0.22], [1.5, 1.86, 0.28], [1.64, 1.98, 0.32], [1.7, 2.07, 0.32], [1.75, 2.01, 0.32], [1.71, 1.97, 0.32]]), u => 0.023 * (1 - 0.4 * u), 34, 6), rust);
  for (const [x, y, a] of [[1.18, 3.165, 1.45], [0.99, 2.55, 0], [0.985, 2.27, 0]]) A.add(new THREE.CylinderGeometry(0.048, 0.048, 0.075, 10), rust, 0, [sd * x, y, z + 0.08], [0, 0, a]);
  for (const y of [2.16, 2.94]) { const px = y > 2.5 ? 0.83 : 0.9; A.add(new THREE.BoxGeometry(0.06, 0.24, 0.13), iron, 0, [sd * px, y, z + 0.05]); for (const q of [-0.08, 0.08]) A.add(new THREE.OctahedronGeometry(0.02, 1), rust, 0, [sd * (px + 0.02), y + q, z + 0.12]); }
  const hi = V3(sd * 1.345, 2.88, z + 0.12), lo = V3(sd * 1.63, 1.97, z + 0.32);
  chain(A, V3(hi.x, 2.89, hi.z), V3(hi.x, 2.79, hi.z), 0.021); chain(A, lo, V3(lo.x, lo.y - 0.06, lo.z), 0.018);
  cage(A, hi.x, 2.81, hi.z, 0.225, { turn: sd * 0.3, grow: sd }); cage(A, lo.x, lo.y - 0.04, lo.z, 0.17, { turn: sd * 0.7, grow: -sd });
  // a loose chain and a dangling red thread from the crook
  chain(A, V3(sd * 1.13, 3.14, z + 0.1), V3(sd * 1.13, 2.8, z + 0.11), 0.015); strand(A, [V3(sd * 1.13, 2.8, z + 0.11), V3(sd * 1.1, 2.5, z + 0.14), V3(sd * 1.0, 2.3, z + 0.18)], 0.005, RED, 8);
  return { hi, lo };
}

// ------------------------------------------------------------------ the things on the table
// a small raven's skull: a round cranium, big dark sockets, a long beak; it lies on its beak, looking along yaw
function birdSkull(A, x, y, z, s, yaw, roll = 0) {
  const g = new THREE.SphereGeometry(1, 24, 24).rotateX(PI / 2), p = g.attributes.position, col = [];
  const R = q => (q < 0.27 ? 0.225 * sqrt(max(0, 1 - pow((0.27 - q) / 0.27, 2))) : q < 0.42 ? 0.225 - 0.2 * pow(q - 0.27, 1.3) : q < 0.6 ? 0.212 - 0.12 * sst(0.42, 0.62, q) : 0.094 * pow(max(0, 1 - (q - 0.6) / 0.4), 0.85) + 0.003);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = atan2(Y, X), u = Math.acos(max(-1, min(1, Z))) / PI, r = R(1 - u), q = 1 - u, sx = cos(a), sy = sin(a), bk = sst(0.45, 0.62, q);
    let k = 1, dark = 0; const ed = hypot((q - 0.45) / 0.115, (atan2(sy, abs(sx)) - 0.32) / 0.66), nd = hypot((q - 0.67) / 0.075, (atan2(sy, abs(sx)) - 0.62) / 0.42);
    if (ed < 1) { k = 1 - 0.5 * sst(1, 0.7, ed); dark = sst(1, 0.82, ed); } else if (ed < 1.35) k = 1 + 0.09 * (1 - abs(ed - 1.15) / 0.2);
    if (nd < 1) { k *= 1 - 0.3 * sst(1, 0.5, nd); dark = max(dark, 0.9 * sst(1, 0.6, nd)); }
    if (abs(sx) < 0.12 && sy > 0 && q < 0.42) dark = max(dark, 0.3);
    p.setXYZ(i, sx * r * k * (1.0 - 0.28 * bk), sy * r * k * (sy < 0 ? 0.7 : 1) - 0.09 * bk * q - (q > 0.8 ? (q - 0.8) * 0.35 : 0), q - 0.36); col.push(dark);
  }
  if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
  g.computeVertexNormals(); g.scale(s, s, s); g.rotateX(0.16); g.rotateZ(roll);
  A.add(g, (v, n, i) => mix(mix('#8a765c', '#e4d2b4', 0.55 + 0.45 * n3(v.x * 70 / s * 0.15, v.y * 60 / s * 0.15, v.z * 70 / s * 0.15) + 0.2 * n.y), '#120b0a', col[i]), 0.03, [x, y + 0.175 * s, z], [0, yaw, 0]);
}
// a raven's feather lying on the slate: a curved quill, barbs combed off it both sides, blue and violet in the black
function feather(A, x, y, z, yaw, L) {
  const S = A.soup, ca = cos(yaw), sa = sin(yaw), W = (u, v, h) => V3(x + (u * ca + v * sa) * L, y + (h + 0.5 * (0.1 - v * Math.sign(ca))) * L, z + (-u * sa + v * ca) * L), N = 34;
  const mid = u => [u - 0.5, 0.07 * sin(u * PI), 0.03 + 0.2 * pow(max(0, u - 0.3), 1.5) + 0.02 * sin(u * PI)];
  A.add(tube([0, 0.25, 0.5, 0.75, 1].map(u => W(...mid(u))), u => 0.011 * L * (1.1 - 0.9 * u), 12, 4), mix('#3a3038', '#8a7a78', 0.5));
  // the vane: barbs combed back at a slant, downy and ragged by the quill, a split or two, coming to a rounded tip
  for (const sd of [-1, 1]) { let e0 = null;
    for (let i = 0; i <= N; i++) { const u = 0.1 + 0.9 * i / N, a = mid(u), full = 0.13 * pow(max(0, 1 - pow(abs(u - 0.6) / (u < 0.6 ? 0.56 : 0.44), 2.4)), 0.6) * (sd < 0 ? 0.68 : 1), k = full * (i < 7 ? 0.55 + 0.6 * A.R() : 0.96 + 0.06 * A.R()) * (i === 15 || i === 24 ? 0.6 : 1), slant = 0.75 * k;
      const e1 = [W(a[0], a[1], a[2] + 0.004), W(a[0] + slant, a[1] + sd * k, max(0.004, a[2] - 0.02))];
      if (e0) { const sheen = sst(0.2, 0.55, u) * sst(0.95, 0.6, u); S.quad(e0[0], e0[1], e1[1], e1[0], mix(mix('#0a0910', '#1c2450', 0.75 * sheen * (sd > 0 ? 1 : 0.4)), '#3a1a58', (sd > 0 ? 0.25 : 0.7) * sheen + (i % 2 ? 0.05 : 0)), 0.04); } e0 = e1; } }
}
function nest(A, x, y, z, R) {
  A.add(lathe([[0.001, 0], [0.55, 0.0], [0.88, 0.2], [0.98, 0.5], [0.88, 0.72], [0.68, 0.66], [0.5, 0.42], [0.001, 0.32]].map(([r, h]) => [r * R, h * R]), 22), v => mix('#1a0f0c', '#4a3020', 0.5 + 0.5 * n3(v.x * 50, v.y * 60, v.z * 50)), 0, [x, y, z]);
  for (let k = 0; k < 270; k++) { const a = A.R() * TAU, sp = 0.7 + A.R() * 1.2, lay = A.R(), h0 = (0.05 + 0.74 * lay) * R, rr = R * (0.74 + 0.3 * sin(lay * PI) * A.R() - 0.06 * lay + 0.12 * A.R()), pts = [], tl = (A.R() - 0.5) * 0.22 * R, ph = A.R() * 6;
    for (let i = 0; i <= 4; i++) { const u = i / 4, b = a + (u - 0.5) * sp, r = rr * (1 + 0.07 * sin(u * 5 + ph) + (i === 0 || i === 4 ? 0.1 * A.R() : 0)); pts.push(V3(x + cos(b) * r, y + max(0.006, h0 + tl * (u - 0.5) * 2 + 0.02 * R * sin(ph + u * 7)), z + sin(b) * r)); }
    A.add(tube(pts, R * (0.012 + 0.008 * A.R()), 6, 3), mix('#2e1a10', '#8a6238', A.R())); }
  for (let k = 0; k < 34; k++) { const a = A.R() * TAU, r = R * (0.9 + 0.1 * A.R()), h = (0.1 + 0.7 * A.R()) * R, L = R * (0.18 + 0.32 * A.R()), up = A.R() * 0.9, b = a + (A.R() - 0.5) * 1.6, p0 = V3(x + cos(a) * r, y + h, z + sin(a) * r), p1 = V3(p0.x + cos(b) * L, p0.y + up * L, p0.z + sin(b) * L); A.add(tube([p0, p0.clone().lerp(p1, 0.5).add(V3(0, 0.02 * R, 0)), p1], u => R * 0.013 * (1.1 - 0.7 * u), 3, 3), mix('#2e1a10', '#6e4a2c', A.R())); if (A.R() < 0.5) blossom(A, p1, V3(cos(b), 0.6, sin(b)), R * 0.05, PURPLE[(A.R() * 4) | 0]); }
  for (let k = 0; k < 26; k++) { const a = A.R() * TAU, r = R * (0.42 + 0.22 * A.R()); blossom(A, V3(x + cos(a) * r, y + R * (0.6 + 0.1 * A.R()), z + sin(a) * r), V3(cos(a) * -0.3, 1, 0.4 + sin(a) * -0.3), R * 0.075, PURPLE[(A.R() * 4) | 0]); }
  A.add(ell(R * 0.3, R * 0.38, R * 0.3, 22, 16), (v, n) => { const k = pow(max(0, n.x * -0.35 + n.y * 0.72 + n.z * 0.6), 22), w = pow(max(0, n.x * -0.75 + n.y * -0.1 + n.z * 0.65), 16); return [mix(mix(mix('#08070e', '#2c2a52', 0.5 * (1 - n.z) + (n3(v.x * 190, v.y * 190, v.z * 190) > 0.62 ? 0.5 : 0)), '#c8cdf4', k * 0.9), '#ff9a50', w * 0.6), 0.02 + 0.3 * k + 0.25 * w]; }, 0, [x, y + R * 0.78, z], [0.12, 0, -0.1]);
}

export function dress(A, M) {
  const fl = M.floorY, tb = M.table, ty = tb.y, tz = tb.z, sl = M.slab;
  // the table's outline to the right of the middle: corners in x, z (model), and points along it with their outward turn
  const C = tb.out.map(([x, z]) => [x, z + tz]), edge = (i, u) => { const a = C[i], b = C[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, nx, nz]; };

  // ---------------------------------------------------------------- the slab: iron arms, cages, growth, the moon's rays
  A.sec('slab');
  const ends = { [-1]: arms(A, M, -1), 1: arms(A, M, 1) };
  const eL = M.edgeL.map(([x, y, z]) => V3(x, y, z + sl.z)), eR = M.edgeR.map(([x, y, z]) => V3(x, y, z + sl.z)), pick = (e, y0, y1) => e.filter(p => p.y >= y0 && p.y <= y1).map(p => V3(p.x, p.y, p.z + 0.06));
  const clump = (e, y, n, r, o = {}) => { const i = e.findIndex(p => p.y >= y), p = e[max(1, i)], q = e[max(0, i - 1)]; growth(A, [V3(q.x, q.y - r, q.z + 0.07), V3(p.x, p.y, p.z + 0.07), V3(p.x - Math.sign(p.x) * r * (y > 3 ? 0.7 : 0.05), p.y + r * 0.8, p.z + 0.06)], n, { w: r * 0.55, s: 0.04, fl: 0.62, out: V3(Math.sign(p.x) * 0.5, 0.35, 0.9), hang: 0.2, ...o }); };
  clump(eL, 3.38, 74, 0.17); clump(eL, 3.12, 62, 0.15); clump(eL, 2.66, 54, 0.14); clump(eL, 2.2, 22, 0.1); clump(eL, 1.82, 20, 0.1); clump(eR, 3.02, 22, 0.11, { fl: 0.35 }); clump(eR, 2.72, 40, 0.13); clump(eR, 2.3, 26, 0.12); clump(eR, 1.9, 20, 0.1);
  // green-gold moss and small leaves all down both edges
  growth(A, pick(eL, 1.0, 3.75), 120, { w: 0.045, s: 0.026, hang: 0.26, fl: 0.1, out: V3(-0.6, 0.1, 0.8) }); growth(A, pick(eR, 1.0, 3.6), 120, { w: 0.045, s: 0.026, hang: 0.26, fl: 0.1, out: V3(0.6, 0.1, 0.8) });
  // rays of moonlight through the star, fanning down to the table's left (soft, additive; fade at both ends)
  let nr = 0;   // each lies a little in front of the last, so they never cross
  // each ray is a ribbon standing just clear of the slab's face, its normals rolled off to the sides so its edges are soft
  for (const [x0, y0, x1, y1, z1, r0, r1, k] of [[0.24, 2.86, -0.56, 1.0, 0.16, 0.08, 0.24, 0.05], [0.1, 2.78, -0.26, 0.95, 0.2, 0.06, 0.18, 0.046], [0.3, 2.9, -0.86, 1.2, 0.05, 0.05, 0.14, 0.046], [0.1, 2.62, -0.42, 0.9, 0.24, 0.22, 0.4, 0.034], [0.22, 2.8, 0.04, 1.1, 0.1, 0.04, 0.1, 0.038], [0.0, 2.72, -0.55, 1.0, 0.08, 0.04, 0.12, 0.038]]) {
    const NU = 14, NV = 8, g = new THREE.PlaneGeometry(1, 1, NV, NU), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, z0 = sl.front + 0.015 + 0.012 * nr++, dl = hypot(x1 - x0, y1 - y0), ax = -(y1 - y0) / dl, ay = (x1 - x0) / dl;
    for (let i = 0; i < p.count; i++) { const v = p.getX(i) * 2, u = 0.5 - p.getY(i), r = r0 + (r1 - r0) * u; p.setXYZ(i, x0 + (x1 - x0) * u + ax * v * r, y0 + (y1 - y0) * u + ay * v * r, z0 + 0.38 * u * u); n.setXYZ(i, sin(v * PI / 2) * ax, sin(v * PI / 2) * ay, cos(v * PI / 2)); uv.setX(i, k * sst(0, 0.32, u) * (1 - sst(0.35, 1, u))); }
    A.smokes.push(g);
  }

  // ---------------------------------------------------------------- threads and bells
  A.sec('threads');
  for (const sd of [-1, 1]) {
    const lo = ends[sd].lo, z = sl.z + 0.36, top = V3(sd * 0.79, 2.74, z - 0.05);
    // a fan of threads from the shoulder, swagged out to the low cage's hook
    for (let k = 0; k < 6; k++) { const g = k % 3 === 2, col = g ? THREAD : REDS[k % 2], low = 1.52 + 0.045 * k, P_ = [V3(top.x + sd * 0.012 * k, top.y - 0.03 * k, top.z + 0.01 * k), V3(sd * (0.88 + 0.014 * k), 2.24 - 0.02 * k, z + 0.03), V3(sd * (1.1 + 0.02 * k), low + 0.16, z + 0.08), V3(sd * (1.33 + 0.012 * k), low + 0.03 * (k % 2), z + 0.1), V3(sd * 1.53, low + 0.17, lo.z + 0.05), V3(lo.x, lo.y + 0.02, lo.z + 0.02)];
      strand(A, P_, g ? 0.0055 : 0.0075, col, 22);
      if (k % 2 === 0) { const c = cv(P_).getPoint(0.46 + 0.05 * k); strand(A, [c, V3(c.x, c.y - 0.05, c.z)], 0.003, RED, 2); bell(A, c.x, c.y - 0.05, c.z, 0.045); } }
    // threads hanging straight down the slab's edge, one ending in a bell
    strand(A, [V3(sd * 0.76, 2.72, z - 0.04), V3(sd * 0.8, 2.3, z), V3(sd * 0.82, 1.92, z + 0.01)], 0.006, RED, 10); bell(A, sd * 0.82, 1.94, z + 0.01, 0.062); strand(A, [V3(sd * 0.82, 1.84, z), V3(sd * 0.825, 1.6, z), V3(sd * 0.82, 1.42, z + 0.01)], 0.007, RED, 8);
    for (let k = 0; k < 2; k++) strand(A, [V3(sd * (0.98 + 0.03 * k), 2.2, z), V3(sd * (1.01 + 0.05 * k), 1.75, z + 0.02), V3(sd * (0.99 + 0.07 * k), 1.22 + 0.12 * k, z + 0.03)], 0.004, k ? THREAD : RED, 9);
  }
  // the swags across the table's front, tied in a knot at the middle, hanks hanging to the step
  const zf = tb.front + 0.034, zp = tb.front + 0.038;
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 4; k++) { const g = k > 1, sag = g ? 0.31 + 0.02 * k : 0.2 + 0.03 * k, pts = [V3(sd * (1.2 - 0.03 * k), ty + 0.012, zf - 0.13), V3(sd * (1.135 - 0.03 * k), ty + 0.004, zf - 0.02)]; for (let i = 1; i <= 7; i++) { const u = i / 8, x = sd * (1.12 - 1.05 * u); pts.push(V3(x, ty - sag * pow(4 * u * (1 - u), 0.85), (abs(x) < 0.4 ? zp : zf) + 0.004 * k)); } pts.push(V3(sd * 0.03, ty + 0.012, zp - 0.02), V3(0, ty + 0.018, zp - 0.05)); strand(A, pts, g ? 0.0055 : 0.0085, g ? THREAD : REDS[k], 34); }
    { const x = sd * 0.62, y = ty - 0.36; strand(A, [V3(x, y + 0.02, zf + 0.012), V3(x, y - 0.03, zf + 0.012)], 0.004, THREAD, 2); bell(A, x, y - 0.025, zf + 0.02, 0.075); }
    // the hank: red threads and a few gold, over the edge and down to the step, their ends straggling on the slate
    const hx = sd * (sd < 0 ? 0.93 : 1.01); for (let k = 0; k < 9; k++) { const x = hx + (k - 4) * 0.0145, g = k > (sd < 0 ? 5 : 7), e = (A.R() - 0.5) * 0.24, o = 0.004 * (k % 3); strand(A, [V3(x + sd * 0.03 * (k % 2), ty + 0.012, zf - 0.22 - 0.03 * (k % 3)), V3(x, ty + 0.014, zf - 0.05), V3(x, ty - 0.03, zf + 0.004 + o), V3(x + 0.004 * sin(k * 3), ty - 0.35, zf + 0.004 + o), V3(x, fl + 0.05, zf + 0.01 + o), V3(x + e * 0.4, fl + 0.012, zf + 0.05 + o * 4), V3(x + e, fl + 0.012, zf + 0.14 + 0.1 * A.R())], g ? 0.005 : 0.0068, g ? THREAD : REDS[k % 3], 24); }
  }
  for (const [r, c] of [[0.022, REDS[0]], [0.016, REDS[1]]]) A.add(new THREE.TorusGeometry(r, 0.007, 5, 10), c, 0.03, [0, ty + 0.018, zp - 0.045], [PI / 2 - 0.4, 0, r * 40]);
  strand(A, [V3(0, ty + 0.014, zp - 0.05), V3(-0.2, ty + 0.008, zp - 0.13), V3(-0.42, ty + 0.008, zp - 0.1), V3(-0.62, ty + 0.008, zp - 0.17)], 0.004, THREAD, 14); strand(A, [V3(0, ty + 0.014, zp - 0.05), V3(0.18, ty + 0.008, zp - 0.12), V3(0.4, ty + 0.008, zp - 0.1)], 0.004, RED, 10);

  // ---------------------------------------------------------------- the table
  A.sec('table');
  const stick = (x, z, s = 1) => { A.add(lathe([[0.001, 0], [0.075, 0], [0.078, 0.01], [0.035, 0.022], [0.02, 0.04], [0.026, 0.05], [0.05, 0.06], [0.055, 0.074], [0.045, 0.074], [0.03, 0.066], [0.001, 0.066]].map(([r, h]) => [r * s, h * s]), 16), brass, -0.05, [x, ty, z]); return ty + 0.064 * s; };
  // left: the great melted cluster, black candles in brass sticks, the bowl
  for (const [x, z, h, r, f] of [[-1.47, 0.36, 0.25, 0.08, 0], [-1.36, 0.42, 0.21, 0.07, 2.3], [-1.55, 0.27, 0.17, 0.06, 0], [-1.42, 0.27, 0.23, 0.065, 0], [-1.3, 0.33, 0.13, 0.05, 0]]) wax(A, x, ty, z, h, r, LILAC, { drips: 11, flame: f, pool: r * 2.3, smoke: 0 });
  A.add(warp(ell(0.27, 0.016, 0.2, 22, 4), v => { const a = atan2(v.x, v.z), k = 1 + 0.12 * sin(a * 3) + 0.1 * sin(a * 7 + 1); v.x *= k; v.z *= k; }), mix(LILAC[0], LILAC[1], 0.55), 0, [-1.43, ty + 0.004, 0.4]);
  wax(A, -1.1, stick(-1.1, 0.1), 0.1, 0.36, 0.036, BLACK, { drips: 5, flame: 2.4, pool: 0.045 }); wax(A, -1.2, ty, -0.34, 0.58, 0.042, PLUM, { drips: 9, flame: 1.9 });
  wax(A, -0.6, stick(-0.6, -0.02, 0.9), -0.02, 0.27, 0.031, BLACK, { drips: 5, flame: 2.1, pool: 0.04 }); wax(A, -0.45, ty, 0.03, 0.16, 0.034, LILAC, { drips: 7, flame: 1.7 });
  A.add(lathe([[0.001, 0], [0.075, 0], [0.085, 0.012], [0.07, 0.022], [0.14, 0.06], [0.165, 0.11], [0.15, 0.158], [0.163, 0.182], [0.155, 0.184], [0.138, 0.16], [0.148, 0.11], [0.12, 0.06], [0.001, 0.04]], 26), brass, -0.05, [-0.86, ty, 0.1]);
  A.add(new THREE.CircleGeometry(0.142, 22).rotateX(-PI / 2), v => mix('#1a1418', '#5a4a60', 0.5 + 0.5 * n3(v.x * 20, 1, v.z * 20)), 0.04, [-0.86, ty + 0.14, 0.1]); A.add(new THREE.TorusGeometry(0.16, 0.007, 5, 26), brass, -0.1, [-0.86, ty + 0.183, 0.1], [PI / 2, 0, 0]);
  // right: the nest with its black egg, the vase, black and lilac candles
  nest(A, 0.66, ty, 0.06, 0.28);
  A.add(lathe([[0.001, 0], [0.06, 0], [0.066, 0.014], [0.052, 0.024], [0.1, 0.075], [0.115, 0.13], [0.092, 0.182], [0.062, 0.21], [0.064, 0.23], [0.088, 0.248], [0.08, 0.25], [0.054, 0.228], [0.05, 0.2], [0.001, 0.18]], 24), v => mix(brass(v), '#241a18', 0.45 * sst(0.1, 0.6, n3(v.x * 45, v.y * 45, v.z * 45))), -0.03, [1.1, ty, 0.14]);
  wax(A, 1.22, ty, -0.16, 0.34, 0.05, BLACK, { drips: 9, flame: 2.2 }); wax(A, 1.42, ty, 0.2, 0.36, 0.055, BLACK, { drips: 12, flame: 2.6, pool: 0.11 }); wax(A, 1.29, ty, 0.33, 0.2, 0.038, LILAC, { drips: 8, flame: 1.8 }); wax(A, 1.53, ty, 0.33, 0.14, 0.04, LILAC, { drips: 7, flame: 1.7 });
  A.add(warp(ell(0.25, 0.014, 0.17, 22, 4), v => { const a = atan2(v.x, v.z), k = 1 + 0.14 * sin(a * 3 + 2) + 0.1 * sin(a * 7); v.x *= k; v.z *= k; }), mix(LILAC[0], LILAC[1], 0.5), 0, [1.42, ty + 0.004, 0.36]);
  // wax run over the edge both sides
  for (let k = 0; k < 11; k++) { const [x, z, nx, nz] = edge(k < 5 ? 0 : 1, k < 5 ? 0.42 + 0.13 * k : 0.05 + 0.11 * (k - 5)); run(A, -x, z, -nx, nz, ty, 0.1 + 0.42 * pow(A.R(), 1.2) + (k % 4 === 1 ? 0.12 : 0), 0.013 + 0.012 * A.R(), LILAC); }
  for (let k = 0; k < 8; k++) { const [x, z, nx, nz] = edge(k < 5 ? 0 : 1, k < 5 ? 0.5 + 0.11 * k : 0.05 + 0.11 * (k - 5)); run(A, x, z, nx, nz, ty, 0.08 + 0.38 * pow(A.R(), 1.2) + (k % 4 === 2 ? 0.12 : 0), 0.012 + 0.01 * A.R(), LILAC); }
  // nine little skulls in a bow, their beaks turned in to the middle of the front edge
  for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, x = u * 0.69, z = 0.2 + 0.24 * u * u; birdSkull(A, x, ty, z, 0.215, -Math.sign(x || 1) * (0.35 + 0.75 * abs(u)) * (k === 4 ? 0.1 : 1) + (A.R() - 0.5) * 0.25, (A.R() - 0.5) * 0.12); }
  feather(A, -0.98, ty + 0.006, 0.5, PI + 0.2, 0.5); feather(A, 0.98, ty + 0.006, 0.47, 0.42 + 0.0, 0.46);

  // moss hanging from the table's lip
  for (const [i, u0, u1, n, sg] of [[0, 0.0, 0.3, 9, -1], [1, 0.4, 1, 14, -1], [0, 0.05, 0.4, 12, 1], [1, 0.4, 1, 14, 1]]) for (let k = 0; k < n; k++) { const [x, z, nx, nz] = edge(i, u0 + (u1 - u0) * A.R()); moss(A, V3(sg * (x + nx * 0.012), ty - 0.01 - 0.18 * (A.R() < 0.4 ? 1 : 0), z + nz * 0.012), 0.12 + 0.34 * A.R(), 0.017); }
  for (let k = 0; k < 12; k++) moss(A, V3(1.09 + 0.05 * A.R(), ty, zf - 0.02 + 0.03 * A.R()), 0.25 + 0.33 * A.R(), 0.022);

  // ---------------------------------------------------------------- the step and the ground
  A.sec('ground');
  for (const sd of [-1, 1]) {
    growth(A, [V3(sd * 0.86, fl, 1.1), V3(sd * 1.15, fl, 1.06), V3(sd * 1.45, fl, 0.78)], 58, { flat: true, w: 0.085, s: 0.045, fl: 0.45 }); growth(A, [V3(sd * 1.5, fl, 0.74), V3(sd * 1.7, fl, 0.42), V3(sd * 1.73, fl, 0.16)], 62, { flat: true, w: 0.09, s: 0.045, fl: 0.45 });
  }
  // grass and moss in the step's joints and at its foot
  const tuft = (x, y, z, h, n = 7) => { for (let j = 0; j < n; j++) { const b = A.R() * TAU, L = h * (0.5 + 0.6 * A.R()), d = V3(cos(b) * 0.55, 1, sin(b) * 0.55).normalize(), w = 0.006; A.soup.tri(V3(x + w, y - 0.01, z), V3(x - w, y - 0.01, z), V3(x + d.x * L, y + d.y * L, z + d.z * L), mix(LEAFC[0], MOSSC[1], A.R())); } };
  for (let k = 0; k < 70; k++) { const a = A.R() * TAU, r = M.stepA + 0.05 + 0.18 * A.R(); tuft(sin(a) * r * 1.02, 0, cos(a) * r * 1.02, 0.1 + 0.1 * A.R(), 8); }
  for (let k = 0; k < 26; k++) { const a = (36 * (k % 10) + 18) * DEG, r = 2.46 + 0.12 * A.R(); if (abs(sin(a) * r) < 0.9 && cos(a) > 0) continue; tuft(sin(a) * r, fl, cos(a) * r, 0.05 + 0.04 * A.R(), 6); }
  // tall purple flower spikes, white flowers and leaves by the step's front corners and sides
  const spike = (x, z, h) => { const lx = (A.R() - 0.5) * 0.14, lz = (A.R() - 0.5) * 0.14; strand(A, [V3(x, -0.03, z), V3(x + lx * 0.4, h * 0.5, z + lz * 0.4), V3(x + lx, h, z + lz)], 0.006, '#3a4020', 5, 0); const n = Math.round(h * 26); for (let k = 0; k < n; k++) { const u = k / n, q = 0.36 + 0.63 * u, a = k * 2.4, r = 0.055 * (1 - u * 0.75); blossom(A, V3(x + lx * q + cos(a) * r, h * q, z + lz * q + sin(a) * r), V3(cos(a), 0.1, sin(a)), 0.036 * (1.15 - 0.65 * u), PURPLE[(A.R() * 4) | 0], 0.12); } for (let k = 0; k < 7; k++) { const a = k * 2.2 + A.R(); leaf(A, V3(x, h * (0.05 + 0.04 * k), z), V3(cos(a), 0.45, sin(a)).normalize(), 0.13, LEAFC[(A.R() * 3) | 0]); } };
  const bed = (cx, cz, n, w) => { for (let k = 0; k < n; k++) { const x = cx + (A.R() - 0.5) * w * 2, z = cz + (A.R() - 0.5) * w * 1.3; if (hypot(x, z) < 2.74 || hypot(x, z) > 4.05) continue; const t = A.R(); if (t < 0.36) spike(x, z, 0.5 + 0.42 * A.R()); else if (t < 0.6) blossom(A, V3(x, 0.14 + 0.16 * A.R(), z), V3(A.R() - 0.5, 1, 0.5), 0.05, t < 0.5 ? '#d8c8dc' : PURPLE[2], 0.1); for (let j = 0; j < 6; j++) { const a = A.R() * TAU; leaf(A, V3(x, 0.02 + 0.1 * A.R(), z), V3(cos(a), 0.5 + 0.5 * A.R(), sin(a)).normalize(), 0.12 + 0.07 * A.R(), LEAFC[(A.R() * 3) | 0]); } } };
  bed(-2.75, 2.05, 26, 0.75); bed(2.75, 2.05, 24, 0.75); bed(-3.35, 0.75, 12, 0.45); bed(3.4, 0.4, 16, 0.5); bed(3.1, -1.5, 10, 0.6);
  // fallen blossoms on the wet step
  for (let k = 0; k < 16; k++) { const a = A.R() * TAU, r = k % 2 ? 1.92 + 0.05 * A.R() : 2.16 + 0.05 * A.R(); blossom(A, V3(sin(a) * r, fl + 0.006, cos(a) * r), V3(0.1, 1, 0.1), 0.045, PURPLE[(A.R() * 4) | 0]); }

  // ---------------------------------------------------------------- the leaning blossom tree at the left
  A.sec('tree');
  // bark: deep twisting furrows, dark in the grooves, with paler plates
  const bl = (pts, r, sd, tb_ = 30, rad = 9) => {
    const c = cv(pts.map(p => V3(...p))), g = tube(pts.map(p => V3(...p)), 1, tb_, rad), p = g.attributes.position, q = V3(), v = V3(), col = new Float32Array(p.count * 3), gl = new Float32Array(p.count);
    for (let i = 0; i <= tb_; i++) { const u = i / tb_; c.getPointAt(u, q); const r0 = r(u); for (let j = 0; j <= rad; j++) { const id = i * (rad + 1) + j, th = (j % rad) / rad * TAU, tw = th + u * 3 + sd; 
      const fur = 1 - abs(n3(cos(tw) * 3.2 + sd, sin(tw) * 3.2, u * 7 + sd)) * 2, lump = n3(cos(th) * 1.3 + sd, u * 9, sin(th) * 1.3); v.fromBufferAttribute(p, id).sub(q).multiplyScalar(r0 * (1 + 0.2 * lump + 0.13 * fur)).add(q); p.setXYZ(id, v.x, v.y, v.z);
      const k = mix(mix('#0c070a', '#4a3436', 0.5 - 0.5 * fur + 0.25 * n3(v.x * 16, v.y * 9, v.z * 16)), '#3e3a18', 0.5 * sst(0.25, 0.6, n3(v.x * 3, v.y * 2.4, v.z * 3 + 4))); col[id * 3] = k.r; col[id * 3 + 1] = k.g; col[id * 3 + 2] = k.b; } }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.BufferAttribute(gl, 1)); A.solid.push(g); return c; };
  const T0 = bl([[-3.45, -0.12, -0.95], [-3.55, 0.5, -0.98], [-3.72, 1.2, -0.95], [-3.68, 1.9, -0.85], [-3.4, 2.6, -0.7], [-2.95, 3.12, -0.55]], u => 0.29 * (1 - 0.48 * u) * (1 + 0.8 * pow(max(0, 1 - u * 6), 2)), 3, 64, 22);
  const br = [bl([[-3.02, 3.05, -0.57], [-2.6, 3.36, -0.45], [-2.1, 3.42, -0.36], [-1.65, 3.58, -0.3], [-1.3, 3.56, -0.25], [-0.98, 3.78, -0.22]], u => 0.135 * (1 - 0.9 * u), 5, 44, 12), bl([[-3.55, 2.3, -0.76], [-3.8, 3.0, -0.8], [-3.7, 3.7, -0.7], [-3.4, 4.3, -0.6]], u => 0.15 * (1 - 0.85 * u), 7, 30, 11), bl([[-2.5, 3.37, -0.44], [-2.15, 3.8, -0.5], [-1.7, 4.02, -0.5], [-1.25, 4.25, -0.5]], u => 0.075 * (1 - 0.88 * u), 9, 22, 7), bl([[-3.1, 2.9, -0.6], [-2.8, 2.95, -0.2], [-2.45, 2.78, 0.0]], u => 0.05 * (1 - 0.85 * u), 11, 12, 6), bl([[-3.6, 0.72, -0.9], [-3.2, 0.95, -0.75], [-2.95, 1.2, -0.72], [-2.72, 1.18, -0.7]], u => 0.06 * (1 - 0.85 * u), 13, 14, 6), bl([[-2.95, 1.2, -0.72], [-2.8, 1.36, -0.7], [-2.62, 1.36, -0.66]], u => 0.02 * (1 - 0.8 * u), 14, 6, 4), bl([[-1.68, 3.56, -0.3], [-1.5, 3.4, -0.2], [-1.36, 3.36, -0.15]], u => 0.025 * (1 - 0.8 * u), 15, 6, 4)];
  for (const [x, z, k] of [[-3.0, -0.5, 0], [-3.2, -1.5, 1], [-3.85, -0.35, 2], [-3.5, -0.2, 3]]) bl([[-3.5, 0.3, -0.95], [(-3.5 + x) / 2, 0.15, (-0.95 + z) / 2], [x, -0.04, z]], u => 0.13 * (1 - 0.75 * u), 20 + k, 12, 8);
  const spray = (p, n, drop) => { for (let k = 0; k < n; k++) { const u = A.R(), a = A.R() * TAU, r = 0.13 * (1 - 0.6 * u); const q = V3(p.x + cos(a) * r, p.y - drop * u + 0.05, p.z + sin(a) * r); if (A.R() < 0.68) blossom(A, q, V3(cos(a), 0.1, sin(a) + 0.7), 0.066 * (1.05 - 0.5 * u), PURPLE[1 + ((A.R() * 3) | 0)], 0.14); else leaf(A, q, V3(cos(a), -0.3, sin(a)).normalize(), 0.13, LEAFC[(A.R() * 3) | 0]); } };
  for (const [b, us] of [[0, [0.12, 0.3, 0.46, 0.6, 0.74, 0.88, 1]], [1, [0.4, 0.6, 0.8, 1]], [2, [0.4, 0.65, 0.85, 1]], [3, [0.5, 0.8, 1]], [6, [0.7, 1]]]) for (const u of us) spray(br[b].getPoint(u), 17, 0.16 + 0.3 * A.R());
  spray(T0.getPoint(0.62).add(V3(0.2, 0.1, 0.25)), 26, 0.5); spray(T0.getPoint(0.72).add(V3(0.2, 0, 0.2)), 16, 0.3);
}
