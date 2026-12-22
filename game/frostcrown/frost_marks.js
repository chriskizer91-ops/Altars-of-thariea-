// Frostcrown Peaks, step 2: the places, full size, at their spots (frost_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (so every place here is a ruin, as Eleven Altars' lore has them; no
// tents and no people are added: who they are and where they camp is his to say).
//
// Made, as Mirrormere's mere_marks.js makes its places, from Eleven Altars' own models and code, read from its clone at
// build time, each handing its collision shapes to Solids:
//   - the observatory: Eleven Altars has no Frostcrown observatory. Its one ruined observatory is the Starfall
//     Observatory (landmarks.js observatory(): a round stone wall broken in places with tall arched windows, the dome's
//     broken ribs over it, "open to the sky"). Its wall, its broken ribs, its copper plates, its tiled floor with the gold
//     rings and its fallen stones are built here by that code (copied: it is not let out), in Frostcrown's own stone
//     (altars2/regions.js frostcrown: dark #3a5266, light #dcecf6) with snow on what faces up. Its telescope, charts,
//     jars and glowing mushrooms are left out: the great altar stands where the telescope stood (lore: "the great altar
//     in the ruined observatory's dome, open to the sky"). Its doorway faces the ice town
//   - the great altar: Eleven Altars' greatAltar, Frostcrown's own (its stone, its icicles), on the observatory floor,
//     facing the doorway; its dais solid as Mirrormere's (island.js daisSolids). ASLEEP until lit (frost_growth.js)
//   - the orrery's three rings (props/orrery_rings.js, Eleven Altars' own prop "for the Rite of the Frozen Rings"), all
//     three locked in ice, on the snow outside the observatory's doorway: the rite thaws them (frost_rite.js)
//   - the ice town's well: Eleven Altars has no well for Frostcrown either; its lore calls this one the dead Moonwell. Here
//     it is Mirrormere's Pearl Spring (places/baked/spring.baked.js: pale stones round a basin), dry and frozen: its
//     basin dug as there, a skin of dull ice laid in it, without the Pearl Spring's shining water and light
//   - the summit cairn: Mirrormere's lookout cairn (places/baked/cairn.baked.js), its far model solid as there
//   - the hermit's cave: two ice walls at the foot of a rock face (frost_layout.js caveWalls; the land's own kit)
//   - the crevasse bridges: every crevasse piece (kits/bake crevasse) carries a snow bridge across its crack; the kit
//     gives it no collision. Here each bridge is solid (a thin slab under its snow), so it can be walked across
//   - the ice town's houses: frost_town.js (the land's own kinds)
//   - the camp altars' spots (frost_layout.js campSpots): the first levelled, all cleared 8 m round (as Mirrormere)
// Left out on purpose: the Rime Orrery, the beasts and their fights (step 4: its spot is marked, frost_layout.js
// P.orrery), Noi's ship (its model and Noi's are 1.8 MB, over the land's share of the page, and Noi's face must never
// show: Mirrormere leaves its ship out too), any extra light (Home Isle's call 9: every light costs every surface on the
// phone).
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/frost.js';
import * as EPIC from '../shared/epic/altars/frost.js';
import { KIT, kitMaterials, pieceGeometry, pieceInstance } from 'ea/altars.js';
import { tube, lathe, V3 } from 'ea/kit.js';
import { daisSolids } from 'ea/chapter/mirrormere/island.js';
import { placeMesh, Lod } from 'ea/chapter/mirrormere/places/model.js';
import { propGeometry } from 'ea/props/baked.js';
import { shapeGround, keepGrassOff, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import SPRING from 'ea/chapter/mirrormere/places/baked/spring.baked.js';
import CAIRN from 'ea/chapter/mirrormere/places/baked/cairn.baked.js';
import { OrreryRings } from 'ea/props/orrery_rings.js';
import { clearProps } from 'ea/chapter/land.js';
import { U } from 'ea/world.js';
import { campSpots, bridgeSpot, FIRST } from './frost_layout.js';

const { atan2, cos, sin, hypot, PI, abs, floor } = Math;
const TAU = PI * 2;
const QS = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const { hewn, mix, n3, fbm, sst, C, GOLD } = KIT;
const hash = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - floor(s); };      // (landmarks.js hash, copied)

