// Bogmire Fen's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut of
// the fen (regions/bogmire.js) at one third (bog_data.js, made by tools/bogmire/cut_bogmire.py), with Eleven Altars' own
// Bogmire place (regions/places/bogmire.js, through bog_place.js), and what Eleven Altars' own Bogmire chapter does to
// that land when it loads (chapter/bogmire/index.js start), at one third, in its own order:
//   1. it finds its places from the land (bog_sites.js: Eleven Altars' sites.js at one third)
//   2. it carves the moat of deep black water round the dark heart's peat island (heart.js carveMoat, used unchanged:
//      the island and its moat are the great altar's place, full size) and bares the mire's mud (heart.js bare)
//   3. it clears what grows where its places stand
//   4. its edge: the wall of deep black water and drowned thickets on foot (regions/edge.js buildWall, the wall kit's
//      pieces as Eleven Altars' own fen page lays them, copied here), and past the wall its far land (edges/farland.js
//      with the fen's own map, farland_bogmire.js), with the region's own ground sunk under it past the seam
// Made from Mirrormere's mere_world.js (its far land at one third and the soft glint on the water are Mirrormere's, kept
// the same; the Mirror itself, the lake's reflection, is Mirrormere's own and is not here: Eleven Altars' fen water is
// black, "little sky in it except at a glancing look"). The changes for one third are marked "Altars:".
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { footPush } from 'ea/edges/wallkit.js';
import { bakedGeometry, bakedMaterial } from 'ea/edges/bake/baked.js';
import { rng, fbm } from 'ea/noise.js';
import { shapeGround } from 'ea/chapter/mirrormere/places/ground.js';
import { carveMoat, bare, moatSpots } from 'ea/chapter/bogmire/heart.js';
import { clearProps } from 'ea/chapter/land.js';
import { findSites, HEART } from './bog_sites.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Eleven Altars' chapters' seam (as Mirrormere's)

export class BogWorld extends RegionWorld {
  // Eleven Altars' chapter's own steps on its land, in its own order (index.js start)
  async chapterLand(progress, quality) {
    await progress('Finding the dark heart', 0.8);
    const S = this.landSteps();
    // the chapter's own clearing (index.js): the moat, the island, the landing and the start; the places' own clearings
    // are made by bog_marks.js where it sets them
    this.cleared = clearProps(this, [...moatSpots(S), { x: S.heart.x, z: S.heart.z, r: 30 }, { ...S.landing, r: 20 }, { ...S.spawn, r: 9 }], Object.keys(this.kinds || {}));
    this.dirtyKinds = true;
    // Altars (Mirrormere's): the region kit's own sea sheet is left to the far land, which draws the same sea
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the far land', 0.86);
    await this.farLand(quality);
    await progress('Drowning the thickets at the edge', 0.88);
    this.buildWall(quality);
    this.lookWater();
    return S;
  }

  // the chapter's steps that change the land but draw nothing (also run in node by tools/bogmire/node_land.mjs): find the
  // places, shape the ground under the full-size ones, carve the moat, bare the mire, set the start
  landSteps() {
    const S = this.sites2 = findSites(this);
    this.heart = S.heart;
    this.shaped = shapePlaces(this, U, S);
    // the moat round the peat island (Eleven Altars' carveMoat, unchanged), and the mire's black mud (its bare)
    this.moatCells = carveMoat(this, U, S);
    if (S.mire) bare(this, U, S.mire.x, S.mire.z, S.mire.r + 2);
    // the witches start where Noi's airship sets down (sites: "landing"; Christopher, Dec 11: "Yes noi's ship"), looking
    // toward the dark heart, as Eleven Altars' chapter turns them
    this.SPAWN = { x: S.landing.x, z: S.landing.z, yaw: Math.atan2(S.heart.x - S.landing.x, S.heart.z - S.landing.z) };
    return S;
  }

