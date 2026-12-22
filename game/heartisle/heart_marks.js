// The Heartisle, step 2: its places at full size (Dec 14, 2026). Made from Mirrormere's mere_marks.js. Hearthstone Keep
// itself (the ring wall and towers, the great hall and the greatest altar, the keep tower, the hall of hats and veils,
// the braziers, the drowned causeway) is laid by the region with the land (heart_place.js, heart_keep.js: Eleven Altars'
// own keep, full size). Here, after the land is built:
//   - the list of places (for the tests, the report and the panel), each with its box and its triangles
//   - the greatest altar as this game's great altar (heart_growth.js stands its holders and candles on it)
//   - the room under the keep (heart_layout.js ROOM), which Eleven Altars never built: made of its own pieces (the
//     greatest altar's stone and roots, Coven's rock), see room()
//   - the camp altars' spots (heart_layout.js campSpots), with a little ground levelled at the first, as Mirrormere's
//   - the start: Eleven Altars' own, at the causeway's foot, turned toward the keep's gate
import * as THREE from 'three';
import { pieceGeometry, pieceInstance } from 'ea/altars.js';
import * as PR from 'ea/altars2/props.js';
import { ALTAR_FLOOR } from 'ea/heartisle/altar.js';
import { clearProps } from 'ea/chapter/land.js';
import { shapeGround } from 'ea/chapter/mirrormere/places/ground.js';
import { U, WL } from 'ea/world.js';
import { smooth } from 'ea/noise.js';
import { placeSpots, campSpots, ROOM, RING, HALL, TOWERS } from './heart_layout.js';
import { KEEP, keepFloor, keepUpdate, roadAt } from './heart_keep.js';
import { keepReady } from '../../assets/3d/kits/keepstone.js';
import { materials, fixNormals, triCount } from './heart_look.js';
export { fixNormals, gradeShader } from './heart_look.js';

const { atan2, cos, sin, hypot, PI } = Math;

const NAMES = { curtain: 'The ring wall', curtain_b: 'The ring wall', curtain_gate: 'The gate', tower: 'A tower (whole)', tower_broken: 'A tower (broken)', hallwall: 'The great hall', hallwall_ruin: 'The great hall', halldoor: 'The great hall', keeptower: 'The keep tower', statuehall: 'The hall of hats and veils', causeway: 'The drowned causeway' };

