// Mirrormere, step 2: the places, full size, at their spots (mere_layout.js). Altars of Thariea, Dec 12, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (so the lodge and the village stay ruins, as Eleven Altars has them;
// no tents and no people are added: who they are and where they camp is his to say).
//
// Every place is Eleven Altars' own, made by its own code, read from its clone at build time (as isle_marks.js does for
// Home Isle), and each hands its own collision shapes to Solids as there:
//   - its Mirrormere chapter's places (chapter/mirrormere/landmarks.js, class Landmarks, used unchanged): the
//     moon-watchers' lodge on its terrace (its floor solid), its two long jetties (their decks solid: the witches walk out
//     to the end), the drowned village under the east shore (six houses and the chest), the Pearl Spring (its basin and
//     its shining water), the Heron Queen's nest (no heron: creatures are step 4), the three lookout cairns on the rim;
//     each with its baked near and far models (Eleven Altars' own cheaper copy, swapped by distance), and the small
//     changes it makes to the ground under it (the lodge's terrace levelled into the bank, the spring's basin dug, a pad
//     under the nest, no grass through floors)
//   - the drowned island's great altar, as its chapter has it (index.js, island.js): the dais a hand's depth under the
//     water with its three steps and the centre stone (solid: island.js daisSolids), the arch and everything on the dais
//     (altars2/models.js greatAltar, Mirrormere's own celadon stone and its lilies), and the ring of broken pillars with
//     its gap toward the standing stones (island.js pillars, solid). ASLEEP: unlit, as before it is lit (step 3)
//   - the three standing stones of the Rite of the Still Mere (stonesmodel.js, the baked stones on their plinths), turned
//     to the rite's starting faces (glyphs.js START) and looking at the island, each with its solid post as stones.js
//     gives it. Only the models: the rite is step 3
// Left out on purpose: anything that lights, grows or is picked up (step 3), the beasts, the Gnaw and the False Moon
// (step 4), Noi's airship, the camp altars' models (step 3: only their spots are chosen, mere_layout.js CAMP).
// Altars: new here (Claude's, each a proposal):
//   - Coven's look: Home Isle's colour grade (isle_marks.js covenMat and GRADE, copied here: step 5 can fold both into
//     game/shared/). The great altar's kit pieces wear covenMat itself, as Home Isle's landmarks do. The baked places, the
//     stones and the great altar's stone have their own materials (pictures painted from his photos): the same grade, in
//     the same numbers, is put into their colour (gradeShader, gradeStone below)
//   - no extra lights: the lodge window's and the Pearl Spring's own lights are left out (every extra light costs every
//     surface on the phone; Home Isle's call 9). The window's pale straylight and the jetty lantern's glow stay: they are
//     glowing shapes, not lights
//   - cheaper copies far off: Eleven Altars' own near and far models for the places; for the great altar, whose kit
//     pieces have no far model, Home Isle's way (isle_marks.js LOD and simpler, copied: three simpler copies made when
//     the page starts, each shown only from where its error is under about one dot on the screen)
import * as THREE from 'three';
import { Landmarks } from 'ea/chapter/mirrormere/landmarks.js';
import { daisSolids, pillars } from 'ea/chapter/mirrormere/island.js';
import { stonesModel } from 'ea/chapter/mirrormere/stonesmodel.js';
import { START } from 'ea/chapter/mirrormere/glyphs.js';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/mirror.js';
import * as EPIC from '../shared/epic/altars/mirror.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { U, WL } from 'ea/world.js';
import { fbm } from 'ea/noise.js';      // Altars (Mirrormere, look pass 3): the lodge's bank roughened
import { placeSpots, clearings, campSpots, moveFirstCamp, NUDGES, FIRST } from './mere_layout.js';

const { atan2, cos, sin, hypot, PI } = Math;
const QS = new URLSearchParams(location.search);

