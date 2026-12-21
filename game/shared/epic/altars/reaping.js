// A06 · The Reaping Hearth (Harvest Downs), after Chris's painting: warm, turning uneasy. A violet storm-lit night on
// the downs, a harvest fire in the millstone. The baked model (bake/reaping.js) carries the stone, the timber frame,
// the scythes and sickles, the embroidered cloths, the bound straw, the crock, vase, loaf and apples. Here: the fire,
// the wheat ears, the straw figure's crown and hands, poppies, lilac candles and the wax that has run over the
// millstone's edge, chains and hooks, red and gold threads with bells, and what grows between the flags.
import { KIT, V3, THREE, tube, lathe, ell, warp, TAU, DEG, mix, n3, sst, R2, pick } from '../dress/common.js';
const { sin, cos, PI, hypot, abs, atan2, sqrt, min, max, pow, floor } = Math;

export const LOOK = {
  name: 'The Reaping Hearth', land: 'Harvest Downs', mood: 'Warm, turning uneasy', seed: 61,
  // the order is PAL in the bake: stone, flags, wood, steel, cloth, straw, crock, brass, bread, apple, straw with twine, sooty stone
  pals: [
    { dark: '#4c4042', light: '#d8c6b2', metal: '#c08430', moss: '#4c5628', glow: '#ff8a34' },
    { dark: '#1e1820', light: '#847268', metal: '#c08430', moss: '#3a4420', glow: '#ff8a34' },
    { dark: '#1a100d', light: '#86624a', metal: '#9a8a80', moss: '#3e3e24', glow: '#ff8a34' },
    { dark: '#241a1c', light: '#b2988c', metal: '#d4c4ba', moss: '#86431f', glow: '#ff8a34' },
    { dark: '#360510', light: '#a81c34', metal: '#e4ac48', moss: '#4a0a14', glow: '#ffb45a' },
    { dark: '#5e360c', light: "#eebb62", metal: '#e4ac48', moss: '#a81c2c', glow: '#ffb45a' },
    { dark: '#5c4e50', light: '#dccabc', metal: '#66505c', moss: '#4a3a2a', glow: '#ffb45a' },
    { dark: '#3a200c', light: '#c08a40', metal: '#b47c34', moss: '#4a3a1a', glow: '#ffb45a' },
    { dark: '#4a2008', light: '#eaa858', metal: '#e4ac48', moss: '#ece0d2', glow: '#ffb45a' },
    { dark: '#6e0210', light: '#f28a34', metal: '#e4ac48', moss: '#4a3410', glow: '#ffb45a' },
    { dark: '#5e360c', light: "#eebb62", metal: '#e4ac48', moss: '#74402a', glow: '#ffb45a' },
    { dark: '#0c0809', light: '#5c4e4a', metal: '#c08430', moss: '#2a2018', glow: '#ff6a1c' },
  ],
  glowGain: 0.42, self: 0.08, wet: 0.0,
  candle: { color: '#ffa050', n: 6, dist: 5, k: 0.34, cell: 1.3 },
  lights: [
    { p: [0, 1.4, -0.5], c: '#ff7a2a', i: 2.0, d: 6.5, flick: 0.2 },       // the harvest fire
    { p: [0.1, 0.55, 2.3], c: '#ff9850', i: 0.7, d: 4.5, flick: 0.06 },      // candlelight thrown up the gold arcade
    { p: [0, 2.3, -0.3], c: '#ff8a48', i: 0.9, d: 4.0, flick: 0.12 },        // the fire on the blades and the beam
  ],
  sky: { hemi: '#6a5a98', hemiI: 0.5, moonI: 0.62, ground: '#2a1c24', moon: '#a89aff', fog: '#221c34', top: '#0a0916', horizon: '#2e2648', grass: '#2e2c20', grass2: '#4a3a30', dayGrass: '#8a8a4c', dayGrass2: '#b8a45c' },
  view: { target: [0, 0.86, 0], close: [0, 13, 5.05], far: [26, 17, 9.2], fov: 47 },
};

// the altar as the game uses it (own metres; degrees from the front, + towards +x)
export const GAME = {
  scale: 1.35,
  floor: { y: 0.055, r: 3.0 },
  top: { y: 1.0, r: 1.75 },
  pieces: [{ x0: -0.92, z0: 1.34, x1: 0.92, z1: 1.34, y: 1.014 }, { x0: -0.95, z0: 1.07, x1: 0.88, z1: 1.07, y: 1.014 }, { x0: -0.42, z0: 0.8, x1: 0.72, z1: 0.8, y: 1.014 }],
  holders: [{ r: 2.52, from: 27, to: 112, y: 0.055 }, { r: 2.52, from: -112, to: -27, y: 0.055 }],
  candles: [[-0.4, 0.055, 1.98], [0.4, 0.055, 1.98], [1.42, 0.055, 1.72], [1.76, 0.055, 1.02], [2.02, 0.055, 0.3], [-1.14, 0.055, 1.74], [-2.02, 0.055, 0.3], [-2.0, 0.055, -0.42]],
  view: { pos: [1.25, 2.8, 4.25], target: [1.25, 0.95, 0.25], tallPos: [0, 4.4, 6.3], tallTarget: [0, -0.35, 0.4] },
  stand: [[-1.7, 2.85], [2.0, 2.75]],
  solids: [
    { cyl: [0, 0, 1.76, 0, 1.0] },
    { box: [-1.76, -1.56, 0.36, 0.36, 0, 2.95, 0] }, { box: [1.76, -1.56, 0.36, 0.36, 0, 2.95, 0] },
    { cyl: [-1.5, 0.95, 0.3, 0, 1.1] }, { cyl: [-0.64, 1.57, 0.26, 0, 0.6] }, { cyl: [1.02, 1.42, 0.26, 0, 0.6] },
    { cyl: [0, 0, 3.0, 0, 0.055] },                                       // the paving, a hand's breadth above the turf
  ],
};

// ------------------------------------------------------------------ colours
const STRAW = ['#6c3a12', '#efb456'], WAXL = ['#8a5648', '#f2cba8'], WAXP = ['#54384a', '#9c7086'], WAXM = ['#7c5464', '#e6bfb0'], RED = '#a01c30', GOLDT = '#d8a040';
const iron = v => mix('#1c1416', '#74584c', 0.42 + 0.4 * n3(v.x * 40, v.y * 40, v.z * 40));
const brass = v => [mix('#3e220e', '#c08a42', 0.45 + 0.3 * sin(v.y * 90) + 0.3 * n3(v.x * 40, v.y * 40, v.z * 40)), -0.12];

