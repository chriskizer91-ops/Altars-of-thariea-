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
import { FARLAND } from './frost_far.js';                       // the Tidemark map's (tools/map/cut_map.py)
import { mapWorld } from '../shared/mapland.js';    // the land as the Tidemark map has it (Dec 21)

export class FrostWorld extends mapWorld(RegionWorld) {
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
  farLand(quality) { return this.layFar(FARLAND, quality); }      // the Tidemark map's (shared/mapland.js; Dec 21)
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
