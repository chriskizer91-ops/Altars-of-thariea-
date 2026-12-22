// The Glass Desert, step 2: the places, full size, at their spots (glass_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (so the caravan town stays a ruin, as Eleven Altars' lore has it; no
// tents and no people are added: who they are and where they camp is his to say).
//
// Every piece is Eleven Altars' own, read from its clone at build time (as mere_marks.js does for Mirrormere):
//   - the caravan town (ruin): six of Eleven Altars' ruined town houses (kits/bake ruinhouse, ruinroof: the Heartwood's
//     ruins, Coven's towns come back as ruins), laid round a square as its own small towns are (glass_layout.js TOWN), on
//     ground made level; the strange light in their windows (kits/ruins/glow.js); their walls solid (kits/ruins/index.js
//     ruinCollide, copied below: that file also loads the town wall, 0.7 MB, which is not used here)
//   - the dry oasis: the great altar (altars2/models.js greatAltar, the Glass Desert's own: its pale sandstone, its brass
//     and its astrolabes), on its dais with its three steps (solid: chapter/mirrormere/island.js daisSolids, used
//     unchanged), on a wide disc of dark fused glass (the lore's "a dais of fused glass": a plain shape here, a call he
//     can overrule). ASLEEP: unlit until it is lit (step 3)
//   - the Rite of the Glass's table (props/hourglasses.js: the palm-wood table on a step of fused glass, the brass
//     astrolabe, the seven-minute and four-minute glasses in their yokes), at the oasis in front of the altar (solid)
//   - the Old Burn and the glass fields: the land's own (glass_place.js: the crater of black glass, the long flows of
//     fused dunes and their shards, Eleven Altars' kits/glass); nothing more is built there
//   - the buried caravan: (since Dec 22) its own model (assets/3d/kits/caravan): a wagon sunk to its arched roof in the sand,
//     the hoops of another, on open ground (glass_layout.js BURIED)
// Left out on purpose: anything that lights, grows or is picked up (step 3), the beasts and the Hourglass (step 4: its
// spot is marked, glass_layout.js), Noi's airship, extra lights (the window light is a glowing shape, not a light).
// Coven's look: Home Isle's colour grade, copied from mere_marks.js (step 5 can fold them into game/shared/).
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/hourglass.js';
import * as EPIC from '../shared/epic/altars/hourglass.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';
import { daisSolids } from 'ea/chapter/mirrormere/island.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { Hourglasses } from 'ea/props/hourglasses.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import RUINHOUSE from 'ea/kits/bake/ruinhouse.baked.js';
import RUINROOF from 'ea/kits/bake/ruinroof.baked.js';
import CARAVAN from '../../assets/3d/kits/caravan.baked.js';      // (Dec 22: tools/models/places/leftovers.py)
import { WALLS, T as WALL_T } from 'ea/kits/ruins/layout.mjs';
import { windowGlow } from 'ea/kits/ruins/glow.js';
import { U } from 'ea/world.js';
import DATA from './glass_data.js';
import { placeSpots, clearings, campSpots, TOWN, OASIS, CAMP } from './glass_layout.js';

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

// ---------------------------------------------------------------- the ruins' walls (kits/ruins/index.js ruinCollide, copied)
// each wall section of a house is a box in the house's own frame (layout.mjs); a witch is pushed back out of any she walks
// into (the door and the gaps let her in)
const BOXES = []; for (const Wl of WALLS) for (const [x0, x1, , yt] of Wl.sections) if (yt > 0.7) BOXES.push({ W: Wl, x0, x1, yt });
export function ruinCollide(world, p, r) {
  const R0 = world.ruins; if (!R0) return;
  for (const h of R0.houses) {
    const dx = p.x - h.x, dz = p.z - h.z; if (dx * dx + dz * dz > 100 * h.s * h.s) continue;
    if (p.y > h.y + 9 * h.s) continue;
    const c = cos(h.rot), s = sin(h.rot);
    let lx = (dx * c - dz * s) / h.s, lz = (dx * s + dz * c) / h.s;
    for (const B of BOXES) {
      if (p.y > h.y + B.yt * h.s + 0.3) continue;
      const Wl = B.W, wc = cos(Wl.yaw), ws = sin(Wl.yaw);
      const qx = lx - Wl.at[0], qz = lz - Wl.at[2], ax = qx * wc - qz * ws, az = qx * ws + qz * wc;
      const hx = (B.x1 - B.x0) / 2, mx = (B.x0 + B.x1) / 2, rr = r / h.s;
      const ex = hx + rr - Math.abs(ax - mx), ez = WALL_T + rr - Math.abs(az);
      if (ex <= 0 || ez <= 0) continue;
      let bx = ax, bz = az; if (ez < ex) bz += Math.sign(az || 1) * ez; else bx += Math.sign(ax - mx || 1) * ex;
      lx = bx * wc + bz * ws + Wl.at[0]; lz = -bx * ws + bz * wc + Wl.at[2];
    }
    p.x = h.x + (lx * c + lz * s) * h.s; p.z = h.z + (-lx * s + lz * c) * h.s;
  }
}

