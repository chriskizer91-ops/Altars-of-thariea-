// The Red Mesas, step 2: the places, full size, at their spots (mesas_layout.js). Altars of Thariea, Dec 14, 2026.
// Christopher, Dec 8: "landmarks should be full size" (the land stays at one third); Dec 11: ruins only, no tents and no
// living towns (the cliff dwellings and the sun temple stay empty ruins, as Eleven Altars has them).
//
// Every place is Eleven Altars' own model, made by its own code, read from its clone at build time:
//   - the sun temple ruin on the highest mesa and the seven cliff dwellings in the canyon walls: Eleven Altars' own mesa
//     kit (kits/mesa: its baked suntemple and cliffdwelling), placed by the land itself (mesas_place.js mesasScatter, its
//     own rule at one third); the temple's platform steps are in the ground and its standing columns are solid (its
//     place's collide). Nothing is added to them here
//   - the great altar in the temple's middle, on the platform's top: Eleven Altars' greatAltar, the Red Mesas' own
//     (altars2/regions.js 'redmesas': red sandstone, turquoise and bronze, desert flowers), ASLEEP: unlit until lit
//     (step 3). Its dais is a solid drum (as Northwood's). Its kit pieces get Home Isle's cheaper copies far off
//   - the three singing stones of the Rite of Echoes (props/singing_stones.js, Eleven Altars' own baked prop) on the
//     temple mesa's rim, facing out over the canyon; solid
//   - the slot canyon: a narrow cleft cut into a canyon wall from the floor, winding, its floor rising (the ground shaped
//     here: there is no model; mesas_layout.js SLOT has the numbers)
//   - the dry falls: a dry wash on a mesa top that deepens to a notch at a sheer lip, with a dry plunge basin at the
//     cliff's foot below (the ground shaped here; mesas_layout.js FALLS)
// Not built: the ten-sided tower (outside this land, on Eleven Altars' map) and the arch of stone (no model anywhere).
// Marked, left empty: the Third Sun's spot (step 4's gate fight, behind asks.thirdSun in mesas_levels.json).
// No lights are added (the great altar's own are left out, as on Home Isle and Mirrormere).
import * as THREE from 'three';
import { epicGreat, greatSolids, groundUnder } from '../shared/epic_great.js';
import { BAKED } from '../shared/epic/baked/sunshrine.js';
import * as EPIC from '../shared/epic/altars/sunshrine.js';
import { pieceInstance } from 'ea/altars.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround, smooth } from 'ea/chapter/mirrormere/places/ground.js';
import { SingingStones } from 'ea/props/singing_stones.js';
import { addPropToSolids } from 'ea/props/baked.js';
import { U } from 'ea/world.js';
import { bakedGeometry } from 'ea/edges/bake/baked.js';
import CLIFFDWELLING from 'ea/kits/bake/cliffdwelling.baked.js';
import { placeSpots, placesToFind, clearings, campSpots, SLOT, FALLS } from './mesas_layout.js';
import { gradeShader, gradeStone, materials, fixNormals, simpler, simplerPiece, triCount, LOD } from './mesas_look.js';
export { fixNormals };

const { hypot, cos, sin, max, min, abs, PI } = Math;
const QS = new URLSearchParams(location.search);
export const REGION = 'redmesas';      // Eleven Altars' key for the mesas' altars (its altars2/regions.js); the land's own key is 'mesas'
// the props that are cleared from a place's ground (the mesa kit's rocks and scrub; never the temple or the dwellings)
const CLEAR = ['canyonwall', 'butte', 'scrub'];