// ------------------------------------------------------------------ wheat: many small grains, straight into one mesh
class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; }
  tri(a, b, c, na, nb, nc, ca, cb, cc) { this.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); this.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z); for (const k of [ca, cb, cc]) this.c.push(k.r, k.g, k.b); }
  put(A) { if (!this.p.length) return; const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); A.solid.push(g); }
}
// one grain: a four-sided spindle, dark at its foot and pale at its tip
function grain(B, o, d, L, w, tone) {
  const s = V3().crossVectors(d, abs(d.y) < 0.9 ? V3(0, 1, 0) : V3(1, 0, 0)).normalize(), q = V3().crossVectors(s, d), tip = o.clone().addScaledVector(d, L), m = o.clone().addScaledVector(d, L * 0.42);
  const dirs = [s, q, s.clone().negate(), q.clone().negate()], ring = dirs.map(e => m.clone().addScaledVector(e, w)), c0 = mix(STRAW[0], STRAW[1], tone * 0.45), c1 = mix(STRAW[0], STRAW[1], tone), c2 = mix(STRAW[0], STRAW[1], min(1, tone + 0.3)), nd = d.clone().negate();
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; B.tri(o, ring[j], ring[k], nd, dirs[j], dirs[k], c0, c1, c1); B.tri(tip, ring[k], ring[j], d, dirs[k], dirs[j], c2, c1, c1); }
}
// an ear of wheat from `o` along `d`, bending by `droop`: grains in alternate ranks, long whiskers
function ear(A, B, o, d, L, o_ = {}) {
  d = d.clone().normalize(); const n = o_.n ?? 6, sag = o_.sag ?? 0.12, fat = o_.fat ?? 1, side = V3().crossVectors(d, V3(A.R() - 0.5, A.R() - 0.5, A.R() - 0.5)).normalize(), up = V3().crossVectors(side, d), t0 = o_.tone ?? (0.45 + 0.3 * A.R()), p = o.clone(), dd = d.clone(), g = L / n * 1.75;
  for (let k = 0; k < n; k++) {
    dd.y -= sag * 0.5 / n; dd.normalize(); const w = L * 0.062 * fat * (1 - 0.35 * k / n);
    for (const sd of k % 2 || o_.thin ? [side] : [side, up]) for (const m of [1, -1]) { const e = dd.clone().multiplyScalar(0.86).addScaledVector(sd, m * 0.42).normalize(); grain(B, p.clone().addScaledVector(sd, m * w * 0.7), e, g, w, t0 + 0.18 * (A.R() - 0.5));
      if (!o_.bald && (k > 0 || m > 0)) { const b = p.clone().addScaledVector(e, g), f = b.clone().addScaledVector(e, L * (0.38 + 0.25 * A.R())), q = up.clone().multiplyScalar(0.0014); A.soup.tri(b.clone().add(q), b.clone().sub(q), f, mix(STRAW[0], STRAW[1], 0.75)); } }
    p.addScaledVector(dd, L / n * 0.92);
  }
  grain(B, p, dd, g, L * 0.045 * fat, t0 + 0.15); return p;
}
const stalk = (A, B, pts, w, tone, seg = 5) => { // a thin three-sided straw
  const c = new THREE.CatmullRomCurve3(pts), P = c.getPoints(seg), col = mix(STRAW[0], STRAW[1], tone), col2 = mix(STRAW[0], STRAW[1], tone * 0.7); let prev = null;
  for (let i = 0; i <= seg; i++) { const t = c.getTangent(i / seg), s = V3().crossVectors(t, abs(t.y) < 0.95 ? V3(0, 1, 0) : V3(1, 0, 0)).normalize(), q = V3().crossVectors(s, t), N = [0, 1, 2].map(k => s.clone().multiplyScalar(cos(k * TAU / 3)).addScaledVector(q, sin(k * TAU / 3))), R = N.map(e => P[i].clone().addScaledVector(e, w));
    if (prev) for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; B.tri(prev.R[k], R[j], prev.R[j], prev.N[k], N[j], prev.N[j], col2, col, col2); B.tri(prev.R[k], R[k], R[j], prev.N[k], N[k], N[j], col2, col, col); } prev = { R, N }; }
  return c;
};
// the head of a sheaf: stalks spreading from the tie, ears arching out all round; M places it
function sheafHead(A, B, M, h, n, o = {}) {
  const w = (x, y, z) => V3(x, y, z).applyMatrix4(M), N = v => v.clone().transformDirection(M);
  for (let k = 0; k < n; k++) {
    const a = k * 2.39996 + A.R() * 0.4, r = sqrt((k + 0.5) / n), sp = (o.spread ?? 0.36) * r, y1 = h * (0.84 - 0.2 * r * r + 0.05 * A.R()), lean = 0.25 + r * 1.0;
    const b = [cos(a) * 0.07 * r, 0.5, sin(a) * 0.07 * r], m = [cos(a) * sp * 0.42, 0.5 + (y1 - 0.5) * 0.6, sin(a) * sp * 0.42], e = [cos(a) * sp * 0.82, y1, sin(a) * sp * 0.82];
    stalk(A, B, [w(...b), w(...m), w(...e)], 0.0036, 0.35 + 0.35 * A.R(), 3);
    ear(A, B, w(...e), N(V3(cos(a) * lean, 1.05 - r * 0.45, sin(a) * lean).normalize()), (o.ear ?? 0.185) * (0.85 + 0.3 * A.R()), { sag: 0.5 * r + 0.1, fat: 1.12 });
  }
}
// loose straws standing out of a sheaf's foot
function sheafFoot(A, M, n, r0 = 0.27) { for (let k = 0; k < n; k++) { const a = A.R() * TAU, r = r0 * (0.92 + 0.14 * A.R()), y1 = 0.14 + 0.2 * A.R(), k1 = 0.62 + 0.3 * (0.34 - y1), p = V3(cos(a) * r, -0.02 + 0.03 * A.R(), sin(a) * r), q = V3(cos(a) * r0 * k1 * 1.05, y1, sin(a) * r0 * k1 * 1.05), s = V3(-sin(a), 0, cos(a)).multiplyScalar(0.0036); for (const v of [p, q]) v.applyMatrix4(M); s.transformDirection(M).multiplyScalar(0.0036); A.soup.quad(p.clone().sub(s), p.clone().add(s), q.clone().add(s), q.clone().sub(s), mix(STRAW[0], STRAW[1], 0.3 + 0.6 * A.R())); } }

