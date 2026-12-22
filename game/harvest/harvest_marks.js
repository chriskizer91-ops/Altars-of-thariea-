// Harvest Downs, step 2: the places, full size, at their spots (harvest_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: "There are mostly ruins with
// the lived in places being tents nomadic people" (the farms stay ruins, as Eleven Altars has them; no tents and no
// people are added: who they are and where they camp is his to say).
// Made from Mirrormere's mere_marks.js and Northwood's north_marks.js (their look, their cheaper copies far off, their
// great altar): only Harvest Downs' own places are new here.
//   - the ruined farms, the great barn with the violet light in its hayloft, the windmill: Eleven Altars' own farm kit
//     (kits/farm), laid by the land itself (harvest_place.js: its 'kinds' and 'scatter', unchanged) at full size, solid as
//     there (farmCollide: the barn's walls, a witch walks in at the cart doors). Nothing is added to them here
//   - the great altar on the highest down, in the chalk horse's eye (Eleven Altars' lore: "On the highest down, inside the
//     chalk horse's eye"): its greatAltar, Harvest Downs' own (altars2/regions.js: its chalk and flint, wheat sheaves,
//     poppies and cornflowers), ASLEEP until it is lit (step 3), on the level top harvest_world.js cut for it, turned to
//     face the vale. Its dais is solid (Northwood's drum)
//   - the chalk horse: cut into the turf by the land's own paint (harvest_place.js, its mask from harvest_layout.js
//     fitHorse); nothing stands on it
//   - the barrows: long mounds shaped in the ground (harvest_world.js shapePlaces). Their stone doors: no barrow model
//     exists, so each has Eleven Altars' 'Dolmen slab' (workshop/pieces.js: "a thick slab on three squat stones") at its
//     mouth, 1.4 times its altar size, set into the mound on the side facing the vale (a call Christopher can overrule)
//   - the brass scales of the Rite of the Last Sheaf (Eleven Altars' props/scales.js, baked: the sheaf weighs 7, weights
//     of 1, 3 and 9) on the great barn's threshing floor, between its two cart doors (a call: the lore names the rite with
//     the great altar, but not where the scales stand); their drum is solid
//   - the river ford: the bed raised to knee depth by the land (harvest_world.js); nothing stands there
//   - two spots for step 4, marked only (summary()): the Gleaner (the great Gnaw, in the uncut field: beaten before the
//     great altar can be lit, harvest_levels.json asks.gleaner) and the Chalk Mare (the great beast, on her skyline)
// No lights are added.
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/reaping.js';
import * as EPIC from '../shared/epic/altars/reaping.js';
import { pieceInstance } from 'ea/altars.js';
import { BY_ID } from 'ea/workshop/pieces.js';
import { shapeGround, keepGrassOff, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { Scales } from 'ea/props/scales.js';
import { addPropToSolids } from 'ea/props/baked.js';
import { U } from 'ea/world.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import BARROWDOOR from '../../assets/3d/kits/barrowdoor.baked.js';      // (Dec 22: the barrows' doors, a model of their own; tools/models/places/leftovers.py)
import { gradeStone, materials, fixNormals, simpler, simplerPiece, triCount, LOD } from './harvest_look.js';

const { atan2, cos, sin, hypot, PI, max, min } = Math;
const QS = new URLSearchParams(location.search);
// the barrows' stone doors: Eleven Altars' dolmen slab, this many times its altar size, this far into the mound (its
// half-width is 1.37 m at size 1, its top 0.98 m)
export const DOOR = { s: 1.4, into: 0.85 };
// the scales on the threshing floor: in the barn's own frame (its 14 x 8 m plan: x along it, the hayloft at x = -7),
// 1.2 m east of the middle, the beam along the barn
export const SCALES = { local: [1.2, 0], harvest: 7 };
// the first camp altar's ground and the start's, levelled as Mirrormere's (3.5 m round, eased out by 7 m)
const LEVEL = { r: 3.5, ease: 7 };

// a point in a farm-kit barn's own frame, in the world (the inverse of farmCollide's turn: kits/farm/index.js)
export function barnPoint(b, lx, lz) { const c = cos(b.rot), s = sin(b.rot); return { x: b.x + b.s * (lx * c + lz * s), z: b.z + b.s * (-lx * s + lz * c) }; }
// the farm kit's barn nearest a farm site (the great barn: the barn of 'The great barn')
export function barnOf(W, name) {
  const site = (W.places.farms || []).find(f => f.name === name), B = (W.farm && W.farm.barns) || [];
  if (!site || !B.length) return null;
  return B.reduce((a, b) => (hypot(b.x - site.x, b.z - site.z) < hypot(a.x - site.x, a.z - site.z) ? b : a));
}