  // Altars (Mirrormere's look pass, kept): the moon's glint on the water as many small sparkles, never brighter than the
  // moon's own light, fading in over the nearest 2 to 20 m (the region kit's one sharp glint went white close by). If
  // Eleven Altars' water has no such line, the water is left as it is
  lookWater() {
    const from = 'float sp=pow(max(dot(reflect(-v,n),uMoonDir),0.),180.); col+=sp*vec3(1.,0.95,1.2)*6.;';
    const to = `float dcw=distance(vW,uCam); vec2 gq=p*3.1+vec2(uTime*0.5,-uTime*0.37);
          vec3 ng=normalize(n+vec3(vnoise(gq)-0.5,0.,vnoise(gq.yx+5.3)-0.5)*0.3);
          float sp=pow(max(dot(reflect(-v,ng),uMoonDir),0.),110.);
          float tw=smoothstep(0.62,0.92,vnoise(p*6.3+vec2(uTime*1.3,-uTime*0.9)));
          col+=min(sp*(0.1+2.0*tw),0.7)*vec3(0.80,0.80,1.0)*smoothstep(2.,20.,dcw);   /* Altars (Mirrormere's look pass, in Bogmire): a soft glitter path */`;
    const w = this.water; if (!w || !w.material || !w.material.fragmentShader) return (this.glint = 'no water shader');
    const m = w.material; if (m.fragmentShader.split(from).length !== 2) return (this.glint = 'line not found: left as it is');
    m.fragmentShader = m.fragmentShader.replace(from, to); m.needsUpdate = true; return (this.glint = 'soft');
  }