export const NAMES = { town: 'The caravan town', oasis: 'The dry oasis', burn: 'The Old Burn', fields: 'The glass fields', buried: 'The buried caravan' };
// a little ground levelled round a spot (to its middle's height), eased back to the land
function level(W, x, z, flat, ease) { const y = W.h(x, z); return { y, cells: shapeGround(W, U, x, z, flat + ease + 1, (px, pz, h) => y + (h - y) * smooth(flat, flat + ease, hypot(px - x, pz - z))) }; }

export class GlassMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.off = false; this.force = null; this.cells = {};
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;          // the great altar: drawn within this (as Mirrormere's)
    const D = (Q && Q.treeD) || [120, 260, 520];
    this.houseD = [D[0] * 2.6, D[2] * 1.25];               // the houses' near copy within the first, the far one to the second (Eleven Altars' ruinKinds)
  }
  async build(progress = async () => {}) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = placeSpots(W, DATA), scene = this.scene;
    // nothing grows or lies where a place stands (dunes' shards, tufts, scrub)
    this.cleared = clearProps(W, clearings(P), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    await progress('Raising the caravan town', 0.9);
    this.town(P);
    await progress('The dry oasis', 0.92);
    const o = level(W, P.oasis.x, P.oasis.z, OASIS.level, OASIS.ease); this.cells.oasis = o.cells;
    this.altar({ x: P.altar.x, z: P.altar.z, base: o.y, face: P.altar.face });
    this.table(P.table);
    await progress('The buried caravan', 0.93);
    if (P.buried) this.buried(P.buried);
    // the start: where Noi's ship lands, just outside the caravan town, facing the oasis; its ground levelled 3.5 m round
    const L = P.landing, s = level(W, L.x, L.z, 3.5, 7); this.cells.start = s.cells;
    this.start = { x: L.x, z: L.z, yaw: L.yaw, y: s.y }; W.SPAWN = { x: L.x, z: L.z, yaw: L.yaw };
    // the camp altars' spots (glass_layout.js CAMP; step 3 builds them): a little ground levelled at each (3.5 m round,
    // eased out to 7 m), and everything cleared 8 m round (Eleven Altars' clearing for its lesser altars)
    this.camps = campSpots(W, P);
    for (const c of this.camps.spots) { const l = level(W, c.x, c.z, CAMP.level, CAMP.ease); c.y = l.y; c.levelledTo = +l.y.toFixed(2); }
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    // the places' names for the map's "where am I" (glass_place.js where)
    W.placeNames = [{ ...P.town, r: TOWN.level + 10 }, { ...P.oasis, r: OASIS.level + 10 }, { ...P.burn, r: P.burn.r * 1.3 }, { ...P.fields }, ...(P.buried ? [{ ...P.buried, r: 25 }] : [])]
      .map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r }));
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s2, it) => s2 + (it.tris || 0), 0);
  }
  // the caravan town: its ground levelled, the houses along a street that runs toward the oasis, the window light, the walls solid
  town(P) {
    const W = this.world, t = P.town, l = level(W, t.x, t.z, TOWN.level, TOWN.ease); this.cells.town = l.cells;
    const dx = P.oasis.x - t.x, dz = P.oasis.z - t.z, a0 = atan2(-dz, dx), ca = cos(a0), sa = sin(a0);
    const houses = [];
    for (const [ox, oz, rot, s, roof, hue] of TOWN.houses) {
      const x = t.x + ox * ca + oz * sa, z = t.z - ox * sa + oz * ca;
      houses.push({ x, y: W.h(x, z) - 0.05, z, rot: rot + a0, s, roof: !!roof, hue, lit: 0.9 });
    }
    const grp = new THREE.Group(); grp.name = 'the caravan town';
    const make = (D, list) => {
      const mat = gradeShader(bakedMaterial(D)), out = [];
      for (let lod = 0; lod < 2; lod++) {
        const g = bakedGeometry(D, lod); fixNormals(g);
        const m = new THREE.InstancedMesh(g, mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
        list.forEach((h, i) => { q.setFromEuler(e.set(0, h.rot, 0)); m4.compose(new THREE.Vector3(h.x, h.y, h.z), q, new THREE.Vector3(h.s, h.s, h.s)); m.setMatrixAt(i, m4); });
        m.frustumCulled = false; m.visible = lod === 0; grp.add(m); out.push({ mesh: m, tris: triCount(g) * list.length });
      }
      return out;
    };
    const house = make(RUINHOUSE, houses), roof = make(RUINROOF, houses.filter(h => h.roof));
    this.scene.add(grp);
    const glow = windowGlow(houses); this.scene.add(glow.mesh);
    W.ruins = { houses, walls: [] };
    W.place.collide = (w, p, r) => ruinCollide(w, p, r);
    this.townM = { grp, glow, levels: [0, 1].map(k => [house[k].mesh, roof[k].mesh]), shown: 0, x: t.x, z: t.z, houses, a0 };
    this.list.push({ name: NAMES.town, kind: 'town', x: t.x, z: t.z, grp, tris: house[0].tris + roof[0].tris + glow.tris });
  }
  // the great altar on its dais at the dry oasis: Eleven Altars' greatAltar, the Glass Desert's own, asleep; turned to face
  // the caravan town; on a disc of dark fused glass; its kit pieces get Home Isle's cheaper copies (copied from mere_marks.js)
  altar(I) {
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'glassdesert', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(this.world, I.x, I.base, I.z, I.face), flat: 4.6 });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(I.x, I.base, I.z); A.grp.rotation.y = I.face; this.scene.add(A.grp);
    A.update(0, 0);
    // its steps, its table and its pillars are solid (epic/altars/hourglass.js GAME.solids)
    greatSolids(this.solids, A, I.x, I.base, I.z, I.face);
    // the fused glass: a wide low disc round the dais' foot, dark and glossy, a little uneven in colour
    const R = OASIS.dais, g = new THREE.CylinderGeometry(R, R + 0.35, 0.4, 56, 3), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = g.attributes.position.getX(i), z = g.attributes.position.getZ(i), k = 0.5 + 0.5 * sin(x * 0.9 + z * 0.4) * cos(z * 0.7 - x * 0.2);
      col.set([0.10 + 0.08 * k, 0.16 + 0.05 * (1 - k), 0.13 + 0.03 * k], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.translate(0, -0.17, 0);
    const glass = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.35 }));
    glass.position.set(I.x, I.base, I.z); glass.receiveShadow = true; this.scene.add(glass);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const gg of sg) fixNormals(gg);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: I.x, z: I.z, y: I.base, face: I.face, glass, tris: A.tris };
    this.list.push({ name: 'The great altar', kind: 'altar', x: I.x, z: I.z, grp: A.grp, tris: A.tris + 56 * 8, great: true });
  }
  // the Rite of the Glass's table (Eleven Altars' hourglasses prop), facing the altar; a solid post so she walks round it
  table(p) {
    const W = this.world, y = W.h(p.x, p.z), H = this.hg = new Hourglasses({ secondsPerMinute: 2 });
    H.root.position.set(p.x, y, p.z); H.root.rotation.y = p.yaw; this.scene.add(H.root);
    H.root.traverse(o => { if (o.isMesh && !/glass/.test(o.name) && o.material && o.material.isShaderMaterial) { fixNormals(o.geometry); o.material = gradeShader(o.material); } });      // (its two glass bulbs keep their own glass shader)
    const g = new THREE.CylinderGeometry(1.0, 1.0, 1.2, 10); g.translate(p.x, y + 0.6, p.z); this.solids.add(g);
    this.tableAt = { x: p.x, y, z: p.z, yaw: p.yaw };
    this.list.push({ name: 'The table of the glasses', kind: 'table', x: p.x, z: p.z, grp: H.root, tris: H.tris || 0 });
  }
  // the buried caravan (Dec 22, its own model in place of the ruined house's roof that stood in for it): a wagon sunk to its roof, solid
  buried(p) {
    const W = this.world, y = W.h(p.x, p.z), m = new THREE.LOD();
    [0, 1].forEach(l => { const g = bakedGeometry(CARAVAN, l); fixNormals(g); m.addLevel(new THREE.Mesh(g, gradeShader(bakedMaterial(CARAVAN))), l ? (this.preset === 'phone' ? 45 : 80) : 0); });
    m.position.set(p.x, y, p.z); m.rotation.y = p.yaw; this.scene.add(m); m.updateMatrixWorld(true);
    { const g = bakedGeometry(CARAVAN, 1).clone(); g.applyMatrix4(m.matrixWorld); this.solids.add(g); }
    this.list.push({ name: NAMES.buried, kind: 'buried', x: p.x, z: p.z, grp: m, tris: CARAVAN.near.tris });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  grade(root) { root.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { fixNormals(o.geometry); o.material = gradeShader(o.material); } }); }
  updraft() { return null; }
  update(dt, cam) {
    const g = this.great; if (!g) return;
    const d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    g.glass.visible = !this.off && d < this.cullD + 200;
    if (g.model.grp.visible) {
      const dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    // the town: the near copy within the first distance, the far one to the second, none past it
    const T0 = this.townM, dt0 = hypot(cam.x - T0.x, cam.z - T0.z) - 25, k = this.force != null ? Math.min(this.force, 1) : dt0 < this.houseD[0] ? 0 : dt0 < this.houseD[1] ? 1 : 2;
    if (k !== T0.shown || this.off !== T0.off) { T0.levels.forEach((ms, i) => ms.forEach(m => { m.visible = !this.off && i === k; })); T0.glow.mesh.visible = !this.off && k < 2; T0.shown = k; T0.off = this.off; }
    if (this.hg) { this.hg.update(dt); this.hg.root.visible = !this.off && hypot(cam.x - this.tableAt.x, cam.z - this.tableAt.z) < this.cullD; }
  }
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2), tris: it.tris || 0 }; });
  }
}