export class HarvestMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;           // the great altar, the doors, the scales: drawn within this (Mirrormere's)
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = W.places;
    await progress('Raising the great altar', 0.9);
    // the start: the fallow field where Noi's ship sets down, levelled round (Mirrormere's)
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    { const s = this.start, y = W.h(s.x, s.z); this.startCells = shapeGround(W, U, s.x, s.z, LEVEL.ease + 1, (x, z, h) => y + (h - y) * smooth(LEVEL.r, LEVEL.ease, hypot(x - s.x, z - s.z))); }
    this.altar(P.great);
    this.doors(P.barrows);
    await progress('The scales in the great barn', 0.92);
    this.greatBarn = barnOf(W, 'The great barn');
    if (this.greatBarn) this.scales(this.greatBarn);
    // the camp altars (harvest_world.js chapterLand: harvest_layout.js campSpots); the first's ground levelled (Mirrormere's)
    this.camps = W.camps;
    { const f = this.camps.spots[0]; if (f) { const y = W.h(f.x, f.z); this.firstCampCells = shapeGround(W, U, f.x, f.z, LEVEL.ease + 1, (x, z, h) => y + (h - y) * smooth(LEVEL.r, LEVEL.ease, hypot(x - f.x, z - f.z))); f.y = y; } }
    for (const it of this.list) { it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  // the great altar: Eleven Altars' greatAltar, Harvest Downs' own, asleep, on the down's level top (harvest_world.js
  // shapePlaces: 10 m round), turned to face the vale's middle. Its kit pieces get Home Isle's cheaper copies (Mirrormere's)
  altar(G) {
    const W = this.world, y = G.base != null ? G.base : W.h(G.x, G.z), mid = W.middle || { x: 0, z: 0 };
    G.face = atan2(mid.x - G.x, mid.z - G.z);
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'harvest', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(W, G.x, y, G.z, G.face) });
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
    // its steps, its table and its pillars are solid (epic/altars/reaping.js GAME.solids)
    greatSolids(this.solids, A, G.x, y, G.z, G.face);
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: G.x, z: G.z, y, face: G.face, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: "The great altar (the chalk horse's eye)", kind: 'altar', x: G.x, z: G.z, grp: A.grp, tris: A.tris, great: true });
  }
  // the barrows' stone doors: Eleven Altars' dolmen slab at each mound's mouth, on the side facing the vale (the barrow's
  // yaw), set into the mound; each door's slab is solid (a box round its stones)
  doors(list) {
    const def = BY_ID.dolmen; if (!def) { this.noDoors = 'no dolmen piece'; return; }
    const W = this.world;
    this.doorList = list.map((b, i) => {
      const r = b.r * DOOR.into, x = b.x + sin(b.yaw) * r, z = b.z + cos(b.yaw) * r, y = W.h(x, z);
      const inst = { grp: new THREE.LOD() }; [0, 1].forEach(l => inst.grp.addLevel(new THREE.Mesh(bakedGeometry(BARROWDOOR, l), bakedMaterial(BARROWDOOR, {})), l ? (this.preset === 'phone' ? 40 : 70) : 0)); inst.grp.position.set(x, y - 0.15, z); inst.grp.rotation.y = b.yaw; this.scene.add(inst.grp);
      inst.grp.updateMatrixWorld(true);
      const half = (def.meta && def.meta.half) || 1.37, top = (def.meta && def.meta.top) || 0.98, box = new THREE.BoxGeometry(half * 2 * DOOR.s, top * DOOR.s, 1.1 * DOOR.s);
      box.translate(0, top * DOOR.s / 2 - 0.15, 0); box.rotateY(b.yaw); box.translate(x, y, z); this.solids.add(box);
      b.door = { x, z, y, out: { x: sin(b.yaw), z: cos(b.yaw) } };
      this.list.push({ name: `Barrow ${i + 1}'s stone door`, kind: 'door', x, z, grp: inst.grp, tris: BARROWDOOR.near.tris });
      return { x, z, y, grp: inst.grp };
    });
  }
  // the brass scales on the great barn's threshing floor, on the barn's floor height, the beam along the barn
  scales(b) {
    const W = this.world, p = barnPoint(b, SCALES.local[0], SCALES.local[1]), y = max(b.y + 0.05, W.h(p.x, p.z));
    const S = this.scalesM = new Scales({ harvest: SCALES.harvest });
    S.root.position.set(p.x, y, p.z); S.root.rotation.y = b.rot; this.scene.add(S.root);
    S.root.traverse(o => { if (o.isMesh) fixNormals(o.geometry); });
    try { addPropToSolids(S.P, this.solids, ['body']); } catch (e) { void e; }
    this.scalesAt = { x: p.x, z: p.z, y, yaw: b.rot, barn: { x: b.x, z: b.z, rot: b.rot, s: b.s } };
    this.list.push({ name: 'The brass scales (the great barn)', kind: 'scales', x: p.x, z: p.z, grp: S.root, tris: S.tris });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  trisOf(it) {
    if (it.tris) return it.tris;
    let t = 0; it.grp.traverse(o => { if (o.isMesh) t += o.geometry.userData.tris || triCount(o.geometry); }); return (it.tris = t);
  }
  updraft() { return null; }       // (Home Isle's wells; none here)
  update(dt, cam) {
    const g = this.great; if (!g) return;
    const d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    for (const dr of this.doorList || []) dr.grp.visible = !this.off && hypot(cam.x - dr.x, cam.z - dr.z) < this.cullD;
    if (this.scalesM) { const a = this.scalesAt; this.scalesM.root.visible = !this.off && hypot(cam.x - a.x, cam.z - a.z) < 160; }
  }
  // for the tests and the report: each place's size and where it stands, and step 4's two marked spots
  summary() {
    const out = this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2),
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2),
      box: [b.min.x, b.min.z, b.max.x, b.max.z].map(v => +v.toFixed(2)), tris: this.trisOf(it) }; });
    const W = this.world, mark = (name, kind, p) => p && out.push({ name, kind, x: +p.x.toFixed(2), z: +p.z.toFixed(2), w: 0, d: 0, h: 0, bottom: +W.h(p.x, p.z).toFixed(2), top: +W.h(p.x, p.z).toFixed(2), box: [p.x, p.z, p.x, p.z].map(v => +v.toFixed(2)), tris: 0 });
    mark("The Gleaner's spot (step 4: the great Gnaw, beaten before the great altar is lit; marked, empty)", 'gleaner', this.P.gleaner);
    mark("The Chalk Mare's skyline (step 4: the great beast; marked, empty)", 'mare', this.P.mare);
    return out;
  }
}
