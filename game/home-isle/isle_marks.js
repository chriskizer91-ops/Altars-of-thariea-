// Home Isle, step 2: the Moonwood's landmarks, full size, at their spots (isle_layout.js). Altars of Thariea, Dec 8, 2026.
//
// Every landmark is Eleven Altars' own model, made by its own code (game/src/landmarks.js and altars.js, read from its
// clone at build time; ea_patches.mjs lets its pieces out, as the test meadow did for the Windneedle): the Moonstair, the
// Windneedle and its updraft wells, the Moonstair's well and the Sky Garden's well, the Drift and the Sky Garden, the
// Hidden Library behind the Veilfall, Elderhollow, Thimble Cottage, the Wellstair, the Starfall Observatory, the Lantern
// Mesa's beacon, and the eleven little altars (world.js ALTARS, made by altars.js's own kinds; asleep: step 3 lights them).
// Each hands its own simple collision shapes to Solids, as in Eleven Altars, so the witches stand on floors, climb stairs
// and are stopped by walls.
// Altars: new here (Claude's, each a proposal):
//   - Coven's look: the same shapes and painted colours, seen through a colour grade so they sit in Coven's dusk (stone a
//     little greyer and warmer, leaves and moss toward the dusk greens the plants already have, glows a little softer)
//   - farther off, cheaper copies of each landmark. On the Phone setting the Moonstair is Eleven Altars' own lighter one
//     (its Phone setting's). Then each landmark has three simpler copies, made when the page starts by the simplifier the
//     witches' own lighter levels already use (meshoptimizer, in Coven's files): points are taken away until the shape
//     is off by at most 3 cm, 10 cm or 30 cm, and pieces smaller than that go. A copy is shown only from where that
//     error is under about one dot on the screen (LOD below), so it can't be told from the full model
//   - no extra lights: Eleven Altars' cave lights and altar lights are left out (every extra light costs every surface on
//     the phone); the cave is lit by its own glowing crystals, lanterns and glow-worms
import * as THREE from 'three';
import { moonstair, needle, well, island, library, elderhollow, cottage, wellstair, observatory, beacon, WIND, WATERFALL, MIST, Col } from 'ea/landmarks.js';
import { KIT, kitMaterials, pieceGeometry, pieceInstance, animateSpins } from 'ea/altars.js';
import * as GEO from 'ea/geo.js';
import { U } from 'ea/world.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import PAVILION from '../../assets/3d/kits/moonpavilion.baked.js';      // (Dec 22: made pieces; tools/models/places/leftovers.py)
import BENCH from '../../assets/3d/kits/gardenbench.baked.js';
import BEACON from '../../assets/3d/kits/mesabeacon.baked.js';
const MADE = { pavilion: PAVILION, bench: BENCH, beacon: BEACON };
import { CAVE, POOL, SPOTS, WELL_SPOTS, DRIFT_SPOTS, ALTAR_SPOTS, SITE_SPOTS, MS_EA_GROUND, eaGround, NUDGES } from './isle_layout.js';
import * as EA_LAYOUT from 'ea/layout.js';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/bower.js';
import * as EPIC from '../shared/epic/altars/bower.js';
import FINDS from './finds.json';      // Dec 10: the glow of the Drift's fifth island (finds.json driftGlow)

const { atan2, cos, sin, hypot, PI } = Math;
const QS = new URLSearchParams(location.search);

// ---------------------------------------------------------------- Coven's look for Eleven Altars' landmark material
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

