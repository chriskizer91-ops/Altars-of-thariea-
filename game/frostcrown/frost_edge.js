// Frostcrown's wall and its whiteout (Altars of Thariea, Dec 14, 2026). Eleven Altars' lore: "Crevasses and a whiteout
// that blinds and drives you back" (3-places.md, 8. Frostcrown Peaks).
//
// Made as Bogmire's bog_world.js makes its wall (the coordinator's shared way: game/bogmire is read only to this land),
// from Eleven Altars' RegionEdge (game/src/regions/edge.js): its scatterBand, buildWall and updateWall, copied (it is not
// let out on its own: the rest of RegionEdge is its airship call and its own wind, which this game does its own way):
//   - the wall on foot: Frostcrown's own recipe (edges/places.js frostcrown, through frost_place.js: blocks of blue ice
//     along the border, edges/bake/iceblock); the crevasses of its wall band are the land's own (frost_place.js)
//   - the whiteout's push on foot: Eleven Altars' footPush (edges/wallkit.js), placed by the region's own d, as there
//   - the whiteout itself: Eleven Altars' storm (edge.js storm(): from edgeD 0.88 to 1 the haze grows six times as thick
//     and pales toward blue-grey, its numbers: frost_place.js storm)
// Altars (Claude's calls, each can be overruled):
//   - the whiteout is laid on top of the page's own haze each frame (game/shared/look.js Mood sets it first), not on the
//     haze it first saw as in Eleven Altars' storm(), so it follows the dusk's own changes
//   - READABLE on the phone: there the haze grows at most four times (WHITEOUT.thickPhone 3, Eleven Altars' 5 on the
//     laptop), so the ground under her feet and the way back still show; the wind's own streaks (the page's windFx) show
//     which way is back
//   - Ember-in-Hand (the rite's gift) holds the whiteout off while it lasts ("holds the cold and the whiteout off for a
//     while", Eleven Altars' lore): `hold` (0 none .. 1 all) takes back the thickening and the push
//   - the border's turn: z runs south here (frost_data.js flipZ), so "inward" is the other side of the border (as Bogmire)
//   - the way on: once the great altar is lit, `open(x, z)` (set by frost_growth.js wayOut) is true in the sector toward the
//     Red Mesas, and there the whiteout neither thickens nor pushes (as the other lands' wind eases there)
import * as THREE from 'three';
import { makeRegion } from 'ea/edges/region.js';
import { footPush } from 'ea/edges/wallkit.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import { rng } from 'ea/noise.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const WHITEOUT = { thickPhone: 3 };

