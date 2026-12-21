// The Heartwood, step 2: the places, full size, at their spots (hw_layout.js heartSites). Altars of Thariea, Dec 14, 2026.
// Made from Bogmire's bog_marks.js (itself from Mirrormere's mere_marks.js). Christopher, Dec 8: "landmarks should be
// full size" (the land stays at one third); Dec 11: mostly ruins (the walled town, the chapel and the lakeside houses stay
// ruins with nobody home, as Eleven Altars has them: no tents and no people are added).
//
// Every place is Eleven Altars' own, made by its own code, read from its clone at build time, and each hands its own
// collision shapes to Solids as there:
//   - its Heartwood chapter's places (chapter/heartwood/landmarks.js, class Landmarks, used unchanged): the oldest oak by
//     the ruined chapel, its roots under the great altar's dais; the fallen belfry's stump and stones; the town gate half
//     swallowed by a trunk; the hollow giant (climb inside: the wind goes up it like a chimney, marks.updraft); the root
//     bridge across a green lake; the Rootway trees (they glow once Rootway is learned); the chapel's straylight (the
//     bell's casting replayed as shadows on the walls when a witch stands inside; hooded shapes, no faces)
//   - the ring of the oldest trees round the fallen belfry's clearing (chapter/heartwood/ring.js RootRing, unchanged): the
//     trunks and briar shoulder to shoulder, one way through, the high root arch, its vine curtain hung until Vinecall is
//     cast at its foot (hw_cast.js). Rootway also comes up inside (the belfry's Rootway tree)
//   - the great altar by the ruined chapel (altars2/models.js greatAltar, the Heartwood's own), asleep: unlit (step 3)
//   - the cut trunk of the Rite of the Rings in the chapel yard (chapter/heartwood/rings.js RiteOfRings: the baked
//     trunk_rings prop, its rings scrambled as there), facing the great altar
// Left out on purpose: anything that lives (step 4: the deer, owls, badgers, boars, martens, sapwights, the Elder Hart,
// the Gnaw, and the Knell itself in the belfry: its spot is kept, S.knellSpot), and the extra lights (as Mirrormere and
// Bogmire: the arch's light, the hollow giant's lamp and the chapel's lamp; their glowing shapes stay).
// Coven's look: Mirrormere's (copied unchanged through bog_marks.js): Home Isle's colour grade on the baked places and the
// great altar, and Home Isle's cheaper copies of the great altar far off.
import * as THREE from 'three';
import { Landmarks } from 'ea/chapter/heartwood/landmarks.js';
import { RootRing } from 'ea/chapter/heartwood/ring.js';
import { RiteOfRings } from 'ea/chapter/heartwood/rings.js';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/bells.js';
import * as EPIC from '../shared/epic/altars/bells.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';

const { hypot } = Math;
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