// ---------------------------------------------------------------- Coven's look (copied from isle_marks.js, unchanged)
// Eleven Altars' altar material (altars.js altarMat, copied: it is not let out), with the colour grade added.
const GRADE = { sat: 0.35, glow: 0.6, leaf: 0.75 };
function covenMat(lit, side = THREE.FrontSide) {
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
function materials(lit) { const M = kitMaterials(lit); if (!QS.has('eacolours')) { M.solid = covenMat(lit); M.thin = covenMat(lit, THREE.DoubleSide); } return M; }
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
function gradeStone(m) {
  if (!m || QS.has('eacolours')) return;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { before(sh, r); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);', 'diffuseColor.rgb = stC * mix(0.35, 1.0, stAo);\n        { vec3 c = diffuseColor.rgb; ' + GRADE_GLSL + ' diffuseColor.rgb = c; }'); };
  m.customProgramCacheKey = () => key + 'Coven';
}

// ---------------------------------------------------------------- the cheaper copies (copied from isle_marks.js, unchanged)
export const LOD = { err: [0.03, 0.1, 0.3], px: { phone: 520, laptop: 800, ultra: 1200 } };
function simpler(g, err, prune = true) {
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
const triCount = (g) => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0);
function simplerPiece(G, err, k) {
  const out = { solid: simpler(G.solid, err), thin: simpler(G.thin, err, false), galaxy: simpler(G.galaxy, err), flames: k === 0 ? G.flames : null, smoke: null,
    painted: k === 0 ? G.painted : null, skull: k === 0 ? G.skull : null, spins: G.spins.map(s => ({ ...s, geo: simpler(s.geo, err) })).filter(s => s.geo) };
  out.tris = ['solid', 'thin', 'galaxy', 'flames', 'painted'].reduce((t, q) => t + triCount(out[q]), 0) + out.spins.reduce((t, s) => t + triCount(s.geo), 0);
  return out;
}

const NAMES = ["The moon-watchers' lodge", 'The long jetties (north)', 'The long jetties (south)', 'The drowned village', 'The Pearl Spring', "The Heron Queen's nest", 'Lookout cairn 1', 'Lookout cairn 2', 'Lookout cairn 3'];

export class MereMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.nudges = NUDGES; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;           // the great altar and the stones: drawn within this (Eleven Altars: 420 m past a place's reach)
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, S = W.sites2, P = this.P = placeSpots(W, S), scene = this.scene, solids = this.solids;
    // nothing that grows stands in a place (Eleven Altars' chapter's own clearing, with Look A's trees too)
    const C = clearings(P); this.cleared = clearProps(W, C.all, Object.keys(W.kinds || {})) + clearProps(W, C.willow, ['willow']); W.dirtyKinds = true;
    await progress('Raising the lodge and the jetties', 0.9);
    this.lodgeBank(P.lodge);
    // Eleven Altars' own places (its Landmarks class, unchanged), at the spots here
    const LM = this.lm = new Landmarks({ scene, solids, world: W, WL, S: { lodge: P.lodge, jetties: P.jetties, village: P.village, spring: P.spring, nest: P.nest, cairns: P.cairns }, U, preset: this.preset });
    this.dropLights(LM.grp);
    this.lodgeBankShape(P.lodge);      // Altars (Mirrormere, look pass 3): the lodge's bank shaped as a natural bank, once the lodge is built
    LM.parts.forEach((p, i) => { this.grade(p.grp); this.list.push({ name: NAMES[i], kind: ['lodge', 'jetty', 'jetty', 'village', 'spring', 'nest', 'cairn', 'cairn', 'cairn'][i], x: p.x, z: p.z, grp: p.grp, part: p }); });
    await progress('The drowned island', 0.92);
    // the drowned island: the dais and centre stone (solid), the broken pillars (solid), the great altar on the dais
    const I = P.island;
    const ring = this.ring = pillars(scene, solids, I, WL);
    this.covenPillars(ring.grp); this.pillarFeet(ring.grp, I);
    this.list.push({ name: 'The broken pillars', kind: 'pillars', x: I.x, z: I.z, grp: ring.grp, tris: ring.tris });
    this.jettyRoots = P.jetties.map((j, i) => ({ what: 'jetty' + (i + 1), east_m: j.from ? j.x - j.from.x : 0, south_m: j.from ? j.z - j.from.z : 0, m: j.rootBack || 0, why: j.why || '' })).filter(n => n.m > 0);
    this.altar(I);
    await progress('Setting the standing stones', 0.93);
    this.stones(P.stones);
    // the camp altars' spots (step 2's rule, mere_layout.js; found here, before the start's ground is levelled, as in step 2)
    this.camps = campSpots(W, P, WL);
    // the start: where the great altar's arch can first be seen from (the coordinator's call, Dec 12)
    this.start = this.startView(P); W.SPAWN = { x: this.start.x, z: this.start.z, yaw: this.start.yaw };
    // Altars (Mirrormere): the knoll's top is not flat (about 1 in 2 where she starts): the ground is levelled 3.5 m round
    // the start, eased out by 7 m, so both witches start on level ground (in Talk Kore stood half a metre below Io)
    if (this.start.moved) { const s = this.start, y = W.h(s.x, s.z); this.startCells = shapeGround(W, U, s.x, s.z, 8, (x, z, h) => y + (h - y) * smooth(3.5, 7, Math.hypot(x - s.x, z - s.z))); }
    // Altars (Mirrormere, step 3 stage A): the first camp altar moved near the start (mere_layout.js moveFirstCamp, FIRST);
    // there a little ground is levelled (3.5 m round, eased out to 7 m, to the middle's height, as at the start), and round
    // every camp altar trees, rocks and ferns are cleared 8 m out, Eleven Altars' own clearing for its lesser altars (its
    // chapter index.js). Step 3 builds the altars on these spots (mere_growth.js)
    { const f = moveFirstCamp(W, P, this.camps, this.start); if (f) { const y = W.h(f.x, f.z), F = FIRST; this.firstCampCells = shapeGround(W, U, f.x, f.z, F.ease + 1, (x, z, h) => y + (h - y) * smooth(F.level, F.ease, Math.hypot(x - f.x, z - f.z))); f.y = y; f.levelledTo = +y.toFixed(2); } }
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  // Altars (Mirrormere): the lodge's bank, eased. Eleven Altars levels the lodge's terrace into the bank and cuts the bank
  // back behind it, rising 1.1 m for each metre away (landmarks.js lodge, its own rule, within 16 m). On this steeper
  // one-third shore that cut ended in a wall up to 11 m high where its 16 m reach stopped. Here the same rule is laid on
  // first out to 40 m (not inside the terrace: Eleven Altars levels that itself), so the cut bank meets the bluff
  // without a wall. TERRACE is landmarks.js's own (copied: it is not let out)
  lodgeBank(L) {
    const W = this.world, TERRACE = { a: 5.4, b: 4.3, down: 2.6 }, y = W.h(L.x, L.z), cy = cos(L.yaw), sy = sin(L.yaw);
    const local = (x, z) => { const dx = x - L.x, dz = z - L.z; return [dx * cy - dz * sy, dx * sy + dz * cy]; };
    const orig = this.bankOrig = new Map();      // (look pass 3) the ground as it was, for lodgeBankShape
    this.bankCells = shapeGround(W, U, L.x, L.z, 40, (x, z, h) => {
      orig.set(Math.round(x * 8) + ',' + Math.round(z * 8), h);
      const [a, b] = local(x, z), d = Math.max(Math.abs(a) - TERRACE.a, Math.abs(b) - TERRACE.b);
      if (d <= 0.15) return h;
      const lo = y - TERRACE.down + 0.3 - 40 * smooth(0.4, 2.2, d), hi = y + 0.3 + 1.1 * d;
      // (the cut met the bluff in a sharp crease that caught the moon as a pale streak: rounded over 3 m)
      const k = 3, q = Math.max(k - Math.abs(h - hi), 0) / k, cut = Math.min(h, hi) - q * q * k / 4;
      return Math.max(cut, lo);
    });
  }
  // Altars (Mirrormere, look pass 3, Dec 12; the coordinator allowed the ground to be shaped here): the lodge's bank as a
  // natural rocky bank, not a made one. Eleven Altars' lodge (landmarks.js) cuts the bank to the same rule as lodgeBank
  // within 16 m, after it: its faces are flat planes rising 1.1 m for each metre from the terrace's rectangle, measured
  // square-wise, so they met in straight creases running up from the terrace's corners, and the long straight-edged ridge
  // seen from inside the lodge and from the north jetty. So once the lodge is built, the bank is shaped again from the
  // ground as it first was: the distance is measured round the terrace's corners (no corner creases); the bank steepens as
  // it rises (1.1 m a metre at the terrace, about 1.6 three metres out, 2.2 six metres out: steep enough to read as rock,
  // like the bluff it is cut from, not as a pale band of steep grass, and it meets the bluff at nearly the bluff's own slope); it is roughened by soft bumps 3 to 12 m across
  // (3 to 12 m across) that grow from nothing at the terrace's edge to a metre or two either way, so the line where it
  // meets the bluff wanders; and where it meets the bluff it is rounded over 4 m near the terrace and over 10 m further up. The terrace and the first metre round it are not touched (so the
  // way in through the fallen end is as it was), and no ground is raised above where it first was
  lodgeBankShape(L) {
    const W = this.world, TERRACE = { a: 5.4, b: 4.3, down: 2.6 }, y = W.h(L.x, L.z), cy = cos(L.yaw), sy = sin(L.yaw), orig = this.bankOrig;
    if (!orig) return 0;
    const local = (x, z) => { const dx = x - L.x, dz = z - L.z; return [dx * cy - dz * sy, dx * sy + dz * cy]; };
    return this.bankShaped = shapeGround(W, U, L.x, L.z, 40, (x, z, h) => {
      const [a, b] = local(x, z), ea = Math.abs(a) - TERRACE.a, eb = Math.abs(b) - TERRACE.b, d = Math.max(ea, eb);
      if (d <= 1.0) return h;
      const h0 = orig.get(Math.round(x * 8) + ',' + Math.round(z * 8)); if (h0 === undefined) return h;
      const dd = Math.hypot(Math.max(ea, 0), Math.max(eb, 0)), w = smooth(1.0, 2.0, d);      // (from 1 to 2 m out it eases in from the old cut)
      const rough = smooth(1.0, 4, dd) * (fbm(x * 0.08 + 17.3, z * 0.08 - 4.1, 3) * 2.6 + fbm(x * 0.23 - 3.7, z * 0.23 + 8.2, 2) * 0.8);
      const lo = y - TERRACE.down + 0.3 - 40 * smooth(0.4, 2.2, d), hi = y + 0.3 + 1.1 * dd + 0.09 * dd * dd + rough;
      const k = 4 + 6 * smooth(2, 10, dd), q = Math.max(k - Math.abs(h0 - hi), 0) / k, cut = Math.max(Math.min(h0, hi) - q * q * k / 4, lo);
      return h + (Math.min(cut, h0) - h) * w;
    });
  }
  // Altars (Mirrormere): the start. Step 1 started at the landing (Eleven Altars' sites.js "landing", where Noi's airship
  // sets down), looking along the most open water. The coordinator's call (Dec 12): keep the landing, and turn the start
  // so the first thing seen is the lake and, if the ground allows, the great altar's arch. From the landing itself a knoll
  // of the same point of land hides the island; so the start is moved to the nearest dry, walkable spot (within 30 m) from
  // whose eye height (1.6 m) the upper arch (6 m over the dais' foot) shows over the land, and faces the island from there
  startView(P) {
    const W = this.world, I = P.island, L = P.landing, topY = I.base + 6;
    const sees = (x, z) => { const y0 = W.h(x, z) + 1.6, dx = I.x - x, dz = I.z - z;
      for (let k = 1; k < 240; k++) { const t = k / 240, px = x + dx * t, pz = z + dz * t; if (Math.max(W.h(px, pz), W.wlAt(px, pz)) > y0 + (topY - y0) * t - 0.2) return false; } return true; };
    const slope = (x, z) => Math.max(...[[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => Math.abs(W.h(x + a, z + b) - W.h(x, z)) / 1.5));
    const at = (x, z, moved) => ({ x, z, moved, yaw: atan2(I.x - x, I.z - z), seesArch: true, from: { x: L.x, z: L.z }, up: W.h(x, z) - W.h(L.x, L.z) });
    if (sees(L.x, L.z)) return at(L.x, L.z, 0);
    for (let r = 1; r <= 30; r += 0.5) for (let a = 0; a < 2 * PI; a += PI / 36) {
      const x = L.x + sin(a) * r, z = L.z + cos(a) * r;
      if (W.h(x, z) < W.wlAt(x, z) + 0.5 || slope(x, z) > 0.45 || W.wallDist(x, z) < 60) continue;
      if (sees(x, z)) return at(x, z, r);
    }
    return { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw, moved: 0, seesArch: false, from: { x: L.x, z: L.z }, up: 0 };
  }
  // Altars (Mirrormere): the broken pillars stand where Eleven Altars stands them, round the island's shelf, their feet
  // 0.2 m under the shelf's foot; there the shelf already falls away into the lake's bowl, and a few stood 0.2 to 0.3 m
  // over the lake bed. The bed is raised under each pillar to its foot (within 0.9 m, eased out by 2.2 m), under water
  pillarFeet(grp, I) {
    const W = this.world, foot = I.base - 0.2 + 0.05; let n = 0;
    grp.children.forEach(c => { const at = c.userData.pillar; if (!at && c.geometry.type !== 'CylinderGeometry') return; c.geometry.computeBoundingSphere(); const p = at || c.geometry.boundingSphere.center;
      n += shapeGround(W, U, p.x, p.z, 2.5, (x, z, h) => { const d = Math.hypot(x - p.x, z - p.z); return d < 2.2 ? Math.max(h, foot + (h - foot) * smooth(0.9, 2.2, d)) : h; }); });
    this.pillarCells = n;
  }
  // no extra lights (the lodge window's and the spring's own; the great altar's candle lights)
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  grade(root) { root.traverse(o => { if (o.isMesh && o.material) { fixNormals(o.geometry); o.material = gradeShader(o.material); } }); }
  // the broken pillars wear covenMat (Eleven Altars gives them one flat celadon colour; it is laid on as their colour)
  covenPillars(grp) {
    if (QS.has('eacolours')) return;
    const m = covenMat({ value: 0 }); m.flatShading = true;
    grp.traverse(o => { if (!o.isMesh) return; if (!o.material.color) { fixNormals(o.geometry); o.material = gradeShader(o.material); return; }      // (Dec 22: made pillars, painted)
      const c = o.material.color, g = o.geometry, n = g.attributes.position.count, col = new Float32Array(n * 3), glow = new Float32Array(n);
      for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.BufferAttribute(glow, 1)); o.material = m; });
  }
  // the great altar on the dais: Eleven Altars' greatAltar, Mirrormere's own (its celadon stone, its lilies), asleep;
  // set where its chapter sets it (rest.js: on the dais' ground, chapter index.js siteGround: the island's base), turned
  // to face the standing stones. Its kit pieces get Home Isle's cheaper copies
  altar(I) {
    // (the Moonmere Mirror, Dec 21, 2026: a pool on a flat stone ring. The ring lies just out of the water, on two drowned steps)
    const y = WL - 0.02, lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'mirrormere', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(this.world, I.x, y, I.z, I.face) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(I.x, y, I.z); A.grp.rotation.y = I.face; this.scene.add(A.grp);
    greatSolids(this.solids, A, I.x, y, I.z, I.face);      // its steps, its table and its pillars are solid (epic/altars/mirror.js GAME.solids)
    A.update(0, 0);
    // the kit pieces (lanterns, the brass sky, threads, candles, roots, lilies): Home Isle's simpler copies, swapped by distance
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    // the stone itself: Eleven Altars' baked game model, and Home Isle's simpler copies of it too
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: I.x, z: I.z, y, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar', kind: 'altar', x: I.x, z: I.z, grp: A.grp, tris: A.tris, great: true });
  }
  // the three standing stones (stonesmodel.js), on the ground at their spot, looking at the island, at the rite's
  // starting faces; each stone's solid post as stones.js makes it
  stones(p) {
    const W = this.world, gy = W.h(p.x, p.z), M = stonesModel({ glow: 0 }), cy = cos(p.yaw), sy = sin(p.yaw);
    // Altars (Mirrormere): Eleven Altars sets the stones at their middle's height and does not shape the ground under
    // them; on this one-third slope the uphill plinth sank into it. The ground under the row (4.2 m either way along it,
    // 1.6 m across) is levelled to the middle's height, eased out over 3 m
    this.stoneCells = shapeGround(W, U, p.x, p.z, 9, (x, z, h) => { const dx = x - p.x, dz = z - p.z, a = dx * cy - dz * sy, b = dx * sy + dz * cy;
      const d = Math.max(Math.abs(a) - 4.2, Math.abs(b) - 1.6, 0); return gy + (h - gy) * smooth(0, 3, d); });
    M.grp.position.set(p.x, gy, p.z); M.grp.rotation.y = p.yaw; this.scene.add(M.grp);
    M.stones.forEach((st, i) => { st.pivot.rotation.y = -START[i] * PI / 2; st.want = st.pivot.rotation.y; });
    M.grp.updateMatrixWorld(true);
    for (const st of M.stones) { const g = new THREE.CylinderGeometry(0.62, 0.7, 2.6, 8); g.translate(0, 1.3, 0); g.applyMatrix4(st.pivot.matrixWorld); this.solids.add(g); }
    this.grade(M.grp); this.stonesM = M;
    this.list.push({ name: 'The standing stones', kind: 'stones', x: p.x, z: p.z, grp: M.grp, tris: M.tris });
  }
  trisOf(it) {
    if (it.tris) return it.tris;
    let t = 0; const far = new Set(this.lm.lods.map(L => L.farObj).filter(Boolean));
    it.grp.traverse(o => { if (o.isMesh && !far.has(o)) t += o.userData.tris || triCount(o.geometry) * (o.isInstancedMesh ? o.count : 1); });
    return (it.tris = t);
  }
  updraft() { return null; }       // (Home Isle's wells; none here)
  update(dt, cam) {
    const LM = this.lm; if (!LM) return;
    LM.update(dt, cam);
    if (this.off) { LM.grp.visible = false; } else LM.grp.visible = true;
    const g = this.great, d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      // which copy: by the distance to the altar's nearest point (its dais is 4.7 m round)
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    this.stonesM.grp.visible = !this.off && hypot(cam.x - this.P.stones.x, cam.z - this.P.stones.z) < this.cullD;
    this.ring.grp.visible = !this.off && d < this.cullD + 200;
  }
  // for the tests and the report: each place's size and where it stands
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2),
      box: [b.min.x, b.min.z, b.max.x, b.max.z].map(v => +v.toFixed(2)), tris: this.trisOf(it) }; });
  }
}