// ------------------------------------------------------------------ poppies, leaves, grass
// a poppy: five ruffled petals, a dark blotched heart, a crown of stamens. n: which way it looks
function poppy(A, p, n, s = 1, open = 0.75) {
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n.clone().normalize()), ph = A.R() * TAU, M = new THREE.Matrix4().compose(p, q, V3(s, s, s));
  for (let k = 0; k < 5; k++) {
    const a0 = ph + k * TAU / 5 * (k < 5 ? 1 : 0), L = 0.058 * (0.92 + 0.16 * A.R()), up = k % 2 ? 0.004 : 0, g = new THREE.PlaneGeometry(1, 1, 5, 3), v = g.attributes.position;
    for (let i = 0; i < v.count; i++) { const u = v.getX(i) * 2, t = v.getY(i) + 0.5, wd = 0.62 * pow(t, 0.62), a = a0 + u * wd * 1.02, r = L * t * (1 - 0.1 * u * u) , ru = 0.011 * t * t * sin(u * 6 + k * 2 + ph); v.setXYZ(i, cos(a) * r, up + r * (1 - open) * 1.1 + 0.022 * t * t * (1 - open) + ru + 0.006 * t, sin(a) * r); }
    g.computeVertexNormals(); A.addThin(g, (w) => { const r = hypot(w.x, w.z) / L; return [r < 0.32 ? '#1a060c' : mix('#7a0814', '#e4283a', 0.2 + 0.65 * r + 0.25 * n3(w.x * 160, 1, w.z * 160)), 0.05]; }, 0); g.applyMatrix4(M);
  }
  const c = lathe([[0.001, 0.004], [0.011, 0.006], [0.013, 0.014], [0.008, 0.019], [0.001, 0.02]], 8); A.add(c, v => mix('#20301a', '#7a8a4a', v.y / 0.02), 0); c.applyMatrix4(M);
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, r = 0.021, b = V3(cos(a) * 0.01, 0.006, sin(a) * 0.01).applyMatrix4(M), e = V3(cos(a) * r, 0.017, sin(a) * r).applyMatrix4(M), t = V3(-sin(a), 0, cos(a)).multiplyScalar(0.0028 * s).applyQuaternion(q); A.soup.tri(b, e.clone().add(t), e.clone().sub(t), '#140a14'); }
}
const stemTo = (A, a, b, r = 0.003, col = '#4a5a2a') => A.add(KIT.wire([a, a.clone().lerp(b, 0.55).add(V3((A.R() - 0.5) * 0.03, 0.02, (A.R() - 0.5) * 0.03)), b], r, col, 0, 4, 3), null);
function budAt(A, a, b, s = 1) { stemTo(A, a, b, 0.0026); A.add(ell(0.013 * s, 0.018 * s, 0.013 * s, 7, 5), v => (v.y > 0.004 ? '#c01c2c' : '#4a5a2a'), 0, [b.x, b.y, b.z]); }
// a cut, many-lobed leaf (poppy, vine) as loose triangles
function lobed(A, o, d, n, L, cols, glow = 0) {
  const s = V3().crossVectors(n, d).normalize(), c = pick(A, cols), c2 = mix(c, '#1a0810', 0.35), mid = o.clone().addScaledVector(d, L * 0.42).addScaledVector(n, L * 0.05);
  for (const [a, l] of [[-2.2, 0.42], [-1.15, 0.66], [0, 0.62], [1.15, 0.66], [2.2, 0.42]]) { const e = mid.clone().addScaledVector(d, cos(a) * L * l).addScaledVector(s, sin(a) * L * l).addScaledVector(n, -L * 0.06), w = L * 0.24, b1 = mid.clone().addScaledVector(d, cos(a + 0.75) * w * 1.25).addScaledVector(s, sin(a + 0.75) * w * 1.25), b2 = mid.clone().addScaledVector(d, cos(a - 0.75) * w * 1.25).addScaledVector(s, sin(a - 0.75) * w * 1.25); A.soup.tri(mid, b1, e, c, glow); A.soup.tri(mid, e, b2, c2, glow); }
  A.soup.tri(o, mid.clone().addScaledVector(s, L * 0.012), mid.clone().addScaledVector(s, -L * 0.012), c2);
}
const REDLEAF = ['#6a1024', '#8a182a', '#4c0c1e', '#74203a', '#5c1630'];
function redPlant(A, x, y, z, s = 1, n = 7) { for (let k = 0; k < n; k++) { const a = k / n * TAU + A.R() * 0.7, r = (0.05 + 0.08 * A.R()) * s, el = 0.15 + 0.5 * A.R(), d = V3(cos(a) * cos(el), sin(el) * 0.4, sin(a) * cos(el)).normalize(), nn = V3(-cos(a) * 0.35, 1, -sin(a) * 0.35).normalize(); lobed(A, V3(x + cos(a) * r * 0.6, y + 0.02 + 0.07 * A.R() * s, z + sin(a) * r * 0.6), d, nn, (0.085 + 0.05 * A.R()) * s, REDLEAF, 0.03); } }
function tuft(A, x, z, h, n, cols = ['#3a4420', '#56602c', '#6a5a2c', '#2e3a1e']) { for (let k = 0; k < n; k++) { const a = A.R() * TAU, r = 0.045 * A.R(), l = h * (0.55 + 0.6 * A.R()), ln = l * (0.25 + 0.6 * A.R()), bx = x + cos(a) * r, bz = z + sin(a) * r, w = 0.0045, c = pick(A, cols), m = V3(bx + cos(a) * ln * 0.35, l * 0.62, bz + sin(a) * ln * 0.35), e = V3(bx + cos(a) * ln, l, bz + sin(a) * ln), s = V3(-sin(a) * w, 0, cos(a) * w), b = V3(bx, -0.03, bz); A.soup.quad(b.clone().sub(s), b.clone().add(s), m.clone().add(s), m.clone().sub(s), mix(c, '#14180c', 0.35)); A.soup.tri(m.clone().sub(s), m.clone().add(s), e, c); } }
function daisy(A, x, y, z, h) { const t = V3(x + (A.R() - 0.5) * 0.05, y + h, z + 0.02 + (A.R() - 0.5) * 0.05), n = V3((A.R() - 0.5) * 0.7, 1, 0.5 * A.R() + 0.1).normalize(), u = V3().crossVectors(n, V3(0, 0, 1)).normalize(), w = V3().crossVectors(n, u); A.soup.tri(V3(x - 0.003, y - 0.03, z), V3(x + 0.003, y - 0.03, z), t, '#4a5a2c'); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, d = u.clone().multiplyScalar(cos(a)).addScaledVector(w, sin(a)), s = V3().crossVectors(n, d).multiplyScalar(0.0075), m = t.clone().addScaledVector(d, 0.018), e = t.clone().addScaledVector(d, 0.033).addScaledVector(n, 0.003); A.soup.quad(t, m.clone().add(s), e, m.clone().sub(s), '#f2e8ea', 0.1); } A.add(new THREE.OctahedronGeometry(0.008, 0), '#e8b040', 0.1, [t.x, t.y, t.z]); }
// standing wheat: a tall stem bowed by its ear, a couple of blades
function fieldWheat(A, B, x, z, h, a, bend) {
  const d = V3(cos(a), 0, sin(a)), b = V3(x, -0.04, z), m = V3(x + d.x * bend * 0.18, h * 0.6, z + d.z * bend * 0.18), k = V3(x + d.x * bend * 0.6, h * 0.96, z + d.z * bend * 0.6), e = V3(x + d.x * bend, h, z + d.z * bend);
  stalk(A, B, [b, m, k, e], 0.0034, 0.3 + 0.3 * A.R(), 6); ear(A, B, e, V3(d.x, -0.12, d.z), 0.2 + 0.05 * A.R(), { sag: 1.5, thin: 1, n: 7, fat: 1.25 });
  for (let l = 0; l < 2; l++) { const y = h * (0.25 + 0.3 * A.R()), q = A.R() * TAU, L = 0.22 + 0.15 * A.R(), p = V3(x, y, z), mm = V3(x + cos(q) * L * 0.5, y + 0.1, z + sin(q) * L * 0.5), ee = V3(x + cos(q) * L, y - 0.03, z + sin(q) * L), s = V3(-sin(q) * 0.006, 0, cos(q) * 0.006), c = mix('#5a4a1c', '#a88a40', A.R()); A.soup.quad(p.clone().sub(s), p.clone().add(s), mm.clone().add(s), mm.clone().sub(s), c); A.soup.tri(mm.clone().sub(s), mm.clone().add(s), ee, c); }
}