export class HeartMarks {
  constructor(scene, world, solids, Q, preset) {
    this.scene = scene; this.world = world; this.solids = solids; this.Q = Q; this.preset = preset;
    this.list = []; this.off = false; this.force = null;
    this.cullD = preset === 'phone' ? 260 : 420;
  }
  async build(progress) {
    const W = this.world, P = this.P = placeSpots(W);
    // the start (Eleven Altars' own, at the causeway's foot), turned toward the gate
    const s = W.SPAWN; P.start = { x: s.x, z: s.z };
    this.start = { x: s.x, z: s.z, yaw: atan2(P.gateOut.x - s.x, P.gateOut.z - s.z), toGate: hypot(P.gateOut.x - s.x, P.gateOut.z - s.z) };
    W.SPAWN = { ...W.SPAWN, yaw: this.start.yaw };
    await progress('Hearthstone Keep', 0.9); await keepReady();      // (Dec 22: its stone's pictures are in before she sees it)
    // the places' list (one entry for each kind of piece, with every stone of it), for the tests and the report
    const by = {}; for (const it of KEEP.items) { const n = NAMES[it.k] || it.k; (by[n] || (by[n] = [])).push(it); }
    const kinds = W.kinds || {};
    for (const [name, items] of Object.entries(by)) {
      const box = new THREE.Box3(); let tris = 0;
      for (const it of items) { const kind = kinds['keep_' + it.k], g = kind && kind.geos[0]; if (!g) continue; g.computeBoundingBox(); const b = g.boundingBox.clone(); b.applyMatrix4(new THREE.Matrix4().makeRotationY(it.rot).setPosition(it.x, it.y, it.z)); box.union(b); tris += kind.tris[0]; }
      const c = box.getCenter(new THREE.Vector3());
      this.list.push({ name, kind: 'keep', x: c.x, z: c.z, box, tris, count: items.length });
    }
    const S = P.site, y0 = S.h - 0.05;
    for (const [name, objs, kind] of [['The greatest altar', [KEEP.altarRoot], 'altar'], ['The First Coven (statues)', KEEP.statues.map(s => s.root), 'statues'], ['The ten braziers', KEEP.braziers.map(b => b.b.root), 'braziers']]) {
      const box = new THREE.Box3(); for (const o of objs) { o.updateMatrixWorld(true); box.expandByObject(o); }
      const c = box.getCenter(new THREE.Vector3());
      this.list.push({ name, kind, x: c.x, z: c.z, box, tris: kind === 'altar' ? KEEP.altar.tris : 0 });
    }
    // the greatest altar as this game's great altar: its dais' centre stone is the table (2.68 m up), its floor the
    // star floor; heart_growth.js stands its holders and candles on 'deck' (not mirrored)
    const A = KEEP.altar;
    this.great = { model: { grp: KEEP.deck, mats: A.mats, top: { y: 2.68, r: 1.75 }, floor: { y: ALTAR_FLOOR.y }, ea: A, update() { }, raise() { }, rest() { A.rest(); }, milestone() { A.light(6); } },      // (heart_keep.js keepUpdate draws and moves the altar itself)
    lit: A.lit, x: S.x, z: S.z, y: y0, tris: A.tris };
    await progress('The room under the keep', 0.92);
    this.room = this.buildRoom(S, y0);
    this.list.push({ name: 'The room under the keep', kind: 'room', x: S.x, z: S.z, box: new THREE.Box3().setFromObject(this.room.grp), tris: this.room.tris });
    // the camp altars' spots (off the keep and the road), the first levelled a little (as Mirrormere's), and 8 m cleared
    // round each (Eleven Altars' own clearing for its lesser altars)
    this.camps = campSpots(W, P, roadAt);
    const f = this.camps.spots[0];
    if (f) { const y = W.h(f.x, f.z); this.firstCampCells = shapeGround(W, U, f.x, f.z, 8, (x, z, h) => y + (h - y) * smooth(3.5, 7, Math.hypot(x - f.x, z - f.z))); f.y = y; }
    this.campCleared = clearProps(W, this.camps.spots.map(c => ({ x: c.x, z: c.z, r: 8 })), Object.keys(W.kinds || {}).filter(n => !/^keep_/.test(n))); W.dirtyKinds = true;
    this.tris = this.list.reduce((t, it) => t + (it.tris || 0), 0);
  }
  // ---------------------------------------------------------------- the room under the keep
  // Eleven Altars has no model for it (a gap in the report). Made of what exists: a round undercroft ROOM.r across and
  // ROOM.h high, its floor ROOM.depth under the hall's; its stone wears the kit's own stone (the great altar's kit
  // material, Coven's grade); the island's great root comes down through its roof and spreads over its floor (Eleven
  // Altars' own roots, as round the greatest altar's foot, made large); a ring of the kit's own lanterns, unlit until the
  // witches come down. The Cold Heart's place in its middle is left empty (step 4).
  buildRoom(S, y0) {
    const R = ROOM, fy = y0 - R.depth, lit = { value: 0 }, M = materials(lit), grp = new THREE.Group(); grp.name = 'the room under the keep';
    grp.position.set(S.x, fy, S.z);
    const stone = new THREE.MeshStandardMaterial({ color: 0x3a3640, emissive: 0x1a1522, emissiveIntensity: 0, roughness: 0.95, side: THREE.BackSide });      // (no light of its own: a new light would make every material in the land compile again; the stone glows a little as the lanterns kindle)
    const wallG = new THREE.CylinderGeometry(R.r, R.r * 1.06, R.h, 40, 6, true); wallG.translate(0, R.h / 2, 0);
    { const p = wallG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(z, x), k = 1 + 0.05 * sin(a * 7 + y * 1.3) + 0.03 * sin(a * 17 - y * 2.1); p.setXYZ(i, x * k, y, z * k); } wallG.computeVertexNormals(); }
    const wall = new THREE.Mesh(wallG, stone); grp.add(wall);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R.r * 1.06, 40).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x2c2a30, roughness: 0.9 })); grp.add(floor);
    const roof = new THREE.Mesh(new THREE.CircleGeometry(R.r * 1.02, 40).rotateX(PI / 2).translate(0, R.h, 0), stone.clone()); roof.material.side = THREE.FrontSide; grp.add(roof);
    // the root and the lanterns (the greatest altar's own pieces: roots, lanterns), and the stair's foot
    const G = pieceGeometry(A => {
      PR.roots(A, 0, 0, 0, 1.4, 14, 4.2, 0.16, 11);
      for (let k = 0; k < 10; k++) { const a = (36 * k + 18) * PI / 180; PR.lantern(A, sin(a) * (R.r - 0.9), 0, cos(a) * (R.r - 0.9), 1.8); }
    }, 2101, {}, null);
    for (const q of ['solid', 'thin', 'galaxy', 'painted']) fixNormals(G[q]);
    const inst = pieceInstance(G, M); grp.add(inst.grp);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, R.h, 12, 4).translate(0, R.h / 2, 0), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 1 })); trunk.name = 'trunk'; grp.add(trunk);      // (a stand-in: hidden once the Cold Heart, round the Heartfire's own root, is loaded: heart_fight.js)
    const steps = new THREE.Group(); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.8), stone.clone()); b.material.side = THREE.FrontSide; b.position.set(R.r - 1.4, 0.18 + i * 0.4, -2.4 + i * 0.75); steps.add(b); } grp.add(steps);
    grp.visible = false; this.scene.add(grp);
    let tris = 0; grp.traverse(o => { if (o.isMesh) tris += triCount(o.geometry) * (o.isInstancedMesh ? o.count : 1); });
    const glows = []; grp.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.material.emissive.getHex() === 0x1a1522) glows.push(o.material); });
    return { grp, lit, floorY: fy, r: R.r - 0.6, top: fy + R.h, glows, foot: { x: S.x + (R.r - 2.2), z: S.z - 3.4 }, tris, centre: { x: S.x, z: S.z } };      // (foot: just before the lowest step, which is at local z -2.4; the group is not mirrored)
  }
  floor(x, y, z) { return keepFloor(this.world, x, y, z); }
  updraft() { return null; }
  update(dt, cam) {
    const g = this.great; if (!g) return;
    this.t = (this.t || 0) + dt; keepUpdate(this.world, dt, this.t, cam, this.off || !!this.inRoom);      // the altar, the statues, the braziers (heart_keep.js)
    const inRoom = !!this.inRoom;
    this.room.grp.visible = inRoom;
    if (inRoom) { this.room.lit.value = Math.min(1, this.room.lit.value + dt * 0.5); for (const m of this.room.glows) m.emissiveIntensity = 1.6 * this.room.lit.value; }
  }
  summary() {
    return this.list.map(it => { const b = it.box; return { name: it.name, kind: it.kind, x: +it.x.toFixed(2), z: +it.z.toFixed(2), count: it.count || 1,
      w: +(b.max.x - b.min.x).toFixed(2), d: +(b.max.z - b.min.z).toFixed(2), h: +(b.max.y - b.min.y).toFixed(2), bottom: +b.min.y.toFixed(2), top: +b.max.y.toFixed(2), tris: it.tris || 0 }; });
  }
}
export { RING, HALL, TOWERS };