  // ---------------------------------------------------------------- the far land (Mirrormere's, unchanged but its names)
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'bogmire', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'mist', foot: 0.99 });
    this.far = new BogFarLand({ scene: this.scene, region: reg, data: this.place.farland, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion (as Mirrormere's): past the seam the region's own ground sinks under the
  // far land, and what grows there is let go
  adaptRegion() {
    const W = this, reg = this.edgeRegion, far = this.far, N = W.N, st = W.STEP, H0 = W.HALF, HM = W.HM;
    const hTex = U.uH.value, h16 = hTex && hTex.image.data instanceof Uint16Array ? hTex.image.data : null;
    let changed = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -H0 + i * st, z = -H0 + j * st, d = reg.dist(x, z); if (d <= SEAM) continue;
      const k = sm(SEAM, SEAM + 0.012, d), ix = j * N + i;
      HM[ix] = HM[ix] * (1 - k) + (far.heightAt(x, z) - 2.5) * k; changed++;
      if (h16) h16[ix] = THREE.DataUtils.toHalfFloat(HM[ix]);
      W.BM[ix * 4] = 0; W.BM[ix * 4 + 2] = 0;
    }
    if (hTex) hTex.needsUpdate = true; if (U.uB.value) U.uB.value.needsUpdate = true;
    for (const c of W.chunks) {
      const xs = [-H0 + c.i0 * st, -H0 + c.i1 * st], zs = [-H0 + c.j0 * st, -H0 + c.j1 * st];
      if (!xs.some(x => zs.some(z => reg.dist(x, z) > SEAM - 0.05))) continue;
      for (let l = 0; l < 4; l++) W.dropLod(c, l);
      let lo = 1e9, hi = -1e9; for (let j = c.j0; j <= c.j1; j += 2) for (let i = c.i0; i <= c.i1; i += 2) { const h = HM[j * N + i]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      c.lo = lo - 3; c.hi = hi + 1; c.box.min.y = c.lo; c.box.max.y = c.hi;
      W.buildLod(c, 2); W.buildLod(c, 3);
    }
    if (W.td) { const T = W.TILE, n = W.TN; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (reg.dist(-H0 + (i + 0.5) * T, -H0 + (j + 0.5) * T) > SEAM - 0.01) { W.td[j * n + i] = 0; W.tf[j * n + i] = 0; } }
    let gone = 0;
    for (const kind of Object.values(W.kinds || {})) {
      kind.cells = kind.cells.map(a => { const keep = []; for (const idx of a) { if (reg.dist(kind.pos[idx * 4], kind.pos[idx * 4 + 2]) > SEAM - 0.004) gone++; else keep.push(idx); } return Int32Array.from(keep); });
    }
    this.adapted = { cells: changed, props: gone };
  }

  // ---------------------------------------------------------------- the wall on foot (Eleven Altars' regions/edge.js)
  // Copied from Eleven Altars' RegionEdge (scatterBand, buildWall, updateWall), which its own fen page uses for the fen's
  // wall (it is not let out on its own: the rest of RegionEdge is its airship call and wind, which this game does its own
  // way). Each piece of the recipe (edges/places.js: from, to in d; every metres apart) is laid along the border,
  // offset inward to its band. Altars: the pieces are full size; the band is measured by the land's own deepest point, so
  // at one third it is a third as wide (the deep black water's band, the wall kit's "deepwater" shape, is made by the region
  // kit itself from the same recipe)
  scatterBand(L, seed) {
    const world = this, R = rng(seed), P = world.D.border, n = P.length, out = [], deep = world.deep;
    const w0 = (1 - L.to) * deep, w1 = (1 - L.from) * deep, rows = Math.max(1, Math.round((w1 - w0) / (L.every * 1.4)));
    const cell = L.every * 0.6, taken = new Set(), key = (x, z) => Math.round(x / cell) + ',' + Math.round(z / cell);
    let per = 0; for (let i = 0; i < n; i++) per += Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]);
    // Altars: z is turned south here, so the border runs the other way round: "inward" is the other side
    const turn = this.D.scale && this.D.scale.flipZ ? -1 : 1;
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
  buildWall(quality) {
    const world = this, place = this.place, group = this.wall = new THREE.Group(); this.scene.add(group);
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
    this.wallTris = all; this.wallDrawn = 0;
    this.wallReg = makeRegion({ id: 'bogmire-wall', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: place.style, walls: place.walls, foot: place.foot });
    this.frustum = new THREE.Frustum(); this.pm = new THREE.Matrix4(); this.lastCam = new THREE.Vector3(1e9, 0, 0); this.wallFrame = 0;
  }
  // near and far models by distance, out of view and past FAR left out (when the camera has moved, or every 20 frames)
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
        sph.center.set(it[0], it[1] + K.r * 0.3, it[2]); sph.radius = K.r * it[4];
        if (!frustum.intersectsSphere(sph)) continue;
        if (d2 < N2) { a0.set(K.mats.subarray(i * 16, i * 16 + 16), n0 * 16); n0++; } else { a1.set(K.mats.subarray(i * 16, i * 16 + 16), n1 * 16); n1++; }
      }
      K.meshes[0].count = n0; K.meshes[1].count = n1; K.meshes[0].instanceMatrix.needsUpdate = true; K.meshes[1].instanceMatrix.needsUpdate = true;
      drawn += n0 * K.tris[0] + n1 * K.tris[1]; K.view = [n0, n1];
    }
    this.wallDrawn = drawn;
  }
  // Eleven Altars' current at the wall (regions/edge.js step, on foot): the black water drags a witch back from the
  // thickets, placed by the region's own d. Returns the push (metres a second)
  current(P, dt) {
    if (!this.wallReg) return 0;
    const inWater = this.h(P.x, P.z) < this.wlAt(P.x, P.z) - 0.9, fp = footPush(this.wallReg, this.edgeD(P.x, P.z), inWater);
    if (fp > 0) { const e = 2, gx = this.wallDist(P.x + e, P.z) - this.wallDist(P.x - e, P.z), gz = this.wallDist(P.x, P.z + e) - this.wallDist(P.x, P.z - e), l = Math.hypot(gx, gz) || 1; P.x += gx / l * fp * dt; P.z += gz / l * fp * dt; }
    return fp;
  }
}