// ---------------------------------------------------------------- the cheaper copies
// LOD.err: how far (metres) each simpler copy's shape may be off. A copy is used once the camera is farther than err x
// LOD.px[setting] metres from the landmark's nearest point (about where that error is one dot on the screen).
export const LOD = { err: [0.03, 0.1, 0.3], px: { phone: 520, laptop: 800, ultra: 1200 } };
// take points out of one merged piece until it is off by at most err metres (absolute); pieces smaller than err go. Points
// in the same place (the seams between faces) are treated as one, so nothing tears open. Returns a new geometry.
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
// a few of Eleven Altars' pieces have points with no direction (where a lathe closes to a point, or a lid is pinched flat
// above the falls); lit, they work out to "not a number", and the Laptop setting's glow spreads that over the whole
// picture (black). Such points are given straight up.
export function fixNormals(g) {
  const a = g && g.attributes.normal; if (!a) return; const A = a.array; let n = 0;
  for (let i = 0; i < A.length; i += 3) { const l = A[i] * A[i] + A[i + 1] * A[i + 1] + A[i + 2] * A[i + 2]; if (!(l > 1e-12)) { A[i] = 0; A[i + 1] = 1; A[i + 2] = 0; n++; } }
  if (n) a.needsUpdate = true;
}
const triCount = (g) => (g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 0);
// a simpler copy of a whole piece (pieceGeometry's result): its flames and the painted boards only on the first copy
function simplerPiece(G, err, k) {
  const out = { solid: simpler(G.solid, err), thin: simpler(G.thin, err, false), galaxy: simpler(G.galaxy, err), flames: k === 0 ? G.flames : null, smoke: null,
    painted: k === 0 ? G.painted : null, skull: k === 0 ? G.skull : null, spins: G.spins.map(s => ({ ...s, geo: simpler(s.geo, err) })).filter(s => s.geo) };
  out.tris = ['solid', 'thin', 'galaxy', 'flames', 'painted'].reduce((t, q) => t + triCount(out[q]), 0) + out.spins.reduce((t, s) => t + triCount(s.geo), 0);
  return out;
}