// ---------------------------------------------------------------- Coven's look (Mirrormere's mere_marks.js, copied unchanged)
const GRADE = { sat: 0.35, glow: 0.6, leaf: 0.75 };
function covenMat(lit, side = THREE.FrontSide) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side });
  m.onBeforeCompile = sh => {
    sh.uniforms.uLit = lit;
    sh.vertexShader = 'attribute float glow;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    sh.fragmentShader = 'uniform float uLit;\nvarying float vGlow;\n' + sh.fragmentShader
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
function materials(lit) { const M = kitMaterials(lit); if (!QS.has('eacolours')) { M.solid = covenMat(lit); M.thin = covenMat(lit, THREE.DoubleSide); } return M; }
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
  if (n !== 2) { GRADED.set(m, m); return m; }
  const g = new THREE.ShaderMaterial({ uniforms: m.uniforms, defines: { ...(m.defines || {}) }, vertexShader: m.vertexShader, fragmentShader: fs,
    transparent: m.transparent, depthWrite: m.depthWrite, side: m.side, blending: m.blending });
  g.userData = { ...m.userData, graded: true }; GRADED.set(m, g); return g;
}
function gradeStone(m) {
  if (!m || QS.has('eacolours')) return;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { before(sh, r); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);', 'diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);\n        { vec3 c = diffuseColor.rgb; ' + GRADE_GLSL + ' diffuseColor.rgb = c; }'); };
  m.customProgramCacheKey = () => key + 'Coven';
}

// ---------------------------------------------------------------- the cheaper copies (mere_marks.js, copied unchanged)
export const LOD = { err: [0.03, 0.1, 0.3], px: { phone: 520, laptop: 800, ultra: 1200 } };
function simpler(g, err, prune = true) {
  const S = typeof window !== 'undefined' && window.MeshoptSimplifier; if (!g || !S || !S.supported) return g;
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
const triCount = (g) => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0);
function simplerPiece(G, err, k) {
  const out = { solid: simpler(G.solid, err), thin: simpler(G.thin, err, false), galaxy: simpler(G.galaxy, err), flames: k === 0 ? G.flames : null, smoke: null,
    painted: k === 0 ? G.painted : null, skull: k === 0 ? G.skull : null, spins: G.spins.map(s => ({ ...s, geo: simpler(s.geo, err) })).filter(s => s.geo) };
  out.tris = ['solid', 'thin', 'galaxy', 'flames', 'painted'].reduce((t, q) => t + triCount(out[q]), 0) + out.spins.reduce((t, s) => t + triCount(s.geo), 0);
  return out;
}