export class MesasMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.off = false; this.force = null;
    this.lodD = LOD.err.map(e => e * (LOD.px[preset] || LOD.px.laptop));
    this.cullD = preset === 'phone' ? 260 : 420;
  }
  async build(progress) {
    if (window.MeshoptSimplifier) await window.MeshoptSimplifier.ready;
    const W = this.world, P = this.P = placeSpots(W);
    // nothing that grows or lies about stands in a place (the slot's floor, the wash, the basin, the stones, the altar)
    this.cleared = clearProps(W, clearings(P), CLEAR); W.dirtyKinds = true;
    await progress('Cutting the slot canyon and the dry falls', 0.9);
    if (P.slot) this.slot(P.slot);
    if (P.falls) this.falls(P.falls);
    await progress('The sun temple and its great altar', 0.92);
    this.temple();
    this.altar(P.altar);
    await progress('Setting the singing stones', 0.93);
    if (P.stones) this.stones(P.stones);
    this.dwellings();
    // the camp altars' spots (mesas_layout.js campSpots), and their ground cleared 8 m round (Eleven Altars' own clearing
    // round its lesser altars)
    this.camps = campSpots(W, P);
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), CLEAR); W.dirtyKinds = true;
    // the start: where Noi's ship lands (the land's own search: the great mesa top), facing the temple
    this.start = { x: W.SPAWN.x, z: W.SPAWN.z, yaw: W.SPAWN.yaw };
    // where you are, in words (the place's where(): mesas_place.js)
    W.places = placesToFind(P).map(p => ({ name: p.name, x: p.x, z: p.z, r: p.r }));
    for (const it of this.list) { if (!it.grp) continue; it.grp.updateMatrixWorld(true); it.box = new THREE.Box3().setFromObject(it.grp); }
    this.tris = this.list.reduce((s, it) => s + this.trisOf(it), 0);
  }
  // ---------------------------------------------------------------- the slot canyon (ground only)
  // From its mouth on the canyon floor it runs `len` metres into the cliff, its line wandering `wobble` metres either way
  // over every `wave` metres; its floor is `half` metres either side of the line and rises `climb` for each metre in;
  // its walls lean out `flare` metres for each metre up (so the sky shows as a thin crack), and it ends blind in the rock
  slot(S) {
    const W = this.world, dx = sin(S.yaw), dz = cos(S.yaw), y0 = W.h(S.x, S.z), C = SLOT;
    const cx = S.x + dx * S.len / 2, cz = S.z + dz * S.len / 2;
    this.slotCells = shapeGround(W, U, cx, cz, S.len / 2 + C.half + C.wobble + 8, (x, z, h) => {
      const rx = x - S.x, rz = z - S.z, t = rx * dx + rz * dz; if (t < -2 || t > S.len + 4) return h;
      const line = C.wobble * sin(2 * PI * t / C.wave) * smooth(0, 10, t), s = abs(rx * dz - rz * dx - line);
      const fy = y0 + C.climb * max(0, t), end = 1 - smooth(S.len - 6, S.len + 4, t);      // (the blind end: it closes over the last 10 m)
      const half = C.half * end, wall = s <= half ? fy : fy + (s - half) / C.flare;
      if (half <= 0.05) return h;
      return min(h, wall);
    });
    this.list.push({ name: 'The slot canyon', kind: 'slot', x: S.x + dx * S.len * 0.55, z: S.z + dz * S.len * 0.55, grp: null, tris: 0 });
  }
  // ---------------------------------------------------------------- the dry falls (ground only)
  // A dry wash runs `len` metres back from the lip, `deep` deep and `half` either side, deepening by `lip` over its last
  // 12 m into a notch in the lip itself; at the cliff's foot below, a dry plunge basin `basinR` round and `basinD` deep
  falls(F) {
    const W = this.world, dx = sin(F.yaw), dz = cos(F.yaw), C = FALLS, yl = W.h(F.x, F.z);
    const cx = F.x - dx * C.len / 2, cz = F.z - dz * C.len / 2;
    this.washCells = shapeGround(W, U, cx, cz, C.len / 2 + C.half + 10, (x, z, h) => {
      const rx = x - F.x, rz = z - F.z, u = -(rx * dx + rz * dz), s = abs(rx * dz - rz * dx);      // u: metres back from the lip
      if (u < -5 || u > C.len || s > C.half + 1) return h;
      const across = 1 - smooth(C.half * 0.35, C.half + 1, s), along = 1 - smooth(C.len * 0.6, C.len, u);
      const d = (C.deep + C.lip * (1 - smooth(0, 12, u))) * across * along;
      return u < 0 ? min(h, yl - d) : h - d;
    });
    const f = F.foot;
    this.basinCells = shapeGround(W, U, f.x, f.z, C.basinR + 2, (x, z, h) => h - C.basinD * (1 - smooth(C.basinR * 0.45, C.basinR, hypot(x - f.x, z - f.z))));
    this.list.push({ name: 'The dry falls', kind: 'falls', x: F.x, z: F.z, grp: null, tris: 0 });
  }
  // the sun temple ruin and the cliff dwellings are the land's own (drawn with its other kit pieces); listed for the report
  temple() { const T = this.P.temple; this.list.push({ name: 'The sun temple (the land kit: its ruin and platform)', kind: 'temple', x: T.x, z: T.z, grp: null, tris: 0 }); }
  // the cliff dwellings are drawn by the land with its kit; each is made solid here from Eleven Altars' own far model of it
  // (its rooms' floors and walls), placed as the land places it (region.js: turned by rot, scaled by s), so a witch who
  // climbs or glides up to one can stand in it (a call he can overrule: Eleven Altars' dwellings are not solid)
  dwellings() {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sv = new THREE.Vector3();
    let base = null; try { base = bakedGeometry(CLIFFDWELLING, 1); } catch (err) { void err; }
    this.P.dwellings.forEach(d => {
      if (base) { const g = base.clone(); q.setFromEuler(e.set(0, d.rot, 0)); m4.compose(v.set(d.x, d.y, d.z), q, sv.set(d.s, d.s, d.s)); g.applyMatrix4(m4); this.solids.add(g); }
      this.list.push({ name: d.name + ' (the land kit)', kind: 'dwelling', x: d.x, z: d.z, y: d.y, grp: null, tris: 0 });
    });
    this.dwellingSolids = !!base;
  }
  // ---------------------------------------------------------------- the great altar (Mirrormere's and Northwood's altar(), with the Red Mesas' own)
  altar(G) {
    const W = this.world, y = W.h(G.x, G.z);
    const lit = { value: 0 }, mats = materials(lit), A = epicGreat({ region: 'redmesas', B: BAKED, D: EPIC, lit, mats, ground: groundUnder(W, G.x, y, G.z, G.face) });
    this.dropLights(A.grp); fixNormals(A.stone.geometry);      // (his altars keep their own colours, as his pictures show them)
    A.grp.position.set(G.x, y, G.z); A.grp.rotation.y = G.face; this.scene.add(A.grp);
    A.update(0, 0);
    const G0 = A.props.G, levels = [G0];
    if (!QS.has('nolod')) LOD.err.forEach((e, k) => levels.push(simplerPiece(levels[levels.length - 1], e, k)));
    for (const L of levels) for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(L[q]);
    const inst = levels.map((L, k) => (k === 0 ? A.props.inst : pieceInstance(L, A.own)));
    for (const ins of inst.slice(1)) { ins.grp.visible = false; A.body.add(ins.grp); }
    const sg = [A.stone.geometry]; if (!QS.has('nolod')) LOD.err.forEach(e => sg.push(simpler(sg[sg.length - 1], e) || sg[sg.length - 1]));
    for (const g of sg) fixNormals(g);
    // its steps, its table and its pillars are solid (epic/altars/sunshrine.js GAME.solids)
    greatSolids(this.solids, A, G.x, y, G.z, G.face);
    G.y = y;
    this.great = { model: A, lit, inst, levels, sg, shown: 0, x: G.x, z: G.z, y, tris: A.tris, lodTris: levels.slice(1).map((L, k) => L.tris + triCount(sg[k + 1])) };
    this.list.push({ name: 'The great altar (the sun temple)', kind: 'altar', x: G.x, z: G.z, grp: A.grp, tris: A.tris, great: true });
  }
  // ---------------------------------------------------------------- the singing stones (Eleven Altars' prop), on the rim, the canyon at their backs
  stones(p) {
    const W = this.world, y = W.h(p.x, p.z), cy = cos(p.yaw), sy = sin(p.yaw);
    // the ground under the slab (1.75 m either way along it, 0.85 across) levelled to the middle's height, eased out over 2 m
    this.stoneCells = shapeGround(W, U, p.x, p.z, 6, (x, z, h) => { const dx = x - p.x, dz = z - p.z, a = dx * cy - dz * sy, b = dx * sy + dz * cy;
      const d = max(abs(a) - 1.9, abs(b) - 1.0, 0); return y + (h - y) * smooth(0, 2, d); });
    const S = this.singing = new SingingStones({});
    S.root.position.set(p.x, y, p.z); S.root.rotation.y = p.yaw + PI; this.scene.add(S.root);      // (their carved faces toward the temple, the canyon behind them)
    S.root.traverse(o => { if (o.isMesh) { fixNormals(o.geometry); o.material = gradeShader(o.material); } });
    try { addPropToSolids(S.P, this.solids, ['body', 'slab', 'stone1', 'stone2', 'stone3']); } catch (e) { void e; }
    p.y = y;
    this.list.push({ name: 'The singing stones', kind: 'stones', x: p.x, z: p.z, grp: S.root, tris: S.tris });
  }
  dropLights(root) { const L = []; root.traverse(o => { if (o.isLight) L.push(o); }); for (const l of L) l.parent.remove(l); this.lightsLeftOut = (this.lightsLeftOut || 0) + L.length; }
  trisOf(it) {
    if (it.tris || !it.grp) return it.tris || 0;
    let t = 0; it.grp.traverse(o => { if (o.isMesh) t += o.userData.tris || triCount(o.geometry); }); return (it.tris = t);
  }
  updraft() { return null; }
  update(dt, cam) {
    const g = this.great; if (!g) return;
    const d = hypot(cam.x - g.x, cam.z - g.z);
    g.model.grp.visible = !this.off && d < this.cullD;
    if (g.model.grp.visible) {
      const dn = max(0, hypot(d, cam.y - g.y) - 4.7); let k = 0;
      if (this.force != null) k = min(this.force, g.levels.length - 1); else while (k < g.levels.length - 1 && dn > this.lodD[k]) k++;
      if (k !== g.shown) { g.inst.forEach((ins, i) => { ins.grp.visible = i === k; }); g.model.stone.geometry = g.sg[k]; g.shown = k; }
    }
    if (this.singing) { this.singing.root.visible = !this.off && hypot(cam.x - this.P.stones.x, cam.z - this.P.stones.z) < this.cullD; this.singing.update(dt); }
  }
  // for the tests and the report: each place's size and where it stands, and the Third Sun's marked spot
  summary() {
    const out = this.list.map(it => { const b = it.box; const o = { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2), tris: this.trisOf(it) };
      if (b) Object.assign(o, { w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2) });
      return o; });
    const c = this.P.thirdSun; if (c) out.push({ name: "The Third Sun's spot (step 4: marked, empty)", kind: 'thirdSun', x: +c.x.toFixed(2), z: +c.z.toFixed(2), y: +c.y.toFixed(2), tris: 0 });
    return out;
  }
}
