// Bogmire Fen, step 2: the places, full size, at their spots (bog_layout.js). Altars of Thariea, Dec 14, 2026. Made from
// Mirrormere's mere_marks.js. Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11:
// "There are mostly ruins with the lived in places being tents nomadic people" (so the stilt town and the huts stay ruins,
// as Eleven Altars has them; no tents and no people are added: who they are and where they camp is his to say).
//
// Every place is Eleven Altars' own, made by its own code, read from its clone at build time, and each hands its own
// collision shapes to Solids as there:
//   - its Bogmire chapter's places (chapter/bogmire/landmarks.js, class Landmarks, used unchanged but for one number,
//     below): the dead lamp-poles along the banks, every cold flame leaning toward the dark heart; the drowned stilt town
//     (seven ruined houses slid off their stilts into a pool, the strange light in their windows, the stilts and
//     walkways left; the houses solid); the ferry chain across a channel with its sunk raft; the eel weirs; the bell
//     buoy; the peat cutters' huts (solid) with their stacks of cut peat; the black mire
//   - the dark heart (chapter/bogmire/heart.js Heart, unchanged): the ring of drowned thickets in the moat, too thick to
//     pass at the surface (under them, with Reedbreath, a witch walks in), and the Lantern Choir's web over the heart
//     (it turns a witch back in the air). The web is the Choir's: until step 4 brings the Choir it stays strung, so the
//     only way in is under the thickets, as Eleven Altars' story has it (the great beastie's fight in step 4 drops it)
//   - the great altar on its peat island (altars2/models.js greatAltar, Bogmire's own: bog oak, rush-lights, reed
//     weaving, moss, its copper star), asleep: unlit, as before it is lit (step 3)
//   - the ring of seven rush-lights of the Rite of the Rush-Lights (chapter/bogmire/rushlights.js RushLights, the baked
//     rush-light poles of props/rush_ring.js; its poles solid), at the rite's own spot on the island, facing the altar
// Left out on purpose: anything that lives (step 4: the beasts, Old Gulp, the Gnaw, the Lantern Choir itself), and the
// extra lights (as Mirrormere: every extra light costs every surface on the phone; the glowing shapes stay).
// The one number changed (build.mjs BOG_PATCHES): Eleven Altars' town leaves out a house standing within 120 m of the
// wall (its full-size fen); at one third the deepest pool is 73 m in, so here the limit is 120 m / 3 (Landmarks takes
// it as wallIn).
// Coven's look: Mirrormere's (copied from mere_marks.js, unchanged): Home Isle's colour grade on the baked places and the
// great altar, and Home Isle's cheaper copies of the great altar far off.
import * as THREE from 'three';
import { Landmarks } from 'ea/chapter/bogmire/landmarks.js';
import { Heart } from 'ea/chapter/bogmire/heart.js';
import { restyleWeb, dimWeb } from './bog_web.js';      // (wave 2: the web drawn as threads, not a wire dome)
import { RushLights } from 'ea/chapter/bogmire/rushlights.js';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/fen.js';
import * as EPIC from '../shared/epic/altars/fen.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { U, WL } from 'ea/world.js';
import { placeSpots, clearings, campSpots, moveFirstCamp, NUDGES, FIRST } from './bog_layout.js';
import { K } from './bog_sites.js';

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

const NAMES = { poles: 'The dead lamp-poles', town: 'The drowned stilt town', ferry: 'The ferry chain', weirs: 'The eel weirs', buoy: 'The bell buoy', huts: "The peat cutters' huts" };