// ------------------------------------------------------------------ iron, brass, thread, wax
function chain(A, x, y0, y1, z, s = 1) { const L = 0.052 * s, n = Math.max(1, Math.round((y0 - y1) / L)), st = (y0 - y1) / n; for (let k = 0; k < n; k++) A.add(new THREE.TorusGeometry(0.02 * s, 0.0062 * s, 5, 10), iron, 0.0, [x, y0 - (k + 0.5) * st, z], [0, k % 2 ? PI / 2 : 0.15, 0], [0.8, 1.55, 1]); }
function bell(A, p, s) { A.add(lathe([[0.4, 0], [0.37, 0.05], [0.29, 0.22], [0.25, 0.5], [0.2, 0.66], [0.07, 0.74], [0.001, 0.75]].map(([a, b]) => [a * s, b * s]), 12), brass, 0, [p.x, p.y - 0.86 * s, p.z]); A.add(ell(0.07 * s, 0.07 * s, 0.07 * s, 6, 4), '#3a2010', 0, [p.x, p.y - 0.89 * s, p.z]); A.add(new THREE.TorusGeometry(0.07 * s, 0.022 * s, 4, 8), brass, 0, [p.x, p.y - 0.06 * s, p.z]); }
// a thread sagging from a to b; returns the point at u
function swag(A, a, b, sag, col, r = 0.0055, bells = []) {
  const at = u => { const p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); p.z += 0.02 * sin(u * 9); return p; }, pts = []; for (let i = 0; i <= 8; i++) pts.push(at(i / 8));
  A.add(KIT.wire(pts, r, col, 0.05, 20, 4), null); for (const [u, s, dr] of bells) { const p = at(u), q = V3(p.x, p.y - (dr || 0.03), p.z); A.add(KIT.wire([p, q], 0.0025, GOLDT, 0, 1, 3), null); bell(A, q, s); } return at;
}
// a red cord wound round the beam
function wound(A, x, M, tilt, r = 0.007, col = RED) { const h = M.beam.h / 2 + 0.018, pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, c = cos(a), s = sin(a), k = h / pow(pow(abs(c), 6) + pow(abs(s), 6), 1 / 6); pts.push(V3(x + tilt * c, M.beam.y + c * k, M.beam.z + s * k)); } A.add(KIT.wire(pts, r, v => [mix('#5a0c1a', '#c02a3c', 0.5 + 0.5 * sin((v.x * 3 + v.y + v.z) * 160)), 0.03], 0, 18, 4), null); }
// wax: a candle that has stood burning a long time, thick runs down its sides
function candle(A, x, y, z, h, r, o = {}) { const w = o.wax || WAXL; for (let k = 0; k < (o.runs ?? 3); k++) { const a = (o.face ?? 1.57) + (A.R() - 0.5) * 3.4, l = h * (0.45 + 0.5 * A.R()), rr = r * (0.2 + 0.12 * A.R()), dx = cos(a) * r * 0.95, dz = sin(a) * r * 0.95; A.add(tube([V3(x + dx * 0.8, y + h - r * 0.2, z + dz * 0.8), V3(x + dx * 1.02, y + h - l * 0.5, z + dz * 1.02), V3(x + dx * 1.08, y + h - l, z + dz * 1.08)], u => rr * (0.75 + 0.7 * sst(0.6, 1, u)), 5, 5), v => mix(w[0], w[1], 0.55 + 0.4 * (v.y - y) / h), 0); } const f = KIT.candle(A, x, y, z, h, r, w, { drips: o.drips ?? 3 }); A.flames[A.flames.length - 1] = KIT.flameGeo(f[0], f[1], f[2], 1.05 + r * 9); return f; }
// a wide brass dish with wax pooled in it
function dish(A, x, y, z, R) { A.add(lathe([[0.001, 0.0], [0.62, 0.0], [0.86, 0.1], [0.99, 0.2], [1.02, 0.23], [0.98, 0.235], [0.8, 0.13], [0.55, 0.07], [0.001, 0.06]].map(([a, b]) => [a * R, b * R]), 24), brass, 0, [x, y, z]); A.add(warp(new THREE.CircleGeometry(R * 0.62, 18).rotateX(-PI / 2), v => { const a = atan2(v.x, v.z), k = 1 + 0.16 * sin(a * 3 + x * 9) + 0.08 * sin(a * 7); v.x *= k; v.z *= k; }), v => mix(WAXP[0], WAXP[1], 0.4 + 0.5 * n3(v.x * 30, 1, v.z * 30)), 0, [x, y + R * 0.1, z]); }

// ------------------------------------------------------------------ the fire
function fire(A, x, y, z, r) {
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5, p0 = V3(x + cos(a) * r * 0.86, y + 0.015, z + sin(a) * r * 0.86), p1 = V3(x - cos(a + 0.4) * 0.07, y + 0.085 + 0.015 * (k % 3), z - sin(a + 0.4) * 0.07); KIT.bough(A, [p0, p0.clone().lerp(p1, 0.5).add(V3(0, 0.02, 0)), p1], u => 0.032 * (1 - 0.25 * u), k + 3, 9, 6, { pal: ['#0c0706', '#33201a', '#8a3a1c'], ridges: 3 }); }
  for (let k = 0; k < 70; k++) { const a = A.R() * TAU, q = sqrt(A.R()), d = r * q, s = 0.012 + 0.02 * A.R(), hot = 1 - q; A.add(new THREE.IcosahedronGeometry(s, 0), hot + 0.3 * A.R() > 0.42 ? pick(A, ['#ff5a14', '#ff7a1e', '#ff9a3a', '#e23a0a']) : pick(A, ['#1c1212', '#2e1c18', '#4a2016']), hot > 0.25 ? 0.25 + 0.7 * hot * A.R() : 0, [x + cos(a) * d, y + 0.012 + 0.03 * hot, z + sin(a) * d], [A.R() * 3, A.R() * 3, 0]); }
  // tongues of flame: curling leaves, white-gold at the root, red at the tip
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU * 2.1, d = 0.02 + 0.1 * A.R(), h = (0.16 + 0.17 * A.R()) * (1.25 - d * 4), w = 0.034 + 0.02 * A.R(), g = new THREE.PlaneGeometry(1, 1, 2, 6), v = g.attributes.position, ph = A.R() * 6;
    for (let i = 0; i < v.count; i++) { const u = v.getX(i) * 2, t = v.getY(i) + 0.5, ww = w * pow(sin(PI * min(1, 0.22 + t * 0.78)), 0.8) * (1 - t * 0.35); v.setXYZ(i, u * ww + 0.028 * t * sin(t * 5 + ph), t * h, 0.012 * u * u + 0.02 * t * cos(t * 4 + ph)); }
    g.computeVertexNormals(); A.addThin(g, p => { const t = p.y / h; return [t < 0.45 ? mix('#ffe08a', '#ff9a2a', t / 0.45) : mix('#ff9a2a', '#d03008', (t - 0.45) / 0.55), 1.25 - 0.5 * t]; }, 0, [x + cos(a) * d, y + 0.06, z + sin(a) * d], [0, a * 1.7, 0]); }
  for (const [dx, dz, k] of [[0.02, 0.05, 2.1], [-0.06, 0, 1.7], [0.08, -0.03, 1.6]]) A.flames.push(KIT.flameGeo(x + dx, y + 0.08, z + dz, k));
  for (let k = 0; k < 26; k++) { const h = 0.2 + 1.1 * pow(A.R(), 1.4), a = A.R() * TAU, d = 0.03 + 0.16 * h * A.R(); A.add(new THREE.OctahedronGeometry(0.0035 + 0.003 * A.R(), 0), pick(A, ['#ff9a3a', '#ffb860', '#ff6a1c']), -2.4, [x + cos(a) * d + 0.05 * h, y + 0.2 + h, z + sin(a) * d]); }
}

