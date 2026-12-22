// Northwood, step 2: the places, full size, at their spots (north_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (the logging town, its sawmill and the hunting lodge stay ruins; no tents
// and no people are added: who they are and where they camp is his to say).
// Made from Mirrormere's mere_marks.js (its look, its cheaper copies far off, its great altar): only Northwood's own
// places are new here. Eleven Altars has no chapter for Northwood, so it has no Northwood landmark models of its own; every
// place is made from models it does have, each a call Christopher can overrule (the report lists them):
//   - the logging town (ruin): Eleven Altars' ruined town house (kits/bake/ruinhouse, its Heartwood ruins), five of them
//     along a street, two with what is left of their roofs (ruinroof), and three stretches of its ruined town wall
//     (edges/bake/ruinwall), laid as its own ruins kit lays a town (kits/ruins/index.js PLANS: north_layout.js TOWN)
//   - the sawmill: no sawmill model exists. A larger roofless ruined house at the street's east end (1.35 times), with its
//     logs stacked beside it (Eleven Altars' fallen pines, laid in north_place.js)
//   - the hunting lodge: no lodge model exists. The ruined house, 1.2 times, with what is left of its roof
//   - the great altar in Eldergrove: Eleven Altars' greatAltar, Northwood's own (altars2/regions.js: its near-black stone,
//     amber metal, owl feathers), ASLEEP (step 3 lights it), in the ring of the oldest pines (north_place.js)
//   - the carved owl perch, the Owl's Rite's tool (Eleven Altars' props/owl_perch.js, baked), beside the great altar
//   - the frozen waterfall: its own model since Dec 22 (assets/3d/kits/frozenfall: a slate crag 15 m wide and 9 m tall with the
//     falls hung over it and its plunge pool), on the wood's steepest face, its back to the face
//   - the Bare Crown's spot (step 4): marked only (this.P.crown, in summary()); nothing stands there yet
//   - the charcoal clearings: Eleven Altars' own, their floors painted black in north_place.js; nothing stands in them
// The houses' walls are solid as in Eleven Altars (kits/ruins ruinCollide, from its house plan: a witch walks in at the
// door); the ice wall, the great altar's dais and the perch are solid as Solids.
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/rookery.js';
import * as EPIC from '../shared/epic/altars/rookery.js';
import { kitMaterials, pieceInstance } from 'ea/altars.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, keepGrassOff, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import RUINHOUSE from 'ea/kits/bake/ruinhouse.baked.js';
import RUINROOF from 'ea/kits/bake/ruinroof.baked.js';
import RUINWALL from 'ea/edges/bake/ruinwall.baked.js';
import FROZENFALL from '../../assets/3d/kits/frozenfall.baked.js';      // (Dec 22: its own model; tools/models/places/leftovers.py)
import { OwlPerch } from 'ea/props/owl_perch.js';
import { addPropToSolids } from 'ea/props/baked.js';
import { U } from 'ea/world.js';
import { campSpots, townPlan } from './north_layout.js';
import { gradeShader, gradeStone, materials, fixNormals, simpler, simplerPiece, triCount, LOD } from './north_look.js';

const { atan2, cos, sin, hypot, PI, max, min, abs } = Math;
const QS = new URLSearchParams(location.search);
// the lodge's size and the levelled ground under each house (its 8 m by 6 m plan, 0.5 m round it, eased out by 3 m)
export const LODGE = { s: 1.2, roof: true };
const FOOT = { a: 4.5, b: 3.5, ease: 3 };