export class BogMarks {
  constructor(scene, world, solids, Q, preset, o = {}) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset; this.o = o;
    this.list = []; this.nudges = NUDGES; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;           // the great altar and the rush-lights: drawn within this (as Mirrormere)
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, S = W.sites2, P = this.P = placeSpots(W, S), scene = this.scene, solids = this.solids;
    // nothing that grows stands in a place (Eleven Altars' chapter's own clearing)
    this.cleared = clearProps(W, clearings(P), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    await progress('Raising the stilt town', 0.9);
    // Eleven Altars' own places (its Landmarks class), at the spots here
    const LM = this.lm = new Landmarks({ scene, solids, world: W, S: { heart: P.heart, poles: P.poles, town: P.town, ferry: P.ferry, weirs: P.weirs, buoy: P.buoy, huts: P.huts, mire: P.mire }, quality: this.preset, townFar: this.preset === 'phone' ? 640 : 1100, wallIn: 120 * K });
    this.dropLights(LM.grp); this.grade(LM.grp); for (const m of [LM.houses, LM.roofs]) if (m) m.material = gradeShader(m.material);
    for (const p of LM.parts) { const n = this.nameOf(p); this.list.push({ name: n.name, kind: n.kind, x: p.x, z: p.z, grp: p.grp, part: p }); }
    if (LM.houses) this.list.push({ name: 'The drowned stilt town (houses)', kind: 'town', x: P.town.x, z: P.town.z, grp: LM.houses, tris: LM.townTris || 0 });
    await progress('Drowning the thickets round the dark heart', 0.92);
    // the dark heart: the ring of drowned thickets and the web (Eleven Altars' Heart, unchanged)
    const lines = { say: (t, ms) => this.o.say && this.o.say(t, ms), now: (t, ms) => this.o.say && this.o.say(t, ms) };
    this.heart = new Heart({ scene, world: W, S: { heart: P.heart }, place: W.place, quality: this.preset, lines, camera: this.o.camera });
    this.webLook = restyleWeb(this.heart);
    this.list.push({ name: 'The drowned thickets', kind: 'thickets', x: P.heart.x, z: P.heart.z, grp: this.heart.thick.meshes[0], tris: this.heart.tris });
    // the great altar on the peat island, and the rush-lights
    this.altar(P.altar);
    await progress('Standing the rush-lights', 0.93);
    this.rushSave = { s: { rush: null }, flags: {}, done(k, v) { if (v !== undefined) this.flags[k] = !!v; return !!this.flags[k]; }, save() { } };
    const R = this.rush = new RushLights({ scene, solids, world: W, at: P.ring, face: P.ring.face, save: this.rushSave });
    this.grade(R.ring.root);
    this.list.push({ name: 'The rush-lights', kind: 'rushlights', x: P.ring.x, z: P.ring.z, grp: R.ring.root, tris: R.tris });
    // the camp altars' spots (step 3 builds the altars: bog_growth.js), and the first one near the start
    this.camps = campSpots(W, P);
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    { const f = moveFirstCamp(W, P, this.camps, this.start); if (f) { const y = W.h(f.x, f.z), F = FIRST; this.firstCampCells = shapeGround(W, U, f.x, f.z, F.ease + 1, (x, z, h) => y + (h - y) * smooth(F.level, F.ease, Math.hypot(x - f.x, z - f.z))); f.y = y; f.levelledTo = +y.toFixed(2); } }
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    for (const it of this.list) { if (it.grp.updateMatrixWorld) it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    // (the thickets are drawn by distance, none yet: their box is the ring itself, from where each one stands)
    { const it = this.list.find(q => q.kind === 'thickets'), L = this.heart.thick.list, b = it.box.makeEmpty(); for (const [x, y, z, , k] of L) { b.expandByPoint(new THREE.Vector3(x - 4 * k, y - 1, z - 4 * k)); b.expandByPoint(new THREE.Vector3(x + 4 * k, y + 5 * k, z + 4 * k)); } }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  nameOf(p) {
    const P = this.P, near = (q, r = 3) => q && Math.hypot(p.x - q.x, p.z - q.z) < r;
    if (near(P.town)) return { name: NAMES.town, kind: 'town' }; if (near(P.ferry)) return { name: NAMES.ferry, kind: 'ferry' }; if (near(P.weirs)) return { name: NAMES.weirs, kind: 'weirs' };
    if (near(P.buoy)) return { name: NAMES.buoy, kind: 'buoy' }; if (near(P.huts)) return { name: NAMES.huts, kind: 'huts' }; return { name: 'A place', kind: 'place' };
  }
  // no extra lights (as Mirrormere)
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  grade(root) { root.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { fixNormals(o.geometry); o.material = gradeShader(o.material); } }); }
  // the great altar on the peat island: Eleven Altars' greatAltar, Bogmire's own, asleep; in the island's middle, facing
  // the way in (sites.js altar.rot), on the island's ground. Its kit pieces get Home Isle's cheaper copies (as Mirrormere)
  altar(I) {
    const W = this.world, y = W.h(I.x, I.z), lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'bogmire', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(W, I.x, y, I.z, I.rot) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(I.x, y, I.z); A.grp.rotation.y = I.rot; this.scene.add(A.grp);
    A.update(0, 0);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    // its steps, its table and its pillars are solid (epic/altars/fen.js GAME.solids)
    greatSolids(this.solids, A, I.x, y, I.z, I.rot);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: I.x, z: I.z, y, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar', kind: 'altar', x: I.x, z: I.z, grp: A.grp, tris: A.tris, great: true });
  }
  trisOf(it) {
    if (it.tris) return it.tris;
    let t = 0; const far = new Set((this.lm.lods || []).map(L => L.farObj).filter(Boolean));
    it.grp.traverse(o => { if (o.isMesh && !far.has(o)) t += o.userData.tris || triCount(o.geometry) * (o.isInstancedMesh ? o.count : 1); });
    return (it.tris = t);
  }
  updraft() { return null; }       // (Home Isle's wells; none here)
  update(dt, cam, witches, t) {
    const LM = this.lm; if (!LM) return;
    LM.update(dt, cam); LM.grp.visible = !this.off;
    // the thickets and the web (Heart.update keeps the band solid at the surface and the web in the air)
    this.heartBlocked = this.heart.update(dt, t || 0, witches || [], cam); dimWeb(this.heart, cam);
    const g = this.great, d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    this.rush.ring.root.visible = !this.off && hypot(cam.x - this.P.ring.x, cam.z - this.P.ring.z) < this.cullD;
    this.rush.update(dt);
  }
  // for the tests and the report: each place's size and where it stands
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2),
      box: [b.min.x, b.min.z, b.max.x, b.max.z].map(v => +v.toFixed(2)), tris: this.trisOf(it) }; });
  }
}