// Altars (Bogmire): the ground under the full-size places, where the one-third land is too small for them (each a
// proposal; the numbers are the places' own, from Eleven Altars):
//   - the dark heart's peat island: Eleven Altars levels its kept site 36 m round (the region kit's "sites"); at one third
//     the cut's site is 12 m round, and past that the island's ground fell into the channels. Here the island is laid
//     out to its full 36 m: low black peat, 0.55 m over the water at its rim and about 1 m in the middle (flat within
//     9 m, where the great altar stands), eased into the land from 30 m. Eleven Altars' carveMoat then cuts the moat
//     from 36 m out, as there
//   - the mire: "a wide, flat stretch of peat just above the water", 24 m round there and here: laid 0.25 m over the
//     water within 24 m, eased out to 32 m
//   - the drowned stilt town: its seven houses stand up to 24 m from its middle and its stilts up to 36 m, sunk to the
//     upper floor ("the houses slid off their rotted stilts into a pool"). The pool is deepened (never raised) to 3 m
//     under the water within 30 m, eased out to 40 m
export function shapePlaces(W, U, S) {
  const out = {}, C = S.heart, wl = C.wl;
  out.island = shapeGround(W, U, C.x, C.z, HEART.island + 2, (x, z, h) => {
    const d = Math.hypot(x - C.x, z - C.z); if (d > HEART.island) return h;
    const t = wl + 0.55 + 0.45 * (1 - sm(9, 34, d)) + fbm(x * 0.09, z * 0.09, 2) * 0.12 * sm(9, 14, d);
    return Math.max(wl + 0.45, t * (1 - sm(30, 36, d)) + Math.max(h, wl + 0.45) * sm(30, 36, d));
  });
  if (S.mire) { const M = S.mire, y = W.wlAt(M.x, M.z) + 0.25;
    out.mire = shapeGround(W, U, M.x, M.z, M.r + 9, (x, z, h) => { const d = Math.hypot(x - M.x, z - M.z); return y + (h - y) * sm(M.r, M.r + 8, d); }); }
  if (S.town) { const T = S.town, bed = W.wlAt(T.x, T.z) - 3;
    out.town = shapeGround(W, U, T.x, T.z, 41, (x, z, h) => { const d = Math.hypot(x - T.x, z - T.z); return Math.min(h, bed + (h - bed) * sm(30, 40, d) + fbm(x * 0.07, z * 0.07, 2) * 0.4); });
    out.townWet = wetCells(W, U, T.x, T.z, 41); }
  return out;
}
// still water where the ground is now under it (the region kit's water mask, as carveMoat sets it), no grass under it
function wetCells(W, U, x, z, r) {
  const N = W.N, st = W.STEP, H0 = W.HALF, HM = W.HM, BM = W.BM, B2 = W.BM2; let n = 0;
  for (let j = Math.max(0, Math.floor((z - r + H0) / st)); j <= Math.min(N - 1, Math.ceil((z + r + H0) / st)); j++) for (let i = Math.max(0, Math.floor((x - r + H0) / st)); i <= Math.min(N - 1, Math.ceil((x + r + H0) / st)); i++) {
    const px = -H0 + i * st, pz = -H0 + j * st, ix = j * N + i, o = ix * 4; if (Math.hypot(px - x, pz - z) > r || HM[ix] >= W.wlAt(px, pz) - 0.05) continue;
    if (B2[o + 2] <= 127) n++; B2[o + 2] = 255; B2[o] = 255; BM[o] = 0; BM[o + 2] = 0; }
  if (U.uB && U.uB.value) U.uB.value.needsUpdate = true; if (W.uB2 && W.uB2.value) W.uB2.value.needsUpdate = true;
  return n;
}

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third (Mirrormere's MereFarLand,
// unchanged but its name): the map picture is read three times as far out and the right way round (z south here), and
// its heights are a third, measured from the water as the land's are. The sheet reaches 22 km / 3 (build.mjs lets
// farland.js take `rmax`).
class BogFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
export { HEART };