export class NorthMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.off = false; this.force = null; this.ruins = [];
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;           // the great altar, the perch, the ruins: drawn within this (Mirrormere's)
    this.nearD = preset === 'phone' ? 70 : 110;            // the ruins' near model within this, their far model past it
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = W.layout(), scene = this.scene;
    await progress('Raising the logging town', 0.9);
    // the start: the ridge's crown, levelled 3.5 m round, eased out by 7 m (Mirrormere's), so both witches start level
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    { const s = this.start, y = W.h(s.x, s.z); this.startCells = shapeGround(W, U, s.x, s.z, 8, (x, z, h) => y + (h - y) * smooth(3.5, 7, hypot(x - s.x, z - s.z))); }
    // the ruins: the logging town, its sawmill, the hunting lodge
    const T = townPlan(P);
    const lodge = { x: P.lodge.x, z: P.lodge.z, rot: atan2(W.middle.x - P.lodge.x, W.middle.z - P.lodge.z) + PI, s: LODGE.s, roof: LODGE.roof, lodge: true };
    const houses = [...T.houses, lodge];
    for (const h of houses) h.y = this.levelHouse(h);
    W.ruins = { houses: houses.map(h => ({ x: h.x, y: h.y, z: h.z, rot: h.rot, s: h.s })), walls: T.walls.map(w => ({ x: w.x, z: w.z, rot: w.rot, s: 1 })) };
    const hm = this.bakedSet(RUINHOUSE), rm = this.bakedSet(RUINROOF), wm = this.bakedSet(RUINWALL);
    for (const h of houses) { this.ruin(hm, h.x, h.y - 0.05, h.z, h.rot, h.s); if (h.roof) this.ruin(rm, h.x, h.y - 0.05, h.z, h.rot, h.s); }
    for (const w of T.walls) this.ruin(wm, w.x, W.h(w.x, w.z) - 0.2, w.z, w.rot, 1);
    const box = (xs, label, kind) => { const it = { name: label, kind, x: xs.x, z: xs.z, grp: xs.grp }; this.list.push(it); return it; };
    this.townGrp = this.group(this.ruins.filter(r => hypot(r.x - P.town.x, r.z - P.town.z) < 60 && hypot(r.x - P.sawmill.x, r.z - P.sawmill.z) > 6));
    this.millGrp = this.group(this.ruins.filter(r => hypot(r.x - P.sawmill.x, r.z - P.sawmill.z) <= 6));
    this.lodgeGrp = this.group(this.ruins.filter(r => hypot(r.x - P.lodge.x, r.z - P.lodge.z) < 1));
    box({ ...P.town, grp: this.townGrp }, 'The logging town (ruin)', 'town');
    box({ ...P.sawmill, grp: this.millGrp }, 'The sawmill (ruin)', 'sawmill');
    box({ ...P.lodge, grp: this.lodgeGrp }, 'The hunting lodge (ruin)', 'lodge');
    await progress('The frozen waterfall', 0.91);
    if (P.falls) this.falls(P.falls);
    await progress('Eldergrove', 0.92);
    this.altar(P.great);
    this.perch(P.perch);
    // the camp altars' spots (north_layout.js CAMP); the first is levelled 3.5 m round, eased out to 7 m, as Mirrormere's;
    // round every camp altar what grows is cleared 8 m out (Eleven Altars' own clearing for its lesser altars)
    this.camps = campSpots(W, P);
    const f = this.camps.spots[0];
    if (f) { const y = W.h(f.x, f.z); this.firstCampCells = shapeGround(W, U, f.x, f.z, 8, (x, z, h) => y + (h - y) * smooth(3.5, 7, hypot(x - f.x, z - f.z))); f.y = y; f.levelledTo = +y.toFixed(2); }
    for (const c of this.camps.spots) c.y = W.h(c.x, c.z);
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {})); W.dirtyKinds = true;
    // anything that grew on ground levelled since (the houses' and the dais' feet) is set back on it
    for (const k of Object.values(W.kinds || {})) for (const t of k.items || []) t[1] = W.h(t[0], t[2]);
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  // the ground under a house levelled to its middle's height (its plan and 0.5 m round it), eased out by 3 m: Eleven Altars
  // levels its sites for its ruins (region.js sites); here only under each house, so the wood's own ground stays round it
  levelHouse(h) {
    const W = this.world, y = W.h(h.x, h.z), c = cos(h.rot), s = sin(h.rot), A = FOOT.a * h.s, B = FOOT.b * h.s;
    this.levelled = (this.levelled || 0) + shapeGround(W, U, h.x, h.z, max(A, B) + FOOT.ease + 2, (x, z, H) => {
      const dx = x - h.x, dz = z - h.z, lx = dx * c - dz * s, lz = dx * s + dz * c, d = max(abs(lx) - A, abs(lz) - B, 0);
      return y + (H - y) * smooth(0, FOOT.ease, d); });
    return y;
  }
  // a baked piece's near and far models and its material (Mirrormere's grade on it)
  bakedSet(D) {
    const near = bakedGeometry(D, 0), far = bakedGeometry(D, 1), mat = gradeShader(bakedMaterial(D));
    fixNormals(near); fixNormals(far);
    return { near, far, mat, tris: [near.userData.tris || triCount(near), far.userData.tris || triCount(far)] };
  }
  ruin(set, x, y, z, rot, s) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; g.scale.setScalar(s);
    const n = new THREE.Mesh(set.near, set.mat), f = new THREE.Mesh(set.far, set.mat); f.visible = false;
    n.frustumCulled = f.frustumCulled = true; g.add(n, f); this.scene.add(g);
    const r = { x, y, z, grp: g, near: n, far: f, set, shown: 0 }; this.ruins.push(r); return r;
  }
  group(rs) { const g = new THREE.Group(); for (const r of rs) g.add(r.grp); this.scene.add(g); g.userData.ruins = rs; return g; }
  // the frozen waterfall: the ice wall at the foot of the face, its front (-z) turned out, its back to the face; set down
  // to the lowest ground under it (it reaches 3 m below its own ground line), so no edge of it floats
  falls(F) {
    const W = this.world, rot = F.yaw + PI, c = cos(rot), s = sin(rot);
    let lo = 1e9; for (let a = -7; a <= 7; a += 1) for (let b = -2; b <= 2; b += 1) lo = min(lo, W.h(F.x + a * c + b * s, F.z - a * s + b * c));
    const set = this.bakedSet(FROZENFALL), r = this.ruin(set, F.x, lo - 0.3, F.z, rot, 1);
    this.ice = r; r.grp.updateMatrixWorld(true);
    // no grass through the plunge pool's ice (its middle 5 m out from the face, 4.9 by 3.4 m)
    { const px = F.x + 0.1 * c - 5 * s, pz = F.z - 0.1 * s - 5 * c; keepGrassOff(W, U, px, pz, 7, (x, z) => { const dx = x - px, dz = z - pz; return smooth(0.95, 1.12, hypot((dx * c - dz * s) / 5.2, (dx * s + dz * c) / 3.8)); }); }
    const g = set.far.clone(); g.applyMatrix4(r.grp.matrixWorld); this.solids.add(g);
    this.list.push({ name: 'The frozen waterfall', kind: 'falls', x: F.x, z: F.z, grp: r.grp, tris: set.tris[0] });
  }
  // the great altar: Eleven Altars' greatAltar, Northwood's own, asleep; on its ground, levelled 6 m round (its dais is
  // 4.7 m round) and eased out by 10 m, turned to face the way in (the ring's gap). Its kit pieces get Home Isle's cheaper
  // copies (Mirrormere's altar(), unchanged)
  altar(G) {
    const W = this.world, y = W.h(G.x, G.z);
    this.daisCells = shapeGround(W, U, G.x, G.z, 17, (x, z, h) => y + (h - y) * smooth(6, 16, hypot(x - G.x, z - G.z)));
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'northwood', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(W, G.x, y, G.z, G.face) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(G.x, y, G.z); A.grp.rotation.y = G.face; this.scene.add(A.grp);
    keepGrassOff(W, U, G.x, G.z, A.floor.r + 1.4, (px, pz) => smooth(A.floor.r - 0.1, A.floor.r + 0.9, hypot(px - G.x, pz - G.z)));      // no grass through its paving
    A.update(0, 0);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    // its steps, its table and its pillars are solid (epic/altars/rookery.js GAME.solids)
    greatSolids(this.solids, A, G.x, y, G.z, G.face);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: G.x, z: G.z, y, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar (Eldergrove)', kind: 'altar', x: G.x, z: G.z, grp: A.grp, tris: A.tris, great: true });
  }
  // the carved owl perch: Eleven Altars' own, on its ground, turned with the altar; its body solid
  perch(p) {
    const W = this.world, y = W.h(p.x, p.z), O = this.owl = new OwlPerch({});
    O.root.position.set(p.x, y, p.z); O.root.rotation.y = p.yaw - Math.PI / 2; this.scene.add(O.root);      // (the owl looks out along its own +x: turned so it looks the way the altar faces)
    O.root.traverse(o => { if (o.isMesh) fixNormals(o.geometry); });
    try { addPropToSolids(O.P, this.solids, ['body']); } catch (e) { void e; }
    this.list.push({ name: 'The carved owl perch', kind: 'perch', x: p.x, z: p.z, grp: O.root, tris: O.tris });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  trisOf(it) {
    if (it.tris) return it.tris;
    const rs = it.grp.userData.ruins; if (rs) return (it.tris = rs.reduce((t, r) => t + r.set.tris[0], 0));
    let t = 0; it.grp.traverse(o => { if (o.isMesh) t += o.geometry.userData.tris || triCount(o.geometry); }); return (it.tris = t);
  }
  updraft() { return null; }
  update(dt, cam) {
    // the ruins and the ice: the near model close, the far model past nearD, nothing past cullD
    for (const r of this.ruins) {
      const d = hypot(cam.x - r.x, cam.z - r.z), k = this.off || d > this.cullD + 80 ? 2 : this.force != null ? min(this.force, 1) : d > this.nearD ? 1 : 0;
      if (k !== r.shown) { r.near.visible = k === 0; r.far.visible = k === 1; r.shown = k; }
    }
    const g = this.great; if (!g) return;
    const d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    if (this.owl) { this.owl.root.visible = !this.off && hypot(cam.x - this.P.perch.x, cam.z - this.P.perch.z) < this.cullD; this.owl.update(dt); }
  }
  // for the tests and the report: each place's size and where it stands, and the Bare Crown's marked spot
  summary() {
    const out = this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2),
      box: [b.min.x, b.min.z, b.max.x, b.max.z].map(v => +v.toFixed(2)), tris: this.trisOf(it) }; });
    const c = this.P.crown; out.push({ name: "The Bare Crown's spot (step 4: marked, empty)", kind: 'crown', x: +c.x.toFixed(2), z: +c.z.toFixed(2), w: 0, d: 0, h: 0, bottom: +this.world.h(c.x, c.z).toFixed(2), top: +this.world.h(c.x, c.z).toFixed(2), box: [c.x, c.z, c.x, c.z], tris: 0 });
    return out;
  }
}