export class IsleMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.lit = { value: 1 }; this.M = materials(this.lit);
    this.sleep = { value: 0 }; this.MA = materials(this.sleep);           // the little altars: asleep until step 3 lights them
    // Altars (step 3): each little altar has its own light (its own materials, sharing the same shader programs), so they
    // wake one at a time, as in Eleven Altars (altars.js: each altar's own `lit`, eased up when it is kindled)
    this.list = []; this.spins = []; this.wells = []; this.altars = []; this.times = {}; this.nudges = NUDGES;      // (the nudges: for the tests and the report)
    // where each simpler copy takes over (metres from the landmark's nearest point)
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = 700;                       // and past this it is not drawn at all (Eleven Altars: 300 m past its own reach)
  }
  // build one landmark: the full model (with its collision shapes) and its simpler copies; all placed, one shown at a time
  place(name, build, pos, rotY = 0, seed = 1, opts = {}, o2 = {}) {
    const t0 = performance.now(), M = o2.mats || this.M;
    const K = new Col(), G = pieceGeometry((A) => build(A, K, opts), seed);
    K.into(this.solids, pos, rotY);
    const levels = [G]; if (o2.lod !== false && !QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    const it = { name, x: pos[0], y: pos[1], z: pos[2], pos: pos.slice(), rot: rotY, tris: G.tris, lodTris: levels.slice(1).map(L => L.tris), box: G.box.clone(), shown: -1, cols: K.list.length, levels: [] };
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    for (const L of levels) { const inst = pieceInstance(L, M); inst.grp.position.set(...pos); inst.grp.rotation.y = rotY; inst.grp.visible = false; this.scene.add(inst.grp); it.levels.push(inst); }
    const b = it.box; it.r = Math.max(hypot(b.min.x, b.min.z), hypot(b.max.x, b.max.z), 1);
    it.ms = performance.now() - t0; this.list.push(it); return it;
  }
  // the made pieces and Christopher's own trees of a landmark, stood where its builder says (landmarks.js o.put): each with its far models
  made(it, puts) {
    const c = cos(it.rot), s = sin(it.rot), K = this.world.kinds || {}, old = this.oldTree || (this.oldTree = {});
    puts.forEach(([name, x, y, z, ry, sz], i) => {
      const L = new THREE.LOD(), D = MADE[name], T = K['c_' + name + (i % 2)]; if (!D && !T) return;
      if (D) { [0, 1].forEach(l => L.addLevel(new THREE.Mesh(bakedGeometry(D, l), bakedMaterial(D, {})), l ? (this.preset === 'phone' ? 45 : 80) : 0)); L.scale.setScalar(sz); }
      else { const h = old[name] || (old[name] = (() => { const g = GEO[name + 'LODs'](this.world.Q.detail, name === 'oak' ? 31 : 47)[0].build(); g.computeBoundingBox(); return g.boundingBox.max.y; })()); T.geos[0].computeBoundingBox();
        T.geos.slice(0, 3).forEach((g, l) => L.addLevel(new THREE.Mesh(g, T.material(l)), l ? this.Q.treeD ? this.Q.treeD[l - 1] : l * 45 : 0)); L.scale.setScalar(sz * h / T.geos[0].boundingBox.max.y); }
      L.position.set(it.pos[0] + x * c + z * s, it.pos[1] + y, it.pos[2] - x * s + z * c); L.rotation.y = it.rot + ry; this.scene.add(L); L.updateMatrixWorld(true); (it.extra || (it.extra = [])).push(L);
    });
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, h = (x, z) => W.h(x, z), lite = this.preset === 'phone', S = SPOTS;
    // heights of what floats and of the updrafts' tops: Eleven Altars' own, above the Moonstair's foot
    const msFoot = h(S.moonstair.x, S.moonstair.z), up = msFoot - MS_EA_GROUND();
    this.msFoot = msFoot;
    await progress('Raising the Moonstair', 0.935);
    { const p = S.moonstair, gy = msFoot, sp = W.SPAWN;
      this.place('Moonstair', moonstair, [p.x, gy, p.z], 0, 5, { h: p.h, turns: p.turns, a0: atan2(sp.z - p.z, sp.x - p.x), lite });
      this.tops = [{ name: 'Moonstair', x: p.x, z: p.z, y: gy + p.h }]; }
    await progress('Raising the Windneedle', 0.94);
    { const p = S.needle, gy = h(p.x, p.z); this.place('Windneedle', needle, [p.x, gy, p.z], 0, 9, { h: p.h }); this.tops.push({ name: 'Windneedle', x: p.x, z: p.z, y: gy + p.h }); }
    await progress('Setting the wind wells', 0.945);
    const windMat = WIND();
    for (const w of WELL_SPOTS) {
      const gy = h(w.at.x, w.at.z), foot = w.of === 'needle' ? h(S.needle.x, S.needle.z) : msFoot;
      const top = foot + (w.eaLift - eaGround(...w.eaFoot));
      const it = this.place('Updraft well (' + w.of + ')', well, [w.at.x, gy, w.at.z], 0, 3);
      const H = top - gy, col = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, H, 32, 1, true).translate(0, H / 2, 0), windMat.clone()); col.material.uniforms.uTime = windMat.uniforms.uTime; col.material.uniforms.uH.value = H;
      col.position.set(w.at.x, gy, w.at.z); col.frustumCulled = false; this.scene.add(col); it.extra = [col];
      this.wells.push({ of: w.of, x: w.at.x, z: w.at.z, y0: gy, top, mesh: col });
    }
    await progress('Lifting the Drift', 0.95);
    {
      DRIFT_SPOTS.forEach((d, i) => {
        const trees = d.garden ? [['birch', -12, 6, 0.75, 0.3], ['oak', 10, 10, 0.6, 1.2], ['birch', 13, -7, 0.65, 2.0], ['birch', -6, -14, 0.7, 4.1], ['oak', -15, -4, 0.55, 5.2]]
          : [[i % 2 ? 'oak' : 'birch', d.r * 0.3, -d.r * 0.25, 0.42 + (i % 3) * 0.06, i]];
        const y = d.y + up, rot = PI - i * 0.7;
        // Dec 10 (Christopher: 'three Bridges with a glow'): the fifth island's own glowing veins run wider (no new object)
        const G = FINDS.driftGlow, glow = G && G.i === i;
        const puts = [], it = this.place(d.name, island, [d.x, y, d.z], rot, 20 + i, { r: d.r, garden: d.garden, seed: i * 13, trees, put: (...a) => puts.push(a), veins: glow ? G.veins : undefined }); this.made(it, puts);
        it.float = true; it.r = d.r;
        if (d.garden) {
          this.garden = { x: d.x, z: d.z, y, r: d.r };
          // the garden's stream spilling off its edge (Eleven Altars' own sheet; set where the garden's own path to the edge runs)
          const a = 0.9, lx = cos(a) * d.r, lz = sin(a) * d.r, ex = d.x + lx * cos(rot) + lz * sin(rot), ez = d.z - lx * sin(rot) + lz * cos(rot), H = 60;
          const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.6, H, 2, 40).translate(0, -H / 2, 0), WATERFALL()); sheet.position.set(ex, y, ez); sheet.rotation.y = atan2(ex - d.x, ez - d.z) + PI / 2; sheet.frustumCulled = false; this.scene.add(sheet); (it.extra || (it.extra = [])).push(sheet);
        }
      }); }
    await progress('Pouring the Veilfall', 0.955);
    { const L = S.library, f = L.falls, dx = L.dir.x, dz = L.dir.z, lidY = this.lidY = L.plateauTop;
      const up2 = CAVE.floor - CAVE.ea;      // (Dec 21) the whole cave stands higher, in the map's hillside
      const it = this.place('Hidden Library', library, [0, up2, 0], 0, 31, { fx: f.x, fz: f.z, gx: L.x, gz: L.z, lidY: lidY - up2, dx, dz, cull: 1e9, h: (x, z) => h(x, z) - up2 });
      it.x = L.x; it.z = L.z; it.y = L.floor; it.r = L.r + 9;
      // the lid's top takes the map's dark forest green, so it lies in the hillside
      for (const V of it.levels) V.grp.traverse(o => { const g = o.geometry, q = g && g.attributes, c = q && q.color, nn = q && q.normal; if (!c || !nn || g.userData.lid) return; g.userData.lid = 1; const P = q.position;
        for (let i = 0; i < P.count; i++) if (nn.getY(i) > 0.45 && P.getY(i) > lidY - up2 - 0.2) c.setXYZ(i, 0.035, 0.075, 0.034); c.needsUpdate = true; });
      // the falls: Eleven Altars' own sheet and mist, full width (9 m), from the lid's lip down to the water (11.4 m here)
      const H = lidY + 0.4 - POOL.wl, fw = 9, sheet = new THREE.PlaneGeometry(fw, H, 8, 40), p = sheet.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (H / 2 - p.getY(i)) / H)); p.setZ(i, 2.2 * Math.sqrt(t) - 0.4 * t + 0.15 * sin(p.getX(i) * 2 + t * 4)); }
      sheet.translate(0, -H / 2 + lidY + 0.4, 0);
      const fall = new THREE.Mesh(sheet, WATERFALL()); fall.position.set(f.x + dx * 0.2, 0, f.z + dz * 0.2); fall.rotation.y = atan2(dx, dz); fall.frustumCulled = false; this.scene.add(fall);
      const mm = MIST(), mist = [fall]; for (let k = 0; k < 5; k++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(14 + k * 2, 9 + k), mm); q.position.set(f.x + dx * (2.5 + k * 0.8) + (-dz) * (k - 2) * 1.2, POOL.wl + 2.5 + k * 0.6, f.z + dz * (2.5 + k * 0.8) + dx * (k - 2) * 1.2); q.rotation.y = atan2(dx, dz) + (k - 2) * 0.25; this.scene.add(q); mist.push(q); }
      it.extra = mist; this.library = { x: L.x, z: L.z, r: L.r, floor: L.floor, lidY };
      U.uCave.value.set(L.x, L.z, L.r + 11, lidY - 1.5); }         // the cave's shadow on the ground (isle_place.js), here
    await progress('Growing Elderhollow', 0.958);
    { const p = S.elderhollow, gy = h(p.x, p.z); this.place('Elderhollow', elderhollow, [p.x, gy, p.z], 0, 61, { door: atan2(-p.z, -p.x) }); }
    { const p = S.cottage, gy = h(p.x, p.z); this.place('Thimble Cottage', cottage, [p.x, gy, p.z], p.rot, 62); }
    { const p = S.wellstair, gy = h(p.x, p.z + p.r + 8); this.place('Wellstair', wellstair, [p.x, gy, p.z], 0, 63, { depth: p.depth, a0: atan2(-p.z, -p.x) }); }
    { const p = S.observatory, gy = h(p.x, p.z); this.place('Starfall Observatory', observatory, [p.x, gy, p.z], p.rot, 64); }
    { const p = S.beacon, puts = []; this.made(this.place('Lantern Mesa beacon', beacon, [p.x, h(p.x, p.z), p.z], 0, 7, { put: (...a) => puts.push(a) }), puts); }
    await progress('Setting the little altars', 0.96);
    // the eleven little altars: Eleven Altars' own (altars.js class Altars: each kind's own build, its own seed), asleep
    for (const a of ALTAR_SPOTS) {
      const kind = KIT.KINDS[a.kind] || KIT.KINDS.moon, y = h(a.x, a.z) - 0.04;
      const lit = { value: 0 }, mats = materials(lit);
      const it = this.place(a.name, (A, Kc) => { kind(A); A.sec('table'); }, [a.x, y, a.z], a.rot, 101 + a.i * 17, {}, { mats });
      it.lit = lit; it.mats = mats; it.spot = a;
      // walk round only: one solid post the size of the altar's footprint
      const b = it.box, rr = Math.max(0.5, Math.min(1.6, Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 * 0.8)), K = new Col(); K.cyl(rr, rr, Math.max(0.9, b.max.y), [(b.min.x + b.max.x) / 2, 0, (b.min.z + b.max.z) / 2], 12); K.into(this.solids, [a.x, y, a.z], a.rot);
      it.altar = true; it.cullD = 260; this.altars.push(it);           // (Eleven Altars draws each little altar within 260 m)
    }
    this.great = this.greatAltar(SITE_SPOTS.find(q => q.kind === 'great'));
    this.tris = this.list.reduce((s, it) => s + it.tris, 0) + this.great.tris;
  }
  // the great altar (Dec 21, 2026): Christopher's own, the Lovers' Bower (shared/epic_great.js), in the place of the
  // arch the lands shared; asleep until it is lit (isle_growth.js). Solid, and with the same three simpler copies as the rest
  greatAltar(S) {
    const W = this.world, y = W.h(S.x, S.z), lit = { value: 0 }, A = epicGreat({ region: 'home', B: BAKED, D: EPIC, lit, mats: materials(lit), ground: groundUnder(W, S.x, y, S.z, S.rot) });
    fixNormals(A.stone.geometry); A.grp.position.set(S.x, y, S.z); A.grp.rotation.y = S.rot; this.scene.add(A.grp); A.update(0, 0);
    greatSolids(this.solids, A, S.x, y, S.z, S.rot);
    const levels = [A.props.G]; if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own))); for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    return { model: A, lit, inst, levels, sg, shown: 0, x: S.x, z: S.z, y, tris: A.tris, lodTris: levels.slice(1).map(L => L.tris) };
  }
  // the wind: how hard a well pushes up at p (0 outside): Eleven Altars' own (landmarks.js updraft)
  updraft(p) {
    for (const w of this.wells) { const d = hypot(p.x - w.x, p.z - w.z); if (d < 2.1 && p.y < w.top && p.y > w.y0 - 1) return { k: 1 - KIT.sst(1.2, 2.1, d), top: w.top, x: w.x, z: w.z }; }
    return null;
  }
  // which copy by the camera's distance to the landmark's nearest point; past cullD nothing; what is shown turns
  update(dt, cam) {
    const sp = [], v = this._v || (this._v = new THREE.Vector3());
    for (const it of this.list) {
      if (!it.wbox) { it.wbox = it.box.clone(); it.wbox.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...it.pos), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), it.rot), new THREE.Vector3(1, 1, 1))); }
      const d = it.wbox.distanceToPoint(v.copy(cam)), show = !this.off && d < (it.cullD || this.cullD);      // off: the test panel's switch
      let k = 0; if (this.force != null) k = Math.min(this.force, it.levels.length - 1); else while (k < it.levels.length - 1 && d > this.lodD[k]) k++;
      const want = show ? k : -1;
      if (want !== it.shown) { if (it.shown >= 0) it.levels[it.shown].grp.visible = false; if (want >= 0) it.levels[want].grp.visible = true; it.shown = want; }
      if (it.extra) for (const e of it.extra) e.visible = show;
      if (show) sp.push(...it.levels[k].spins);
    }
    animateSpins(sp, dt, 1);
    const g = this.great; if (g) { const d = hypot(cam.x - g.x, cam.z - g.z), dn = Math.max(0, hypot(d, cam.y - g.y) - 4.7); g.model.grp.visible = !this.off && d < (this.preset === 'phone' ? 260 : 420); let k = 0;
      if (this.force != null) k = Math.min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; } }
  }
  // for the tests: each structure built again exactly as Eleven Altars' own Landmarks.build and Altars build it (its own
  // settings, its own spots' ground), so its size can be set beside the one here. Only the tests call this.
  eaSizes() {
    const box = (fn, seed, o = {}) => { const G = pieceGeometry((A) => fn(A, new Col(), o), seed), b = G.box; return { width: +(b.max.x - b.min.x).toFixed(2), depth: +(b.max.z - b.min.z).toFixed(2), height: +(b.max.y - b.min.y).toFixed(2), tris: G.tris }; };
    const L = EA_LAYOUT, out = {}, lite = this.preset === 'phone', D = this.world.Q.detail, treeGeo = { oak: GEO.oakLODs(D, 31)[0].build(), birch: GEO.birchLODs(D, 47)[0].build() };
    out['Moonstair'] = box(moonstair, 5, { h: L.MOONSTAIR.h, turns: L.MOONSTAIR.turns, a0: atan2(-525 - L.MOONSTAIR.z, 0 - L.MOONSTAIR.x), lite });
    out['Windneedle'] = box(needle, 9, { h: L.NEEDLE.h });
    out['Updraft well'] = box(well, 3);
    L.DRIFT.forEach((d, i) => { const trees = d.garden ? [['birch', -12, 6, 0.75, 0.3], ['oak', 10, 10, 0.6, 1.2], ['birch', 13, -7, 0.65, 2.0], ['birch', -6, -14, 0.7, 4.1], ['oak', -15, -4, 0.55, 5.2]] : [[i % 2 ? 'oak' : 'birch', d.r * 0.3, -d.r * 0.25, 0.42 + (i % 3) * 0.06, i]];
      out[d.name || 'The Drift ' + (i + 1)] = box(island, 20 + i, { r: d.r, garden: d.garden, seed: i * 13, trees, treeGeo }); });
    { const F = L.FALLS, G = L.GROTTO; out['Hidden Library'] = box(library, 31, { fx: F.x, fz: F.z, gx: G.x, gz: G.z, lidY: L.PLATEAU.h, dx: F.dx, dz: F.dz, h: eaGround }); }
    out['Elderhollow'] = box(elderhollow, 61, { door: atan2(-L.ELDERHOLLOW.z, -L.ELDERHOLLOW.x) });
    out['Thimble Cottage'] = box(cottage, 62);
    out['Wellstair'] = box(wellstair, 63, { depth: L.WELLSTAIR.depth, a0: atan2(-L.WELLSTAIR.z, -L.WELLSTAIR.x) });
    out['Starfall Observatory'] = box(observatory, 64);
    out['Lantern Mesa beacon'] = box(beacon, 7);
    for (const a of ALTAR_SPOTS) out[a.name] = box((A) => { (KIT.KINDS[a.kind] || KIT.KINDS.moon)(A); A.sec('table'); }, 101 + a.i * 17);
    return out;
  }
  // for the tests and the report: each landmark's size and where it stands
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, x: +it.x.toFixed(2), z: +it.z.toFixed(2), y: +it.y.toFixed(2), rot: +it.rot.toFixed(3),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), top: +(it.y + b.max.y).toFixed(2), bottom: +(it.y + b.min.y).toFixed(2),
      tris: it.tris, lodTris: it.lodTris, ms: Math.round(it.ms), cols: it.cols }; });
  }
}