export class HeartMarks {
  constructor(scene, world, solids, Q, preset, o = {}) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset; this.o = o;
    this.list = []; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;           // the great altar and the cut trunk: drawn within this (as Mirrormere)
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, S = this.S = this.P = W.sites2, scene = this.scene, solids = this.solids;
    // (the places' clearing is done by the land, hw_world.js chapterLand: Eleven Altars' chapter's own)
    await progress('Growing the oldest trees', 0.9);
    // the ring of the oldest trees round the belfry (Eleven Altars' RootRing)
    const ring = this.ring = new RootRing({ scene, world: W, at: S.ring, arch: S.arch, quality: this.preset });
    this.dropLights(ring.grp); ring.archLight = null;
    this.list.push({ name: 'The ring of the oldest trees', kind: 'ring', x: S.ring.x, z: S.ring.z, grp: ring.grp, tris: ring.tris });
    // Eleven Altars' own places (its Landmarks class)
    await progress('Hollowing the giant', 0.91);
    const LM = this.lm = new Landmarks({ scene, solids, world: W, S });
    this.dropLights(LM.grp); this.grade(LM.grp);
    if (LM.chapelLamp) LM.chapelLamp = { intensity: 0 };        // (its lamp is gone; the replay still sets a number on it)
    LM.onReplay = () => this.o.say && this.o.say(this.o.lines ? this.o.lines.replay : '', 5600);
    for (const p of LM.parts) { const n = this.nameOf(p); this.list.push({ name: n.name, kind: n.kind, x: p.x, z: p.z, grp: p.grp, part: p }); }
    // the great altar by the ruined chapel, and the cut trunk
    await progress('Waking the great altar', 0.92);
    this.altar(S.great);
    this.ringSave = { s: { rings: null }, flags: {}, done(k, v) { if (v !== undefined) this.flags[k] = !!v; return !!this.flags[k]; }, save() { } };
    const R = this.rings = new RiteOfRings({ scene, solids, world: W, at: S.rings, save: this.ringSave });
    this.dropLights(R.rig.root); this.grade(R.rig.root);
    this.list.push({ name: 'The cut trunk (the Rite of the Rings)', kind: 'rings', x: S.rings.x, z: S.rings.z, grp: R.rig.root, tris: R.tris });
    // the camp altars' spots (step 3 builds the altars: hw_growth.js); their pads were levelled by the land
    this.camps = { spots: S.lesser };
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    for (const it of this.list) { if (it.grp.updateMatrixWorld) it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    // (the ring is drawn by distance, none yet: its box is the ring itself)
    { const it = this.list.find(q => q.kind === 'ring'), b = it.box.makeEmpty(), y = W.h(S.ring.x, S.ring.z), r = S.ring.r + 6;
      b.expandByPoint(new THREE.Vector3(S.ring.x - r, y - 2, S.ring.z - r)); b.expandByPoint(new THREE.Vector3(S.ring.x + r, y + 46, S.ring.z + r)); }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  nameOf(p) {
    const S = this.S, near = (q, r = 3) => q && hypot(p.x - q.x, p.z - q.z) < r;
    if (near(S.oak)) return { name: 'The oldest oak', kind: 'oak' }; if (near(S.belfry) || near(S.tower)) return { name: 'The fallen belfry', kind: 'belfry' };
    if (near(S.gate) || near(S.gate.trunk)) return { name: 'The town gate', kind: 'gate' }; if (near(S.hollow)) return { name: 'The hollow giant', kind: 'hollow' };
    if (S.bridge && (near(S.bridge.mid, 30) || near(S.bridge.a) || near(S.bridge.b))) return { name: 'The root bridge', kind: 'bridge' };
    if (near(S.chapelHouse)) return { name: "The chapel's straylight", kind: 'chapel' };
    if (S.trees.some(t => near(t, 8))) return { name: 'A Rootway tree', kind: 'rootway' };
    return { name: 'A place', kind: 'place' };
  }
  // no extra lights (as Mirrormere)
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  grade(root) { root.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { fixNormals(o.geometry); o.material = gradeShader(o.material); } }); }
  // the great altar by the ruined chapel: Eleven Altars' greatAltar, the Heartwood's own, asleep; facing the chapel's house
  // (hw_layout.js great.rot), on the ground. Its kit pieces get Home Isle's cheaper copies (as Mirrormere)
  altar(I) {
    const W = this.world, y = W.h(I.x, I.z), lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'heartwood', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(W, I.x, y, I.z, I.rot), omit: ['oaks'] });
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
    // its steps, its table and its pillars are solid (epic/altars/bells.js GAME.solids)
    greatSolids(this.solids, A, I.x, y, I.z, I.rot);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: I.x, z: I.z, y, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar', kind: 'altar', x: I.x, z: I.z, grp: A.grp, tris: A.tris, great: true });
  }
  trisOf(it) {
    if (it.tris) return it.tris;
    let t = 0; const far = this.lm && this.lm.trunkFar;
    it.grp.traverse(o => { if (o.isMesh && o.geometry !== far) t += o.userData.tris || triCount(o.geometry) * (o.isInstancedMesh ? o.count : 1); });
    return (it.tris = t);
  }
  // the Rootway trees' glow (0..1): on once Rootway is learned (Eleven Altars' setRootGlow)
  rootGlow(k) { if (this.lm) this.lm.setRootGlow(k); }
  // the hollow giant's updraft (Eleven Altars' wells: the wind goes up inside it like a chimney)
  updraft(p) { return this.lm ? this.lm.updraft(p) : null; }
  // the ring's trunks, near and far models by what the camera sees (Eleven Altars' HeartEdge does this through onView)
  updateView(cam, frustum) { if (this.ring && !this.off) this.ring.updateView(cam, frustum); else if (this.ring) this.ring.grp.visible = false; }
  update(dt, cam, witches, t, pp) {
    const LM = this.lm; if (!LM) return;
    LM.update(dt, cam, pp || (witches && witches[0] && witches[0].pos)); LM.grp.visible = !this.off;
    this.ring.update(dt);
    const g = this.great, d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    this.rings.rig.root.visible = !this.off && hypot(cam.x - this.S.rings.x, cam.z - this.S.rings.z) < this.cullD;
  }
  // for the tests and the report: each place's size and where it stands
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2),
      box: [b.min.x, b.min.z, b.max.x, b.max.z].map(v => +v.toFixed(2)), tris: this.trisOf(it) }; });
  }
}
