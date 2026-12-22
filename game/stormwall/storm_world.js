// The Stormwall's land: Eleven Altars' RegionWorld (game/src/regions/region.js, used unchanged) on Eleven Altars' own cut
// of the coast (regions/stormwall.js) at one third (storm_data.js, made by tools/stormwall/cut_stormwall.py), with its own
// place (storm_place.js) and what Eleven Altars' region edge does round it (regions/edge.js), at one third:
//   - past the frame's square edge, the far land: the map round the Stormwall (edges/farland_stormwall.js, Eleven Altars'
//     edges/farland.js), starting where the frame ends (its RegionEdge's square measure, 1 at the frame less 24 m: 8 m
//     here), with no rock band at the seam (its RegionFarLand)
//   - the start: Noi's ship sets down on the causeway at low tide (Eleven Altars' 5-encounters: "Noi lands on the
//     causeway at low tide and wants to be gone before it turns"); the causeway is raised by storm_layout.js
// Made from Mirrormere's mere_world.js; its Mirror, lilies and drowned island are Mirrormere's own and are not here.
// The changes for one third are marked "Altars:". Coordinates: x east, z south, metres (Eleven Altars' own: z north).
import * as THREE from 'three';
import { RegionWorld } from 'ea/regions/region.js';
import { WL } from 'ea/world.js';
import { FARLAND } from './storm_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it

export class StormWorld extends mapWorld(RegionWorld) {
  // Mirrormere's (mere_world.js coarse), unchanged: a pond cell standing more than 4 m (full size) off the water level is
  // wet fen ground, as in Eleven Altars' own land, measured on the full-size heights
  coarse() {
    super.coarse();
    const k = this.D.scale.k, n = this.cn, L = this.cW.lake; if (!L) return;
    for (let i = 0; i < n * n; i++) {
      if (!L[i] || this.cK[i] !== 2) continue;
      const hFull = (this.cH[i] - WL) / k + WL;
      if (Math.abs(this.cH[i] - WL) <= 4 && Math.abs(hFull - WL) > 4) { L[i] = 0; (this.cW.fen || (this.cW.fen = new Float32Array(n * n)))[i] = 1; }
    }
    this.groups = Object.keys(this.cW);
  }

  // what the land does once it is built: the far land past the frame. The start is the causeway's landing (set by the
  // page from storm_layout.js once the causeway is raised)
  async chapterLand(progress, quality) {
    await progress('Raising the far land', 0.88);
    await this.farLand(quality);
    return {};
  }

  farLand(quality) { return this.layFar(FARLAND, quality); }      // (shared/mapland.js)

  // Mirrormere's: which way from a spot shows the most water before the land rises above eye height (72 directions)
  openView(p) {
    const eye = this.h(p.x, p.z) + 1.6; let best = 0, bestA = 0;
    for (let q = 0; q < 72; q++) {
      const a = q / 72 * 2 * Math.PI; let water = 0;
      for (let r = 4; r < 500; r += 4) { const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, h = this.h(x, z); if (h < this.wlAt(x, z)) water++; else if (h > eye + r * 0.02) break; }
      if (water > best) { best = water; bestA = a; }
    }
    return bestA;
  }

  // Mirrormere's (clearStartView), made general: the trees whose crowns stand in the first view toward a place (within
  // 60 m, about 17 degrees either side) are let go. Returns what went, for the report.
  clearView(s, I) {
    const yaw = Math.atan2(I.x - s.x, I.z - s.z), fx = Math.sin(yaw), fz = Math.cos(yaw), gone = [];
    for (const [name, kd] of Object.entries(this.kinds || {})) {
      if (!/^c_|^pine$|^birch$/.test(name)) continue;
      kd.cells = kd.cells.map(a => { const keep = []; for (const idx of a) {
        const dx = kd.pos[idx * 4] - s.x, dz = kd.pos[idx * 4 + 2] - s.z, al = dx * fx + dz * fz, sd = Math.abs(dx * fz - dz * fx);
        if (al > -2 && al < 60 && sd < 3 + al * 0.3 + 4.8 * kd.pos[idx * 4 + 3]) gone.push([name, +(dx + s.x).toFixed(1), +(dz + s.z).toFixed(1)]); else keep.push(idx); }
        return keep.length === a.length ? a : Int32Array.from(keep); });
    }
    this.dirtyKinds = true; return gone;
  }
}