export function dress(A, M) {
  const top = M.topY, W = new Bag();
  const rimAt = (deg, k) => { const a = (((deg % 72) + 72) % 72) / 5, i = floor(a), f = a - i, R = M.rim; return R[i][k] * (1 - f) + R[i + 1][k] * f; };
  // ---------------------------------------------------------------- the fire in the hollow
  A.sec('hearth');
  fire(A, M.fire.x, M.fire.y, M.fire.z, M.fire.r - 0.12); A.smokes.push(KIT.smokeGeo(M.fire.x + 0.02, top + 0.35, M.fire.z, A.R, 1.6, 0.03));

  // ---------------------------------------------------------------- the sheaves
  A.sec('sheaves');
  const mat = (x, y, z, yaw, s) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(s, s, s));
  const m1 = mat(M.sheaf.x, 0.03, M.sheaf.z, 0, 1), m2 = mat(M.sheafT.x, top, M.sheafT.z, 0.7, M.sheafT.s);
  sheafHead(A, W, m1, 1.08, 46, { spread: 0.42, ear: 0.2 }); sheafFoot(A, m1, 34);
  sheafHead(A, W, m2, 1.12, 46, { spread: 0.46, ear: 0.2 }); sheafFoot(A, m2, 20);
  // the sheaf laid on the stone, its ears towards the front
  { const L = M.lying, f = V3(-0.62, 0.0, 0.78), s = V3(0.78, 0, 0.62), c = V3(L.x, top + 0.075, L.z);
    for (let k = 0; k < 24; k++) { const u = (k / 23 - 0.5) * 2, h = A.R(), b = c.clone().addScaledVector(s, u * 0.05).add(V3(0, 0.03 * (h - 0.5), 0)), e = c.clone().addScaledVector(f, 0.2 + 0.1 * (1 - abs(u)) + 0.05 * A.R()).addScaledVector(s, u * 0.16); e.y = top + 0.022 + 0.085 * h; stalk(A, W, [b, b.clone().lerp(e, 0.5).add(V3(0, 0.012, 0)), e], 0.003, 0.35 + 0.35 * A.R(), 2); ear(A, W, e, f.clone().addScaledVector(s, u * 0.55).add(V3(0, 0.02 + 0.1 * h, 0)), 0.15 + 0.03 * A.R(), { sag: 0.12 }); }
    for (let k = 0; k < 30; k++) { const u = (A.R() - 0.5) * 2, b = c.clone().addScaledVector(f, -0.2).addScaledVector(s, u * 0.085); b.y = top + 0.02 + 0.1 * A.R(); const e = b.clone().addScaledVector(f, -0.14 - 0.08 * A.R()).addScaledVector(s, u * 0.06), t = V3(0, 0.0032, 0); A.soup.quad(b.clone().sub(t), b.clone().add(t), e.clone().add(t), e.clone().sub(t), mix(STRAW[0], STRAW[1], 0.3 + 0.6 * A.R())); } }

  // ---------------------------------------------------------------- the straw figure: its crown of ears, skirt hem, hands
  A.sec('figure');
  { const D = M.doll, m = mat(D.x, top, D.z, D.yaw, 1), w = (x, y, z) => V3(x, y, z).applyMatrix4(m), N = v => v.transformDirection(m);
    for (let k = 0; k < 58; k++) { const a = k * 2.39996, r = sqrt((k + 0.5) / 58), b = w(cos(a) * 0.085 * r, 0.765 + 0.03 * (1 - r), sin(a) * 0.085 * r), d = N(V3(cos(a) * r * 1.5, 1.05 - 0.55 * r * r, sin(a) * r * 1.5).normalize()), e = b.clone().addScaledVector(d, 0.1 + 0.06 * A.R()); stalk(A, W, [b, b.clone().lerp(e, 0.5), e], 0.0032, 0.45 + 0.35 * A.R(), 1); ear(A, W, e, d, 0.085 + 0.025 * A.R(), { n: 4, sag: 0.1, thin: k % 2, bald: k % 3 === 0 }); }
    // the skirt: loose straws over the woven cone, a row of ears round its hem, red cords falling down it
    for (let k = 0; k < 110; k++) { const a = A.R() * TAU, u0 = 0.35 * A.R(), u1 = u0 + 0.35 + 0.35 * A.R(), P = u => { const q = min(1.08, u); return w(cos(a) * (0.108 + 0.315 * pow(q, 1.12)), 0.33 - 0.315 * min(1, q) + 0.012, sin(a) * (0.108 + 0.315 * pow(q, 1.12))); }, p = P(u0), q = P(u1), t = V3(-sin(a), 0, cos(a)).transformDirection(m).multiplyScalar(0.0038); A.soup.quad(p.clone().sub(t), p.clone().add(t), q.clone().add(t), q.clone().sub(t), mix(STRAW[0], STRAW[1], 0.35 + 0.65 * A.R())); }
    for (let k = 0; k < 30; k++) { const a = (k + 0.6 * A.R()) / 30 * TAU, r = 0.3 + 0.05 * A.R(); ear(A, W, w(cos(a) * r, 0.125 - (r - 0.3) * 0.9, sin(a) * r), N(V3(cos(a), -0.72, sin(a)).normalize()), 0.105, { n: 4, sag: -0.2, thin: 1 }); }
    for (const a of [1.0, 1.35, 1.75, 2.15, 0.6]) { const pts = []; for (let i = 0; i <= 5; i++) { const u = i / 5 * 0.8, r = 0.118 + 0.315 * pow(u, 1.12); pts.push(w(cos(a + 0.05 * sin(u * 9)) * r, 0.345 - 0.315 * u, sin(a + 0.05 * sin(u * 9)) * r)); } A.add(KIT.wire(pts, 0.0042, RED, 0.04, 8, 4), null); }
    // hands: straws splayed where the arms are bound off
    for (const sd of [-1, 1]) { const yaw = sd > 0 ? -0.25 : 0.25, hx = sd * 0.335, p = w(hx * cos(yaw), 0.18, 0.015 - hx * sin(yaw)), d0 = N(V3(sd * 0.62, -0.78, 0.18)); for (let k = 0; k < 16; k++) { const d = d0.clone().add(V3((A.R() - 0.5) * 0.7, (A.R() - 0.5) * 0.3, (A.R() - 0.5) * 0.7)).normalize(), e = p.clone().addScaledVector(d, 0.09 + 0.07 * A.R()), t = V3().crossVectors(d, V3(0, 1, 0)).normalize().multiplyScalar(0.0034); e.y = max(e.y, top + 0.006); A.soup.quad(p.clone().sub(t), p.clone().add(t), e.clone().add(t), e.clone().sub(t), mix(STRAW[0], STRAW[1], 0.35 + 0.6 * A.R())); } }
  }

  // ---------------------------------------------------------------- the table: poppies in the vase, candles, petals, chaff
  A.sec('table');
  { const V = M.vase, b = V3(V.x, top + 0.28, V.z), heads = [[-0.15, 0.2, 0.1, 1.15], [0.0, 0.17, 0.17, 1.2], [0.15, 0.22, 0.1, 1.1], [-0.06, 0.33, 0.06, 1.15], [0.1, 0.35, 0.0, 1.1], [-0.2, 0.31, -0.02, 1.0], [0.21, 0.33, -0.02, 0.95], [0.02, 0.27, -0.12, 1.0]];
    for (const [x, y, z, s] of heads) { const p = V3(V.x + x, top + 0.31 + y * 0.92, V.z + z), n = V3(x * 2.4 + 0.1 * (A.R() - 0.5), 0.55, z * 2.4 + 0.55).normalize(); stemTo(A, b, p.clone().addScaledVector(n, -0.01), 0.0034); poppy(A, p, n, s * 1.32, 0.62 + 0.2 * A.R()); }
    for (const [x, y, z] of [[-0.12, 0.44, 0.0], [0.06, 0.47, -0.04], [0.22, 0.44, 0.05]]) budAt(A, b, V3(V.x + x, top + 0.31 + y * 0.9, V.z + z), 1.1);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + 0.2, d = V3(cos(a), -0.05 + 0.3 * A.R(), sin(a)).normalize(); lobed(A, V3(V.x + cos(a) * 0.06, top + 0.3, V.z + sin(a) * 0.06), d, V3(0, 1, 0), 0.13, ['#5a6a2c', '#6a7434', '#46542a']); } }
  // candles, where he set them: two each side at the rim, a group behind the fire, a pair by the figure
  { const dishT = (x, z, r) => A.add(lathe([[0.001, 0], [r * 0.9, 0], [r, 0.012], [r * 0.95, 0.016], [r * 0.8, 0.006], [0.001, 0.006]], 20), brass, 0, [x, top, z]);
    dishT(-1.47, -0.16, 0.13); candle(A, -1.51, top + 0.006, -0.12, 0.16, 0.043); candle(A, -1.42, top + 0.006, -0.21, 0.25, 0.04);
    dishT(1.5, -0.08, 0.13); candle(A, 1.47, top + 0.006, -0.06, 0.25, 0.043); candle(A, 1.56, top + 0.006, -0.13, 0.14, 0.036);
    candle(A, -0.17, top, -1.24, 0.17, 0.04); candle(A, -0.04, top, -1.34, 0.27, 0.047); candle(A, 0.07, top, -1.23, 0.06, 0.02, { runs: 0 });
    candle(A, 0.62, top, -1.12, 0.15, 0.036); candle(A, 0.74, top, -1.2, 0.25, 0.04); }
  // one poppy laid by the apples, petals and grain shed over the stone
  poppy(A, V3(-1.18, top + 0.02, 0.63), V3(-0.15, 0.8, 0.6), 1.35, 0.8);
  const PET = ['#7a0a16', '#b01828', '#d42c3c', '#8a1020'], flat = (x, y, z, s) => { const a = A.R() * TAU, u = V3(cos(a) * s, 0.004, sin(a) * s), w = V3(-sin(a) * s * 0.7, 0.007 * A.R(), cos(a) * s * 0.7), c = V3(x, y, z), k = pick(A, PET); A.soup.quad(c.clone().sub(u), c.clone().add(w), c.clone().add(u), c.clone().sub(w), k, 0.04); };
  for (const [x, z, n, r] of [[1.22, 1.0, 9, 0.16], [0.98, 0.98, 5, 0.1], [0.62, -0.1, 7, 0.22], [1.45, 0.2, 5, 0.12], [-0.45, 0.35, 5, 0.18], [-0.1, 0.15, 4, 0.2]]) for (let k = 0; k < n; k++) flat(x + (A.R() - 0.5) * 2 * r, top + 0.004, z + (A.R() - 0.5) * 2 * r, 0.014 + 0.012 * A.R());
  for (let k = 0; k < 46; k++) { const s = k % 2 ? [-0.62, 0.42] : [1.1, 0.62], x = s[0] + (A.R() - 0.5) * 0.7, z = s[1] + (A.R() - 0.5) * 0.5, a = A.R() * TAU; if (hypot(x, z) > 1.6) continue; grain(W, V3(x, top + 0.006, z), V3(cos(a), 0.05, sin(a)), 0.02, 0.0045, 0.6 + 0.3 * A.R()); }
  for (const [x, z, a] of [[-0.42, 0.42, 0.4], [-0.5, 0.56, -0.2]]) ear(A, W, V3(x, top + 0.014, z), V3(cos(a), 0.02, sin(a)), 0.15, { sag: 0 });
  // the apples' stalks
  for (const [x, z, r] of M.apples) A.add(new THREE.CylinderGeometry(0.0028, 0.0022, 0.03, 5), '#3a2414', 0, [x + 0.004, top + r * 1.72, z + 0.008], [0.35, 0, 0.2]);

  // ---------------------------------------------------------------- lilac wax, run over the millstone's edge on the right
  A.sec('wax');
  { const a0 = 25, a1 = 58, N = 66, prof = [], wax = (v) => mix(WAXP[0], WAXP[1], 0.35 + 0.45 * n3(v.x * 16, v.y * 9, v.z * 16) + 0.3 * sst(0.9, 1.02, v.y)), len = d => { const q = (d - a0) / (a1 - a0), e = pow(sin(q * PI), 0.35); return e * (0.03 + 0.14 * pow(abs(n3(d * 0.42, 3, 1)), 0.8) + 0.13 * max(0, sin(d * 2.1)) + 0.08 * max(0, sin(d * 3.7 + 1))); }, inn = d => pow(sin((d - a0) / (a1 - a0) * PI), 0.5) * (0.07 + 0.07 * (0.5 + 0.5 * sin(d * 0.9)) + 0.04 * sin(d * 1.7));
    for (let i = 0; i <= N; i++) { const d = a0 + (a1 - a0) * i / N, a = d * DEG, L = len(d), th = 0.006 + 0.012 * max(0, sin(d * 2.1)), P = (r, y) => V3(sin(a) * r, y, cos(a) * r), rt = rimAt(d, 1) + 0.012, rm = rimAt(d, 2) + 0.012; prof.push([P(rt - 0.05 - inn(d), top - 0.004), P(rt - 0.04 - inn(d) * 0.8, top + 0.006 + th * 0.3), P(rt - 0.03, top + 0.007 + th * 0.4), P(rt + th * 0.6, top - 0.03), P(rt + (rm - rt) * min(1, L / 0.14) + th, top - 0.03 - L * 0.55), P(rt + (rm - rt) * min(1, L / 0.14) + th * 0.4 - 0.004, top - 0.035 - L)]); }
    const g = new THREE.BufferGeometry(), pos = [], idx = [], K = 6; for (const r of prof) for (const p of r) pos.push(p.x, p.y, p.z); for (let i = 0; i < N; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + K; idx.push(a, a + 1, b, b, a + 1, b + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); A.addThin(g, wax, 0.02);
    for (let k = 0; k < 24; k++) { const d = a0 + 1.5 + (a1 - a0 - 3) * (k + 0.8 * A.R()) / 24, a = d * DEG, L = min(0.52, len(d) * (0.8 + 0.4 * A.R()) + (k % 4 === 0 ? 0.26 : 0.09) * A.R()), P = (r, y) => V3(sin(a) * r, y, cos(a) * r), rr = 0.007 + 0.008 * A.R(), r1 = rimAt(d, 1) + 0.016, r2 = rimAt(d, 2) + 0.018, r3 = rimAt(d, 3) + 0.012; A.add(tube([P(r1 - 0.035, top - 0.012), P(r1, top - 0.045), P(L < 0.16 ? r1 + (r2 - r1) * L / 0.16 : r2, top - 0.05 - L * 0.5), P(L < 0.16 ? r1 + (r2 - r1) * L / 0.16 : r2 + (r3 - r2) * min(1, (L - 0.16) / 0.12), top - 0.05 - L)], u => rr * (0.8 + 0.75 * sst(0.72, 0.95, u) * (1 - 0.6 * sst(0.96, 1, u))), 7, 5), wax, 0.02); } }

  // ---------------------------------------------------------------- the frame: bolts, bands, chains, threads and bells
  A.sec('frame');
  { const BE = M.beam, PO = M.post, zf = BE.z + BE.h / 2;
    for (const sd of [-1, 1]) {
      for (const [x, y, z] of [[PO.x, BE.y, zf + 0.004], [PO.x, 1.9, PO.z + PO.w / 2 + 0.004], [PO.x, 0.9, PO.z + PO.w / 2 + 0.004]]) A.add(ell(0.034, 0.034, 0.018, 10, 6), iron, 0, [sd * x, y, z]);
      for (const y of [BE.y, 1.9, 0.9]) A.add(ell(0.034, 0.034, 0.018, 8, 5), iron, 0, [sd * PO.x, y, PO.z - PO.w / 2 - 0.004]);
    }
    // an iron strap and hook for each sickle, a run of chain, the ring it hangs from
    M.sickles.forEach(([x, y], i) => { const z = zf + 0.03 + (i % 2) * 0.06, y0 = BE.y - 0.06; A.add(new THREE.BoxGeometry(0.034, 0.17, 0.01), iron, 0, [x, BE.y + 0.0, zf + 0.012]); A.add(KIT.wire([V3(x, y0, zf + 0.01), V3(x, y0 - 0.045, zf + 0.02), V3(x, y0 - 0.055, z + 0.02), V3(x, y0 - 0.02, z + 0.04)], 0.009, iron, 0, 8, 5), null); chain(A, x, y0 - 0.04, y + 0.045, z, 1.05); A.add(new THREE.TorusGeometry(0.027, 0.0075, 5, 14), iron, 0, [x + (i < 2 ? 0.03 : -0.03), y + 0.022, z]); });
    // red cord wound over the beam and the drapes, ends hanging
    for (const [x, t] of [[-1.62, 0.05], [-1.56, -0.04], [-1.3, 0.05], [-0.98, 0.04], [-0.5, -0.05], [-0.46, 0.04], [0.42, 0.05], [0.9, -0.04], [1.3, 0.05], [1.58, -0.04], [1.64, 0.05]]) wound(A, x, M, t);
    for (const sd of [-1, 1]) for (const [x, q] of [[1.33, 0.05], [1.47, -0.07], [1.6, 0.04]]) { const h = BE.h / 2 + 0.03, pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, c = cos(a), s = sin(a), k = h / pow(pow(abs(c), 6) + pow(abs(s), 6), 1 / 6); pts.push(V3(sd * (x + q * c), BE.y + c * k - 0.012, BE.z + s * k)); } A.add(tube(pts, u => 0.03 + 0.012 * sin(u * 31 + x * 20), 20, 6), v => mix('#3a0612', '#9c1a30', 0.45 + 0.5 * sin((v.x * 2 + v.y * 0.6 + v.z * 0.6) * 70)), 0); } // the cloth bunched and tied round the beam
    const p = (x, y, dz = 0.05) => V3(x, y, zf + dz);
    swag(A, p(-1.32, 2.56), p(1.34, 2.56), 0.44, '#b0202f', 0.0075, [[0.2, 0.085], [0.33, 0.1], [0.62, 0.1], [0.74, 0.09]]);
    swag(A, p(-1.28, 2.5), p(1.25, 2.52), 0.3, '#8a1626', 0.005, [[0.12, 0.08, 0.05], [0.45, 0.085], [0.84, 0.095, 0.05]]);
    swag(A, p(-0.95, 2.4, 0.09), p(1.0, 2.4, 0.09), 0.2, GOLDT, 0.004, [[0.3, 0.07, 0.08], [0.68, 0.075, 0.05]]);
    swag(A, p(-1.3, 2.62), p(-0.42, 2.58), 0.16, '#a81c2c', 0.006); swag(A, p(0.4, 2.6), p(1.32, 2.62), 0.15, '#a81c2c', 0.006); swag(A, p(-0.45, 2.62), p(0.4, 2.62), 0.08, '#8a1626', 0.005);
    for (const [x, l] of [[-1.24, 0.75], [-1.2, 0.55], [1.22, 0.8], [1.17, 0.5], [-1.66, 0.6], [1.68, 0.55]]) A.add(KIT.wire([p(x, 2.5), p(x + 0.02, 2.5 - l * 0.5, 0.06), p(x - 0.01, 2.5 - l, 0.05)], 0.005, RED, 0.03, 6, 4), null);
    // where the scythes cross: a lashing of cord
    for (const [t, y] of [[0.75, 0.0], [-0.75, 0.0], [0.75, 0.03], [-0.75, 0.03]]) A.add(new THREE.TorusGeometry(0.052, 0.008, 5, 14), RED, 0.03, [0, 2.375 + y, M.scy.z + 0.01], [PI / 2 - 0.1, t, 0], [1, 1.5, 1]); }
  // the runner's fringe
  { const [ox, oz] = M.fringeOut, up = V3(0, 0.004, 0); for (const [x, y, z] of M.fringe) for (let k = 0; k < 2; k++) { const l = 0.07 + 0.03 * A.R(), j = (A.R() - 0.5) * 0.012, s = V3(oz * 0.0035, 0, -ox * 0.0035), a = V3(x + j * oz, y, z - j * ox).add(up), b = V3(a.x + ox * 0.006 * A.R() + (A.R() - 0.5) * 0.014, a.y - l, a.z + oz * 0.006 * A.R()); A.soup.quad(a.clone().sub(s), a.clone().add(s), b.clone().add(s), b.clone().sub(s), mix('#4a0814', '#b02036', A.R())); } }

  // ---------------------------------------------------------------- on the flags: the two great dishes of candles
  A.sec('floor');
  { const y = 0.055; dish(A, -0.64, y, 1.57, 0.25); dish(A, 1.02, y, 1.42, 0.25);
    candle(A, -0.56, y + 0.025, 1.5, 0.5, 0.062, { wax: WAXM, runs: 7, drips: 6 }); candle(A, -0.78, y + 0.025, 1.54, 0.3, 0.05); candle(A, -0.63, y + 0.025, 1.72, 0.22, 0.055);
    candle(A, 0.97, y + 0.025, 1.42, 0.5, 0.062, { wax: WAXM, runs: 7, drips: 6 }); candle(A, 1.13, y + 0.025, 1.47, 0.27, 0.056);
    for (const [x, z] of [[-0.5, 1.76], [0.93, 1.66], [-0.45, 1.7]]) A.add(tube([V3(x, y + 0.05, z - 0.03), V3(x, y + 0.04, z), V3(x + 0.004, y - 0.01, z + 0.02)], 0.014, 5, 5), v => mix(WAXP[0], WAXP[1], 0.6), 0); }

  // ---------------------------------------------------------------- what grows between the flags and round them
  A.sec('ground');
  for (const [x, z, s] of [[-0.42, 1.62, 1.1], [-0.95, 1.36, 1.0], [0.66, 1.52, 1.2], [0.78, 1.42, 1.0], [-1.1, 1.5, 1.1], [-1.85, 0.62, 1.1], [1.38, 1.0, 1.0], [-1.3, 2.55, 1.2], [1.35, 2.62, 1.2], [-2.35, 1.75, 1.2], [2.58, 1.42, 1.1], [0.2, 1.46, 0.8], [-2.85, -0.6, 1.1], [2.82, -0.7, 1.1], [1.45, 0.6, 1.0]]) redPlant(A, x, 0.02, z, s, 6);
  for (let k = 0; k < 230; k++) { const u = A.R(), a = A.R() * TAU, r = u < 0.42 ? 1.4 + 0.1 * A.R() : u < 0.6 ? 2.08 + 0.12 * A.R() : 2.95 + 0.6 * A.R(), x = sin(a) * r, z = cos(a) * r; if (z > 2.2 && abs(x) < 0.95) continue; tuft(A, x, z, u < 0.42 ? 0.13 : 0.12 + 0.16 * A.R(), 6); }
  for (const [x, z] of [[-1.98, 0.85], [-2.05, 0.95], [-1.9, 1.05], [-1.2, 1.28], [-1.12, 1.35], [0.36, 1.62], [1.52, 0.98], [1.6, 0.86], [1.7, 0.95], [1.58, 1.08], [1.76, 0.8], [1.46, 1.12], [-2.9, 0.2], [2.85, -0.1], [2.8, 0.85], [-0.2, 1.52], [2.9, 0.5], [-2.7, 1.3], [-1.75, -1.0], [1.4, -2.2], [-1.1, -2.3]]) daisy(A, x, 0.03, z, 0.1 + 0.12 * A.R());
  // poppies in the grass at the front corners
  for (const [x, z, h, s] of [[-2.55, 1.95, 0.42, 1.7], [-2.25, 2.2, 0.3, 1.7], [-2.75, 1.6, 0.36, 1.5], [-2.45, 2.42, 0.2, 1.5], [2.35, 2.15, 0.26, 1.6], [2.6, 1.75, 0.34, 1.4], [-3.0, 1.2, 0.4, 1.4], [2.95, 1.1, 0.36, 1.4]]) { const p = V3(x + 0.02, h, z), n = V3((A.R() - 0.5) * 0.7, 0.75, 0.65).normalize(); stemTo(A, V3(x, -0.03, z), p, 0.004); poppy(A, p, n, s, 0.72); tuft(A, x, z, 0.2, 5); }
  // the standing wheat, left uncut either side and behind, bowed by the wind towards the stone
  for (let k = 0; k < 176; k++) { const sd = k % 2 ? 1 : -1, d = sd * (58 + 84 * pow(A.R(), 1.2)), r = 3.08 + 0.78 * A.R(), x = sin(d * DEG) * r, z = cos(d * DEG) * r, h = 0.72 + 0.42 * A.R(); fieldWheat(A, W, x, z, h, (sd > 0 ? PI : 0) + (A.R() - 0.5) * 0.9 - 0.2, 0.18 + 0.16 * A.R()); }
  for (let k = 0; k < 900; k++) { const sd = k % 2 ? 1 : -1, d = sd * (56 + 96 * pow(A.R(), 1.1)) * DEG, r = 3.03 + 0.9 * A.R(), x = sin(d) * r, z = cos(d) * r, h = 0.3 + 0.5 * A.R(), a = (sd > 0 ? PI : 0) + (A.R() - 0.5) * 2, b = V3(x, -0.05, z), m = V3(x + cos(a) * h * 0.12, h * 0.6, z + sin(a) * h * 0.12), e = V3(x + cos(a) * h * 0.4, h, z + sin(a) * h * 0.4), s = V3(-sin(a) * 0.0055, 0, cos(a) * 0.0055), c = mix('#4a3a1a', '#a08040', A.R()); A.soup.quad(b.clone().sub(s), b.clone().add(s), m.clone().add(s), m.clone().sub(s), mix(c, '#1c180e', 0.35)); A.soup.tri(m.clone().sub(s), m.clone().add(s), e, c); }
  for (const [x, z, h, a] of [[-2.75, 2.1, 0.62, 0.3], [-2.95, 1.85, 0.75, 0.1], [2.8, 2.0, 0.66, 2.7], [2.95, 1.7, 0.78, 3.0], [3.05, 1.45, 0.7, 3.2], [-3.1, 1.5, 0.8, 0.0]]) fieldWheat(A, W, x, z, h, a, 0.26);
  for (let k = 0; k < 60; k++) { const a = A.R() * TAU, r = 1.45 + 1.4 * A.R(), x = sin(a) * r, z = cos(a) * r, q = A.R() * TAU, L = 0.05 + 0.1 * A.R(), y = 0.075; if (k % 3 === 0) flat(x, y, z, 0.016 + 0.01 * A.R()); else A.soup.quad(V3(x, y, z), V3(x + cos(q) * L, y, z + sin(q) * L), V3(x + cos(q) * L + 0.004, y + 0.003, z + sin(q) * L + 0.004), V3(x + 0.004, y + 0.003, z + 0.004), mix(STRAW[0], STRAW[1], A.R())); }
  W.put(A);
}