export class FrostEdge {
  // o: { scene, world (FrostWorld), U, quality, place }
  constructor(o) { this.o = o; this.hold = 0; this.open = null; this.stormT = 0; this.col = new THREE.Color(); this.footForce = 0; this.wallDrawn = 0; }
  build() {
    const { world, place } = this.o;
    this.buildWall();
    this.reg = makeRegion({ id: 'frostcrown-wall', name: world.name, border: world.D.border, center: [world.middle.x, world.middle.z], style: place.style, walls: place.walls, foot: place.foot });
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.lastCam = new THREE.Vector3(1e9, 0, 0); this.wallFrame = 0;
    return this;
  }
  // ---------------------------------------------------------------- the wall on foot (Eleven Altars' edge.js, copied as Bogmire has it)
  scatterBand(L, seed) {
    const world = this.o.world, R = rng(seed), P = world.D.border, n = P.length, out = [], deep = world.deep;
    const w0 = (1 - L.to) * deep, w1 = (1 - L.from) * deep, rows = Math.max(1, Math.round((w1 - w0) / (L.every * 1.4)));
    const cell = L.every * 0.6, taken = new Set(), key = (x, z) => Math.round(x / cell) + ',' + Math.round(z / cell);
    let per = 0; for (let i = 0; i < n; i++) per += Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]);
    const turn = world.D.scale && world.D.scale.flipZ ? -1 : 1;      // Altars: z south here
    for (let k = 0; k < rows; k++) {
      const off = rows === 1 ? (w0 + w1) / 2 : w0 + (w1 - w0) * k / (rows - 1);
      let s = R() * L.every;
      while (s < per) {
        let acc = 0, i = 0; while (i < n) { const l = Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]); if (acc + l >= s) break; acc += l; i++; }
        const a = P[i % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (s - acc) / l;
        let x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        const nx = -(b[1] - a[1]) / l * turn, nz = (b[0] - a[0]) / l * turn;
        const jr = (R() - 0.5) * L.every * 0.8, jt = (R() - 0.5) * L.every * 0.6, o = off + jr;
        x += nx * o + (b[0] - a[0]) / l * jt; z += nz * o + (b[1] - a[1]) / l * jt;
        for (let it = 0; it < 3; it++) { const e = 2, wd = world.wallDist(x, z), gx = (world.wallDist(x + e, z) - world.wallDist(x - e, z)) / (2 * e), gz = (world.wallDist(x, z + e) - world.wallDist(x, z - e)) / (2 * e), g2 = gx * gx + gz * gz || 1; const err = o - wd; x += gx / g2 * err; z += gz / g2 * err; }
        const kk = key(x, z);
        if (Math.abs(world.wallDist(x, z) - o) < L.every && !taken.has(kk)) { taken.add(kk); out.push([x, 0, z, Math.atan2(nx, nz) + (R() - 0.5) * 0.5, 0.8 + R() * 0.45]); }
        s += L.every * (1 + o / Math.max(200, deep));
      }
    }
    return out;
  }
  buildWall() {
    const { world, place, scene, quality } = this.o, group = this.wall = new THREE.Group(); scene.add(group);
    const stand = (x, z) => Math.max(world.h(x, z), world.wlAt(x, z) - 0.8);
    this.wallKinds = []; this.wallItems = []; let all = 0;
    const NEAR = { phone: 70, laptop: 120, ultra: 180 }[quality] || 120, FAR = { phone: 420, laptop: 700, ultra: 950 }[quality] || 700;
    place.walls.forEach((L, li) => {
      const P = L.piece && place.pieces && place.pieces[L.piece]; if (!P) return;
      const D = P.bakes ? P.bakes[L.kind] : P.baked; if (!D) return;
      const list = this.scatterBand(L, 101 + li * 13), ks = L.scale || 1;
      for (const it of list) it[1] = stand(it[0], it[2]);
      const mat = bakedMaterial(D, { kind: L.kind }), geos = [bakedGeometry(D, 0), bakedGeometry(D, 1)];
      const meshes = geos.map(g => { const m = new THREE.InstancedMesh(g, mat, Math.max(1, list.length)); m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); return m; });
      const mats = new Float32Array(list.length * 16), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3();
      list.forEach(([x, y, z, r, k], i) => { q.setFromAxisAngle(up, r); s.setScalar(k * ks); m4.compose(p.set(x, y, z), q, s); m4.toArray(mats, i * 16); });
      const r = (P.wide || P.tall || 8) * ks;
      const kind = { piece: L.piece, kind: L.kind || '', list, mats, meshes, tris: geos.map(g => g.userData.tris), r, near: Math.min(NEAR, r * 12), far: Math.min(FAR, r * 45), solid: (P.solid || 0) * ks };
      this.wallKinds.push(kind); all += list.length * kind.tris[0];
      this.wallItems.push({ piece: L.piece, kind: L.kind || '', n: list.length, near: kind.tris[0], far: kind.tris[1] });
    });
    this.wallTris = all;
  }
  updateWall(C) {
    if (!this.wallKinds || !C) return; this.wallFrame++;
    if (C.position.distanceTo(this.lastCam) < 1.2 && this.wallFrame % 20) return;
    C.updateMatrixWorld(); this.pm.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse); this.frustum.setFromProjectionMatrix(this.pm); this.lastCam.copy(C.position);
    const cam = C.position, frustum = this.frustum, sph = this._s || (this._s = new THREE.Sphere()); let drawn = 0;
    for (const K of this.wallKinds) {
      const a0 = K.meshes[0].instanceMatrix.array, a1 = K.meshes[1].instanceMatrix.array; let n0 = 0, n1 = 0;
      const N2 = K.near * K.near, F2 = K.far * K.far;
      for (let i = 0; i < K.list.length; i++) {
        const it = K.list[i], dx = it[0] - cam.x, dz = it[2] - cam.z, d2 = dx * dx + dz * dz;
        if (d2 > F2) continue;
        if (this.open && this.open(it[0], it[2])) continue;      // (wave 2: once the way on is open, no ice blocks stand in it: the browser picture showed one filling the way)
        sph.center.set(it[0], it[1] + K.r * 0.3, it[2]); sph.radius = K.r * it[4];
        if (!frustum.intersectsSphere(sph)) continue;
        if (d2 < N2) { a0.set(K.mats.subarray(i * 16, i * 16 + 16), n0 * 16); n0++; } else { a1.set(K.mats.subarray(i * 16, i * 16 + 16), n1 * 16); n1++; }
      }
      K.meshes[0].count = n0; K.meshes[1].count = n1; K.meshes[0].instanceMatrix.needsUpdate = true; K.meshes[1].instanceMatrix.needsUpdate = true;
      drawn += n0 * K.tris[0] + n1 * K.tris[1]; K.view = [n0, n1];
    }
    this.wallDrawn = drawn;
  }
  // ---------------------------------------------------------------- the whiteout's push on foot (edge.js step, on foot)
  step(w, dt) {
    if (!this.reg || !w || !w.ground || (this.open && this.open(w.pos.x, w.pos.z))) { this.footForce = 0; return 0; }
    const world = this.o.world, P = w.pos, inWater = false;
    const fp = footPush(this.reg, world.edgeD(P.x, P.z), inWater) * (1 - this.hold);
    if (fp > 0) { const e = 2, gx = world.wallDist(P.x + e, P.z) - world.wallDist(P.x - e, P.z), gz = world.wallDist(P.x, P.z + e) - world.wallDist(P.x, P.z - e), l = Math.hypot(gx, gz) || 1; P.x += gx / l * fp * dt; P.z += gz / l * fp * dt; }
    this.footForce = fp; return fp;
  }
  // ---------------------------------------------------------------- the whiteout, laid on the page's haze (each frame, after the look)
  update(dt, cam) { this.whiteout(cam); }
  whiteout(cam) {
    const S = this.o.place.storm, { U, scene, world } = this.o; if (!S) return 0;
    if (this.open && this.open(cam.x, cam.z)) { this.stormT = 0; return 0; }
    const e = Math.min(world.edgeD(cam.x, cam.z), this.reg ? this.reg.dist(cam.x, cam.z) : 1), t = Math.min(sm(S.from, S.to, e) * (1 - this.hold), this.capT ?? 1);      // (step 4: capT, held thin while a fight is staged: frost_fight.js thin)
    this.stormT = t; if (t <= 0) return 0;
    const thick = this.o.quality === 'phone' ? WHITEOUT.thickPhone : S.thick;
    U.uFogDensity.value *= 1 + thick * t; if (scene.fog) scene.fog.density *= 1 + thick * t;
    this.col.setRGB(S.col[0], S.col[1], S.col[2]);
    U.uFogColor.value.lerp(this.col, t * S.mix); if (scene.fog) scene.fog.color.lerp(this.col, t * S.mix);
    return t;
  }
  numbers() { return { wall: this.wallItems, wallTris: this.wallTris, wallDrawn: this.wallDrawn, stormT: +this.stormT.toFixed(3), foot: +this.footForce.toFixed(2), hold: this.hold }; }
}