// ---------------------------------------------------------------- the observatory (Eleven Altars' landmarks.js observatory(), copied)
// Frostcrown's stone (altars2/regions.js frostcrown), snow lying on what faces up
const FROST = ['#3a5266', '#dcecf6'], SNOW = ['#c9d6e6', '#f2f6fb'];
const frostCol = (seed = 0, snow = 0.85) => (v, n) => {
  const c = mix(FROST[0], FROST[1], 0.32 + 0.5 * fbm(v.x * 1.7 + seed, v.y * 1.7, v.z * 1.7) + 0.1 * n.y);
  const s = sst(0.45, 0.85, n.y) * sst(-0.3, 0.2, fbm(v.x * 2.6 + 7 + seed, v.y * 2.6, v.z * 2.6)) * snow;
  return s > 0.01 ? c.lerp(mix(SNOW[0], SNOW[1], 0.5 + 0.5 * n3(v.x * 9, v.y * 9, v.z * 9)), s) : c;
};
// Eleven Altars' collision shapes for a kit piece (landmarks.js Col, copied)
class Col {
  constructor() { this.list = []; }
  box(w, h, d, p, r = [0, 0, 0]) { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(new THREE.Matrix4().compose(V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V3(1, 1, 1))); this.list.push(g); }
  geo(g) { this.list.push(g); }
  into(solids, pos, rotY = 0) { const m = new THREE.Matrix4().compose(V3(...pos), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), rotY), V3(1, 1, 1)); for (const g of this.list) { const c = g.clone(); c.applyMatrix4(m); solids.add(c); } }
}
export const OBS = { R: 7.5, Hw: 4.6, door: [33, 34] };
// the doorway's way out, in the piece's own frame (its middle between wall stones 33 and 34)
export const DOOR_A = (OBS.door[0] + OBS.door[1]) / 2 / 36 * TAU;
function observatory(A, K) {
  const R = OBS.R, Hw = OBS.Hw, Rn = A.R;
  // floor of tiles with the gold rings (its zodiac ring, as there), the tiles in Frostcrown's stone
  A.add(new THREE.CircleGeometry(R + 0.4, 96).rotateX(-PI / 2), v => { const r = hypot(v.x, v.z), a = atan2(v.z, v.x); if (abs(r - 5.2) < 0.06 || abs(r - 3.0) < 0.05) return [GOLD, -0.4]; if (r > 3 && r < 5.2 && abs(sin(a * 6)) > 0.985) return [GOLD, -0.4];
    return mix('#2e4256', '#6f8aa2', 0.3 + 0.4 * hash(floor(v.x / 0.8), floor(v.z / 0.8))).lerp(C(SNOW[1]), 0.45 * sst(0.45, 0.8, n3(v.x * 0.4, 0, v.z * 0.4)) * sst(4.5, 7.2, r)); }, 0, [0, 0.06, 0]);
  { const c = new THREE.CircleGeometry(R + 0.4, 24).rotateX(-PI / 2); c.translate(0, 0.06, 0); K.geo(c); }
  // the round wall, broken in places, with tall arched windows
  for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, broken = [5, 6, 7, 19, 20, 28].includes(k), h = broken ? 0.6 + Rn() * 1.6 : Hw, win = k % 6 === 2 && !broken, p = [cos(a) * R, h / 2, sin(a) * R];
    if (OBS.door.includes(k)) continue; // the doorway
    if (win) { A.add(hewn(0.9, 1.0, 1.34, { seed: k, chamfer: 0.08 }), frostCol(k), 0, [p[0], 0.5, p[2]], [0, -a, 0]); A.add(hewn(0.9, 0.9, 1.34, { seed: k + 9, chamfer: 0.08 }), frostCol(k), 0, [p[0], Hw - 0.45, p[2]], [0, -a, 0]); K.box(0.9, Hw, 1.34, [p[0], Hw / 2, p[2]], [0, -a, 0]); continue; }
    A.add(hewn(0.9, h, 1.34, { seed: k, chamfer: 0.08, rough: 0.03 }), frostCol(k, broken ? 1 : 0.85), 0, p, [0, -a, 0]); K.box(0.9, h, 1.34, p, [0, -a, 0]); }
  A.add(new THREE.TorusGeometry(R, 0.18, 6, 96, TAU * 0.62).rotateX(PI / 2), frostCol(2), 0, [0, Hw + 0.1, 0], [0, 0.5, 0]);
  // the dome's broken ribs, a few green copper plates still clinging
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, broken = k % 4 === 1, n = broken ? 5 : 10, pts = []; for (let i = 0; i <= n; i++) { const t = i / 10 * PI / 2; pts.push(V3(cos(a) * R * cos(t), Hw + R * 0.85 * sin(t), sin(a) * R * cos(t))); }
    A.add(tube(pts, 0.13, n * 4, 6), () => mix('#5a4a3a', '#8a7a5a', 0.5), 0); }
  for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 12 * TAU + 0.1, g = new THREE.SphereGeometry(R, 26, 22, a - 0.25, 0.5, 0.25 + k * 0.08, 0.45);
    // old copper, dented, brown where the green has worn, seamed, its edge torn, snow caught on it (as Home Isle's)
    { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = (i % 27) / 26, w = Math.floor(i / 27) / 22, e = Math.min(u, 1 - u, 1 - w), q = 1 + 0.014 * fbm(P.getX(i) * 1.6, P.getY(i) * 1.6, P.getZ(i) * 1.6 + k) + 0.02 * sst(0.1, 0, e) * n3(u * 3, w * 3, k); P.setXYZ(i, P.getX(i) * q, P.getY(i) * q - (1 - sst(0, 0.2, 1 - w)) * (0.28 * n3(u * 4, k, 1) + 0.12 * n3(u * 13, k, 2)), P.getZ(i) * q); } g.computeVertexNormals(); }
    A.addThin(g, v => { const t = atan2(v.z, v.x) * 12 / TAU * 4, seam = abs(t - Math.round(t)) < 0.06, c = mix('#2f6a62', '#86c2b4', 0.45 + 0.55 * n3(v.x * 3.1, v.y * 1.3, v.z * 3.1)).lerp(C('#4e3524'), 0.75 * sst(0.05, 0.55, fbm(v.x * 1.4, v.y * 1.4, v.z * 1.4 + 9))); if (seam) c.lerp(C('#24392f'), 0.7); return c.lerp(C(SNOW[1]), 0.8 * sst(0.5, 0.9, fbm(v.x * 0.9, v.y * 0.9, v.z * 0.9 + 4) + (v.y / R) * 0.5)); }, 0, [0, Hw - 0.2, 0], [0, 0, 0], [1, 0.85, 1]); }
  // fallen stones round it
  for (let k = 0; k < 14; k++) { const a = Rn() * TAU, r = R + 1 + Rn() * 6; A.add(hewn(0.7 + Rn() * 0.5, 0.5 + Rn() * 0.4, 1.0 + Rn() * 0.4, { seed: 200 + k, chamfer: 0.08, rough: 0.04 }), frostCol(k, 1), 0, [cos(a) * r, 0.2, sin(a) * r], [Rn() * 0.4, Rn() * 3, Rn() * 0.4]); }
}
void lathe;

