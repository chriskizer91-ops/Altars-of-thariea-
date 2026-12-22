// The Stormwall, step 2: the places, full size, at their spots (storm_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (the brief for this land: ruins only, no tents and no people).
//
// Every model here is Eleven Altars' own, read from its clone at build time (nothing new is modelled):
//   - the lighthouse: Hearthstone Keep's whole tower (heartisle/bake/tower.baked.js: 12.4 m across, its roof platform
//     22.2 m up inside its crenellations), on its rock at the end of the broken causeway. Eleven Altars has no lighthouse
//     model; its own lens and four prisms (props/lens_prisms.js, made for the Rite of the Lamp Room) stand on the roof.
//     A call he can overrule. Solid: its far model goes to Solids (its walls push, its roof is a floor)
//   - the great altar (altars2 greatAltar, the Stormwall's own stone and shells), asleep, on the sea stack's level top
//   - the two fishing hamlets: Eleven Altars' ruined houses and roofs (kits/bake/ruinhouse, ruinroof), three to each,
//     their far models solid. No window glow (an extra effect, and the brief: ruins only)
// Left out on purpose: the Wrecklight (step 4: only its spot, P.wrecklight, the lighthouse roof), Horncliff (step 4),
// the wreck (no model: only its spot, where a find lies, storm_finds.json), the camp altars' models (storm_growth.js).
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/wreck.js';
import * as EPIC from '../shared/epic/altars/wreck.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { U, WL } from 'ea/world.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import TOWER from 'ea/heartisle/bake/tower.baked.js';
import RUINHOUSE from 'ea/kits/bake/ruinhouse.baked.js';
import RUINROOF from 'ea/kits/bake/ruinroof.baked.js';
import { LensPrisms } from 'ea/props/lens_prisms.js';
import { PavedRoad, fallen, steps } from '../../assets/3d/kits/causeway.js';      // (Dec 22) the old paved causeway
import { placeSpots, groundShapes, campSpots, moveFirstCamp, FIRST, SIZE } from './storm_layout.js';

const { atan2, cos, sin, hypot, PI } = Math;
const QS = new URLSearchParams(location.search);

// ---------------------------------------------------------------- Coven's look (copied from mere_marks.js, which copied isle_marks.js; unchanged)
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

// ---------------------------------------------------------------- the cheaper copies (copied from mere_marks.js, which copied isle_marks.js; unchanged)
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


// a baked piece as two meshes, near and far (Eleven Altars' own two models), swapped by distance
function bakedPair(D, mat) { const near = new THREE.Mesh(bakedGeometry(D, 0), mat), far = new THREE.Mesh(bakedGeometry(D, 1), mat), g = new THREE.Group(); far.visible = false; g.add(near, far); return { g, near, far, tris: D.near.tris, farTris: D.far.tris }; }

