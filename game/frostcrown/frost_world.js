// Frostcrown Peaks' land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the snowfield (regions/frostcrown.js) at one third (frost_data.js, made by tools/frostcrown/cut_frostcrown.py), with
// its own place (frost_place.js: Eleven Altars' snow, ice, crevasses and whiteout, at a third), and what Eleven Altars'
// region page adds round a dry place (regions/edge.js RegionEdge; frost_edge.js here), at one third:
//   1. past the whiteout, its far land: the map round Frostcrown (edges/farland_frostcrown.js, Eleven Altars'
//      edges/farland.js), with the region's own ground sunk under it past the seam (as Mirrormere's: chapter/edges.js
//      adaptRegion)
//   2. the places (frost_layout.js) are laid on the land before it is built: each one's ground made level out to its size
//      and eased back to the land over 25 m, as the region kit does for its own ruins (region.js "sites")
// Copied from Mirrormere's mere_world.js (its far land and adaptRegion, unchanged but for the names), as the Glass Desert's
// is; Mirrormere's water, mirror and lilies are left out (the snowfield has no water). Coordinates: x east, z south, metres.
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL, U } from 'ea/world.js';
import { FarLand } from 'ea/edges/farland.js';
import { makeRegion } from 'ea/edges/region.js';
import { FARLAND } from 'ea/edges/farland_frostcrown.js';

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAM = 1.08;          // Mirrormere's seam (Eleven Altars' chapter edges: 1.08)

export class FrostWorld extends RegionWorld {
  // layout: frost_layout.js (its plan is made here, from the map, before the land is built)
  constructor(scene, Q, data, place, layout) {
    super(scene, Q, data, place);
    this.layout = layout;
    if (layout) {
      this.P = layout.plan(this);
      // the places' level ground (the region kit's own sites, region.js: level out to r, eased back over 25 m)
      for (const s of layout.sites(this.P)) this.sites.push(s);
    }
  }
  // what Eleven Altars' region page adds round the land when it loads: the far land
  async landEdge(progress, quality) {
    if (this.sea) { this.scene.remove(this.sea); this.sea = null; }
    if (this.water) this.water.visible = false;      // (no still water on the snowfield: the kit's sheet at the water level stays hidden)
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
  }
  async farLand(quality) {
    const reg = this.edgeRegion = makeRegion({ id: 'frostcrown', name: this.name, border: this.D.border, center: [this.middle.x, this.middle.z], style: 'snow', foot: 0.99 });
    this.far = new FrostFarLand({ scene: this.scene, region: reg, data: FARLAND, U, innerH: (x, z) => this.h(x, z), seam: SEAM, quality, k: this.D.scale.k, eaOff: this.D.scale.eaYOffset, sea: this.seaLevel, rmax: 22000 * this.D.scale.k });
    await this.far.build();
    this.adaptRegion();
    this.stats.world += this.far.tris;
  }
  // Eleven Altars' chapter/edges.js adaptRegion (as Mirrormere's): past the seam the region's own ground sinks under the far
  // land, and what grows there is let go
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
  // Altars: let go of what grows or stands within r of a spot (the places, once they are built: frost_marks.js), as
  // Eleven Altars' chapter/land.js clearProps does; returns how many went
  clearAround(spots, only) {
    let gone = 0;
    for (const [name, k] of Object.entries(this.kinds || {})) {
      if (only && !only.includes(name)) continue;
      k.cells = k.cells.map(a => { const keep = []; for (const idx of a) { const x = k.pos[idx * 4], z = k.pos[idx * 4 + 2]; if (spots.some(s => Math.hypot(x - s.x, z - s.z) < s.r)) gone++; else keep.push(idx); } return keep.length === a.length ? a : Int32Array.from(keep); });
    }
    this.dirtyKinds = true; return gone;
  }
}

// Eleven Altars' far land (edges/farland.js), with chapter/edges.js's lift, at one third (as Mirrormere's MereFarLand): the
// map picture is read three times as far out and the right way round (z south here), and its heights are a third,
// measured from Eleven Altars' water level as the land's are. The sheet reaches 22 km / 3 (patches.mjs lets farland.js
// take `rmax`).
class FrostFarLand extends FarLand {
  dataUV(x, z) { const [AX, AY] = this.o.data.atlas, k = this.o.k; return [AX / 4 + x / k / 40, AY / 4 + z / k / 40]; }
  mapH(x, z) { return (super.mapH(x, z) + this.o.eaOff - WL) * this.o.k + WL; }
  ground(x, z) { return Math.max(this.o.sea, this.heightAt(x, z)); }
}