// ---------------------------------------------------------------- the places
export const RING = { out: 12.5 };       // the orrery's rings: this far from the observatory's middle, out through its doorway
const NAMES = { observatory: 'The observatory', altar: 'The great altar', rings: "The orrery's frozen rings", well: "The ice town's well", cairn: 'The summit cairn', cave: "The hermit's cave", bridges: 'The crevasse bridges' };

export class FrostMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.lods = []; this.off = false; this.force = null; this.phone = preset === 'phone';
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;
  }
  async build(progress = async () => {}) {
    if (typeof window !== 'undefined' && window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = W.P;
    await progress('Raising the observatory', 0.9);
    this.observatory(P.observatory, P.town);
    this.altar(this.O);
    this.rings(this.O);
    await progress('The well, the cairn and the cave', 0.92);
    this.well(P.well);
    this.cairn(P.cairn);
    this.cave(P.cave);
    this.bridges();
    // the camp altars' spots (frost_layout.js), the first levelled (Mirrormere's rule: 3.5 m round, eased out to 7 m, to
    // its middle's height) and every one cleared of drifts and ice 8 m round (Eleven Altars' own clearing for lesser altars)
    this.camps = campSpots(W, P);
    { const f = this.camps.spots[0]; if (f) { const y = W.h(f.x, f.z); this.firstCampCells = shapeGround(W, U, f.x, f.z, 8, (x, z, h) => y + (h - y) * smooth(FIRST.flatR, 7, hypot(x - f.x, z - f.z))); f.y = y; f.levelledTo = +y.toFixed(2); } }
    const loose = Object.keys(W.kinds || {}).filter(k => !/^ruin/.test(k));
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), loose);
    this.placeCleared = clearProps(W, [{ x: this.O.x, z: this.O.z, r: OBS.R + 9 }, { x: this.ringAt.x, z: this.ringAt.z, r: 4 }], loose);
    W.dirtyKinds = true;
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + (it.tris || 0), 0);
  }
  // the observatory: on its levelled site (the region levels each site to its height out to its size), its doorway
  // turned to the ice town
  observatory(o, town) {
    const W = this.world, gy = W.h(o.x, o.z), toTown = atan2(town.x - o.x, town.z - o.z);
    // the doorway's own yaw in the piece (x = cos a, z = sin a) and the turn that points it at the town
    const doorYaw = atan2(cos(DOOR_A), sin(DOOR_A)), rot = toTown - doorYaw;
    const lit = { value: 0 }, M = this.obsMats = materials(lit), K = new Col(), G = pieceGeometry(A => observatory(A, K), 64);
    // (it is about 230 thousand triangles near: Home Isle's cheaper copies, as the great altar's, swapped by distance)
    const levels = [G]; if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin']) fixNormals(L[q]);
    const insts = levels.map(L => pieceInstance(L, M)), inst = { grp: new THREE.Group() };
    insts.forEach((ins, k) => { ins.grp.visible = k === 0; inst.grp.add(ins.grp); });
    inst.grp.position.set(o.x, gy, o.z); inst.grp.rotation.y = rot; this.scene.add(inst.grp);
    K.into(this.solids, [o.x, gy, o.z], rot);
    keepGrassOff(W, U, o.x, o.z, OBS.R + 3, (x, z) => smooth(OBS.R + 0.6, OBS.R + 2, hypot(x - o.x, z - o.z)));
    this.O = { x: o.x, z: o.z, y: gy, rot, face: toTown, base: gy + 0.06, door: { x: o.x + sin(toTown) * OBS.R, z: o.z + cos(toTown) * OBS.R } };
    this.obs = { grp: inst.grp, tris: G.tris, insts, levels, shown: 0, lodTris: levels.slice(1).map(L => L.tris) };
    this.list.push({ name: NAMES.observatory, kind: 'observatory', x: o.x, z: o.z, grp: inst.grp, tris: G.tris });
  }
  // the great altar in the observatory's middle, facing the doorway (Frostcrown's own: altars2 region 'frostcrown')
  altar(I) {
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'frostcrown', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(this.world, I.x, I.base, I.z, I.face) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(I.x, I.base, I.z); A.grp.rotation.y = I.face; this.scene.add(A.grp);
    // its steps, its table and its pillars are solid (epic/altars/frost.js GAME.solids)
    greatSolids(this.solids, A, I.x, I.base, I.z, I.face);
    A.update(0, 0);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: I.x, z: I.z, y: I.base, face: I.face, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: NAMES.altar, kind: 'altar', x: I.x, z: I.z, grp: A.grp, tris: A.tris, great: true });
  }
  // the orrery's three rings, locked in their ice, on the snow out through the doorway (the rite's place)
  rings(I) {
    const W = this.world, x = I.x + sin(I.face) * RING.out, z = I.z + cos(I.face) * RING.out, y = W.h(x, z);
    shapeGround(W, U, x, z, 6, (px, pz, h) => y + (h - y) * smooth(2.2, 5, hypot(px - x, pz - z)));
    keepGrassOff(W, U, x, z, 4, (px, pz) => smooth(2.0, 3.0, hypot(px - x, pz - z)));
    const O = this.orrery = new OrreryRings({});
    O.root.position.set(x, y, z); O.root.rotation.y = I.face + PI; this.scene.add(O.root); O.update(0);
    this.grade(O.root);
    // its post: a solid round the rings (so the witches walk round them, not through)
    { const g = new THREE.CylinderGeometry(1.25, 1.25, 2.8, 12); g.translate(x, y + 1.4, z); this.solids.add(g); }
    this.ringAt = { x, y, z };
    this.list.push({ name: NAMES.rings, kind: 'rings', x, z, grp: O.root, tris: O.tris || 0 });
  }
  // a baked place's near and far models at one spot (Mirrormere's Landmarks.lod and solidOf)
  lod(grp, D, group, at, swap, mat = {}) {
    const near = placeMesh(D, group, 0, mat), far = placeMesh(D, group, 1, mat), L = new Lod(near, far, at, swap * (this.phone ? 0.7 : 1));
    grp.add(L.grp); this.lods.push(L); return L;
  }
  solidOf(D, group, M) { const g = propGeometry(D, group, 1); if (!g) return; const c = g.clone(); c.applyMatrix4(M); this.solids.add(c); }
  // the dead well: the Pearl Spring's stones round a dug basin, a skin of dull ice in it (no water, no light)
  well(Pw) {
    if (!Pw) return; const W = this.world, y = W.h(Pw.x, Pw.z);
    shapeGround(W, U, Pw.x, Pw.z, 4.5, (x, z, h) => { const d = hypot(x - Pw.x, z - Pw.z); return d < 2.5 ? Math.min(h, y - 0.62) : d < 3.3 ? Math.min(h, y - 0.62 + 0.62 * smooth(2.5, 3.3, d)) : h; });
    keepGrassOff(W, U, Pw.x, Pw.z, 5, (x, z) => smooth(3.0, 3.8, hypot(x - Pw.x, z - Pw.z)));
    const grp = new THREE.Group(); grp.position.set(Pw.x, y, Pw.z); grp.rotation.y = 0.9; this.scene.add(grp); grp.updateMatrixWorld(true);
    const L = this.lod(grp, SPRING, 'body', { x: Pw.x, z: Pw.z }, 45);
    this.grade(grp);
    const ice = new THREE.Mesh(new THREE.CircleGeometry(2.35, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#8ea6bc', roughness: 0.25, metalness: 0.05 }));
    ice.position.y = -0.42; grp.add(ice);
    this.solidOf(SPRING, 'body', grp.matrixWorld);
    { const g = new THREE.CircleGeometry(2.35, 16).rotateX(-PI / 2); g.translate(Pw.x, y - 0.42, Pw.z); this.solids.add(g); }
    this.list.push({ name: NAMES.well, kind: 'well', x: Pw.x, z: Pw.z, grp, tris: L.tris + 40 });
  }
  cairn(Pc) {
    if (!Pc) return; const W = this.world, y = W.h(Pc.x, Pc.z);
    keepGrassOff(W, U, Pc.x, Pc.z, 2.5, (x, z) => smooth(1.0, 1.9, hypot(x - Pc.x, z - Pc.z)));
    const grp = new THREE.Group(); grp.position.set(Pc.x, y, Pc.z); grp.rotation.y = 0.4; this.scene.add(grp); grp.updateMatrixWorld(true);
    const L = this.lod(grp, CAIRN, 'body', { x: Pc.x, z: Pc.z }, 40);
    this.grade(grp); this.solidOf(CAIRN, 'body', grp.matrixWorld);
    this.list.push({ name: NAMES.cairn, kind: 'cairn', x: Pc.x, z: Pc.z, grp, tris: L.tris });
  }
  // the hermit's cave: its two ice walls are the land's own (placed with the kit: frost_layout.js caveWalls); here only
  // its name and its floor (a little ground levelled between them, eased out)
  cave(Pk) {
    if (!Pk) return; const W = this.world, y = W.h(Pk.x, Pk.z);
    this.caveCells = shapeGround(W, U, Pk.x, Pk.z, 7, (x, z, h) => y + (h - y) * smooth(2.5, 6, hypot(x - Pk.x, z - Pk.z)));
    const grp = new THREE.Group(); grp.position.set(Pk.x, y, Pk.z);
    this.list.push({ name: NAMES.cave, kind: 'cave', x: Pk.x, z: Pk.z, grp, tris: 0, walls: (W.caveWalls || []).length });
  }
  // every crevasse piece's snow bridge made solid: a slab under the bridge's snow, along its sag (the piece's own numbers:
  // kits/bake/pieces/crevasse.mjs, the bridge's tube from (2.0, -0.25, -3.1) through (2.4, -1.15, 0.2) to (2.8, -0.25, 3.1),
  // about 1.5 m wide; its walkable top a little under the snow: 0.25 m under the ends' top, 0.35 m at its middle)
  bridges() {
    const k = this.world.kinds && this.world.kinds.crevasse; this.bridgeCount = 0; if (!k) return;
    const sink = k.sink !== undefined ? k.sink : 0.15, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3();
    // the slab's path across the gap (local): [x, top y, z]
    const path = [[2.0, 0.1, -3.4], [2.2, -0.45, -1.5], [2.4, -0.75, 0.2], [2.6, -0.5, 1.7], [2.8, 0.1, 3.4]];
    const segs = []; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const g = new THREE.BoxGeometry(1.5, 0.3, L + 0.15); const m = new THREE.Matrix4().lookAt(V3(...a), V3(...b), V3(0, 1, 0)); g.applyMatrix4(m);
      g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.15, (a[2] + b[2]) / 2); segs.push(g); }
    for (const [x, y, z, rot, s] of k.items) {
      q.setFromEuler(e.set(0, rot, 0)); M.compose(p3.set(x, y - sink * s, z), q, s3.set(s, s, s));
      for (const g of segs) { const c = g.clone(); c.applyMatrix4(M); this.solids.add(c); }
      this.bridgeCount++;
    }
    this.bridge = bridgeSpot(this.world, this.P);
    if (this.bridge) this.list.push({ name: NAMES.bridges, kind: 'bridges', x: this.bridge.x, z: this.bridge.z, grp: new THREE.Group(), tris: 0, count: this.bridgeCount });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  grade(root) { root.traverse(o => { if (o.isMesh && o.material) { fixNormals(o.geometry); o.material = gradeShader(o.material); } }); }
  updraft() { return null; }
  update(dt, cam) {
    for (const L of this.lods) L.update(cam);
    for (const it of this.list) if (it.kind === 'well' || it.kind === 'cairn') it.grp.visible = !this.off && hypot(cam.x - it.x, cam.z - it.z) < 440;
    if (this.orrery) { this.orrery.update(dt); this.orrery.root.visible = !this.off && hypot(cam.x - this.ringAt.x, cam.z - this.ringAt.z) < this.cullD; }
    const g = this.great; if (!g) return; const d = hypot(cam.x - g.x, cam.z - g.z);
    const ob = this.obs; ob.grp.visible = !this.off && d < this.cullD + 300;
    if (ob.grp.visible) { const dn = Math.max(0, hypot(d, cam.y - g.y) - OBS.R - 1); let k = 0;
      if (this.force != null) k = Math.min(this.force, ob.levels.length - 1); else while (k < ob.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== ob.shown) { ob.insts.forEach((ins, i) => { ins.grp.visible = i === k; }); ob.shown = k; } }
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
  }
  summary() {
    return this.list.map(it => { const b = it.box || new THREE.Box3(); const ok = !b.isEmpty(); return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: ok ? +(b.max.x - b.min.x).toFixed(2) : 0, d: ok ? +(b.max.z - b.min.z).toFixed(2) : 0, h: ok ? +(b.max.y - b.min.y).toFixed(2) : 0, bottom: ok ? +b.min.y.toFixed(2) : null, top: ok ? +b.max.y.toFixed(2) : null,
      tris: it.tris || 0, ...(it.count ? { count: it.count } : {}), ...(it.walls !== undefined ? { walls: it.walls } : {}) }; });
  }
}