export class StormMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.pairs = []; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;
    this.farD = preset === 'phone' ? 90 : 140;          // the baked places: their far model past this
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = placeSpots(W), scene = this.scene;
    // the ground under the places (storm_layout.js groundShapes), shaped before anything stands on it
    this.shaped = {}; for (const g of groundShapes(W, P)) this.shaped[g.name] = shapeGround(W, U, g.x, g.z, g.reach, g.fn);
    // nothing that grows stands in a place
    const R = [{ x: P.lighthouse.x, z: P.lighthouse.z, r: SIZE.pad + 6 }, { x: P.great.x, z: P.great.z, r: SIZE.stack.r + 3 },
      ...P.hamlets.map(H => ({ x: H.x, z: H.z, r: SIZE.hamlet.r + 4 })), { x: P.cave.x, z: P.cave.z, r: SIZE.cave.deep + 4 }, ...(P.ledge ? [{ x: P.ledge.x, z: P.ledge.z, r: SIZE.ledge.r + 2 }] : []),
      ...P.road.pts.filter((_, i) => i % 3 === 0).map(p => ({ x: p.x, z: p.z, r: P.road.w + 2 })), ...this.causewayDots(P)];
    this.cleared = clearProps(W, R, Object.keys(W.kinds || {})); W.dirtyKinds = true;
    await progress('Raising the lighthouse', 0.9);
    this.lighthouse(P.lighthouse);
    this.pavedRoad(P.causeway);
    await progress('The hamlets', 0.92);
    for (const H of P.hamlets) this.hamlet(H);
    await progress('The great altar on its stack', 0.93);
    this.altar(P.great);
    // the camp altars' spots, then the first one moved near the start and its ground levelled (as Mirrormere)
    this.camps = campSpots(W, P);
    this.start = { x: P.start.x, z: P.start.z, yaw: P.start.yaw }; W.SPAWN = { ...this.start };
    { const f = moveFirstCamp(W, P, this.camps, P.start); if (f) { const y = W.h(f.x, f.z), F = FIRST; this.firstCampCells = shapeGround(W, U, f.x, f.z, F.ease + 1, (x, z, h) => y + (h - y) * smooth(F.level, F.ease, hypot(x - f.x, z - f.z))); f.y = y; } }
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + (it.tris || 0), 0);
  }
  causewayDots(P) { const C = P.causeway, out = []; for (let t = 0; t <= C.len; t += 4) out.push({ x: C.a.x + sin(C.yaw) * t, z: C.a.z + cos(C.yaw) * t, r: C.w / 2 + 2 }); return out; }
  // (Dec 22) the old paved causeway laid on that ridge: worn slabs, kerbs, pitched sides down into the sea, broken off at the gap, its
  // fallen stones there. Only to be seen: the ground she walks on is the ridge, as before (no floor and no solid is added)
  pavedRoad(C) {
    const W = this.world, ux = sin(C.yaw), uz = cos(C.yaw), at = t => [C.a.x + ux * t, C.a.z + uz * t], g = C.gap, h = g.len / 2, ground = (x, z) => W.h(x, z);
    const R = this.road = new PavedRoad({ water: WL, tint: [1.16, 1.08, 0.98], seed: 9, farD: this.preset === 'phone' ? 34 : 60 });
    R.run(...at(-2.5), ...at(g.at - h + 0.3), C.top, { to: 'broken' }).run(...at(g.at + h - 0.3), ...at(C.len + 1.5), C.top, { from: 'broken' });
    fallen(R, { x: at(g.at)[0], z: at(g.at)[1], yaw: C.yaw, half: h, w: C.w, ground, seed: 11 });
    steps(R, { x: C.a.x, z: C.a.z, yaw: C.yaw, from: C.len - 6, to: C.len + 1.5, ground });      // up the lighthouse's rock
    this.scene.add(R.done());
  }
  // the lighthouse: the keep's whole tower on its rock, its tall window toward the land (+z faces the causeway's land end);
  // the lens and its four prisms on the roof platform, unlit (the Rite of the Lamp Room lights it: storm_rite.js)
  lighthouse(L) {
    const mat = gradeShader(bakedMaterial(TOWER)), T = bakedPair(TOWER, mat), C = this.P.causeway, yaw = atan2(C.a.x - L.x, C.a.z - L.z);
    T.g.position.set(L.x, L.y - 0.15, L.z); T.g.rotation.y = yaw; this.scene.add(T.g); T.g.updateMatrixWorld(true);
    for (const m of [T.near, T.far]) fixNormals(m.geometry);
    const sg = bakedGeometry(TOWER, 1).clone(); sg.applyMatrix4(T.far.matrixWorld); this.solids.add(sg); this.solidParts = (this.solidParts || 0) + 1;
    this.pairs.push({ ...T, x: L.x, z: L.z, r: 7 });
    const lens = this.lens = new LensPrisms(); lens.root.position.set(L.x, L.y - 0.15 + SIZE.tower.floor, L.z); lens.root.rotation.y = yaw; this.scene.add(lens.root);
    lens.set([0, 0, 0, 0]); lens.lit = 0; lens.lamp(false, 0); this.dropLights(lens.root);
    this.roof = { x: L.x, y: L.y - 0.15 + SIZE.tower.floor, z: L.z, yaw, r: 5.4 };
    this.list.push({ name: 'The lighthouse', kind: 'lighthouse', x: L.x, z: L.z, grp: T.g, tris: T.tris + (lens.tris || 0) });
  }
  // a hamlet: three ruined houses (two with what is left of their roofs) on its level ground, turned along the slope
  hamlet(H) {
    const W = this.world, mh = gradeShader(bakedMaterial(RUINHOUSE)), mr = gradeShader(bakedMaterial(RUINROOF)), grp = new THREE.Group(); let tris = 0;
    const e = 20, a0 = atan2(-(W.h(H.x + e, H.z) - W.h(H.x - e, H.z)), W.h(H.x, H.z + e) - W.h(H.x, H.z - e)) || 0, ca = cos(a0), sa = sin(a0);
    SIZE.hamlet.houses.forEach(([ox, oz, rot, s], i) => {
      const x = H.x + ox * ca + oz * sa, z = H.z - ox * sa + oz * ca, y = H.y - 0.05;
      for (const [D, m, on] of [[RUINHOUSE, mh, true], [RUINROOF, mr, i !== 1]]) { if (!on) continue;
        const T = bakedPair(D, m); T.g.position.set(x, y, z); T.g.rotation.y = rot + a0; T.g.scale.setScalar(s); grp.add(T.g); T.g.updateMatrixWorld(true);
        for (const q of [T.near, T.far]) fixNormals(q.geometry);
        if (D === RUINHOUSE) { const sg = bakedGeometry(D, 1).clone(); sg.applyMatrix4(T.far.matrixWorld); this.solids.add(sg); this.solidParts = (this.solidParts || 0) + 1; }
        this.pairs.push({ ...T, x, z, r: 6 }); tris += T.tris; }
    });
    this.scene.add(grp);
    this.list.push({ name: H.key === 'hamletSouth' ? 'The south hamlet' : 'The north hamlet', kind: 'hamlet', x: H.x, z: H.z, grp, tris });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  // the great altar on the stack's top: Eleven Altars' greatAltar, the Stormwall's own, asleep, turned as storm_layout.js gives it (its back to the
  // broken arch's side); its kit pieces get the cheaper copies, as Mirrormere's
  altar(G) {
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'stormwall', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(this.world, G.x, G.base, G.z, G.face) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(G.x, G.base, G.z); A.grp.rotation.y = G.face; this.scene.add(A.grp);
    greatSolids(this.solids, A, G.x, G.base, G.z, G.face);      // its steps, its table and its pillars are solid (epic/altars/wreck.js GAME.solids)
    A.update(0, 0);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: G.x, z: G.z, y: G.base, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar', kind: 'altar', x: G.x, z: G.z, grp: A.grp, tris: A.tris, great: true });
  }
  updraft() { return null; }
  update(dt, cam) {
    for (const p of this.pairs) { const d = hypot(cam.x - p.x, cam.z - p.z), far = this.force != null ? this.force > 0 : d > this.farD + p.r; p.g.visible = !this.off; p.near.visible = !far; p.far.visible = far; }
    if (this.road) this.road.update(cam, this.off);
    if (this.lens) { this.lens.root.visible = !this.off && !this.lensHidden && hypot(cam.x - this.roof.x, cam.z - this.roof.z) < this.cullD; this.lens.update(dt); }
    const g = this.great; if (!g) return; const d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
  }
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2), tris: it.tris }; });
  }
}
