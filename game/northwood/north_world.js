// Northwood's land (Altars of Thariea, Dec 14, 2026; Chapter V, "Midnight"): Eleven Altars' RegionWorld (game/src/regions/
// region.js, used unchanged) on Eleven Altars' own cut of the pine forest (regions/northwood.js) at one third
// (north_data.js, made by tools/northwood/cut_northwood.py), with Northwood's own hooks (north_place.js, from Eleven Altars'
// regions/places/northwood.js), and past the ridges its far land: the map round Northwood (Eleven Altars'
// edges/farland_northwood.js, its edges/farland.js), with the region's own ground sunk under it past the seam.
// Made from Mirrormere's mere_world.js: the same steps in the same order, without what is Mirrormere's own (its lake's
// mirror, its lilies, its drowned island and its chapter's site search). Eleven Altars has no chapter for Northwood, so
// there is no site search: the places are chosen in north_layout.js. Changes for one third are marked "Altars:".
// Coordinates: x east, z south, metres (Eleven Altars' own: z north).
//
// Water: Northwood has no lake (Eleven Altars' cut: lake 0 km2). The region kit's own rule keeps the ground no lower than
// a hand over its water level, so the one low hollow in the north-west (2.6 m under it at one third, 14 m in Eleven
// Altars) is a dry, flat-floored dell, as in Eleven Altars' own Northwood. Nothing is changed for that.
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/edges/farland_northwood.js';
import { startSpot, placeSpots } from './north_layout.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Mirrormere's seam (Eleven Altars' chapter edges: 1.08), so the ridge's crest stays the region's own

export class NorthWorld extends RegionWorld {
  // Eleven Altars' own steps after the land is built, as Mirrormere's chapterLand: the far land past the ridges. (The start
  // and the places are set by north_marks.js, from north_layout.js.)
  async chapterLand(progress, quality) {
    // the region kit's own sea sheet (the map's sea far off) is left to the far land, which draws the same sea (Mirrormere's)
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    await progress('Raising the ridges beyond', 0.88);
    await this.farLand(quality);
  }
  // the far land past the ridges: Eleven Altars' FarLand with Northwood's own map cut (edges/farland_northwood.js), at one third
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'northwood', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'needles', foot: 0.985 });
    this.far = new NorthFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion (as Mirrormere's, unchanged): past the seam the region's own ground sinks
  // under the far land, and what grows there is let go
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
  // the start (north_layout.js startSpot: the ridge where the trees stop), found once, as the region builder looks for its
  // start (after the land's heights, before anything grows)
  startOf() { return this.startInfo || (this.startInfo = startSpot(this)); }
  // the places (north_layout.js placeSpots), found once from the land's own heights; the clearings' charcoal handed to the
  // ground's paint
  layout() {
    if (this.P) return this.P;
    const P = this.P = placeSpots(this, this.startOf());
    const U2 = this.place && this.place.terrain && this.place.terrain.uniforms.uChar;
    if (U2) P.clearings.forEach((c, i) => { if (U2.value[i]) U2.value[i].set(c.x, c.z, c.r); });
    return P;
  }
}

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third (Mirrormere's MereFarLand,
// unchanged): the map picture is read three times as far out and the right way round (z south here), its heights a third,
// measured from the water level as the land's are. The sheet reaches 22 km / 3 (build.mjs lets farland.js take `rmax`).
class NorthFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
